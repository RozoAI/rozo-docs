// Run: node --test buyer-api.test.ts   (Node.js 22.18 or later; no packages, no network)

import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ApiError, BuyerClient, GIFT_API, PAYMENT_API } from './client.ts';
import type { Confirm } from './flows.ts';
import {
  buyGiftCardWithStellarUsdc, giftPayInstructions, giftProgress, transferPayInstructions,
  transferProgress, transferWithStellarUsdc,
} from './flows.ts';
import {
  MOCK_APP_ID, MOCK_BUYER_BEARER, MOCK_ORDERS_KEY, MOCK_PACKAGE_ID, MOCK_PRODUCT_ID,
  MOCK_STELLAR_ADDRESS, MockServer,
} from './mock-server.ts';
import type { GiftOrder, Payment } from './types.ts';

const yes: Confirm = async () => true;
const no: Confirm = async () => false;
const destination = { chainId: '8453', tokenSymbol: 'USDC', receiverAddress: '0x0000000000000000000000000000000000000001' };

let server: MockServer;
let client: BuyerClient;
const transfer = (confirm: Confirm = yes, orderId = 'order-0001') =>
  transferWithStellarUsdc(client, { appId: MOCK_APP_ID, orderId, amount: '10.00', destination, confirm, now: server.now });
const gift = (confirm: Confirm = yes, idempotencyKey = 'gift-key-0001') =>
  buyGiftCardWithStellarUsdc(client, { productId: MOCK_PRODUCT_ID, packageId: MOCK_PACKAGE_ID, idempotencyKey, confirm, now: server.now });

beforeEach(() => {
  server = new MockServer();
  client = new BuyerClient(server.transport, { ordersKey: MOCK_ORDERS_KEY, buyerBearer: MOCK_BUYER_BEARER });
  // Any real network call fails the test.
  globalThis.fetch = () => { throw new Error('the offline example must not use the network'); };
});

test('each credential goes to its own service and nowhere else', async () => {
  await transfer();
  await gift();
  assert.ok(server.requests.length >= 5);
  for (const request of server.requests) {
    if (request.url.startsWith(PAYMENT_API)) {
      assert.equal(request.headers['X-API-Key'], MOCK_ORDERS_KEY);
      assert.equal(request.headers.Authorization, undefined);
    } else {
      assert.ok(request.url.startsWith(GIFT_API));
      assert.equal(request.headers.Authorization, `Bearer ${MOCK_BUYER_BEARER}`);
      assert.equal(request.headers['X-API-Key'], undefined);
    }
    assert.ok(!request.url.includes(MOCK_ORDERS_KEY) && !request.url.includes(MOCK_BUYER_BEARER));
  }
});

test('the credentials are not interchangeable', async () => {
  const swapped = new BuyerClient(server.transport, { ordersKey: MOCK_BUYER_BEARER, buyerBearer: MOCK_ORDERS_KEY });
  await assert.rejects(swapped.getPayment('x'), (error: ApiError) => error.status === 401 && error.code === 'invalid_api_key');
  await assert.rejects(swapped.getProduct(MOCK_PRODUCT_ID), (error: ApiError) => error.status === 401 && error.code === 'UNAUTHENTICATED');
  const ordersOnly = new BuyerClient(server.transport, { ordersKey: MOCK_ORDERS_KEY });
  await assert.rejects(ordersOnly.getProduct(MOCK_PRODUCT_ID), /buyer credential is required/);
  assert.equal(server.requests.length, 2); // the last call never left the client
});

test('a quote creates nothing, and no order exists without the user saying yes', async () => {
  const declinedTransfer = await transfer(no);
  const declinedGift = await gift(no);
  assert.equal(declinedTransfer.outcome, 'declined');
  assert.equal(declinedGift.outcome, 'declined');
  assert.equal(server.paymentCount, 0);
  assert.equal(server.giftOrderCount, 0);
  assert.ok(server.requests.every((request) => !request.url.endsWith('/payments') && !request.url.endsWith('/v1/orders')));
});

test('the user confirms the quoted totals before anything is created', async () => {
  const seen: Record<string, string>[] = [];
  const confirm = async (summary: Record<string, string>) => {
    assert.equal(server.paymentCount + server.giftOrderCount, 0);
    seen.push(summary);
    return false;
  };
  await transfer(confirm);
  await gift(confirm);
  assert.match(seen[0].youSend, /^10\.000000 USDC on Stellar$/);
  assert.equal(seen[0].recipient, destination.receiverAddress);
  assert.match(seen[1].total, /^25\.5 USDC/);
  assert.equal(seen[1].quoteValidUntil, '2030-01-01T12:10:00.000Z');
});

test('Stellar USDC transfer: the memo of a shared address is mandatory', async () => {
  const result = await transfer();
  assert.equal(result.outcome, 'awaiting_payment');
  if (result.outcome !== 'awaiting_payment') return;
  assert.deepEqual(result.instructions, {
    network: 'stellar', token: 'USDC', address: MOCK_STELLAR_ADDRESS, amount: '10.000000',
    memoText: '4000001', payBy: '2030-01-01T13:00:00.000Z',
  });
  const base = result.payment;
  const variant = (change: (payment: Payment) => void): Payment => { const copy = structuredClone(base); change(copy); return copy; };
  const refused = (payment: Payment, pattern: RegExp) => assert.throws(() => transferPayInstructions(payment, server.now()), pattern);
  refused(variant((p) => { p.source.receiverMemo = null; }), /needs its memo/);
  refused(variant((p) => { p.source.receiverMemo = 'x'.repeat(29); }), /MEMO_TEXT/);
  refused(variant((p) => { p.source.receiverAddress = '0xabc'; }), /G address/);
  refused(variant((p) => { p.source.chainId = '8453'; }), /not a Stellar USDC/);
  refused(variant((p) => { p.status = 'payment_payin_completed'; }), /status is/);
  refused(variant((p) => { p.expiresAt = '2030-01-01T11:59:59.000Z'; }), /no time left/);
});

test('Stellar USDC transfer: a single-use address is shown only when ready and memo-free', () => {
  const ready: Payment = {
    id: 'p', status: 'payment_unpaid', expiresAt: '2030-01-01T13:00:00.000Z',
    source: { chainId: '1500', tokenSymbol: 'USDC', amount: '10.00', receiverAddress: MOCK_STELLAR_ADDRESS, receiverMemo: null,
      stellarPayin: { mode: 'dedicated_address', proofVersion: 2, status: 'ready' } },
    destination,
  };
  assert.equal(transferPayInstructions(ready, server.now()).memoText, null);
  const pending = structuredClone(ready); pending.source.stellarPayin!.status = 'pending';
  assert.throws(() => transferPayInstructions(pending, server.now()), /not ready/);
  const conflicting = structuredClone(ready); conflicting.source.receiverMemo = '123';
  assert.throws(() => transferPayInstructions(conflicting, server.now()), /conflicting/);
});

test('a lost create answer is read back, never created twice', async () => {
  server.dropNextResponse(); // drops the quote answer: nothing was created, the error surfaces
  await assert.rejects(transfer(), /response was lost/);
  assert.equal(server.paymentCount, 0);

  const confirm = async () => { server.dropNextResponse(); return true; }; // drops the create answer
  const result = await transfer(confirm);
  assert.equal(result.outcome, 'awaiting_payment');
  assert.equal(server.paymentCount, 1);
  assert.equal(server.requests.filter((r) => r.method === 'POST' && r.url.endsWith('/payments')).length, 1);
  assert.ok(server.requests.at(-1)!.url.endsWith(`/payments/order/${MOCK_APP_ID}/order-0001`));
});

test('a recovered order that already moved on yields no payment instructions', async () => {
  const first = await transfer();
  assert.equal(first.outcome, 'awaiting_payment');
  if (first.outcome !== 'awaiting_payment') return;
  server.setPaymentStatus(first.payment.id, 'payment_payin_completed');
  // The caller's create answer is lost; the lookup finds the earlier, funded order.
  const flaky = new BuyerClient(async (request) => {
    if (request.method === 'POST' && request.url.endsWith('/payments')) throw new Error('timeout');
    return server.transport(request);
  }, { ordersKey: MOCK_ORDERS_KEY });
  const again = await transferWithStellarUsdc(flaky, { appId: MOCK_APP_ID, orderId: 'order-0001', amount: '10.00', destination, confirm: yes, now: server.now });
  assert.equal(again.outcome, 'recovered');
  assert.equal(server.paymentCount, 1);
});

test('transfer: pay-in confirmed is not delivered', () => {
  const at = (status: string) => transferProgress({ status } as Payment);
  assert.deepEqual(at('payment_unpaid'), { stage: 'awaiting_payment', paid: false, delivered: false });
  assert.deepEqual(at('payment_started'), { stage: 'payment_detected', paid: false, delivered: false });
  for (const status of ['payment_payin_completed', 'payment_payout_started']) {
    assert.deepEqual(at(status), { stage: 'paid_not_delivered', paid: true, delivered: false });
  }
  for (const status of ['payment_payout_completed', 'payment_completed']) assert.equal(at(status).delivered, true);
  assert.equal(at('payment_bounced').stage, 'needs_attention');
  assert.equal(at('payment_expired').stage, 'expired_unpaid');
  assert.deepEqual(at('some_future_status'), { stage: 'unknown', paid: false, delivered: false });
});

test('gift card: quote, confirm, order, then pay with the order memo', async () => {
  const result = await gift();
  assert.equal(result.outcome, 'awaiting_payment');
  if (result.outcome !== 'awaiting_payment') return;
  assert.equal(result.instructions.amount, '25.55'); // the order amount, not the quote total
  assert.equal(result.instructions.memoText, '4000003');
  assert.equal(result.instructions.address, MOCK_STELLAR_ADDRESS);
  const orderCall = server.requests.find((r) => r.url.endsWith('/v1/orders'))!;
  assert.equal(orderCall.headers['Idempotency-Key'], 'gift-key-0001');
  assert.deepEqual(JSON.parse(orderCall.body!), { quote_id: '00000000-0000-4000-8000-000000000001', payment_method: 'wallet', delivery: { channel: 'chat' } });

  server.advance(1801);
  const late = await client.getGiftOrder(result.order.order_id);
  assert.throws(() => giftPayInstructions(late, server.now()), /no time left/);
});

test('gift card: an expired quote is confirmed again, not ordered', async () => {
  const slowUser = async () => { server.advance(601); return true; };
  const result = await gift(slowUser);
  assert.deepEqual(result, { outcome: 'requote_required', reason: 'quote_expired' });
  assert.equal(server.giftOrderCount, 0);
  assert.ok(server.requests.every((request) => !request.url.endsWith('/v1/orders')));
});

test('gift card: a retry after a lost answer returns the same order', async () => {
  const confirm = async () => { server.dropNextResponse(); return true; };
  const result = await gift(confirm);
  assert.equal(result.outcome, 'awaiting_payment');
  assert.equal(server.giftOrderCount, 1);
  const creates = server.requests.filter((r) => r.url.endsWith('/v1/orders'));
  assert.equal(creates.length, 2);
  assert.equal(creates[0].headers['Idempotency-Key'], creates[1].headers['Idempotency-Key']);
  assert.equal(creates[0].body, creates[1].body);
});

test('gift card: products and sources that cannot be bought stop before a quote or an order', async () => {
  const unknownPackage = await buyGiftCardWithStellarUsdc(client, { productId: MOCK_PRODUCT_ID, packageId: 'example-brand-us<&>999', idempotencyKey: 'gift-key-0002', confirm: yes, now: server.now });
  assert.deepEqual(unknownPackage, { outcome: 'not_buyable', reason: 'package_not_listed' });
  await assert.rejects(
    client.quoteGiftCard({ product_id: MOCK_PRODUCT_ID, package_id: MOCK_PACKAGE_ID, source: { chainId: '1500', tokenSymbol: 'USDT' } }),
    (error: ApiError) => error.status === 422 && error.code === 'UNSUPPORTED_SOURCE');
  assert.equal(server.giftOrderCount, 0);
});

test('gift card: payment received, card ready and card revealed are three different things', async () => {
  const result = await gift();
  if (result.outcome !== 'awaiting_payment') throw new Error('setup failed');
  const id = result.order.order_id;
  assert.deepEqual(giftProgress(await client.getGiftOrder(id)), { stage: 'awaiting_payment', paid: false, delivered: false });
  assert.throws(() => giftPayInstructions({ ...result.order, payment_detected: true }, server.now()), /not waiting for a payment/);

  server.giftPayinConfirmed(id);
  const paid = await client.getGiftOrder(id);
  assert.deepEqual(giftProgress(paid), { stage: 'paid_not_delivered', paid: true, delivered: false });
  assert.throws(() => giftPayInstructions(paid, server.now()), /not waiting for a payment/);

  server.giftReadyToClaim(id);
  const ready = await client.getGiftOrder(id);
  assert.deepEqual(giftProgress(ready), { stage: 'delivered', paid: true, delivered: true, claimUrl: `https://claim.example/claim-pk/${id}` });
  // The order view never carries the card itself. Only the owner's claim page reveals it.
  assert.doesNotMatch(JSON.stringify(ready), /"(code|pin|card_number|redeem_url)"/);
});

test('gift card: review states stop the flow and never ask for a second payment', async () => {
  const result = await gift();
  if (result.outcome !== 'awaiting_payment') throw new Error('setup failed');
  server.giftPayinConfirmed(result.order.order_id);
  server.giftNeedsReview(result.order.order_id);
  const order = await client.getGiftOrder(result.order.order_id);
  assert.deepEqual(giftProgress(order), { stage: 'needs_attention', paid: true, delivered: false });
  assert.throws(() => giftPayInstructions(order, server.now()));
  const waiting = { ...order, payment_status: 'awaiting_funds', fulfillment_status: 'pending', next_action: { type: 'wait' } } as GiftOrder;
  assert.equal(giftProgress(waiting).stage, 'needs_attention');
  const odd = { ...order, payment_status: 'something_new', fulfillment_status: 'pending' } as GiftOrder;
  assert.equal(giftProgress(odd).stage, 'unknown');
});
