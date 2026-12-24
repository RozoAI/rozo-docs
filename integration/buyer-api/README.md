---
description: >-
  Quote, confirm, create and track purchases for your users: wallet transfers,
  hosted invoices and gift cards, paid with Stellar USDC.
icon: cart-shopping
---

# Buyer API Quick Start

This guide is for an app or agent that buys on behalf of a user: it shows a price, gets the user's confirmation, creates an order, lets the user pay with **USDC on Stellar** and then follows the order until the purchase has arrived.

Rozo does not have one universal purchase endpoint. Each capability has its own service, its own credential and its own definition of "done". Check the [endpoint index](endpoint-index.md) before you build: it states which capabilities are open to third-party buyers today and which are not.

| You want to | Service | Credential |
| --- | --- | --- |
| Move USDC to an address you choose, cross-chain | Bridge & Wallet API | **Orders key** in `X-API-Key` |
| Pay a supported hosted invoice for a user | Checkout HTTP API | None; limited per IP address |
| Buy a gift card | Gift purchase API | **Buyer Bearer** in `Authorization` |
| Call a paid API per request | MPP Router | The payer's Stellar wallet signature |

Mobile airtime and travel eSIMs have no public purchase API. See the [endpoint index](endpoint-index.md#not-available-as-a-public-api).

## Who is chatting? Which session is this? (Proposed)

> **Design preview.** The example shows how an app can distinguish a buyer from a session. The identifiers are illustrative. Do not send a login cookie or session token to the Buyer API.

![A chat about a gift card. The header points to session_id sess_42, and Alex’s avatar points to user_id user_123.](buyer-routing.png)

Alex can come back tomorrow with the same `user_id` and a different `session_id`. Keep the session ID inside your app. To route updates to a particular thread, your app can supply an optional `conversation_id` under the proposed design. These fields are not live purchase parameters.

| Field | Required in the proposal? | Purpose |
| --- | --- | --- |
| `user_id` | Yes | Identifies the buyer within your app. Keep it stable across chats. |
| `conversation_id` | No | Tells your app which of that buyer’s conversations should receive order updates. |

For example, the same buyer can place orders in two chats. In this proposal your backend would receive a status webhook and route it to the matching chat. For current gift purchases, poll the order endpoint. If you omit `conversation_id`, use `user_id` and the order ID to choose a private destination. Do not guess the most recent chat.

Keep `session_id` internal. Neither identifier grants access to a gift card. Verify the buyer before revealing a code.

## Two credentials, never interchangeable

| | Orders key | Buyer Bearer |
| --- | --- | --- |
| Header | `X-API-Key: <key>` | `Authorization: Bearer <credential>` |
| Accepted by | `https://intentapiv4.rozo.ai/functions/v1/payment-api` | The gift purchase paths on `https://apiserver.mpprouter.dev` (`/v1/catalog`, `/v1/quotes`, `/v1/orders`) |
| Identifies | Your app | One buyer |
| Where you get it | [partners.rozo.ai](https://partners.rozo.ai), **Settings → API Keys**, scope **Orders**. See [API keys](../api-doc/merchant-api-keys.md) | Issued to a verified buyer session. Limited access; see [Gift cards](#gift-cards) |
| Can do | Quote, create and read your app's payment orders | Read the catalog, quote, create and read that buyer's gift card orders |
| Cannot do | Anything on the gift purchase API | Anything on the payment API. It also cannot reveal a card |

Neither service accepts the other's credential: the gift purchase API answers `401 UNAUTHENTICATED` to an Orders key, and the payment API rejects a request that carries only a Buyer Bearer. Keep both on your server. Never place either in browser code, a mobile app, a prompt or a URL.

An **Admin** key adds merchant statistics to the Orders scope. A buyer integration does not need one.

## The flow, in every service

1. **Quote.** Read-only. Nothing is created and no funds move.
2. **Confirm.** Show the user the item, the total, the fee, the payment asset and how long the price holds. Continue only on an explicit yes for that summary.
3. **Create.** One order per confirmation. If the answer is lost, read the order back. Do not create a second one.
4. **Pay.** The user's wallet sends the exact amount in the created order, once. Your backend does not need the user's key.
5. **Track.** Poll the order (or use webhooks where offered) until it reaches a final state.

A quote that expired while the user was deciding is not a confirmation. Quote again and ask again.

## Paying with Stellar USDC

* Chain ID `"1500"`, token `USDC`. The payer needs a USDC trustline and enough XLM for the network fee.
* Take the address, the amount and the memo **only from the created order**. Never from a quote, an example or an earlier order.
* A shared receiving address comes with a memo. Send it as a **text memo** (`MEMO_TEXT`) exactly as returned, even when it looks numeric. A payment without it cannot be matched automatically.
* A single-use address has no memo. On the payment API it is identified by `source.stellarPayin.mode = "dedicated_address"` with `status = "ready"`, and is enabled per app. A missing memo alone never means "no memo needed". See [Stellar USDC without a source memo](../api-doc/stellar-usdc-no-memo.md).
* Pay before the order's expiry, with a margin. After it, do not use the address.

## Wallet transfer (Bridge & Wallet API) <a href="#wallet-transfer" id="wallet-transfer"></a>

Base URL `https://intentapiv4.rozo.ai/functions/v1/payment-api`, Wallet app, Orders key.

**Quote.** `POST /payments?dryrun=true`

```json
{
  "type": "exactIn",
  "display": { "title": "Wallet transfer", "currency": "USD" },
  "source": { "chainId": "1500", "tokenSymbol": "USDC", "amount": "10.00" },
  "destination": { "chainId": "8453", "tokenSymbol": "USDC", "receiverAddress": "<recipient address>" }
}
```

The answer has `status: "dryrun"`, `source.amount`, `source.fee`, `destination.amount` and `feeInfo`. It does not lock a price. See [Get Fees](../api-doc/api-for-advanced-used/get-fees.md).

**Create.** After the user confirmed, send the same body to `POST /payments` with your own unique `orderId`. Read the payment instructions from `source` of the response: `receiverAddress`, `amount`, `receiverMemo` and the order's `expiresAt`.

**If the create answer is lost.** Read `GET /payments/order/{appId}/{orderId}` with the same `orderId`. Do not create again and do not pay until the order is read back. The API does not promise deduplication by `orderId`.

**Track.** `GET /payments/{id}`, or [webhooks](../api-doc/api-for-advanced-used/webhook.md).

| Raw `status` | Paid? | Arrived? | Show the user |
| --- | --- | --- | --- |
| `payment_unpaid` | No | No | Waiting for payment |
| `payment_started` | Seen, not confirmed | No | Payment detected |
| `payment_payin_completed`, `payment_payout_started` | **Yes** | **No** | Payment received, sending to the recipient |
| `payment_payout_completed` (or `payment_completed` for a direct payment) | Yes | **Yes** | Delivered. Reconcile `destination.amount` and `destination.txHash` |
| `payment_expired` | No | No | Expired. Check the wallet before creating a new order |
| `payment_bounced`, `payment_refunded` | See order | No | Needs attention. Do not pay again |

Do not use `merchantStatus` as proof of arrival. The complete walkthrough is the [Wallet API Quick Start](../api-doc/api-quick-start.md).

## Hosted invoice (Checkout HTTP API) <a href="#hosted-invoice" id="hosted-invoice"></a>

For a user who holds a payment link from a supported service. No API key; order creation is limited per IP address.

1. `POST https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/quote-invoice` with `{"url": "<payment link>"}` returns `original`, `serviceFee`, `callerPays`, the accepted `supportedSources` and a short-lived `quoteReceipt`.
2. After the user confirmed `callerPays`, `POST .../create-invoice` with the link, `"source": {"chainId": "1500", "tokenSymbol": "USDC"}` and the `quoteReceipt`. It returns `rozoPaymentId`. Creating is idempotent per link while the order is unpaid.
3. Read the deposit instructions from `GET https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/{rozoPaymentId}` and check the [pre-payment requirements](../../products/checkout/bulk-and-agents.md). A reused payment may specify a different asset or chain. Check the actual chain, token, amount, memo and both expiry times. Check invoice status before sending. Stop if funds have been detected, either record is no longer payable, or there is too little time. If the price changes, ask the user to confirm again. Only then pay the exact order amount using its destination and memo instructions.
4. Poll `GET .../invoice-status?rozo_payment_id={rozoPaymentId}`. The invoice is paid only when the invoice provider itself reports it settled. `payment_completed` on the payment record alone is the transfer leg, not the invoice.

Rozo cannot see the balance inside the merchant's own account. Tell the user to confirm the credit there. Every safety check, error code and limit is in [Bulk Purchases and Agents](../../products/checkout/bulk-and-agents.md).

## Gift cards (Gift purchase API) <a href="#gift-cards" id="gift-cards"></a>

Base URL `https://apiserver.mpprouter.dev`. Machine-readable reference: the `/v1/catalog`, `/v1/quotes`, `/v1/orders` and `/v1/buyer/delegations` paths of [`/openapi.json`](https://apiserver.mpprouter.dev/openapi.json).

**Access is limited.** Every path, the catalog included, answers `401 UNAUTHENTICATED` without a buyer credential (checked 2026-12-24). A Buyer Bearer is one of:

* a per-request signed token from a verified Rozo web session. This is what [Rozo chat](https://rozo.ai/chat) uses;
* a revocable delegation credential, `gb_live_…`, that a verified buyer creates for a CLI or agent. Scopes: `catalog`, `quote`, `order:create`, `order:read`. Default lifetime 30 days, at most 90. A buyer can hold at most 5 active ones.

There is no self-serve sign-up that gives a third-party backend its own buyer credential. [Contact Rozo](../../contact/contact-us/README.md) before planning a launch on this API. Orders, limits and the card itself belong to the buyer that the credential identifies, not to your app.

**Find a product.** `GET /v1/catalog?country=US&q=<brand>` then `GET /v1/catalog/{product_id}`. The detail lists `packages` (fixed face values), an optional `range` for custom amounts, and `purchase_status`. Only `buyable` products can be ordered.

**Quote.** `POST /v1/quotes`

```json
{
  "product_id": "<product_id>",
  "package_id": "<package_id from the product detail>",
  "source": { "chainId": "1500", "tokenSymbol": "USDC" }
}
```

A quote with `status: "payable"` has a `quote_id`, `face`, `service_fee`, `total` and `expires_at`. A quote with `status: "indicative"` is a price display only: it has a `reason` and cannot be ordered.

**Confirm.** Show `face`, `service_fee`, `total` and `expires_at`. `total` is what the order settles. The network and bridging cost of the paying side is added to the amount on the order, so tell the user that the amount to send is shown on the next step.

**Create.** `POST /v1/orders` with header `Idempotency-Key` (8 to 128 characters of `A-Z a-z 0-9 _ -`):

```json
{ "quote_id": "<quote_id>", "payment_method": "wallet", "delivery": { "channel": "chat" } }
```

There is one order per buyer and quote. A retry of the same body returns the original order with HTTP 200. `409 REQUOTE_REQUIRED` means the quote can no longer be ordered: quote again and confirm again. `503 PURCHASE_PAUSED` means new purchases are paused; existing orders keep working.

**Pay.** While `next_action.type` is `"pay"`, send `next_action.payment.amount` of USDC on Stellar to `next_action.payment.receiverAddress`, with `next_action.payment.memo` as a text memo when present, before `next_action.pay_by`. Show the user this amount before they sign: it is the final figure.

**Track.** `GET /v1/orders/{order_id}` reports four stages separately.

| Field | Values | Meaning |
| --- | --- | --- |
| `payment_status` | `awaiting_funds`, `received`, `review_required`, `expired` | Has the user's payment been confirmed |
| `payout.status` | `none`, `started`, `completed` | Has the payment been forwarded for the purchase |
| `supplier_settlement.status` | `none`, `paying`, `paid`, `unknown` | Has the card been paid for |
| `fulfillment_status` | `pending`, `processing`, `ready_to_claim`, `completed`, `review_required` | Is the card ready |

`payment_status: "received"` means the money arrived. It does not mean the card exists. Show "paid, preparing your card" until `fulfillment_status` is `ready_to_claim`. On `review_required`, or `next_action.type = "contact_support"`, stop and send the user to support with the `order_id`. Never ask for a second payment.

### Claiming the card <a href="#claiming-the-card" id="claiming-the-card"></a>

An order read never contains the card code, PIN or redemption link.

When `fulfillment_status` is `ready_to_claim`, `next_action` is `{"type": "open_owner_claim_page", "url": "…"}`. Open that URL in the **owner's** browser. The owner proves ownership there with their passkey, and the page reveals the card once.

* A delegation credential cannot claim. Your backend never sees the card.
* `claim_with_guest_session` appears only for a purchase made as a guest in Rozo chat, and works only in that same browser session.
* A payment wallet address or an order number alone does not unlock a card.

## Paid API calls (MPP Router)

Not an order flow. The agent calls a route from the [live catalog](https://apiserver.mpprouter.dev/v1/services/catalog), receives `402 Payment Required`, signs the challenge with a Stellar wallet holding USDC and repeats the request. Stellar mainnet only. Read each route's `payment_status` (`verified`, `available` or `unavailable`) before relying on it. Start at [Agentic Payments with MPP Router](../../products/intent-based-payment-transfer/agentic-payments-mpprouter.md).

## Try it offline

The [offline TypeScript example](offline-example.md) runs the wallet transfer and the gift card flow against an in-memory mock, with tests for every rule on this page. It needs no key and sends nothing.

## Before you go live

* A Wallet app and an Orders key from [partners.rozo.ai](https://partners.rozo.ai), with the routes you need confirmed by a real quote.
* For gift cards: written confirmation from Rozo of how your users obtain a buyer credential and how they claim.
* A stable order reference of your own for every create, stored before the request is sent.
* Screens for "paid, not yet delivered", "needs attention" and "expired" in addition to success.
* A support path that carries the order ID and transaction hash, and never a credential.
