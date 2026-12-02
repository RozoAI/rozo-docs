---
description: React SDK for accepting stablecoin payments. One matrix lists each supported pay-in asset and chain, the settlement assets and chains, and the status of each route.
---

# ROZO Intent Pay SDK

> A React component that accepts a payment on one supported chain and settles it in the asset and chain you choose.

| Package                                                                  | npm                                                                   |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [@rozoai/intent-pay](https://npmjs.org/package/@rozoai/intent-pay)       | ![NPM](https://nodei.co/npm/@rozoai%2Fintent-pay.png?compact=true)    |
| [@rozoai/intent-common](https://npmjs.org/package/@rozoai/intent-common) | ![NPM](https://nodei.co/npm/@rozoai%2Fintent-common.png?compact=true) |

## 🎯 What RozoAI Intent Pay Does

RozoAI Intent Pay SDK is a React component that lets users pay you from a wallet on a supported chain. You set the settlement asset and chain with `toChain` and `toToken`. The chains and tokens are listed in one place: [Supported chains and tokens](#supported-chains-and-tokens) below.

**Key features:**

- **One component:** add `<RozoPayButton>` to your app.
- **Wallets:** EVM wallets (MetaMask, Coinbase Wallet and others), Solana wallets (Phantom and others) and Stellar wallets.
- **Mobile:** wallets with deep-link support work on mobile.

## Demo Video

### Pay with Stellar to Base

{% embed url="https://rozo-videos-cdn.s3.us-east-2.amazonaws.com/rozo-video-paystellar.MP4" %}

### Pay with Base to Solana

{% embed url="https://rozo-videos-cdn.s3.us-east-2.amazonaws.com/rozo-video-basetosol.MP4" %}

## 📚 Documentation

| Document                                    | Description                                        |
| ------------------------------------------- | -------------------------------------------------- |
| [**Quick Start Guide**](quick-start.md)     | Get up and running in 5 minutes                    |
| [**Complete Examples**](examples.md)        | Copy-paste ready examples for different frameworks |
| [**API Reference**](api-reference.md)       | Complete props and configuration reference         |
| [**Stellar SEP-24 Support**](stellar-sep24.md) | ROZO Stellar anchor hosts and supported assets   |
| [**Troubleshooting**](troubleshooting.md)   | Common mistakes and how to avoid them              |
| [**AI Prompts & Templates**](ai-prompts.md) | Templates for AI services to generate code         |

## 🎬 Demo

{% embed url="../../assets/videos/pay-with-stellar-demo.MOV" %}
Pay with Stellar Demo
{% endembed %}

## 🚀 Quick Example

```tsx
import { RozoPayButton } from "@rozoai/intent-pay";
import { baseUSDC } from "@rozoai/intent-common";
import { getAddress } from "viem";

<RozoPayButton
  appId="rozoDemo"
  toChain={baseUSDC.chainId}
  toAddress={getAddress("0x742d35Cc6634C0532925a3b8D454A3fE1C11C4e2")}
  toToken={getAddress(baseUSDC.token)}
  toUnits="10"
  intent="Pay $10"
  onPaymentCompleted={() => alert("Payment successful! 🎉")}
/>;
```

## Supported chains and tokens

This is the complete list for the Intent Pay SDK, as of 2026-12-02. The live, machine-readable list is `GET https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/supported` (see [Supported Tokens and Chains](../api-doc/supported-tokens-and-chains.md)). A token appearing on two chains does not mean every pair is a route; confirm a specific pair with a dryrun quote ([Get Fees](../api-doc/api-for-advanced-used/get-fees.md)).

Status values:

* **Generally available:** open to every app.
* **Beta:** public, with the limits stated in the row.
* **Beta, requires enablement:** off by default; Rozo must enable it for your app first.

### Pay-in asset and chain to settlement asset and chain

| Pay-in asset | Pay-in chains (chain ID) | Settlement asset and chains | Status |
| --- | --- | --- | --- |
| USDC | Ethereum (`1`), Arbitrum (`42161`), Base (`8453`), BNB Chain (`56`), Polygon (`137`), Solana (`900`), Stellar (`1500`), HyperEVM (`999`) | USDC on any settlement chain in the next table | Generally available |
| USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar | USDT0 on Stellar | Beta, up to 10,000 USD per order |
| USDT | Ethereum (`1`), Arbitrum (`42161`), BNB Chain (`56`), Polygon (`137`), Solana (`900`) | USDC on any settlement chain in the next table | Generally available |
| USDT | Ethereum, Arbitrum, BNB Chain, Polygon, Solana | USDT0 on Stellar | Beta, up to 10,000 USD per order |
| EURC | Base (`8453`), Stellar (`1500`) | EURC on Base or Stellar only | Available on EURC routes |
| USDT0 | Stellar (`1500`) | USDC on Stellar, Base or Solana | Beta, up to 10,000 USD per order |
| ETH | Ethereum (`1`), Base (`8453`), Arbitrum (`42161`) | USDC | Beta, requires enablement |
| BNB | BNB Chain (`56`) | USDC | Beta, requires enablement |
| SOL | Solana (`900`) | USDC | Beta, requires enablement |
| POL | Polygon (`137`) | USDC | Beta, requires enablement |

### Settlement assets and chains

| Settlement asset | Chains (chain ID) | Status |
| --- | --- | --- |
| USDC | Ethereum (`1`), Arbitrum (`42161`), Base (`8453`), BNB Chain (`56`), Polygon (`137`), Solana (`900`), Stellar (`1500`), HyperEVM (`999`) | Generally available |
| EURC | Base (`8453`), Stellar (`1500`) | Available on EURC routes. Only an EURC pay-in settles to EURC. |
| USDT0 | Stellar (`1500`) | Beta. The receiver needs a trustline to the [listed issuer](../../start/token-contract-addresses.md#usdt0). |

Notes:

* USDT is a pay-in asset only. USDT settlement is a private beta and is not part of this matrix.
* Native coins (ETH, BNB, SOL, POL) are pay-in sources only. Request enablement in [partners.rozo.ai](https://partners.rozo.ai) under Settings, Supported tokens. Details and minimums: [Native coins](../api-doc/supported-tokens-and-chains.md#native-coins-beta-invite-only).
* Other assets in [Accepted cryptocurrencies](../../start/accepted-currencies.md), such as BTC, USDT on TRON or TON, and ZEC, are offered through [Rozo Checkout](../../products/checkout/README.md) or dedicated API routes, not through this SDK.
* Stellar anchor deposits and withdrawals (SEP-24) are a separate flow for USDC and EURC; see [Stellar SEP-24 Support](stellar-sep24.md).

## 💳 Payment Methods

Supported wallets:

- **Desktop**: MetaMask, Coinbase Wallet, Rainbow, Trust Wallet, Phantom, Albedo, etc.
- **Mobile**: All wallets via deep-linking

## 🔧 Installation

```bash
npm install @rozoai/intent-pay @rozoai/intent-common @tanstack/react-query wagmi viem @creit.tech/stellar-wallets-kit @stellar/stellar-sdk
```

## 📞 Support & Resources

- 📖 **Documentation**: [docs.rozo.ai](https://docs.rozo.ai)
- 💬 **Discord**: [discord.gg/rozoai](https://discord.com/invite/EfWejgTbuU)
- 🐛 **Issues**: [GitHub Issues](https://github.com/rozoai/intent-pay/issues)
- 📧 **Email**: support@rozo.ai
- 🔗 **Demo**: [demo.rozo.ai](https://demo.rozo.ai/)

---

**Made with ❤️ by the RozoAI team**

_Simplifying crypto payments, one transaction at a time._
