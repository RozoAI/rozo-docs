---
description: >-
  Pay an OpenRouter top-up or any Coinbase-hosted invoice with the coin you
  already hold. Use it from the web, the CLI, an MCP server or a Claude Code
  skill.
icon: cart-shopping
---

# ROZO Checkout

ROZO Checkout pays a Coinbase-hosted invoice with the coin you already hold. It accepts OpenRouter credit top-ups and other `payments.coinbase.com/payment-links/pl_*` and `payments.coinbase.com/payment-sessions/paymentSession_*` links. ROZO creates a one-time deposit order for the coin you pick; once your payment arrives, ROZO's funder settles the invoice to the merchant in USDC on Base.

There is no account to create and no private key to share. You pay from your own wallet or straight from an exchange withdrawal.

## Supported coins and chains

| Type | What you can pay with |
| --- | --- |
| Bitcoin | BTC over Lightning |
| Bitcoin on-chain (Beta) | BTC on the Bitcoin network, to a one-time address, invoices from $10. See [On-chain Bitcoin (Beta)](btc-onchain.md) |
| Stablecoins | USDC or USDT on Solana, Ethereum, BNB Chain, Polygon or Arbitrum; USDC on Base or Stellar |
| Native coins | ETH on Ethereum, Base or Arbitrum; BNB on BNB Chain; SOL on Solana; POL on Polygon |
| Zcash | ZEC on Zcash, paid to a one-time transparent (t1) address on [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) only |
| TRON (Beta) | USDT or TRX on TRON, on [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) |
| TON | USDT on TON, on [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton). Gram (TON, Toncoin), the network's own coin, is accepted there as a Beta only when the page shows the Gram option |
| Arc | USDC on Arc, on [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) only |
| Celo (Beta) | USDT or USDC on Celo, on [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) only |

On-chain Bitcoin (Beta) and BTC over Lightning are separate rails: pick the one that matches the wallet you send from. USDT is not accepted on Base or Stellar. TRON (Beta) and TON are paid on the dedicated pages [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) and [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton); the MCP server can also create USDT or TRX orders on TRON and USDT orders on TON, while Gram is web only: the exact amount shown must arrive, so add your exchange's withdrawal fee on top of it when you withdraw, and the order window is 60 minutes.

Where each one works:

| Coin | Web ([checkout.rozo.ai](https://checkout.rozo.ai)) | CLI (`@rozoai/checkout` 0.1.21 or later) and skill | MCP server |
| --- | --- | --- | --- |
| BTC over Lightning | Yes | Yes | Yes |
| BTC on-chain (Beta) | Yes, when the invoice's quote lists it | No | No: points to [checkout.rozo.ai/btc-onchain](https://checkout.rozo.ai/btc-onchain) |
| Stablecoins, including Arbitrum | Yes | Yes | Yes |
| Native coins | Yes, when the invoice's quote lists the coin | Yes, when the invoice's quote lists the coin | Yes, when the invoice's quote lists the coin |
| ZEC | [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) only | No: the CLI does not create ZEC orders and points to /zec | No: points to /zec |
| TRON (Beta): USDT or TRX | [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) | No | Yes, when `quote_invoice` reports TRON open for the invoice |
| TON: USDT | [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) | No | Yes, when `quote_invoice` reports TON open for the invoice |
| Gram (TON, Toncoin), Beta | [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton), only when the page shows the Gram option | No | No: points to [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) |
| USDC on Arc | [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) only | No | No: points to [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) |
| Celo (Beta): USDT or USDC | [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) only | No | No: points to [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) |

Celo payments are credited about 25 to 30 minutes after the payment is sent.

A native coin is offered only when the total you pay, including the 1% service fee, is $3,500 or less (native ETH on Ethereum needs at least $1). The order is exact-out: send exactly the coin amount shown, before its price lock ends (about an hour).

## Supported services

ROZO Checkout is not only for OpenRouter. The service directory at [checkout.rozo.ai/services](https://checkout.rozo.ai/services) is the single source of truth for which services you can pay, for example OpenRouter, Venice AI, Porkbun and Unstoppable Domains. The same list is published for machines at [checkout.rozo.ai/services.json](https://checkout.rozo.ai/services.json), and [checkout.rozo.ai/pay-with](https://checkout.rozo.ai/pay-with) shows which coins can pay which service.

Each entry says which kind of payment link the service issues. Coinbase links (`payments.coinbase.com`) work everywhere: web, CLI, skill and MCP. Other link types listed in the directory are paid on the web, from the directory page. Any `payments.coinbase.com` link is quoted the same way, even if its service is not listed yet.

The MCP server reads `services.json` live (with a bundled snapshot as a fallback), so a service added to the directory shows up in `list_crypto_merchants`, `find_crypto_merchant` and `payment_options` without a new release.

## Four ways to use it

### Web

Open [checkout.rozo.ai](https://checkout.rozo.ai), paste the payment link, pick a coin and send the exact amount shown. To pay with ZEC, open [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) instead.

### CLI

```bash
npx @rozoai/checkout quote <coinbase-link>
npx @rozoai/checkout pay <coinbase-link> --with usdt-solana --yes
```

`quote` is read-only. `pay` prints a deposit address (or a Lightning invoice) and waits until the invoice settles. `--with` takes `usdt-solana`, `usdc-solana`, `usdt-bnb`, `usdc-bnb`, `usdt-ethereum`, `usdc-ethereum`, `usdt-polygon`, `usdc-polygon`, `usdt-arbitrum`, `usdc-arbitrum`, `usdc-base`, `usdc-stellar`, `btc-lightning`, and the native coins `eth-ethereum`, `eth-base`, `eth-arbitrum`, `bnb-bnb` (or `bnb`), `sol-solana` (or `sol`) and `pol-polygon` (or `pol`). No private key, no environment variable, no configuration. Agents and scripts should always pass `--with`; there is no default coin. Source: [RozoAI/rozo-checkout-skill](https://github.com/RozoAI/rozo-checkout-skill).

### MCP server

Remote MCP over streamable HTTP:

```
https://mcp.rozo.ai/mcp?src=docs
```

The server holds no private keys, signs nothing and never custodies funds; the user pays from their own wallet. An order that is never funded expires and costs nothing. It exposes 13 tools:

| Group | Tools |
| --- | --- |
| Pay an invoice | `supported_coins`, `quote_invoice`, `create_deposit_order`, `payment_status` |
| Find a service and a way to pay it (read-only) | `payment_options`, `list_crypto_merchants`, `find_crypto_merchant` |
| Fund a Stellar wallet | `funding_capabilities`, `stellar_wallet_quote`, `stellar_wallet_create_order`, `stellar_wallet_order_status`, `stellar_wallet_get_signing_request`, `stellar_wallet_submit_signed`; see [Open a Stellar Wallet](../../integration/api-doc/funding/stellar-wallet-onboarding.md) |

The invoice flow is `quote_invoice`, then `create_deposit_order`, then the user sends from their own wallet, then `payment_status`.

#### `payment_options`

Answers "can I pay this service with the coin I hold?" and lists the ROZO Checkout routes, with routes for the payer's coin first. Routes are listed by match, not ranked by cost. Inputs: `service` (default `openrouter`, or any slug, name or domain from the directory), and optional `coin`, `chain` and `amount_usd`. Direct payment methods are listed only where the service's own public page documents them.

```json
// payment_options { "service": "openrouter", "coin": "SOL", "amount_usd": 20 }
{
  "service": { "slug": "openrouter", "name": "OpenRouter", "rails": ["coinbase"] },
  "yourCoin": { "coin": "SOL", "chain": null },
  "canPayWithYourCoin": true,
  "yourRoutes": ["ROZO Checkout, SOL on Solana"],
  "howToPay": "OpenRouter issues a Coinbase payment link (payments.coinbase.com). Pass it to quote_invoice, then create_deposit_order with the chosen coin.",
  "options": [
    {
      "provider": "ROZO",
      "method": "ROZO Checkout, SOL on Solana",
      "payerNeeds": "No Coinbase account. A wallet holding SOL on Solana.",
      "availability": "Offered for an invoice when quote_invoice lists it for that invoice.",
      "estimatedTotalUsd": 21.21,
      "matchesYourCoin": true
    }
  ]
}
```

The estimate is a guide; the exact amount comes from `quote_invoice` and `create_deposit_order`.

#### `list_crypto_merchants`

Lists the services in the directory and how each is paid. Optional input: `category` (`Model provider` or `other`).

```json
// list_crypto_merchants {}
{
  "source": "live",
  "directoryUrl": "https://checkout.rozo.ai/services",
  "count": 13,
  "merchants": [
    {
      "slug": "openrouter",
      "name": "OpenRouter",
      "rails": ["coinbase"],
      "payableWithThisServer": true,
      "howToPay": "OpenRouter issues a Coinbase payment link (payments.coinbase.com). Pass it to quote_invoice, then create_deposit_order with any coin from supported_coins."
    }
  ]
}
```

`count` follows the live directory. `payableWithThisServer: false` means the service issues a link type the MCP server does not take; `howToPay` then points to the directory page.

#### `find_crypto_merchant`

Looks up one service by name, slug or domain. Input: `query`.

```json
// find_crypto_merchant { "query": "porkbun.com" }
{
  "source": "live",
  "found": true,
  "merchant": {
    "slug": "porkbun",
    "name": "Porkbun",
    "site": "https://porkbun.com",
    "rails": ["coinbase"],
    "payableWithThisServer": true
  }
}
```

A service that is not found may still be payable: any `payments.coinbase.com` link can go to `quote_invoice`.

Claude Code:

```bash
claude mcp add --transport http rozo-checkout "https://mcp.rozo.ai/mcp?src=claude-code"
```

Claude Desktop or Claude.ai: Settings, Connectors, Add custom connector, URL `https://mcp.rozo.ai/mcp?src=claude`. For a local `claude_desktop_config.json`, use the `mcp-remote` bridge:

```json
{
  "mcpServers": {
    "rozo-checkout": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://mcp.rozo.ai/mcp?src=claude-desktop"]
    }
  }
}
```

The endpoint only answers MCP `POST` requests, so opening it in a browser shows `405`. That is expected.

### Claude Code skill

```text
/plugin marketplace add RozoAI/rozo-checkout-skill
/plugin install rozo-checkout@rozo
```

The skill wraps the same CLI, so it pays from your own wallet without a key.

Paying many invoices, or building an agent that tops up for users? See [Bulk Purchases and Agents](bulk-and-agents.md).

Paying x402 APIs from an agent? Top up a ROZO balance once with the coin you hold and pay any x402 endpoint that asks for USDC on Base. See [x402 Payer](x402-payer.md).

## Fees and timing

* **Fee.** ROZO's service fee is included in the quote, shown before you pay. You pay the full invoice amount plus the fee, as the exact deposit amount in your order. The network fee for sending your coin goes to the blockchain, not to ROZO. Lightning and native coin payments also include a conversion spread built into the coin amount.
* **Quote validity.** A quote (`quoteReceipt`) is valid for about 60 seconds. Creating the order takes a fresh quote.
* **Order deadline.** Each deposit order has its own expiry, returned when the order is created (`expiresAt`). It is also bounded by the expiry of the Coinbase link itself. Send well before the earlier of the two: settlement usually completes in about 30 seconds after your payment confirms, but leave a few minutes of buffer, and the CLI shows the safe-send window (`order.expiry`) for each order. If the window has passed, create a new order instead of paying old deposit details.
* **ZEC.** Paid on [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) to a one-time transparent (t1) deposit address; the deposit address is public on chain, so this is not a shielded or private checkout. The price is held for 30 minutes if your payment is detected in that window. The top-up starts after 1 confirmation when the amount is under $110, and after 2 from $110. A Zcash block takes about 75 seconds on average and sometimes longer, so there is no fixed arrival time. If a ZEC payment arrives late or short, do not send more; contact support with your transaction hash.
* **On-chain BTC (Beta).** Sent on the Bitcoin network to a one-time address. The top-up starts after 1 to 3 confirmations depending on the amount, usually 10 to 60 minutes. The BTC amount includes the 1% service fee and a 1% exchange rate margin. If an on-chain payment arrives late or short, do not send more; contact support with your transaction ID. See [On-chain Bitcoin (Beta)](btc-onchain.md).
* **Refunds.** Crypto top-ups to OpenRouter are never refundable. That is OpenRouter's policy. Check the credit amount before you pay.
* **Minimum.** OpenRouter sets its own minimum top-up; see [Pay OpenRouter with crypto](https://checkout.rozo.ai/blog/pay-openrouter-with-crypto).

## Paid but credits did not arrive

Do not pay again. Follow [OpenRouter payment troubleshooting](https://checkout.rozo.ai/help/openrouter-payment-troubleshooting), or email hi@rozo.ai with your payment link and transaction hash.
