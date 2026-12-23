---
description: Find each cryptocurrency Rozo accepts, the networks you can pay on, and the assets a merchant can receive.
---

# Accepted cryptocurrencies

Rozo accepts USDC, USDT and other cryptocurrencies on the networks below. Merchants receive the asset configured for their route, often USDC. The available payment currencies depend on the merchant, the invoice and the product you use.

On [Rozo Checkout](https://checkout.rozo.ai/), choose a network first, then a coin offered for your invoice. The table also lists API-only options for integrations.

## Pay In Tokens and Chains

Using Phantom on Solana? Check the token on your order. [Phantom CASH](../integration/api-doc/supported-tokens-and-chains.md#phantom-cash-on-solana) is not accepted for direct payment. Before paying, swap it in your wallet for the exact token on the order. If you already sent CASH, contact support before doing anything else.

| Currency | Where you can pay | Availability |
| --- | --- | --- |
| <img src="../.gitbook/assets/currencies/usdc.png" alt="" data-size="line"> USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM, Arc, Celo | Arc and Celo are available through dedicated Checkout pages (Celo Beta) and, in Beta with capacity limits, through the [API](../integration/api-doc/supported-tokens-and-chains.md#arc-and-celo-beta). HyperEVM is an API route. |
| <img src="../.gitbook/assets/currencies/usdt.png" alt="" data-size="line"> USDT | Ethereum, Arbitrum, BNB Chain, Polygon, Solana, Celo, TRON, TON | Celo is Beta, in Checkout and the [API](../integration/api-doc/supported-tokens-and-chains.md#arc-and-celo-beta). Checkout has dedicated Celo, TRON and TON pages. The API offers TRON USDT through a separate Beta payment option settling in USDC on Base or Stellar. |
| <img src="../.gitbook/assets/currencies/usdt0.svg" alt="" data-size="line"> USDT0 | Stellar | Beta. Use the Stellar asset code USDT0. API only, on specific routes. |
| <img src="../.gitbook/assets/currencies/eurc.png" alt="" data-size="line"> EURC | Base, Stellar | API only, for payments and settlement on supported routes. |
| <img src="../.gitbook/assets/currencies/ethereum.png" alt="" data-size="line"> ETH | Ethereum, Base, Arbitrum | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| <img src="../.gitbook/assets/currencies/bnb.png" alt="" data-size="line"> BNB | BNB Chain | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| <img src="../.gitbook/assets/currencies/solana.png" alt="" data-size="line"> SOL | Solana | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| <img src="../.gitbook/assets/currencies/polygon.png" alt="" data-size="line"> POL | Polygon | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| <img src="../.gitbook/assets/currencies/btc.png" alt="" data-size="line"> BTC | Bitcoin Lightning, Bitcoin mainnet | Checkout issues a Lightning invoice or, for eligible on-chain invoices (Beta), a one-time Bitcoin address. Choose the matching network. Both are offered on [checkout.rozo.ai/btc](https://checkout.rozo.ai/btc). |
| <img src="../.gitbook/assets/currencies/zcash.png" alt="" data-size="line"> ZEC | Zcash | The [Zcash checkout](https://checkout.rozo.ai/zec) offers transparent ZEC. For an eligible invoice, the Checkout home page and the Checkout CLI also offer shielded ZEC (Beta). The CLI creates deposit instructions for your external Zcash wallet. |
| XLM | Stellar | Beta. [Rozo chat](https://rozo.ai/chat?beta=wallet) only, for OpenRouter bills and gift cards. A memo is required. Up to $500 per order, with a daily limit. |
| <img src="../.gitbook/assets/currencies/tron.png" alt="" data-size="line"> TRX | TRON | Dedicated TRON Checkout route. |
| <img src="../.gitbook/assets/currencies/ton.svg" alt="" data-size="line"> Gram (TON, Toncoin) | TON | Dedicated web Checkout route (Beta), when the page offers Gram. |

[Hosted Checkout availability by web, CLI and MCP](../products/checkout/README.md#supported-coins-and-chains) · [Token contract addresses and issuers](token-contract-addresses.md) · [Payment fees](../integration/api-doc/api-for-advanced-used/get-fees.md)

## Pay Out Tokens and Chains

| Settlement currency | Destination networks | Conditions |
| --- | --- | --- |
| <img src="../.gitbook/assets/currencies/usdc.png" alt="" data-size="line"> USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM | Available destinations depend on the source asset and route. |
| <img src="../.gitbook/assets/currencies/eurc.png" alt="" data-size="line"> EURC | Base, Stellar | For supported EURC routes. |
| <img src="../.gitbook/assets/currencies/usdt0.svg" alt="" data-size="line"> USDT0 | Stellar | Beta. The receiver needs a trustline to the listed issuer. |

Use the quote for the exact pair. A currency appearing in both tables does not establish a route between every source and destination. Other USDT payouts are private beta.

[API availability, invitation requests and route limits](../integration/api-doc/supported-tokens-and-chains.md)
