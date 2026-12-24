import { ApiError, STELLAR_CHAIN_ID, TransportError } from './client.ts';
import type { BuyerClient } from './client.ts';
import type { GiftOrder, GiftQuote, Payment, TransferQuote, TransferRequest } from './types.ts';

const STELLAR_USDC = { chainId: STELLAR_CHAIN_ID, tokenSymbol: 'USDC' } as const;
const G_ADDRESS = /^G[A-Z2-7]{55}$/;
const STELLAR_AMOUNT = /^\d+(\.\d{1,7})?$/;

/** What the payer's wallet must send. Built only from a created order. */
export interface StellarPayInstructions {
  network: 'stellar';
  token: 'USDC';
  address: string;
  amount: string;
  /** Send as MEMO_TEXT exactly as given, even when it looks numeric. null: send no memo. */
  memoText: string | null;
  payBy: string;
}

/** Asks the user. Resolve true only on an explicit yes for exactly this summary. */
export type Confirm = (summary: Record<string, string>) => Promise<boolean>;

function refuse(reason: string): never {
  throw new Error(`Do not show payment instructions: ${reason}`);
}

function checkCommon(address: unknown, amount: unknown, payBy: unknown, now: Date): asserts address is string {
  if (typeof address !== 'string' || !G_ADDRESS.test(address)) refuse('no valid Stellar G address');
  if (typeof amount !== 'string' || !STELLAR_AMOUNT.test(amount) || Number(amount) <= 0) refuse('no valid amount');
  if (typeof payBy !== 'string' || !(Date.parse(payBy) > now.getTime())) refuse('the order has no time left');
}

function checkMemo(memo: string): void {
  if (memo.length === 0 || new TextEncoder().encode(memo).length > 28) refuse('memo is not a valid MEMO_TEXT');
}

/** Stellar USDC instructions of a Bridge & Wallet order (payment API). */
export function transferPayInstructions(payment: Payment, now: Date): StellarPayInstructions {
  if (payment.status !== 'payment_unpaid') refuse(`status is ${payment.status}`);
  const source = payment.source;
  if (source.chainId !== STELLAR_CHAIN_ID || source.tokenSymbol !== 'USDC') refuse('the order is not a Stellar USDC pay-in');
  checkCommon(source.receiverAddress, source.amount, payment.expiresAt, now);
  let memoText: string | null;
  if (source.stellarPayin !== undefined) {
    // Single-use address, enabled per app. A missing memo alone never proves this mode.
    const dedicated = source.stellarPayin;
    if (dedicated.mode !== 'dedicated_address' || dedicated.proofVersion !== 2) refuse('unknown Stellar pay-in mode');
    if (dedicated.status !== 'ready') refuse('the address is not ready yet; poll the same payment');
    if (source.receiverMemo != null) refuse('conflicting instructions');
    memoText = null;
  } else {
    if (typeof source.receiverMemo !== 'string') refuse('the shared address needs its memo');
    checkMemo(source.receiverMemo);
    memoText = source.receiverMemo;
  }
  return { network: 'stellar', token: 'USDC', address: source.receiverAddress, amount: source.amount,
    memoText, payBy: payment.expiresAt as string };
}

/** Stellar USDC instructions of a gift card order (gift purchase API). */
export function giftPayInstructions(order: GiftOrder, now: Date): StellarPayInstructions {
  const action = order.next_action;
  if (order.payment_detected || order.payment_status !== 'awaiting_funds' || action.type !== 'pay') refuse('the order is not waiting for a payment');
  const payment = action.payment;
  if (payment.chainId !== STELLAR_CHAIN_ID || payment.tokenSymbol !== 'USDC') refuse('the order is not a Stellar USDC pay-in');
  checkCommon(payment.receiverAddress, payment.amount, action.pay_by, now);
  if (payment.memo !== undefined) checkMemo(payment.memo);
  return { network: 'stellar', token: 'USDC', address: payment.receiverAddress, amount: payment.amount,
    memoText: payment.memo ?? null, payBy: action.pay_by };
}

// ---- Paid is not delivered ----

export type Stage =
  | 'awaiting_payment' // nothing confirmed yet
  | 'payment_detected' // seen, not confirmed
  | 'paid_not_delivered' // funds confirmed; delivery still running
  | 'delivered' // recipient payout done, or the card can be claimed
  | 'needs_attention' // stop and contact support; never pay again
  | 'expired_unpaid'
  | 'unknown'; // read again later; never a reason to pay again

export interface Progress {
  stage: Stage;
  /** Funds were confirmed on the pay-in side. */
  paid: boolean;
  /** The thing the user bought has arrived. */
  delivered: boolean;
  /** Gift cards only: the owner opens this page to reveal the card. */
  claimUrl?: string;
}

export function transferProgress(payment: Payment): Progress {
  switch (payment.status) {
    case 'payment_unpaid': return { stage: 'awaiting_payment', paid: false, delivered: false };
    case 'payment_started': return { stage: 'payment_detected', paid: false, delivered: false };
    case 'payment_payin_completed':
    case 'payment_payout_started': return { stage: 'paid_not_delivered', paid: true, delivered: false };
    case 'payment_payout_completed':
    case 'payment_completed': return { stage: 'delivered', paid: true, delivered: true };
    case 'payment_expired': return { stage: 'expired_unpaid', paid: false, delivered: false };
    case 'payment_bounced':
    case 'payment_refunded': return { stage: 'needs_attention', paid: false, delivered: false };
    default: return { stage: 'unknown', paid: false, delivered: false };
  }
}

export function giftProgress(order: GiftOrder): Progress {
  const paid = order.payment_status === 'received';
  if (order.payment_status === 'review_required' || order.fulfillment_status === 'review_required') {
    return { stage: 'needs_attention', paid, delivered: false };
  }
  if (order.payment_status === 'expired') return { stage: 'expired_unpaid', paid: false, delivered: false };
  if (order.payment_status === 'awaiting_funds' && (order.next_action?.type === 'contact_support' ||
      (order.payment_detected || order.next_action?.type === 'wait'))) return { stage: 'needs_attention', paid, delivered: false };
  if (order.payment_status === 'awaiting_funds') return { stage: 'awaiting_payment', paid: false, delivered: false };
  if (!paid) return { stage: 'unknown', paid: false, delivered: false };
  if (order.fulfillment_status === 'ready_to_claim' || order.fulfillment_status === 'completed') {
    const action = order.next_action;
    return { stage: 'delivered', paid: true, delivered: true,
      ...(action.type === 'open_owner_claim_page' ? { claimUrl: action.url } : {}) };
  }
  return { stage: 'paid_not_delivered', paid: true, delivered: false };
}

// ---- Quote, confirm, create ----

export type TransferOutcome =
  | { outcome: 'declined'; quote: TransferQuote }
  | { outcome: 'awaiting_payment'; payment: Payment; instructions: StellarPayInstructions }
  | { outcome: 'recovered'; payment: Payment; progress: Progress }
  | { outcome: 'unresolved'; orderId: string };

/**
 * Stellar USDC in, any supported USDC destination out.
 * `orderId` is your own stable reference. Reuse it for lookup, never for a second create.
 */
export async function transferWithStellarUsdc(client: BuyerClient, input: {
  appId: string; orderId: string; amount: string;
  destination: { chainId: string; tokenSymbol: string; receiverAddress: string };
  confirm: Confirm; now?: () => Date;
}): Promise<TransferOutcome> {
  const now = input.now ?? (() => new Date());
  const request: TransferRequest = {
    type: 'exactIn',
    display: { title: 'Wallet transfer', currency: 'USD' },
    source: { ...STELLAR_USDC, amount: input.amount },
    destination: input.destination,
  };
  const quote = await client.quoteTransfer(request);
  const validAmount = (value: string) => typeof value === 'string' && /^\d+(?:\.\d+)?$/.test(value) && /[1-9]/.test(value);
  if (quote.paymentOption?.available === false || !validAmount(quote.source.amount) || !validAmount(quote.destination.amount)) {
    throw new Error('No payable quote. Do not send funds.');
  }
  const accepted = await input.confirm({
    youSend: `${quote.source.amount} USDC on Stellar`,
    fee: `${quote.source.fee ?? 'see order'} USDC`,
    recipientGets: `${quote.destination.amount} ${quote.destination.tokenSymbol} on chain ${quote.destination.chainId}`,
    recipient: input.destination.receiverAddress,
  });
  if (!accepted) return { outcome: 'declined', quote };

  let payment: Payment;
  try {
    payment = await client.createTransfer({ ...request, orderId: input.orderId });
  } catch (error) {
    if (!(error instanceof TransportError) && !(error instanceof ApiError && error.status >= 500)) throw error;
    // No answer: the order may exist. Read it back; never create again.
    try {
      payment = await client.lookupPayment(input.appId, input.orderId);
    } catch {
      return { outcome: 'unresolved', orderId: input.orderId };
    }
    if (payment.status !== 'payment_unpaid') return { outcome: 'recovered', payment, progress: transferProgress(payment) };
  }
  if (payment.source.amount !== quote.source.amount || payment.destination.amount !== quote.destination.amount ||
      payment.destination.receiverAddress !== input.destination.receiverAddress ||
      payment.destination.chainId !== input.destination.chainId || payment.destination.tokenSymbol !== input.destination.tokenSymbol) {
    throw new Error('Order differs from the quote. Review the existing order and confirm again before paying.');
  }
  return { outcome: 'awaiting_payment', payment, instructions: transferPayInstructions(payment, now()) };
}

export type GiftOutcome =
  | { outcome: 'not_buyable'; reason: string }
  | { outcome: 'declined'; quote: GiftQuote }
  | { outcome: 'requote_required'; reason: string }
  | { outcome: 'awaiting_payment'; order: GiftOrder; instructions: StellarPayInstructions }
  | { outcome: 'unresolved'; quoteId: string };

/** Buy one fixed package of a gift card and pay with Stellar USDC. */
export async function buyGiftCardWithStellarUsdc(client: BuyerClient, input: {
  productId: string; packageId: string; idempotencyKey: string;
  confirm: Confirm; now?: () => Date;
}): Promise<GiftOutcome> {
  const now = input.now ?? (() => new Date());
  const product = await client.getProduct(input.productId);
  if (product.purchase_status !== 'buyable') return { outcome: 'not_buyable', reason: product.purchase_status };
  if (!product.packages.some((item) => item.package_id === input.packageId)) {
    return { outcome: 'not_buyable', reason: 'package_not_listed' };
  }

  const quote = await client.quoteGiftCard({ product_id: input.productId, package_id: input.packageId, source: STELLAR_USDC });
  if (quote.status !== 'payable' || quote.quote_id === null) {
    return { outcome: 'not_buyable', reason: quote.reason ?? 'indicative_quote' };
  }

  const accepted = await input.confirm({
    item: `${product.brand} ${quote.face.amount} ${quote.face.currency} (${product.country})`,
    serviceFee: `${quote.service_fee.amount} ${quote.service_fee.currency}`,
    total: `${quote.total.amount} ${quote.total.currency}, plus the network fee shown on the order`,
    payWith: 'USDC on Stellar',
    quoteValidUntil: quote.expires_at,
  });
  if (!accepted) return { outcome: 'declined', quote };
  // Consent covers this quote only. A quote that ran out is confirmed again, never ordered.
  if (!(Date.parse(quote.expires_at) > now().getTime())) return { outcome: 'requote_required', reason: 'quote_expired' };

  let order: GiftOrder | undefined;
  for (let attempt = 0; attempt < 2 && order === undefined; attempt += 1) {
    try {
      // Same key and same body on the retry: the API answers with the original order.
      order = await client.createGiftOrder(quote.quote_id, input.idempotencyKey);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'REQUOTE_REQUIRED') {
        const reason = (error.body as { reason?: string } | null)?.reason ?? 'requote_required';
        return { outcome: 'requote_required', reason };
      }
      if (!(error instanceof TransportError)) throw error;
    }
  }
  if (order === undefined) return { outcome: 'unresolved', quoteId: quote.quote_id };
  return { outcome: 'awaiting_payment', order, instructions: giftPayInstructions(order, now()) };
}
