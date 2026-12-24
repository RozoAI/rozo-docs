---
description: >-
  Every public URL a buyer integration can use, its credential, and which
  capabilities are not open as an API.
---

# Endpoint Index and Access

Checked read-only against production on 2026-12-24. "Open" means a third party can use it today with the credential shown. The linked reference and the live response are the authority; this page is a map.

## Hosts

| Host | What it serves |
| --- | --- |
| `https://intentapiv4.rozo.ai/functions/v1/payment-api` | Payment orders: quote, create, read |
| `https://apiserver.mpprouter.dev` | Hosted-invoice checkout, the gift purchase API and the MPP Router |
| `https://mcp.rozo.ai/mcp` | MCP server (streamable HTTP) for hosted invoices and Stellar wallet funding |
| `https://partners.rozo.ai` | Portal: apps, API keys, webhooks |

Web pages for people, not for API calls: [rozo.ai/bridge](https://rozo.ai/bridge), [rozo.ai/chat](https://rozo.ai/chat), [checkout.rozo.ai](https://checkout.rozo.ai) and its [service directory](https://checkout.rozo.ai/services).

## Bridge & Wallet: open

Credential: Wallet app **Orders key** in `X-API-Key`. Reference: [Bridge & Wallet API](../api-doc/bridge-api.md), [OpenAPI](https://raw.githubusercontent.com/RozoAI/rozo-docs/main/docs/openapi-payment-v2.1.0.yaml).

| Method and path (under `/payment-api`) | Purpose | Credential |
| --- | --- | --- |
| `GET /payments/supported?provider=auto` | Chains, tokens and the indicative rate card | None |
| `POST /payments?dryrun=true` | Quote. Creates nothing | Orders key |
| `POST /payments` | Create an order | Orders key |
| `GET /payments/{paymentId}` | Read an order | Orders key of the same app |
| `GET /payments/order/{appId}/{orderId}` | Read by your own reference, after an uncertain create | Orders key of the same app |

Permissions: the key acts for one app. A Wallet app may name a recipient per request; a Merchant app pays its configured wallet and rejects a caller-chosen destination. Beta and dedicated routes are enabled per app. Webhooks are configured in the portal; see [Webhook](../api-doc/api-for-advanced-used/webhook.md).

## Hosted invoices (bills): open

Credential: none. Order creation is rate limited per IP address. Reference: [Bulk Purchases and Agents](../../products/checkout/bulk-and-agents.md).

| Method and path | Purpose |
| --- | --- |
| `POST https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/quote-invoice` | Quote a payment link. Read-only |
| `POST https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/create-invoice` | Create or reuse the order for that link |
| `GET https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/{rozoPaymentId}` | Deposit instructions and transfer status |
| `GET https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/invoice-status?rozo_payment_id=…` | Whether the invoice itself is paid |

Scope: the link families and services listed in the [service directory](https://checkout.rozo.ai/services) ([JSON](https://checkout.rozo.ai/services.json)). Some payment methods there are web only. A bill that has no supported hosted payment link cannot be paid through this API. The same flow is available as MCP tools and as a CLI; see [ROZO Checkout](../../products/checkout/README.md).

## Gift cards: limited access

Credential: **Buyer Bearer** in `Authorization`. Without it every path below answers `401 UNAUTHENTICATED`. Reference: [`/openapi.json`](https://apiserver.mpprouter.dev/openapi.json) on the same host, and the [quick start](README.md#gift-cards).

| Method and path (on `https://apiserver.mpprouter.dev`) | Purpose | Delegation scope |
| --- | --- | --- |
| `GET /v1/catalog` | Search products by `country`, `q` | `catalog` |
| `GET /v1/catalog/{product_id}` | Packages, optional custom range, purchase status | `catalog` |
| `POST /v1/quotes` | Price one package or face amount for one payment source | `quote` |
| `POST /v1/orders` (header `Idempotency-Key`) | Confirm a payable quote | `order:create` |
| `GET /v1/orders`, `GET /v1/orders/{order_id}` | The buyer's own orders. Another buyer's order answers 404 | `order:read` |
| `POST /v1/orders/{order_id}/claim/challenge`, `POST /v1/orders/{order_id}/claim` | Passkey reveal. Owner claim page only | Not delegable |
| `POST /v1/orders/{order_id}/guest-claim`, `POST /v1/orders/{order_id}/guest-claim/ack` | Reveal to a guest owner. Original browser session only | Not delegable |
| `POST`, `GET /v1/buyer/delegations`, `DELETE /v1/buyer/delegations/{delegation_id}` | Manage delegation credentials. Verified web session only | Not delegable |

Permissions: a delegation credential acts for the single buyer who created it and can never claim a card, bind a wallet or create further credentials. A revoked or expired credential answers 401. Honour `Retry-After` on 429. The catalog shows approved products only, and inventory and purchase status change; quote before you promise anything.

## Paid API calls (MPP Router): open

Credential: none issued by Rozo. Each request is paid by a signature from the caller's Stellar wallet. Reference: [Agentic Payments with MPP Router](../../products/intent-based-payment-transfer/agentic-payments-mpprouter.md).

| Method and path (on `https://apiserver.mpprouter.dev`) | Purpose |
| --- | --- |
| `GET /v1/services/catalog` | Live list of routes with price, `status` and `payment_status` |
| `GET /openapi.json` | OpenAPI document |
| `GET /health` | Service status |
| The `public_path` of a catalog entry | The paid call itself: `402` challenge, sign, repeat |

Stellar mainnet and USDC only. `payment_status: "verified"` means Rozo completed a paid call on that route; `available` means payable but not verified by Rozo; `unavailable` means do not call. A listed service is not a partnership or an endorsement.

## Not available as a public API <a href="#not-available-as-a-public-api" id="not-available-as-a-public-api"></a>

| Capability | Status | What to do instead |
| --- | --- | --- |
| Mobile airtime top-up | Sold to people in [Rozo chat](https://rozo.ai/chat) for selected countries and networks. There is no public HTTP API, MCP tool or SDK for a third-party buyer | Send the user to Rozo chat, or [contact Rozo](../../contact/contact-us/README.md) about access |
| Travel eSIM | Not offered as a Rozo purchase API. eSIM products are excluded from the gift card catalog | No integration path today |
| Revealing a gift card from a backend | Not possible by design. See [Claiming the card](README.md#claiming-the-card) | Open the claim URL for the owner |
| A test environment for these flows | The documented [testnet](../../testnet/README.md) covers one Base Sepolia to Stellar transfer only | Use the [offline example](offline-example.md) for flow logic, then small mainnet orders you are authorised to place |

Paths that are not listed on this page or in a linked reference are internal. They can change or disappear without notice, and reaching one is not permission to use it.
