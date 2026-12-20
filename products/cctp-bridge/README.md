---
description: >-
  ROZO CCTP Bridge is live on mainnet (Beta). Transfer native USDC between
  Stellar and Base, Ethereum or Solana in either direction via Circle CCTP V2.
icon: right-left
---

# CCTP Bridge

[ROZO CCTP Bridge](https://bridge.rozo.ai/cctp) is live on mainnet (Beta).
Circle CCTP V2 burns native USDC on the source chain and mints native USDC
on the destination chain. You receive USDC issued by Circle.

## Why it's different

* **Self-custody, always.** Rozo's operator can never move or redirect your funds. On EVM chains each transfer routes through an immutable forwarder contract whose destination is locked at creation; on Stellar you sign a single atomic transaction; on Solana the burn goes straight to Circle's TokenMessenger. A compromised Rozo key still cannot take user funds.
* **Native USDC on both ends.** Circle CCTP burns USDC on the source chain and mints canonical USDC on the destination — no wrapped or bridged representations.
* **Timing.** The bridge estimates 30 to 120 seconds. Network confirmations and Circle attestation can take longer.
* **Fees.** ROZO charges no bridge fee. Review the estimated Circle fee before you confirm. Network fees may also apply. The minimum transfer is **1 USDC**.
* **Stellar `G…` and `C…` addresses** are both supported as destinations.

## Supported routes

Native USDC ↔ USDC, both directions, with **Stellar** on one side of every route:

| Route | Status |
|---|---|
| Base ↔ Stellar | Live on mainnet (Beta) |
| Ethereum ↔ Stellar | Live on mainnet (Beta) |
| Solana ↔ Stellar | Live on mainnet (Beta) |

## How it works

**To Stellar** (e.g. Base → Stellar)

1. You send USDC to a unique deposit address (EVM), or sign one transaction (Stellar/Solana source).
2. Circle attests the burn.
3. Rozo relays the mint, and native USDC lands on your Stellar address.

**From Stellar** (e.g. Stellar → Base)

1. You sign one transaction in your Stellar wallet to burn USDC.
2. Circle attests the burn.
3. Rozo relays the mint to your address on the destination chain.

Either way, Rozo only sponsors gas and relays the message — it never holds your USDC.

## Good to know

* Send only to **self-custody wallets**. Do not use this bridge for exchange deposits that require a memo.
* For a Stellar classic account (`G…`), check the **USDC trustline** before sending. If delivery is waiting for a trustline, open the order in **Your Recent Transactions** and follow the setup instructions.
* CCTP attestations are valid for ~24 hours. If one expires before the mint lands, it can be re-attested from Circle.
