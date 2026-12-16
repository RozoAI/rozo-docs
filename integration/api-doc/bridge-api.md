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
