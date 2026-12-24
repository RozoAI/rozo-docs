import type {
  CatalogDetail, GiftOrder, GiftQuote, HttpMethod, HttpResponse, Payment, TokenRef,
  TransferQuote, TransferRequest, Transport,
} from './types.ts';

export const PAYMENT_API = 'https://intentapiv4.rozo.ai/functions/v1/payment-api';
export const GIFT_API = 'https://apiserver.mpprouter.dev';
export const STELLAR_CHAIN_ID = '1500';

/**
 * Two separate credentials. They are never interchangeable:
 * - ordersKey: an Orders-scope API key of your app, sent as `X-API-Key` to the
 *   payment API only (Bridge & Wallet transfers).
 * - buyerBearer: a buyer credential, sent as `Authorization: Bearer` to the
 *   gift purchase API only.
 * Read both from your server environment. Never log them.
 */
export interface BuyerCredentials {
  ordersKey?: string;
  buyerBearer?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly body: unknown;
  constructor(status: number, code: string, body: unknown) {
    super(`HTTP ${status}: ${code}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

/** A failure with no HTTP answer. The outcome of the request is unknown. */
export class TransportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TransportError';
  }
}

function errorCode(json: unknown): string {
  const body = (json ?? {}) as { error?: unknown; code?: unknown; data?: { errorCode?: unknown } };
  if (typeof body.data?.errorCode === 'string') return body.data.errorCode;
  if (typeof body.error === 'string') return body.error; // gift purchase API
  const nested = body.error as { code?: unknown } | undefined;
  if (typeof nested?.code === 'string') return nested.code; // payment API
  if (typeof body.code === 'string') return body.code;
  return 'request_failed';
}

export class BuyerClient {
  readonly #transport: Transport;
  readonly #credentials: BuyerCredentials;

  constructor(transport: Transport, credentials: BuyerCredentials) {
    this.#transport = transport;
    this.#credentials = credentials;
  }

  async #send(request: Parameters<Transport>[0]): Promise<HttpResponse> {
    let response: HttpResponse;
    try {
      response = await this.#transport(request);
    } catch (cause) {
      throw new TransportError(cause instanceof Error ? cause.message : 'transport failed');
    }
    if (response.status < 200 || response.status >= 300) {
      throw new ApiError(response.status, errorCode(response.json), response.json);
    }
    return response;
  }

  async #payment<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
    const key = this.#credentials.ordersKey;
    if (!key) throw new Error('An Orders API key is required for the payment API.');
    const response = await this.#send({
      method,
      url: `${PAYMENT_API}${path}`,
      headers: { 'Content-Type': 'application/json', 'X-API-Key': key },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return response.json as T;
  }

  async #gift<T>(method: HttpMethod, path: string, body?: unknown, idempotencyKey?: string): Promise<T> {
    const bearer = this.#credentials.buyerBearer;
    if (!bearer) throw new Error('A buyer credential is required for the gift purchase API.');
    const response = await this.#send({
      method,
      url: `${GIFT_API}${path}`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearer}`,
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    return response.json as T;
  }

  // ---- Bridge & Wallet ----

  /** Preview only. Creates nothing and does not lock a price. */
  quoteTransfer(request: TransferRequest): Promise<TransferQuote> {
    return this.#payment('POST', '/payments?dryrun=true', request);
  }

  /** Creates a payable order. Call once per `orderId`, after the user confirmed. */
  createTransfer(request: TransferRequest & { orderId: string }): Promise<Payment> {
    return this.#payment('POST', '/payments', request);
  }

  getPayment(paymentId: string): Promise<Payment> {
    return this.#payment('GET', `/payments/${encodeURIComponent(paymentId)}`);
  }

  /** Recovery read after an uncertain create. */
  lookupPayment(appId: string, orderId: string): Promise<Payment> {
    return this.#payment('GET', `/payments/order/${encodeURIComponent(appId)}/${encodeURIComponent(orderId)}`);
  }

  // ---- Gift cards ----

  getProduct(productId: string): Promise<CatalogDetail> {
    return this.#gift('GET', `/v1/catalog/${encodeURIComponent(productId)}`);
  }

  quoteGiftCard(input: { product_id: string; package_id: string; source: TokenRef }): Promise<GiftQuote> {
    return this.#gift('POST', '/v1/quotes', input);
  }

  /** Confirms a payable quote. One order per buyer and quote. */
  createGiftOrder(quoteId: string, idempotencyKey: string): Promise<GiftOrder> {
    return this.#gift('POST', '/v1/orders',
      { quote_id: quoteId, payment_method: 'wallet', delivery: { channel: 'chat' } }, idempotencyKey);
  }

  getGiftOrder(orderId: string): Promise<GiftOrder> {
    return this.#gift('GET', `/v1/orders/${encodeURIComponent(orderId)}`);
  }
}
