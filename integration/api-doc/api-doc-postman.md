# API Doc (POSTMAN)

## Overview

For opt-in dedicated-address Stellar USDC pay-in on Bridge and wallet apps, see [Stellar USDC without a source memo](stellar-usdc-no-memo.md) and its [standalone Apidog import](https://raw.githubusercontent.com/RozoAI/rozo-docs/main/docs/openapi-stellar-usdc-no-memo.yaml).

**Current version**

* **OpenAPI spec (v2.1.0, OpenAPI 3.1):** [`docs/openapi-payment-v2.1.0.yaml`](https://github.com/RozoAI/rozo-docs/blob/main/docs/openapi-payment-v2.1.0.yaml)
* **Raw download:** [`raw.githubusercontent.com/.../openapi-payment-v2.1.0.yaml`](https://raw.githubusercontent.com/RozoAI/rozo-docs/main/docs/openapi-payment-v2.1.0.yaml)
* **Covers:** quotes, orders and lookups for Merchant and Wallet apps, plus webhooks
* **Revision date:** `2026-12-22` (recorded in `x-revision-date`)

The older [`docs/openapi-v2.0.0.yaml`](https://github.com/RozoAI/rozo-docs/blob/main/docs/openapi-v2.0.0.yaml) stays available for older clients. Use v2.1.0 for new integrations.

## Import into Postman

1. In Postman, select **Import** and paste the raw download link, or choose the downloaded file.
2. Import it as a Postman Collection. If the import settings offer **Parameter generation**, choose **Example** so that requests use the examples from the spec.
3. Check that the collection variable `baseUrl` is `https://intentapiv4.rozo.ai/functions/v1/payment-api`.
4. Protected requests send `X-API-Key` with the value `{{apiKey}}`. Create a variable named `apiKey`, store it as a secret, and set it to your key. Do not share or export a collection that contains your key.
5. Replace every placeholder, such as `YOUR_UNIQUE_ORDER_ID` and `G...YOUR_STELLAR_ADDRESS`, before you send a request.
6. Duplicate the imported `POST /payments` request and rename the two copies:
   * **Quote**: enable `dryrun` and set it to `true`. Use this one while you explore.
   * **Create**: remove `dryrun`. Send it only when you want a real order.
7. For `GET /payments/check` and `GET /payments`, clear the query parameters you do not need. The check request accepts only one lookup mode at a time.

{% hint style="warning" %}
Quote and create use the same request, `POST /payments`. It is a quote only while the query parameter `dryrun` is enabled and set to `true`. An import can set it to `false`. If `dryrun` is `false`, disabled or missing, the request creates a real order.
{% endhint %}

Merchant and Wallet apps use different request bodies. Postman may generate only one of them, so compare the body with the two named examples in the spec.

## Get Your API Key

1. Sign in at [**partners.rozo.ai**](https://partners.rozo.ai).
2. Create or open your app. Its `appId` looks like `merchant_<slug>` or `wallet_<slug>`.
3. Create an API key and choose **Orders** access. The key belongs to that app.
4. Configure your **webhook URL** if you want webhooks.
5. Send the key from your server in the `X-API-Key` header:

```
X-API-Key: YOUR_ORDERS_API_KEY
```

The key decides which app a request belongs to. If the request body has a different `appId`, the key's app is used.

**Key errors**

| Response | Meaning |
| --- | --- |
| `400 missing_api_key` | Quote or create was called without a key. |
| `400 invalid_api_key` | The key is unknown, revoked or expired. |
| `401 unauthorized` | `GET /payments` was called without a key. |
| `403 insufficient_scope` | The key does not have the required access. |
| `403 email_not_verified` | Verify the account email before you quote or create. |

## Operations

Send the key on every operation marked **Yes**. All paths use this base URL:

```
https://intentapiv4.rozo.ai/functions/v1/payment-api
```

| Method | Path | Key | Purpose |
| --- | --- | --- | --- |
| GET | `/payments/supported` | No | List supported chains and tokens. |
| POST | `/payments?dryrun=true` | Yes | Quote. Creates no order and returns no deposit address. |
| POST | `/payments` | Yes | Create an order. Does not move funds. |
| GET | `/payments` | Yes | List your orders, newest first. |
| GET | `/payments/{paymentId}` | Yes | Get an order by its ROZO ID. |
| GET | `/payments/order/{appId}/{orderId}` | Yes | Get an order by your own `orderId`. |
| GET | `/payments/check` | No | Find an order by transaction hash, or by deposit address and memo. |
| POST | `/payments/{paymentId}/payin` | Yes | Optional. Report the payer's transaction hash. |

**Merchant or Wallet request**

* **Merchant app:** leave `destination` out. Funds settle to the wallet configured for the app.
* **Wallet app:** set `destination.chainId`, `destination.tokenSymbol` and `destination.receiverAddress` in both the quote and the order.

Save your own unique `orderId` before you create an order. If the create call times out, look the order up by `orderId`. Do not create or pay again.

## Webhooks

ROZO sends a `POST` to your webhook URL for these events:

| Event | Sent when |
| --- | --- |
| `payment_payin_completed` | The incoming payment is confirmed. The payout may still be pending. |
| `payment_payout_completed` | The payout is confirmed on the destination chain. |
| `payment_bounced` | The payment could not be completed as quoted. This is not always final. |

Verify the `X-Rozo-Timestamp` and `X-Rozo-Signature` headers on every request. The signature is `sha256=` followed by the hex HMAC-SHA256 of the timestamp, a dot and the raw body, keyed with your webhook secret. See [Webhook](api-for-advanced-used/webhook.md).

## Interactive API Documentation

For the full interactive reference (try-it-out, request/response samples, schemas), open the Apidog portal:

{% embed url="https://apidoc.rozo.ai/" %}
ROZO Payment API — Apidog
{% endembed %}

[Open API Doc on Apidog →](https://apidoc.rozo.ai/)
