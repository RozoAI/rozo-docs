// Shapes used by the offline Buyer API example. They follow the published
// references (docs/openapi-payment-v2.1.0.yaml and the gift purchase paths in
// https://apiserver.mpprouter.dev/openapi.json) and list only the fields this
// example reads. The live response is the authority for everything else.

export type HttpMethod = 'GET' | 'POST';

export interface HttpRequest {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: string;
}

export interface HttpResponse {
  status: number;
  json: unknown;
}

/** Injected so the example and its tests never open a network connection. */
export type Transport = (request: HttpRequest) => Promise<HttpResponse>;

export interface Money {
  amount: string;
  currency: string;
}

export interface TokenRef {
  chainId: string;
  tokenSymbol: string;
}

// ---- Bridge & Wallet (payment-api, Orders key) ----

export interface TransferRequest {
  type: 'exactIn' | 'exactOut';
  display?: { title: string; currency: string };
  source: TokenRef & { amount?: string };
  destination: TokenRef & { amount?: string; receiverAddress: string };
  orderId?: string;
}

export interface TransferQuote {
  status: 'dryrun';
  paymentOption?: { available: boolean };
  source: TokenRef & { amount: string; fee?: string };
  destination: TokenRef & { amount: string };
  feeInfo?: { feePercentage?: string; minimumFee?: string; provider?: string };
}

export type PaymentStatus =
  | 'payment_unpaid'
  | 'payment_started'
  | 'payment_payin_completed'
  | 'payment_payout_started'
  | 'payment_payout_completed'
  | 'payment_completed'
  | 'payment_bounced'
  | 'payment_expired'
  | 'payment_refunded';

export interface Payment {
  id: string;
  orderId?: string;
  status: PaymentStatus | string;
  expiresAt?: string | null;
  source: TokenRef & {
    amount: string;
    receiverAddress?: string | null;
    receiverMemo?: string | null;
    stellarPayin?: { mode: string; proofVersion?: number; status: string; expiresAt?: string };
  };
  destination: TokenRef & { amount?: string; receiverAddress?: string; txHash?: string | null };
}

// ---- Gift cards (gift purchase API, Buyer Bearer) ----

export interface CatalogDetail {
  product_id: string;
  brand: string;
  country: string;
  face_currency: string;
  inventory_status: 'available' | 'sold_out' | 'unknown';
  purchase_status: string;
  packages: { package_id: string; face_amount: string }[];
}

export interface GiftQuote {
  quote_id: string | null;
  status: 'payable' | 'indicative';
  reason?: string;
  product_id: string;
  package_id: string | null;
  face: Money;
  service_fee: Money;
  total: Money;
  source: TokenRef;
  expires_at: string;
}

export type GiftNextAction =
  | {
      type: 'pay';
      pay_by: string;
      payment: {
        rozoPaymentId: string;
        chainId: string;
        tokenSymbol: string;
        amount: string;
        receiverAddress: string;
        memo?: string;
      };
    }
  | { type: 'open_owner_claim_page'; url: string }
  | { type: 'claim_with_guest_session' | 'wait' | 'requote' | 'contact_support' | 'none'; poll_after_seconds?: number };

export interface GiftOrder {
  payment_detected?: boolean;
  order_id: string;
  product_id: string;
  face: Money;
  total: Money;
  payment_status: 'awaiting_funds' | 'received' | 'review_required' | 'expired' | string;
  payout: { status: 'none' | 'started' | 'completed' | string; tx_hash?: string };
  supplier_settlement: { status: 'none' | 'paying' | 'paid' | 'unknown' | string };
  fulfillment_status: 'pending' | 'processing' | 'ready_to_claim' | 'completed' | 'review_required' | string;
  next_action: GiftNextAction;
}
