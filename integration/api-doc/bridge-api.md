---
description: >-
  Bridge & Wallet API. Move funds cross-chain by specifying the destination
  address yourself: bridging, wallet top-up, and smart account payments.
icon: bridge
---

# Bridge & Wallet API

Use this API when **you provide the destination address on every request**: bridging your own funds, topping up a wallet, or paying an arbitrary on-chain address.

Every payment request includes a `destination.receiverAddress`, and ROZO routes the funds cross-chain to it.

**Scope.** USDC on Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar and HyperEVM, in and out (GA); USDT pay-in on Ethereum, Arbitrum, BNB Chain, Polygon and Solana (GA); EURC on Base and Stellar; USDT0 on Stellar (Beta); native coins (Beta, invite-only); TRON USDT to Stellar or Base USDC (Beta, dedicated route). The full matrix with settlement pairs is [API scope at a glance](supported-tokens-and-chains.md#api-scope-at-a-glance). Beta, invite-only and dedicated routes may differ from GA routes in fees, limits, settlement timing or availability, and can change.

Register a Wallet app and use its Orders API key from your backend. [Make Your First API Request](first-request.md) covers setup and the example client.

## Stellar USDC to Base USDC by payment method

**Availability.** The per-order address format below is for approved integrations. Public Bridge access and reusable wallet deposits have separate release gates.

| Customer action | What your backend sends | What the customer sees |
| --- | --- | --- |
| Pay to address | On a fixed-amount Stellar USDC to Base USDC order, add `"stellarPayinMode": "dedicated_address"` inside `source`. | One Stellar G address for this order. A classic G wallet or Soroban C wallet can send the quoted Stellar USDC amount without a memo. |
| Connect wallet | Use your existing request and signing flow. Omit `source.stellarPayinMode`. | The existing wallet instructions, including the memo or contract details supplied for that order. |

For an `exactOut` order, the following fragment shows the source and destination fields of `POST /payments`. Supply the usual order, application and display fields from the quick start. Keep the Orders API key on your server.

```json
{
  "source": {
    "chainId": "1500",
    "tokenSymbol": "USDC",
    "stellarPayinMode": "dedicated_address"
  },
  "destination": {
    "chainId": "8453",
    "tokenSymbol": "USDC",
    "receiverAddress": "<recipient Base address>",
    "amount": "10.00"
  }
}
```

When the order is unpaid and `source.stellarPayin.status` is `pending`, poll `GET /payments/{id}` on the same order and hide copy and QR controls. Show the address only after the status becomes `ready`, the order is still payable, `expiresAt` in the Stellar pay-in block is in the future, and the response supplies `source.receiverAddress` with a null `source.receiverMemo`. Display `source.amount` and the expiry. If allocation fails, show the error and offer a retry. Render existing orders from their saved instructions, including any required memo. Track `payment_payout_completed` and the destination transaction for settlement.

### Reusable deposits to a Base wallet

This separate integration is in development. A partner backend requests a binding for its application and the user's Base wallet. It can show the Stellar deposit address only while that binding is active. An expired binding must be reactivated before another payment. Keep single-order addresses out of saved wallet deposit instructions.

The planned server-side API uses the `/functions/v1/stellar-fwd-deposit` prefix on the Intents API. It requires a separately admitted app. The server derives the application identity from its `X-API-Key`.

| Request | Integration behavior |
| --- | --- |
| `POST /bindings` with `{"destination_chain":"base","destination_wallet":"<recipient Base address>"}` | Save the returned `binding_id`. HTTP 200 with `status: active` supplies `deposit_address` and `expires_at`. HTTP 202 means activation is pending. |
| `GET /bindings/{id}` | Refresh the existing binding. While activating, follow the creation response's `retry_after_seconds`. Display the address and QR only during the active window. |
| `POST /bindings/{id}/renew` | Renew an active binding. Send an `Idempotency-Key` and reuse it when retrying the same renewal. |
| `POST /bindings/{id}/reactivate` | Reopen a closed binding. During closure, wait for the supplied retry interval. Check the binding again before displaying payment instructions. |

A classic or smart Stellar wallet can pay to the active G address. The destination for each payout is the Base wallet bound to that application. Keep the application credential on your backend.

## Pages

* [API Quick Start](api-quick-start.md): quote, create and track a Base USDC to Stellar transfer.
* [Stellar USDC without a source memo](stellar-usdc-no-memo.md): live on the Bridge page and in Rozo chat, with limits; for API apps, enabled per app on request. Keep `POST /payments` and add `source.stellarPayinMode` for an eligible order. [Compare the request, response and QR rules](stellar-usdc-no-memo.md#what-changes-in-the-api). Includes an Apidog import.
* [Wallet Top-up](api-for-advanced-used/wallet-topup.md): `anyAmount` deposits: send any amount, the system detects it automatically.
* [Get Fees](api-for-advanced-used/get-fees.md): preview fees with `dryrun=true` before creating a payment.
* [Stellar Smart Account Payments](api-for-advanced-used/stellar-contract-payments.md): pay from Soroban contract addresses (C-addresses) to EVM and Solana.
* [Funding API](funding/README.md): one USDC or USDT payment opens a Stellar wallet with USDC and XLM in one signature ([Open a Stellar Wallet](funding/stellar-wallet-onboarding.md)) or buys XLM gas ([Buy Gas Tokens](funding/buy-gas-tokens.md)). No API key needed. Gas plus a stablecoin on other chains ([Gas + Stablecoin Funding](funding/gas-plus-stablecoin.md)) is available on request.

## Webhooks

Bridge and wallet apps get the same [Webhook](api-for-advanced-used/webhook.md) notifications (`payment_payin_completed`, `payment_payout_completed` and `payment_bounced`) as merchants: register your app on [partners.rozo.ai](https://partners.rozo.ai) (you'll get a `wallet_<slug>` appId) and configure your webhook URL there. Without a registered appId, poll the payment status instead.

## Looking to accept payments instead?

If you are a merchant with a **preconfigured receiving wallet** (no destination address needed per request), use the [Merchant API](merchant-api.md).
