---
description: >-
  ROZO Intent Based Bridge. One click cross-chain bridging, wallet deposit
  addresses, EURC onramp, and native CCTP USDC bridging.
icon: bridge
---

# Intent Based Bridge

ROZO's bridge stack moves stablecoins across chains in one click, and powers wallet deposit addresses and EURC onramp on top of the same intent rails.

**Scope.** The bridge uses the Intent Pay API routes: see [API scope at a glance](../../integration/api-doc/supported-tokens-and-chains.md#api-scope-at-a-glance) for each pay-in and settlement asset and its status (GA, Beta, Invite-only, Dedicated route). Beta, invite-only and dedicated routes may differ from GA routes in fees, limits, settlement timing or availability, and can change.

## Sub-products

- [**One-Click Bridge**](intent-based-bridge.md) — One click bridging from Base to Stellar (and other supported chains).
- [**Wallet Deposit for Apps**](intent-based-deposit.md) — Generate unique deposit addresses for your app to receive USDC with one API call.
- [**EURC Onramp and Bridge**](eurc-onramp/README.md) — Buy EURC with bank transfer or bridge from Base.
- [**CCTP Bridge**](../cctp-bridge/README.md) is live on mainnet (Beta). Transfer native USDC in either direction between Stellar and Base, Ethereum or Solana via Circle CCTP V2.
