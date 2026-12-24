// An in-memory stand-in for the two services, for the offline example and its
// tests. Nothing here opens a network connection. Addresses, memos, amounts,
// fees, validity windows and ids are made up; only paths, headers, field names
// and status values follow the published references.

import { GIFT_API, PAYMENT_API } from './client.ts';
import type { GiftOrder, GiftQuote, HttpRequest, HttpResponse, Payment, Transport } from './types.ts';

export const MOCK_ORDERS_KEY = 'offline-mock-orders-key';
export const MOCK_BUYER_BEARER = 'offline-mock-buyer-credential';
export const MOCK_APP_ID = 'wallet_offline_mock';
export const MOCK_PRODUCT_ID = 'example-brand-us';
export const MOCK_PACKAGE_ID = 'example-brand-us<&>25';
/** Right shape, invalid checksum: no wallet will send to it. */
export const MOCK_STELLAR_ADDRESS = `G${'EXAMPLEONLYDONOTSENDFUNDS'.padEnd(55, 'X')}`;

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const reply = (status: number, json: unknown): HttpResponse => ({ status, json });
const paymentError = (status: number, code: string) => reply(status, { error: { code, message: code }, requestId: uuid(999) });
const giftError = (status: number, error: string, extra: object = {}) => reply(status, { error, ...extra });

export class MockServer {
  /** Every request the example sent, for assertions. */
  readonly requests: HttpRequest[] = [];
  #nowMs: number;
  #dropNext = false;
  #seq = 0;
  readonly #payments = new Map<string, Payment>();
  readonly #quotes = new Map<string, GiftQuote>();
  readonly #orders = new Map<string, GiftOrder>();
  readonly #orderByQuote = new Map<string, string>();
  readonly #bodyByKey = new Map<string, string>();

  constructor(startIso = '2030-01-01T12:00:00.000Z') {
    this.#nowMs = Date.parse(startIso);
  }

  readonly now = (): Date => new Date(this.#nowMs);
  advance(seconds: number): void { this.#nowMs += seconds * 1000; }
  #iso(offsetSeconds: number): string { return new Date(this.#nowMs + offsetSeconds * 1000).toISOString(); }

  /** The next request is processed, then its answer is lost (a timeout after commit). */
  dropNextResponse(): void { this.#dropNext = true; }

  get paymentCount(): number { return this.#payments.size; }
  get giftOrderCount(): number { return this.#orders.size; }

  readonly transport: Transport = async (request) => {
    this.requests.push(request);
    const response = this.#route(request);
    if (this.#dropNext) {
      this.#dropNext = false;
      throw new Error('mock: the response was lost');
    }
    return structuredClone(response);
  };

  // ---- State changes a real payer or the service would cause ----

  setPaymentStatus(paymentId: string, status: Payment['status']): void {
    const payment = this.#payments.get(paymentId);
    if (!payment) throw new Error('mock: unknown payment');
    payment.status = status;
    if (status === 'payment_payout_completed') payment.destination.txHash = `0x${'ab'.repeat(32)}`;
  }

  giftPayinConfirmed(orderId: string): void {
    const order = this.#order(orderId);
    order.payment_status = 'received';
    order.payout = { status: 'started' };
    order.fulfillment_status = 'processing';
    order.next_action = { type: 'wait', poll_after_seconds: 15 };
  }

  giftReadyToClaim(orderId: string): void {
    const order = this.#order(orderId);
    order.payout = { status: 'completed', tx_hash: `0x${'cd'.repeat(32)}` };
    order.supplier_settlement = { status: 'paid' };
    order.fulfillment_status = 'ready_to_claim';
    order.next_action = { type: 'open_owner_claim_page', url: `https://claim.example/claim-pk/${orderId}` };
  }

  giftNeedsReview(orderId: string): void {
    const order = this.#order(orderId);
    order.fulfillment_status = 'review_required';
    order.next_action = { type: 'contact_support' };
  }

  #order(orderId: string): GiftOrder {
    const order = this.#orders.get(orderId);
    if (!order) throw new Error('mock: unknown order');
    return order;
  }

  // ---- Routing ----

  #route(request: HttpRequest): HttpResponse {
    const body = request.body === undefined ? undefined : JSON.parse(request.body);
    if (request.url.startsWith(`${PAYMENT_API}/`)) return this.#paymentApi(request, request.url.slice(PAYMENT_API.length), body);
    if (request.url.startsWith(`${GIFT_API}/v1/`)) return this.#giftApi(request, request.url.slice(GIFT_API.length), body);
    return reply(404, 'Not found');
  }

  #paymentApi(request: HttpRequest, path: string, body: any): HttpResponse {
    // Only X-API-Key counts here. A Bearer token is not a substitute.
    const key = request.headers['X-API-Key'];
    if (key === undefined) return paymentError(401, 'missing_api_key');
    if (key !== MOCK_ORDERS_KEY) return paymentError(401, 'invalid_api_key');

    if (request.method === 'POST' && (path === '/payments?dryrun=true' || path === '/payments')) {
      const amount = Number(body?.source?.amount);
      if (!(amount > 0) || !body?.destination?.receiverAddress) return paymentError(400, 'invalidRequest');
      const fee = Math.max(0.01, Math.round(amount * 0.001 * 100) / 100);
      const source = { chainId: body.source.chainId, tokenSymbol: body.source.tokenSymbol, amount: amount.toFixed(6) };
      const destination = { chainId: body.destination.chainId, tokenSymbol: body.destination.tokenSymbol, amount: (amount - fee).toFixed(6) };
      if (path !== '/payments') {
        return reply(200, { status: 'dryrun', type: body.type, source: { ...source, fee: fee.toFixed(2) }, destination,
          provider: 'rozo', feeInfo: { feePercentage: '0.1%', minimumFee: '$0.01', provider: 'rozo' } });
      }
      if (typeof body.orderId !== 'string') return paymentError(400, 'invalidRequest');
      if ([...this.#payments.values()].some(item => item.orderId === body.orderId)) return paymentError(409, 'orderIdConflict');
      const id = uuid(++this.#seq);
      const payment: Payment = {
        id, orderId: body.orderId, status: 'payment_unpaid', expiresAt: this.#iso(3600),
        source: { ...source, receiverAddress: MOCK_STELLAR_ADDRESS, receiverMemo: String(4000000 + this.#seq) },
        destination: { ...destination, receiverAddress: body.destination.receiverAddress, txHash: null },
      };
      this.#payments.set(id, payment);
      return reply(201, payment);
    }
    if (request.method === 'GET' && path.startsWith('/payments/order/')) {
      const [appId, orderId] = path.slice('/payments/order/'.length).split('/').map(decodeURIComponent);
      const found = appId === MOCK_APP_ID && [...this.#payments.values()].find((item) => item.orderId === orderId);
      return found ? reply(200, found) : paymentError(404, 'paymentNotFound');
    }
    if (request.method === 'GET' && path.startsWith('/payments/')) {
      const found = this.#payments.get(decodeURIComponent(path.slice('/payments/'.length)));
      return found ? reply(200, found) : paymentError(404, 'paymentNotFound');
    }
    return paymentError(404, 'notFound');
  }

  #giftApi(request: HttpRequest, path: string, body: any): HttpResponse {
    // Only the buyer credential counts here. An X-API-Key is not a substitute.
    if (request.headers.Authorization !== `Bearer ${MOCK_BUYER_BEARER}`) return giftError(401, 'UNAUTHENTICATED');

    if (request.method === 'GET' && path === `/v1/catalog/${encodeURIComponent(MOCK_PRODUCT_ID)}`) {
      return reply(200, {
        product_id: MOCK_PRODUCT_ID, brand: 'Example Brand', category: 'gift_card', country: 'US', face_currency: 'USD',
        inventory_status: 'available', purchase_status: 'buyable', observed_at: this.#iso(0),
        packages: [{ package_id: MOCK_PACKAGE_ID, face_amount: '25' }, { package_id: 'example-brand-us<&>50', face_amount: '50' }],
        purchase_schema: { type: 'object', required: ['product_id', 'package_id', 'source'] },
      });
    }
    if (request.method === 'POST' && path === '/v1/quotes') {
      if (body?.product_id !== MOCK_PRODUCT_ID) return giftError(404, 'NOT_FOUND');
      const face = /<&>(\d+)$/.exec(String(body.package_id))?.[1];
      if (face !== '25' && face !== '50') return giftError(422, 'INPUT_REQUIRED', { fields: ['package_id'] });
      if (body.source?.chainId !== '1500' || body.source?.tokenSymbol !== 'USDC') return giftError(422, 'UNSUPPORTED_SOURCE');
      const quote: GiftQuote = {
        quote_id: uuid(++this.#seq), status: 'payable', product_id: MOCK_PRODUCT_ID, package_id: body.package_id,
        face: { amount: face, currency: 'USD' }, service_fee: { amount: '0', currency: 'USDC' },
        total: { amount: `${face}.5`, currency: 'USDC' }, source: body.source, expires_at: this.#iso(600),
      };
      this.#quotes.set(quote.quote_id as string, quote);
      return reply(200, quote);
    }
    if (request.method === 'POST' && path === '/v1/orders') {
      const key = request.headers['Idempotency-Key'];
      if (!key || !/^[A-Za-z0-9_-]{8,128}$/.test(key)) return giftError(422, 'INPUT_REQUIRED', { fields: ['Idempotency-Key'] });
      const seen = this.#bodyByKey.get(key);
      if (seen !== undefined && seen !== request.body) return giftError(409, 'IDEMPOTENCY_CONFLICT');
      const quote = this.#quotes.get(body?.quote_id);
      if (!quote) return giftError(404, 'NOT_FOUND');
      const existing = this.#orderByQuote.get(body.quote_id);
      if (existing) return reply(200, this.#orders.get(existing));
      if (Date.parse(quote.expires_at) <= this.#nowMs) return giftError(409, 'REQUOTE_REQUIRED', { reason: 'quote_expired' });
      const orderId = uuid(++this.#seq);
      const order: GiftOrder = {
        order_id: orderId, product_id: quote.product_id, face: quote.face, total: quote.total,
        payment_status: 'awaiting_funds', payout: { status: 'none' }, supplier_settlement: { status: 'none' },
        fulfillment_status: 'pending',
        next_action: { type: 'pay', pay_by: this.#iso(1800), payment: {
          rozoPaymentId: uuid(++this.#seq), chainId: '1500', tokenSymbol: 'USDC',
          amount: (Number(quote.total.amount) + 0.05).toFixed(2), receiverAddress: MOCK_STELLAR_ADDRESS,
          memo: String(4000000 + this.#seq),
        } },
      };
      this.#bodyByKey.set(key, request.body as string);
      this.#orders.set(orderId, order);
      this.#orderByQuote.set(body.quote_id, orderId);
      return reply(201, order);
    }
    if (request.method === 'GET' && path.startsWith('/v1/orders/')) {
      const found = this.#orders.get(decodeURIComponent(path.slice('/v1/orders/'.length)));
      return found ? reply(200, found) : giftError(404, 'NOT_FOUND');
    }
    return giftError(404, 'NOT_FOUND');
  }
}
