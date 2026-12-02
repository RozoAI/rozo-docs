---
description: What Rozo supports and where its limits are. Status labels, settlement and custody boundaries, fee components, and what happens when a payment goes wrong.
---

# Overview: settlement, fees and limits

This page states the boundaries that apply across Rozo products. For the list of coins and networks, see [Accepted cryptocurrencies](accepted-currencies.md), the single public list. Each product page then shows its own narrower scope:

* [ROZO Intent Pay SDK](../integration/rozointentpay/README.md#supported-chains-and-tokens)
* [ROZO Checkout, CLI and MCP server](../products/checkout/README.md#supported-coins-and-chains)
* [Intent Pay API (Bridge, Wallet and Merchant)](../integration/api-doc/supported-tokens-and-chains.md#api-scope-at-a-glance)

## Status labels

| Label | Meaning |
| --- | --- |
| GA | Generally available. Open to every app or payer that uses the product. |
| Beta | Public, but fees, limits, timing or availability may change. |
| Invite-only | Off by default. Rozo must enable it for your app or merchant account first. |
| Dedicated route | Uses its own page or its own API flow, not the standard one. Check that page for its limits. |

Beta, invite-only and dedicated routes may differ from GA routes in fees, limits, settlement timing or availability, and can change without a new version of these docs. A quote for the exact order is the final word.

## Chains and coins

[Accepted cryptocurrencies](accepted-currencies.md) lists every coin and network Rozo accepts and every asset a merchant can receive. A coin listed there is not offered by every product; use the product pages above.

## Settlement and custody

* **Private keys.** Rozo never asks for or holds the payer's private key or seed phrase. The payer sends from their own wallet or exchange account. The Checkout MCP server and CLI hold no keys and sign nothing.
* **Funds in transit.** The payer sends to a deposit address (or, for Lightning, an invoice) that Rozo issues for the order or for the payer's account. Depending on the route, the payment is converted or routed through Rozo's liquidity hubs or a routing provider (NEAR Intents) before the payout is sent. From the moment the payer sends until the payout is sent, the funds are not in the payer's wallet. The separate [CCTP Bridge](../products/cctp-bridge/README.md) is self-custody.
* **Unpaid orders.** A quote or an order that is never paid costs nothing. Fees are taken only out of a payment.
* **Settlement assets.** Rozo settles in the crypto assets listed under [Pay Out Tokens and Chains](accepted-currencies.md#pay-out-tokens-and-chains) (USDC, EURC and USDT0 on the listed networks). It does not pay out to bank accounts or in fiat currency.
* **Bitcoin.** BTC is a pay-in asset only (BTC over Lightning, GA, and on-chain Bitcoin, Beta, both in Checkout at [checkout.rozo.ai/btc](https://checkout.rozo.ai/btc)). Rozo does not settle to a Bitcoin address.
* **Hosted invoices.** For a Coinbase-hosted invoice paid through Rozo Checkout, Rozo pays the invoice to the merchant in USDC on Base after your payment arrives.

## Fees

| Component | Who receives it | Where to read the amount |
| --- | --- | --- |
| Rozo fee | Rozo | The quote. API rate card and minimums: [Get Fees](../integration/api-doc/api-for-advanced-used/get-fees.md). Checkout shows its service fee in the amount due. |
| Partner fee | The integrating partner, if set | [Partner Fee](../integration/api-doc/api-for-advanced-used/partner-fee.md) |
| Network fee on the source chain (gas, or energy on TRON) | The blockchain, paid by the sender's wallet or exchange | The sender's wallet or exchange. Exchanges may also deduct a withdrawal fee, so add it on top of the amount due. |
| Conversion spread | Included in the quoted coin amount | Native-coin, Lightning and on-chain BTC quotes include it in the amount shown |
| Minimum fee | Rozo | On the public API tiers, a per-chain or per-route minimum fee replaces the percentage fee when it is higher; it is not added on top. See [Get Fees](../integration/api-doc/api-for-advanced-used/get-fees.md). |
| Minimum order amount | Not a fee | A route can have a minimum pay-in amount. An order below it is not created, and the error response states the minimum. See [Get Fees](../integration/api-doc/api-for-advanced-used/get-fees.md#amount-below-the-route-minimum). |

## When a payment goes wrong

* **Blockchain transfers are irreversible.** Rozo cannot cancel a transaction after you send it.
* **Do not pay twice.** If a payment does not arrive, check it on [rescue.rozo.ai](https://rescue.rozo.ai) and contact support with the transaction hash, network, token, exact amount and time sent. Never share a seed phrase or private key with anyone, including support.
* **Wrong amount (underpaid or overpaid).** Contact support instead of sending another payment. A payment that arrived short of the amount due is usually recoverable through support. For API orders, an underpaid or failed payment is reported as `payment_bounced` with a `bounceCode` and a refund status; see [Webhook](../integration/api-doc/api-for-advanced-used/webhook.md).
* **Wrong network, wrong address or wrong token.** A payment sent on a network, to an address or in a token the order does not accept may not be recoverable. Assets Rozo does not support may be lost.
* **Expired order.** Each order has its own deadline. After it passes, create a new order; do not pay old deposit details. If a payment arrived after the deadline, contact support with the transaction hash.
* **Merchant refunds.** Refunds of what you bought follow the merchant's own policy. For example, crypto top-ups to OpenRouter are not refundable. Rozo cannot reverse a merchant credit.
* **Compliance.** Rozo may not be used for transactions involving sanctioned entities or prohibited jurisdictions ([Terms of Service](../contact/contact-us/terms-of-service.md)). Rozo can refuse an order that involves an address on its risk blocklist.

## Common questions

**Can an AI agent pay an API or compute bill without handing over a private key?**
Yes. Through the [Checkout MCP server or CLI](../products/checkout/README.md), the agent gets a quote and a one-time deposit order; the payer, or a wallet the payer controls, sends the exact amount. The MCP server and CLI hold no keys. Stablecoins and, when the invoice's quote lists them, native coins (ETH, BNB, SOL, POL) are accepted. To pay x402 APIs from a prepaid balance, see [x402 Payer](../products/checkout/x402-payer.md).

**The payer holds coins on one chain, and the merchant wants to receive on another. Does that work?**
Yes, when the pair is a route. The payer pays in the asset and network they hold; Rozo settles the merchant in the asset and network the merchant set. A coin appearing on two networks does not make every pair a route; confirm the pair with a quote ([Get Fees](../integration/api-doc/api-for-advanced-used/get-fees.md)).

**What is the difference between Checkout, the SDK, the API and the CLI or MCP server?**

| Product | Who uses it | What it does | Scope |
| --- | --- | --- | --- |
| [Checkout (web)](../products/checkout/README.md) | A payer with a Coinbase-hosted invoice, such as an OpenRouter top-up | Pays the invoice with the coin the payer holds; dedicated pages for TRON, TON, ZEC, Arc and Celo | [Checkout scope](../products/checkout/README.md#supported-coins-and-chains) |
| [CLI and MCP server](../products/checkout/README.md#four-ways-to-use-it) | Agents, scripts and AI assistants | The same invoice flow from a terminal or an MCP client; fewer coins than the web | [Checkout scope](../products/checkout/README.md#supported-coins-and-chains) |
| [Intent Pay SDK](../integration/rozointentpay/README.md) | Developers of a React app | A pay button: the user pays from a connected wallet, you receive the asset and chain you set | [SDK scope](../integration/rozointentpay/README.md#supported-chains-and-tokens) |
| [Intent Pay API](../integration/api-doc/README.md) | Backends of wallets, bridges and merchants | Quote, create and track orders; webhooks | [API scope](../integration/api-doc/supported-tokens-and-chains.md#api-scope-at-a-glance) |
