---
description: React SDK for accepting stablecoin payments. One matrix lists each supported pay-in asset and chain, its settlement assets and chains, status and route restrictions.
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

## Supported chains and tokens

This table covers the Intent Pay SDK, as of 2026-12-22. The live, machine-readable list is `GET https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/supported` (see [Supported Tokens and Chains](../api-doc/supported-tokens-and-chains.md)). A token appearing on two chains does not mean every pair is a route; confirm a specific pair with a dryrun quote ([Get Fees](../api-doc/api-for-advanced-used/get-fees.md)).

Status labels are defined in [Overview](../../start/overview.md#status-labels): GA, Beta, Invite-only. Beta and invite-only routes may differ from GA routes in fees, limits, settlement timing or availability, and can change.

{% hint style="info" %}
**Paying an invoice link?** The GA, Beta and Invite-only labels below apply to SDK integrations only. They do not mean that a given invoice, such as an OpenRouter link, can be paid with that coin on Web Checkout. Which coins work depends on the link type and the quote for that invoice; see [ROZO Checkout](../../products/checkout/README.md).
{% endhint %}

### Pay-in asset and chain to settlement asset and chain

| Pay-in asset | Pay-in chains (chain ID) | Settlement asset and chains | Status | Route restrictions |
| --- | --- | --- | --- | --- |
| USDC | Ethereum (`1`), Arbitrum (`42161`), Base (`8453`), BNB Chain (`56`), Polygon (`137`), Solana (`900`), Stellar (`1500`), HyperEVM (`999`) | USDC on Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar or HyperEVM | GA | Confirm the chain pair by dryrun. |
| USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar | USDT0 on Stellar | Beta | Up to 10,000 USD per order. Receiver needs a [USDT0 trustline](../../start/token-contract-addresses.md#usdt0). |
| USDT | Ethereum (`1`), Arbitrum (`42161`), BNB Chain (`56`), Polygon (`137`), Solana (`900`) | USDC on Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar or HyperEVM | GA | Confirm the chain pair by dryrun. |
| USDT | Ethereum, Arbitrum, BNB Chain, Polygon, Solana | USDT0 on Stellar | Beta | Up to 10,000 USD per order. Receiver needs a [USDT0 trustline](../../start/token-contract-addresses.md#usdt0). |
| EURC | Base (`8453`), Stellar (`1500`) | EURC on Base or Stellar only | Available on EURC routes | EURC-to-EURC only. |
| USDT0 | Stellar (`1500`) | USDC on Stellar, Base or Solana | Beta | Up to 10,000 USD per order. |
| ETH | Ethereum (`1`), Base (`8453`), Arbitrum (`42161`) | USDC | Invite-only (Beta) | Off by default. Request access in [partners.rozo.ai](https://partners.rozo.ai) under Settings, Supported tokens. After Rozo invites your account, switch the coin on for your app. See [minimums and limits](../api-doc/supported-tokens-and-chains.md#native-coins-beta-invite-only). |
| BNB | BNB Chain (`56`) | USDC | Invite-only (Beta) | Off by default. Request access in [partners.rozo.ai](https://partners.rozo.ai) under Settings, Supported tokens. After Rozo invites your account, switch the coin on for your app. See [minimums and limits](../api-doc/supported-tokens-and-chains.md#native-coins-beta-invite-only). |
| SOL | Solana (`900`) | USDC | Invite-only (Beta) | Off by default. Request access in [partners.rozo.ai](https://partners.rozo.ai) under Settings, Supported tokens. After Rozo invites your account, switch the coin on for your app. See [minimums and limits](../api-doc/supported-tokens-and-chains.md#native-coins-beta-invite-only). |
| POL | Polygon (`137`) | USDC | Invite-only (Beta) | Off by default. Request access in [partners.rozo.ai](https://partners.rozo.ai) under Settings, Supported tokens. After Rozo invites your account, switch the coin on for your app. See [minimums and limits](../api-doc/supported-tokens-and-chains.md#native-coins-beta-invite-only). |

Notes:

* Token precision differs by chain. For example, USDC and USDT use 18 decimals on BNB Chain, and USDC uses 7 on Stellar. See [Token contract addresses](../../start/token-contract-addresses.md).
* USDT is a pay-in asset only. USDT settlement is a separate private beta. Native coins (ETH, BNB, SOL, POL) are pay-in sources only.
* Other assets in [Accepted cryptocurrencies](../../start/accepted-currencies.md), such as BTC, USDT on TRON or TON, and ZEC, are offered through [Rozo Checkout](../../products/checkout/README.md) or [dedicated API routes](../api-doc/supported-tokens-and-chains.md), not through this SDK.
* Stellar anchor deposits and withdrawals (SEP-24) are a separate flow for USDC and EURC; see [Stellar SEP-24 Support](stellar-sep24.md).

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
