---
description: Find each cryptocurrency Rozo accepts, the networks you can pay on, and the assets a merchant can receive.
---

# Accepted cryptocurrencies

Rozo accepts USDC, USDT and other cryptocurrencies on the networks below. Merchants receive the asset configured for their route, often USDC. The available payment currencies depend on the merchant, the invoice and the product you use.

## Pay In Tokens and Chains

| Currency | Where you can pay | Availability |
| --- | --- | --- |
| USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM, Arc, Celo | Arc and Celo are available through dedicated Checkout pages (Celo Beta). HyperEVM is an API route. |
| USDT | Ethereum, Arbitrum, BNB Chain, Polygon, Solana, Celo, TRON, TON | Celo and TRON are Beta. Checkout has dedicated Celo, TRON and TON pages. The API offers TRON USDT through a separate payment option settling in USDC on Base or Stellar. |
| USDT0 | Stellar | Beta. Use the Stellar asset code USDT0. Available through the API on specific routes. |
| EURC | Base, Stellar | API payments and settlement on supported routes. |
| ETH | Ethereum, Base, Arbitrum | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| BNB | BNB Chain | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| SOL | Solana | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| POL | Polygon | Merchant API Beta by invitation. Checkout when offered on the invoice. |
| BTC | Bitcoin Lightning, Bitcoin mainnet | Checkout issues a Lightning invoice or, for eligible on-chain invoices (Beta), a one-time Bitcoin address. Choose the matching network. |
| ZEC | Zcash | Hosted Checkout uses a one-time transparent address on its dedicated ZEC page. |
| TRX | TRON | Dedicated TRON Checkout route (Beta). |
| Gram (TON, Toncoin) | TON | Dedicated web Checkout route (Beta), when the page offers Gram. |

[Hosted Checkout availability by web, CLI and MCP](../products/checkout/README.md#supported-coins-and-chains) · [Token contract addresses and issuers](token-contract-addresses.md) · [Payment fees](../integration/api-doc/api-for-advanced-used/get-fees.md)

## Pay Out Tokens and Chains

| Settlement currency | Destination networks | Conditions |
| --- | --- | --- |
| USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM | Available destinations depend on the source asset and route. |
| EURC | Base, Stellar | For supported EURC routes. |
| USDT0 | Stellar | Beta. The receiver needs a trustline to the listed issuer. |

Use the quote for the exact pair. A currency appearing in both tables does not establish a route between every source and destination. Other USDT payouts are private beta.

[API availability, invitation requests and route limits](../integration/api-doc/supported-tokens-and-chains.md)
