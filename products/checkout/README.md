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

Labels are defined in [Overview](../../start/overview.md#status-labels). Beta and dedicated routes may differ from GA routes in fees, limits, settlement timing or availability, and can change. Whatever you pay with, the merchant is paid in USDC on Base.

| Type | What you can pay with | Status |
| --- | --- | --- |
| Stablecoins | USDC or USDT on Solana, Ethereum, BNB Chain, Polygon or Arbitrum; USDC on Base or Stellar | GA |
| Native coins | ETH on Ethereum, Base or Arbitrum; BNB on BNB Chain; SOL on Solana; POL on Polygon | GA, when the invoice's quote lists the coin |
| Bitcoin | BTC over Lightning, on [checkout.rozo.ai/btc](https://checkout.rozo.ai/btc) | GA |
| Bitcoin on-chain | BTC on the Bitcoin network, to a one-time address, invoices from $10, on [checkout.rozo.ai/btc](https://checkout.rozo.ai/btc). See [On-chain Bitcoin (Beta)](btc-onchain.md) | Beta |
| Litecoin, Dogecoin, Bitcoin Cash | LTC, DOGE or BCH, for OpenRouter invoices only, to a single-use deposit address, with your own refund address, $500 per order with the service fee. See [LTC, DOGE and BCH (Beta)](ltc-doge-bch.md) | Beta |
| Stellar lumens | XLM on Stellar, in [Rozo chat](https://rozo.ai/chat?beta=wallet) only, for OpenRouter bills and gift cards. The memo on the order is required. Up to $500 per order, with a shared daily limit | Beta |
| Zcash (transparent) | ZEC on Zcash, paid to a one-time transparent (t1) address on [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) only | Dedicated route |
| Zcash (shielded) | ZEC from a shielded balance, when offered by Checkout or the CLI. Pay from an external wallet. | Beta |
| TRON | USDT or TRX on TRON, on [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) | Dedicated route |
| TON: USDT | USDT on TON, on [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) | Dedicated route |
| TON: Gram | Gram (TON, Toncoin), the network's own coin, on [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) only when the page shows the Gram option | Beta, dedicated route |
| Arc | USDC on Arc, on [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) only | Dedicated route |
| Celo | USDT or USDC on Celo, on [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) only | Beta, dedicated route |

On-chain Bitcoin (Beta) and BTC over Lightning are separate rails: pick the one that matches the wallet you send from. USDT is not accepted on Base or Stellar. TRON and TON are paid on the dedicated pages [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) and [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton); the MCP server can also create USDT or TRX orders on TRON and USDT orders on TON, while Gram is web only: the exact amount shown must arrive, so add your exchange's withdrawal fee on top of it when you withdraw, and the order window is 60 minutes. Both pages also accept Stripe crypto payment links (`crypto.stripe.com/pay/...`): the link must have at least 45 minutes left, and the payment window is up to 30 minutes. If the page says the link expires too soon, get a new link from the merchant.

Where each one works:

| Coin | Web ([checkout.rozo.ai](https://checkout.rozo.ai)) | CLI (`@rozoai/checkout` 0.1.21 or later) and skill | MCP server |
| --- | --- | --- | --- |
| BTC over Lightning | Yes | Yes | Yes |
| BTC on-chain (Beta) | Yes, when the invoice's quote lists it | No | No: points to [checkout.rozo.ai/btc-onchain](https://checkout.rozo.ai/btc-onchain) |
| Stablecoins, including Arbitrum | Yes | Yes | Yes |
| Native coins | Yes, when the invoice's quote lists the coin | Yes, when the invoice's quote lists the coin | Yes, when the invoice's quote lists the coin |
| LTC, DOGE or BCH (Beta), OpenRouter only | Yes, when the invoice's quote lists the coin | No | Yes, when the invoice's quote lists the coin; `refundAddress` is required |
| XLM (Beta) | [Rozo chat](https://rozo.ai/chat?beta=wallet) only | No | No: points to Rozo chat |
| Transparent ZEC | [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) | Use the dedicated web page | Points to /zec |
| Shielded ZEC (Beta) | Checkout home, when offered for the invoice | With an eligible quote, `--with zec --shielded` creates deposit instructions. The user pays from an external Zcash wallet. | Use Checkout or the CLI |
| TRON: USDT or TRX | [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) | No | Yes, when `quote_invoice` reports TRON open for the invoice |
| TON: USDT | [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) | No | Yes, when `quote_invoice` reports TON open for the invoice |
| Gram (TON, Toncoin), Beta | [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton), only when the page shows the Gram option | No | No: points to [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton) |
| USDC on Arc | [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) only | No | No: points to [checkout.rozo.ai/arc](https://checkout.rozo.ai/arc) |
| Celo (Beta): USDT or USDC | [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) only | No | No: points to [checkout.rozo.ai/celo](https://checkout.rozo.ai/celo) |

Celo payments are credited about 25 to 30 minutes after the payment is sent.

Arc pay-ins have a capacity limit. When it is reached, new Arc orders pause until capacity frees up; use Base or another network meanwhile.

A native coin is offered only when the total you pay, including the 1% service fee, is $3,500 or less (native ETH on Ethereum needs at least $1). The order is exact-out: send exactly the coin amount shown, before its price lock ends (about an hour).

## Supported services

ROZO Checkout is not only for OpenRouter. The service directory at [checkout.rozo.ai/services](https://checkout.rozo.ai/services) is the single source of truth for which services you can pay, for example OpenRouter, Venice AI, Porkbun and Unstoppable Domains. The same list is published for machines at [checkout.rozo.ai/services.json](https://checkout.rozo.ai/services.json), and [checkout.rozo.ai/pay-with](https://checkout.rozo.ai/pay-with) shows which coins can pay which service.

The directory splits services into two groups: services you can pay through the MCP or CLI, and services paid on the web checkout from the directory page. Services in the first group issue a payment link starting with `payments.coinbase.com`; any such link is quoted the same way, even if its service is not listed yet. Services in the second group issue a link such as `crypto.stripe.com`; open the service from the directory page to pay it. To pay one of these links with USDT or TRX on TRON, or USDT on TON, paste it on [checkout.rozo.ai/tron](https://checkout.rozo.ai/tron) or [checkout.rozo.ai/ton](https://checkout.rozo.ai/ton).

The MCP server reads `services.json` live (with a bundled snapshot as a fallback), so a service added to the directory shows up in `list_crypto_merchants`, `find_crypto_merchant` and `payment_options` without a new release.

## Paying an OpenRouter order in chat

Paste your OpenRouter Coinbase payment link into [Rozo chat](https://rozo.ai/chat?beta=wallet) and choose an available Solana asset. On the order card, select **Connect Wallet**, choose Phantom and review the payment in Phantom. If you already connected Phantom, use **Confirm in Phantom**. Check the asset, amount and recipient before approving. The invoice payment page remains available from the order card.

### Paying with XLM in chat (Beta)

Rozo chat accepts XLM on Stellar for OpenRouter bills and gift cards. Choose XLM on Stellar, then send the exact amount to the address on the order before its deadline, in one payment. **The memo is required:** enter it as a text memo, exactly as shown. Orders are up to $500 and share a daily limit. When the limit is reached, no order is opened; choose another coin or try again later.

## Paying an address or a payment QR code in chat

Use this when you have a recipient address instead of a merchant payment link. Open the chat on [rozo.ai](https://rozo.ai/chat) or [checkout.rozo.ai](https://checkout.rozo.ai), or the Telegram bot [@rozoaibot](https://t.me/rozoaibot), and send the address, the network and the amount in one message, for example `Pay 5 USDC on Base to` followed by the address. You can also send the payment code itself: on the web, mention that you want to scan a QR code and pick the picture, or paste the picture into the message box; on Telegram, send the photo.

The recipient gets exactly the USDC amount you name, on Base, Ethereum, Arbitrum, BNB Chain, Polygon, HyperEVM, Solana or Stellar. You pay with USDC on any of these networks, or with USDT on Solana, Ethereum, Arbitrum, BNB Chain or Polygon. The amount can be from 0.01 to 10,000 USDC.

Before anything is paid, the chat shows what you pay, what the recipient gets, the full address, the network and the fee. The quote can be confirmed for 5 minutes. Check the address, then confirm and pay from your own wallet on the payment page.

* Supported codes: an EIP-681 USDC transfer, a Solana Pay USDC transfer, a Stellar SEP-7 payment, or a plain address. The chat asks for the network when the code does not name one.
* Not supported: Binance Pay, BitPay and WalletConnect codes, other contract calls, and recipients who need a coin other than USDC.
* A Stellar recipient must already have a USDC trustline.
* Transfers on a blockchain cannot be reversed. Do not pay twice: ask the chat for the payment status instead.

## Buying a gift card in chat

Open [Rozo chat](https://rozo.ai/chat?beta=wallet) and enter a brand, country and amount, for example `GrabFood Thailand 50 THB`. The card shows the issuing country, available amounts and current price. Select **Change country** to see other regions for the brand. Netflix and Steam availability also depends on the country. OpenAI gift cards are for US accounts only and come in fixed amounts.

Choose a payment asset offered on the quote, then select **Create order**. Each card has a maximum face value of 250 USD. The order limits are 10 per browser and 100 across the site per UTC day. An estimate cannot be used to create an order. Gift cards carry no ROZO service fee; your wallet still charges its own network fee.

Check the network, asset, amount, recipient and deadline on the order. Phantom can open a wallet confirmation for eligible Solana orders. For Stellar USDC in [Rozo Wallet](https://agent-beta.rozo.ai), use **Confirm in Rozo Wallet**. Pay once and keep your order number.

Guest buyers claim from the browser that created the order. Keep its cookies until you have revealed and saved the card. Closing a private window ends that session.

Gift cards are in Beta. Check your account region and currency before paying: delivered cards are non-refundable. If a code is missing or does not work, contact us on [Discord](https://discord.com/invite/EfWejgTbuU) or ask the ROZO agent in [Rozo chat](https://rozo.ai/chat). Never share your code.

## Four ways to use it

### Web

Open [checkout.rozo.ai](https://checkout.rozo.ai), paste the payment link, pick a coin and send the exact amount shown. To pay with transparent ZEC, open [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) instead.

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

The server holds no private keys, signs nothing and never custodies funds; the user pays from their own wallet. An order that is never funded expires and costs nothing. It exposes 24 tools:

| Group | Tools |
| --- | --- |
| Pay an invoice | `supported_coins`, `quote_invoice`, `create_deposit_order`, `payment_status` |
| Find a service and a way to pay it (read-only) | `payment_options`, `list_crypto_merchants`, `find_crypto_merchant` |
| Gift cards (Beta) | `gift_catalog_search`, `gift_product_detail`, `gift_quote`, `gift_create_order`, `gift_order_status`, `gift_list_orders`. They need a gift buyer token, created at [rozo.ai/connect-agent](https://rozo.ai/connect-agent) and set on the connection as the `X-Rozo-Gift-Buyer-Token` header. Never paste the token into a chat |
| Pay an invoice by UPI (payers in India) | `upi_create_checkout`, which returns a checkout page where the payer signs in and pays |
| Bridge USDC between Base and Stellar | `bridge_supported`, `bridge_quote`, `bridge_create_order`, `bridge_status` |
| Fund a Stellar wallet | `funding_capabilities`, `stellar_wallet_quote`, `stellar_wallet_create_order`, `stellar_wallet_order_status`, `stellar_wallet_get_signing_request`, `stellar_wallet_submit_signed`; see [Open a Stellar Wallet](../../integration/api-doc/funding/stellar-wallet-onboarding.md) |

The invoice flow is `quote_invoice`, then `create_deposit_order`, then the user sends from their own wallet, then `payment_status`.

#### `payment_options`

Answers "can I pay this service with the coin I hold?" and lists the ROZO Checkout routes, with routes for the payer's coin first. Routes are listed by match, not ranked by cost. Inputs: `service` (default `openrouter`, or any slug, name or domain from the directory), and optional `coin`, `chain` and `amount_usd`. Direct payment methods are listed only where the service's own public page documents them.

Example request:

```json
{ "service": "openrouter", "coin": "SOL", "amount_usd": 20 }
```

The answer says the payer can pay OpenRouter with SOL on Solana through ROZO Checkout, with no extra account needed, and gives an estimated total. It also explains how to pay: pass the service's payment link to `quote_invoice`, then `create_deposit_order` with the chosen coin. The estimate is a guide; the exact amount comes from `quote_invoice` and `create_deposit_order`.

#### `list_crypto_merchants`

Lists the services in the directory and how each is paid. Optional input: `category` (`Model provider` or `other`).

Example request:

```json
{}
```

The answer lists every service in the live directory, with a link to the directory page. For each service it says whether you can pay it through the MCP or on the web checkout, and how to start. The number of services follows the live directory.

#### `find_crypto_merchant`

Looks up one service by name, slug or domain. Input: `query`.

Example request:

```json
{ "query": "porkbun.com" }
```

The answer finds Porkbun in the directory, gives its site, and says it can be paid through the MCP.

A service that is not found may still be payable: if it issues a payment link of the kind described in [Supported services](#supported-services), pass that link to `quote_invoice`.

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
* **Transparent ZEC.** Paid on [checkout.rozo.ai/zec](https://checkout.rozo.ai/zec) to a one-time transparent (t1) deposit address; the deposit address is public on chain, so this is not a shielded or private checkout. The price is held for 30 minutes if your payment is detected in that window. The top-up starts after 1 confirmation when the amount is under $110, and after 2 from $110. A Zcash block takes about 75 seconds on average and sometimes longer, so there is no fixed arrival time. If a ZEC payment arrives late or short, do not send more; contact support with your transaction hash.
* **On-chain BTC (Beta).** Sent on the Bitcoin network to a one-time address. The top-up starts after 1 to 3 confirmations depending on the amount, usually 10 to 60 minutes. The BTC amount includes the 1% service fee and a 1% exchange rate margin. If an on-chain payment arrives late or short, do not send more; contact support with your transaction ID. See [On-chain Bitcoin (Beta)](btc-onchain.md).
* **LTC, DOGE and BCH (Beta).** Sent to a single-use deposit address, for OpenRouter invoices only, $500 per order with the service fee. Typical arrival: LTC about 15 minutes, DOGE about 10 minutes, BCH about 60 minutes. A refund address on the same network is required; coin that cannot be converted or is not used goes back to it. See [LTC, DOGE and BCH (Beta)](ltc-doge-bch.md).
* **Refunds.** For OpenRouter credit refunds, see [OpenRouter’s FAQ](https://openrouter.ai/docs/faq).
* **Minimum.** OpenRouter sets its own minimum top-up; see [Pay OpenRouter with crypto](https://checkout.rozo.ai/blog/pay-openrouter-with-crypto).

## Paid but credits did not arrive

Do not pay again. Follow [OpenRouter payment troubleshooting](https://checkout.rozo.ai/help/openrouter-payment-troubleshooting), or email hi@rozo.ai with your payment link and transaction hash.
