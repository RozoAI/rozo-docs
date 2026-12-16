# Stellar USDC without a source memo

**Availability.** Memo-free pay-in is available through approved entry points, and limits apply:

* **[Bridge page](https://bridge.rozo.ai)**: choose **Pay to address / QR** when the source is Stellar USDC.
* **[Rozo chat](https://rozo.ai/chat)**: when you pay a supported bill with Stellar USDC, the order card normally shows a single-use address with no memo. Follow the card. If it shows a memo, that order uses a shared address and you must enter the memo exactly.
* **API apps**: opt-in per order and enabled per app by ROZO on request. It is not available to merchant-type apps. Contact ROZO to enable it for your app before offering it. Importing the example does not enable the feature.

If a memo-free address is not available, chat can give you a shared address with a memo instead. The API returns an error and never switches by itself. Orders created through the ROZO Checkout MCP server still require the memo. The existing memo flow is unchanged and remains the default for API orders.

For **Pay to address**, a Bridge or third-party wallet can request a single-use Stellar G address for one fixed-amount order. The payer sends the exact amount once, with no memo. The address expires; never reuse it. ROZO prepares the XLM reserve and the official USDC trustline. A classic G wallet or a compatible Soroban C wallet can transfer Stellar USDC to that G address without a memo. The user does not need to fund the address with XLM. After the deposit is verified, the payout follows the ordinary flow and amount rules.

For your existing connected-wallet or shared-address flow, omit `source.stellarPayinMode` and follow the returned instructions, including any source memo. Keep the two flows separate. A dedicated address cannot be reused for top-ups or rotated into a different payment method.

## What changes in the API?

Keep the same backend endpoint, `POST /payments`. To request **Pay to address** for a new order, change only the following field inside the existing request. This is a diff, not a complete request body.

```diff
  "source": {
    "chainId": "1500",
    "tokenSymbol": "USDC",
-   "amount": "10.00"
+   "amount": "10.00",
+   "stellarPayinMode": "dedicated_address"
  }
```

| What to check | Shared Hub with memo | Dedicated address |
| --- | --- | --- |
| Request | Omit `source.stellarPayinMode` | Set it to `dedicated_address` |
| Source address | Shared G address | Unique G address for this order |
| Source memo | Send the exact `source.receiverMemo` | Require `source.receiverMemo` to be null. Omit the memo from the transfer. |
| QR display | Keep the returned memo visible with the address | Show the address only after the readiness checks below. Never encode a placeholder or a memo. |
| Destination memo | Preserve it when required | Preserve it when required |

These partial responses belong to **separate orders**. Never migrate an existing order between modes.

**Shared order**

```json
{
  "orderId": "{{memoOrderId}}",
  "source": {
    "receiverAddress": "{{stellarHubGAddress}}",
    "receiverMemo": "{{stellarHubMemo}}"
  }
}
```

**Dedicated order once the address is ready**. Until then, a pending order has no payable address.

```json
{
  "orderId": "{{orderId}}",
  "source": {
    "receiverAddress": "{{orderSpecificGAddress}}",
    "receiverMemo": null,
    "stellarPayin": {
      "mode": "dedicated_address", "proofVersion": 2,
      "status": "ready", "expiresAt": "2030-01-01T12:00:00Z"
    }
  }
}
```

Keep ordinary route, amount and permission errors in both flows. In dedicated mode also handle address preparation, unavailability and conflicts as listed below. Never turn a failed address request into a second payment.

**QR flow for wallets and bridges.** Request the address only when the user selects this method. While pending, display a preparation message and poll the original payment ID. Before showing a QR, check the order is unpaid and unexpired, `source.stellarPayin.mode` is `dedicated_address`, `proofVersion` is 2, `status` is `ready`, the G address is valid and the source memo is null. Display Stellar, USDC, the amount and expiry beside the QR. Hide the QR on expiry, settlement or conflicting instructions. A ready address is not proof of payment.

A missing memo alone never identifies a dedicated order. Keep existing connected-wallet and Soroban contract-payment integrations on their original flow. Never change the mode of an existing order or reuse its address for another order.

## Import into Apidog

Download the [OpenAPI 3.0 file (collection version 0.3.0)](https://raw.githubusercontent.com/RozoAI/rozo-docs/main/docs/openapi-stellar-usdc-no-memo.yaml) and import it as an OpenAPI file into a private project. It contains create, read by payment ID and recover by order ID. Compare the ordinary Hub request (omit `stellarPayinMode`, use `memoOrderId` and copy the returned memo) with the dedicated request (set `stellarPayinMode`, use a different `orderId` and omit the source memo). Use a mock environment to explore the examples. The server in the file is the production URL. The placeholders are intentionally unusable. Do not run a live create request until ROZO has enabled your app.

Use your backend to call `https://intentapiv4.rozo.ai/functions/v1/payment-api`. Set `Content-Type: application/json` and provide the Orders API key for the same app in `X-API-Key`. Keep the key out of browser code, mobile binaries and exported collections. See [API setup](first-request.md).

## Check the price before creating an order

Use `POST /payments?dryrun=true` with the proposed payment details. A successful fee preview has `status: "dryrun"`, `id: null` and no source address. For a dedicated Stellar request, the response also has `stellarPayinPreview` with `quoteOnly` true and `paymentInstructionsIssued` false. Its other flags do not tell you whether your app is enabled. A price does not confirm that your app has address access, sufficient liquidity or a reserved slot. Never show a QR from a preview.

For example, to quote 3,000 Stellar USDC to Solana USDC, use source chain `1500`, source amount `"3000.00"`, destination chain `900` and the intended Solana recipient. Read the current fee and destination amount from the response. A successful quote can still be followed by a rejected create. Keep the original payment method and show the error instead of automatically switching to a shared address.

## Create one order

Use the [ordinary quote flow](api-quick-start.md) first. Check the app, fee, minimum amount, network, token and recipient. Quotes cannot be used to pay. The dedicated option changes the source instructions only. It cannot unlock a blocked route. For example, Base (`8453`), Solana (`900`) and BNB Chain (`56`) USDC remain subject to the ordinary quote and app permissions. BNB Chain USDC is different from native BNB. Preserve any required **destination** memo or tag and the original case of Solana addresses.

After the user approves, send `POST /payments`. Save a unique `orderId` before the first attempt. This example uses `exactIn`; for `exactOut`, put the requested amount in `destination.amount` instead of `source.amount`. Do not use `anyAmount`, a fixed deposit API or a contract-payment intent for this flow.

```json
{
  "appId": "{{walletAppId}}",
  "orderId": "{{orderId}}",
  "type": "exactIn",
  "display": { "title": "Bridge Stellar USDC", "currency": "USD" },
  "source": {
    "chainId": "1500",
    "tokenSymbol": "USDC",
    "amount": "10.00",
    "stellarPayinMode": "dedicated_address"
  },
  "destination": {
    "chainId": "8453",
    "tokenSymbol": "USDC",
    "receiverAddress": "{{baseRecipient}}"
  }
}
```

Store the returned `id` as the payment ID. Read the order with `GET /payments/{paymentId}`. The snippets below show selected fields only. Amounts and dates are illustrative.

## Decide what the wallet displays

**Preparing.** A successful create response can still have an empty address. Display “Preparing address”, hide the QR code, disable sending and poll the same payment with backoff.

```json
{
  "status": "payment_unpaid",
  "source": {
    "receiverAddress": "",
    "receiverMemo": null,
    "stellarPayin": {
      "mode": "dedicated_address", "proofVersion": 2,
      "status": "pending", "expiresAt": "2030-01-01T12:00:00Z"
    }
  }
}
```

**Ready.** Before displaying or copying the address, recheck all of the following against the saved order.

- The payment ID, app, amount, destination, token and network match. The order is still `payment_unpaid` and the expiry is present and in the future.
- `source.stellarPayin` has `mode = dedicated_address`, `proofVersion = 2` and `status = ready`. An absent version may indicate an older order. Continue tracking existing orders through their original flow.
- `source.receiverAddress` is a valid Stellar G address and `source.receiverMemo` is null.

```json
{
  "status": "payment_unpaid",
  "source": {
    "chainId": "1500", "tokenSymbol": "USDC", "amount": "10.00",
    "receiverAddress": "{{orderSpecificGAddress}}",
    "receiverMemo": null,
    "stellarPayin": {
      "mode": "dedicated_address", "proofVersion": 2,
      "status": "ready", "expiresAt": "2030-01-01T12:00:00Z"
    }
  }
}
```

Show the exact returned `source.amount`, the address and the countdown. Omit the memo entirely. A C wallet should transfer the official Stellar USDC asset to the returned G address. Do not call a separate ROZO payment contract. Once a transfer is submitted, disable duplicate sends and keep tracking the original payment. Never silently switch to a shared address, use a cached address or prepare a second order while the first transfer is uncertain.

## Track settlement and recover failures

| Observation | Wallet action |
| --- | --- |
| Create times out or returns HTTP 409 `orderIdConflict` | Recover with `GET /payments/order/{appId}/{orderId}` using the same app and order ID. Compare the original terms before resuming. A conflict may include the existing order under `data`. |
| HTTP 409 `stellarDedicatedAddressDestinationMismatch` | Recover the original order by order ID. Verify its frozen destination and memo. Do not overwrite them or retry with a different recipient. |
| HTTP 409 `payinModeConflict` | Stop. The existing order uses another method. Never overwrite its payment instructions. |
| HTTP 400 `invalidStellarPayinMode` or `stellarPayinModeUnsupported` | Correct the request or choose an eligible flow before creating an order. Merchant-type apps receive `stellarPayinModeUnsupported`. |
| HTTP 403 `stellarDedicatedAddressNotAllowed` | Check the app and key with ROZO. Do not fall back automatically. |
| HTTP 503, including `stellarDedicatedAddressCapacity` or `stellarRouteUnavailable` | Hide payment instructions. Recover the original order first. Back off while unavailable. |
| `payment_payin_completed` or `payment_payout_started` | Show “Received, payout in progress”. A source transaction alone does not prove delivery. |
| `payment_payout_completed` | Reconcile the destination network, asset, amount, receiver and `destination.txHash` before showing delivery. Collection and account closure are handled separately by ROZO. |
| Expired, bounced, missing receipt or late transfer | Hide the address. If funds may have moved, retain the payment ID, order ID and source transaction hash for support. Do not automatically resend or refund. |

Read errors from `error.code` and retain `requestId` when available. For webhook consumers, use the [webhook guide](api-for-advanced-used/webhook.md) and reconcile events against the saved payment ID.
