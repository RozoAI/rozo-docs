# Supported Tokens and Chains

For the full public list by currency, including hosted Checkout, see [Accepted cryptocurrencies](../../start/accepted-currencies.md). This API reference explains how to check app eligibility and settlement routes.

## API scope at a glance

What the Intent Pay API (Bridge & Wallet API and Merchant API) accepts and settles. Labels are defined in [Overview](../../start/overview.md#status-labels). Beta, invite-only and dedicated routes may differ from GA routes in fees, limits, settlement timing or availability, and can change.

| Pay-in asset | Pay-in chains | Settlement asset and chains | Status |
| --- | --- | --- | --- |
| USDC | Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM | USDC on Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar, HyperEVM | GA |
| USDT | Ethereum, Arbitrum, BNB Chain, Polygon, Solana | USDC on the chains above | GA (pay-in only) |
| USDC | Arc | USDC on the chains above | Beta, pay-in only, capacity limits ([Arc and Celo](#arc-and-celo-beta)) |
| USDC, USDT | Celo | USDC on the chains above | Beta, pay-in only, capacity limits ([Arc and Celo](#arc-and-celo-beta)) |
| USDC or USDT | The chains listed in [USDT on Stellar](#usdt-on-stellar-beta) | USDT0 on Stellar | Beta, up to 10,000 USD per order |
| USDT0 | Stellar | USDC on Stellar, Base or Solana | Beta, up to 10,000 USD per order |
| EURC | Base, Stellar | EURC on Base or Stellar | Available on EURC routes (EURC to EURC only) |
| ETH, BNB, SOL, POL | ETH on Ethereum, Base, Arbitrum; BNB on BNB Chain; SOL on Solana; POL on Polygon | USDC | Beta, invite-only ([Native coins](#native-coins-beta-invite-only)) |
| USDT | TRON | USDC on Stellar or Base | Beta, dedicated route ([Payment options](#payment-options)) |
| XLM, ZEC | Stellar, Zcash | USDC | Not open to API apps by default, although the general live list shows them ([details](#listed-coins-that-are-off-for-api-apps)) |
| BTC (on-chain) | Bitcoin | USDC on Base | Not open to API apps by default, although the general live list shows them ([details](#listed-coins-that-are-off-for-api-apps)) |

Not offered through the API: USDT settlement (private beta), settlement in BTC or any native coin, and payout to bank accounts. Other assets in [Accepted cryptocurrencies](../../start/accepted-currencies.md) are paid through [Rozo Checkout](../../products/checkout/README.md). A token on two chains does not make every pair a route; confirm the pair with a [dryrun quote](api-for-advanced-used/get-fees.md).

## Pay In Tokens and Chains

[See payment currencies and networks](../../start/accepted-currencies.md#pay-in-tokens-and-chains).

### Phantom CASH on Solana

CASH is a separate token. Rozo does not currently accept it for direct payment. Never map CASH to USDC or USDT by currency value or symbol. Match the network and token mint to the order before requesting a transfer. Check [supported assets](https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/supported) and confirm the route with a quote.

If a customer already sent CASH, ask them to keep the Solana transaction signature and contact support with their order ID. Do not request a second payment while the first transfer is under review.

## Pay Out Tokens and Chains

[See settlement currencies and networks](../../start/accepted-currencies.md#pay-out-tokens-and-chains).

## API reference

### Live supported matrix

For an asset-by-asset overview, see [accepted currencies](../../start/accepted-currencies.md). The always-current, machine-readable list is served by the API itself. Use it to populate chain/token pickers instead of hardcoding:

```bash
curl 'https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/supported'
# optional filter: ?provider=rozo | ?provider=near
```

Each entry describes one (chain, token) leg in Rozo's own naming:

```json
{
  "chainId": "42161",
  "chainName": "Arbitrum",
  "chainAliases": ["arb", "arbitrum"],
  "addressFormat": "evm",
  "tokenSymbol": "USDC",
  "providers": ["rozo", "near"],
  "destinationProviders": ["rozo"]
}
```

* `providers`: rails that accept this leg as a **pay-in source**.
* `destinationProviders`: rails that can **pay out to** it. They differ for `near`: it accepts pay-ins from many chains but only settles on Base, Solana and Stellar.
* `destinationMinimumFee`: present only when the chain has its own minimum fee. Solana shows the conservative value (0.20 USD for a receiver that does not hold the token account yet; 0.01 USD when it already does), so read the exact fee for your receiver from a dryrun.
* The top-level `fees` object is the rate card per rail (see [Get Fees](api-for-advanced-used/get-fees.md)).

* `optIn`: `true` on a coin that is off unless Rozo has enabled it for the app. XLM needs the same enablement but does not carry this flag.
* `beta`: `true` on some Beta entries. A missing flag does not mean GA; use the status in the table above.

New chains and tokens appear here automatically as they are enabled. Without an API key or `appId`, the list is the public one, not filtered for your app, so an entry does not prove that your app can use it. Pass your `X-API-Key` or `?appId=<your appId>` to remove the coins that are off for your app, then confirm the pair with a dryrun.

#### Payment options

Some routes cannot be created with a single `POST /payments` call. When such a route is enabled, the response carries an optional top-level `paymentOptions` list next to `data`. The `data` list keeps its shape, and a leg that appears only in `paymentOptions` is not accepted by the standard create call.

```json
"paymentOptions": [
  {
    "route": "tron_usdt_to_stellar_usdc",
    "source": { "chainId": "728126428", "tokenSymbol": "USDT" },
    "destination": { "chainId": "1500", "tokenSymbol": "USDC" },
    "orderMode": "exactOut",
    "creationMode": "order_option",
    "beta": true,
    "quote": "POST /payments?dryrun=true",
    "create": "POST /payments (Base USDC placeholder) then POST /tron-ton-alpha"
  }
]
```

* `creationMode: "order_option"` means the route is created in two steps: an order, then a payment option for that order. Follow the linked route page.
* The field is absent when no such route is enabled. Treat it as optional. Clients that read only `data` are not affected.
* Today the entries are TRON USDT to Stellar USDC (Beta), `tron_usdt_to_stellar_usdc`, and TRON USDT to Base USDC (Beta), `tron_usdt_to_base_usdc`. See [TRON USDT pay-in, settle in Stellar USDC](supported-tokens-and-chains/usdt-tron-to-usdc-stellar.md) and [TRON USDT pay-in, settle in Base USDC](supported-tokens-and-chains/usdt-tron-to-usdc-base.md). Optimism (`10`) and World Chain (`480`) are not offered: no payout rail exists for them, so orders to them are rejected at creation. See [Routing provider](api-quick-start.md#routing-provider-optional) for how to select a rail.

> **Note on Chain IDs for Solana and Stellar:** For non-EVM chains, the API accepts **either** the numeric chain ID **or** the lowercase chain name string:
> - **Solana**: `900` or `"solana"`
> - **Stellar**: `1500` or `"stellar"`
>
> Both formats are equivalent and interchangeable in all API requests.

### Arc and Celo (beta)

No invitation is needed. Your app must accept EVM pay-ins, and the network must be open: Rozo can pause Arc or Celo at any time, in which case it leaves the live list and orders return `chainTemporarilyUnavailable`.

| Chain | Chain ID | Pay-in tokens | Settles in |
| --- | --- | --- | --- |
| Arc | `5042` | USDC | USDC on Ethereum, Arbitrum, Base, BNB Chain, Polygon, Solana, Stellar or HyperEVM |
| Celo | `42220` | USDC, USDT | USDC on the same chains |

* Create the order with the standard `POST /payments` call, using `exactIn` or `exactOut`. `anyAmount` is not supported from these chains.
* Pay-in only. An order that pays out to Arc or Celo is rejected with `unsupportedDestinationChain`.
* Both chains have per-order and total capacity limits, which can change. At capacity, new orders return HTTP `429` with `CHAIN_QUOTA_REACHED`. Try again later or offer another network.
* On Arc, an amount above the per-order limit also returns `CHAIN_QUOTA_REACHED`, and a dryrun checks capacity at that moment.
* On Celo, an amount above the per-order limit returns HTTP `400` with `amountExceedsLimit`. A Celo dryrun does **not** check these limits, so a successful quote can still be followed by a refusal when you create the order. Handle both errors on the create call.
* A Celo payment is not credited before its block is final, which usually takes about 25 to 30 minutes. Further checks follow, so wait for the order status instead of relying on elapsed time.

### Listed coins that are off for API apps

`GET /payments/supported` without an API key or `appId` can also list these pay-in coins. Rozo uses them in its own Checkout and chat. They are off for other apps by default, and an order or dryrun from an app without access is rejected:

| Coin | Chain ID | Access error for an otherwise valid request | Where a payer can use it |
| --- | --- | --- | --- |
| XLM | `1500` | `400` `invalidRequest` (`Native XLM payin on chain 1500 is not enabled for this app`) | [Rozo chat](https://rozo.ai/chat?beta=wallet) (Beta) |
| ZEC | `9133` | `403` `ZEC_NOT_ENABLED` | [Zcash checkout](https://checkout.rozo.ai/zec) |
| BTC (on-chain) | `9000` | `403` `BTC_APP_NOT_ALLOWED`. An app with access must also send its own `X-API-Key` | [On-chain Bitcoin (Beta)](../../products/checkout/btc-onchain.md) |

### Native coins (beta, invite only)

{% hint style="info" %}
**Beta feature.** The native-coin merchant program below requires an invitation. Other merchants can request an invitation in partners.rozo.ai.
{% endhint %}

The following limits apply to ETH, BNB, SOL and POL in the merchant program. The buyer pays in the native coin and the merchant still settles in USDC.

| Coin | Chain | Chain ID | Minimum pay-in | Status |
| --- | --- | --- | --- | --- |
| ETH | Ethereum | `1` | 1.00 USD | Beta |
| ETH | Base | `8453` | 0.10 USD | Beta |
| ETH | Arbitrum | `42161` | 0.10 USD | Beta |
| BNB | BNB Chain | `56` | 0.10 USD | Beta |
| SOL | Solana | `900` | 1.00 USD | Beta |
| POL | Polygon | `137` | 0.10 USD | Beta |

* The minimum is the USD value of the order, priced from the coin at quote time. An order below it is rejected with `amountTooLow` (`Minimum for <COIN> payins on chain <id> is $<min>`). Ethereum and Solana have a higher minimum because each pay-in costs more in network fees on those chains.

* Native coins are **off by default** and **invite only**. To ask for an invitation, open [partners.rozo.ai](https://partners.rozo.ai) → Settings → Supported tokens and click Request access. Once Rozo invites the account, the merchant switches each coin on or off on the same page.
* Pay-in only. The quoted amount is locked for 60 minutes and includes a conversion spread.
* During the beta, per-order and daily limits apply. An order above the limit returns `amountTooHigh`; once the daily limit is reached new native orders return `nativePayinPaused`. Stablecoin orders are not affected.
* An order with a native source for a merchant that has not enabled that coin is rejected with `invalidRequest` (`Native <COIN> payin on chain <id> is not enabled for this app`), including dryruns.
* In `GET /payments/supported`, native entries carry `"optIn": true`. Pass your `X-API-Key` or `?appId=<your appId>` to list only the native coins your account can use:

```bash
curl 'https://intentapiv4.rozo.ai/functions/v1/payment-api/payments/supported?appId=<your appId>'
```

* Order responses also include `supportedTokens`; see [API Quick Start (Merchant)](api-quick-start-merchant.md#merchant-info-and-supported-tokens).

#### How native-coin conversion works

Nothing changes on the partner side. The flow for a native-coin order:

1. The buyer sends the native coin to the order's deposit address. It arrives at the Rozo hub on the same chain.
2. Rozo converts it to USDC on that chain. ETH and SOL are converted through NEAR Intents. BNB on BNB Chain and POL on Polygon are converted through Rozo's own bridge and a DEX.
3. The partner is settled in USDC exactly as for a stablecoin order: same payout, same webhooks, same settlement time.

The partner never holds the volatile coin, and no extra integration work or action is needed. The conversion spread is already in the quoted amount the buyer pays.

### Gas drop add-on (beta)

{% hint style="info" %}
**Beta feature.** Gas drop is enabled per account on request. Other accounts get `"available": false` with `"reason": "app_not_allowed"` and an otherwise unchanged response. To request it, see [Contact us](../../contact/contact-us/README.md).
{% endhint %}

The payer can add a small amount of the destination chain's gas coin to an order that pays out USDC, so the receiving wallet can move its USDC right away. For example, an order paying out USDC on Arbitrum can also deliver a little ETH on Arbitrum.

Gas drop is separate from native-coin pay-ins. It is offered only when all of these hold:

* The order pays in USDC or USDT and pays out USDC.
* The order type is `exactIn` or `exactOut`.
* The order is routed by Rozo (`provider` is `rozo`).

It is not available on native-coin pay-ins (ETH, BNB, SOL, POL) or on orders routed through NEAR Intents. Those return `"available": false` with `"reason": "token"` or `"reason": "route"`.

Request it with `options.gasDrop` on a dryrun or a create:

```json
"options": {
  "gasDrop": { "enabled": true, "amountUsd": "1" }
}
```

| Setting | Value |
| --- | --- |
| Minimum | 0.10 USD (Ethereum: 1.00 USD) |
| Maximum | Up to 10.00 USD. The effective maximum can be lower for some gas coins, depending on the coin price at quote time |
| Step | 0.10 USD |
| Spread | 5% of the gas drop amount, rounded up to the next 0.01 USD |
| Gas coin by destination chain | ETH on Ethereum, Base and Arbitrum; BNB on BNB Chain; POL on Polygon; SOL on Solana; XLM on Stellar; HYPE on HyperEVM |

* `amountUsd` is what the payer gives up for the gas coin. On `exactIn` it comes out of the USDC payout; on `exactOut` it is added to the pay-in.
* An amount outside the range or off the 0.10 USD step returns `"available": false` with `"reason": "amount_out_of_range"`. The same reason is returned when the gas coin amount for the requested USD value is larger than Rozo can send in one gas drop, which can happen below 10.00 USD for some coins. Choose a smaller amount and quote again.
* At quote time a refused gas drop only removes the add-on: the quote is returned without it and the rest is unchanged.
* At order creation the gas coin is reserved for the order. If that reservation fails, for example because the gas inventory ran out after the quote, the API returns HTTP `409` with `gasDropUnavailable` and **the order is not created**. Request a new quote; it will show whether the gas drop is still available.
* The response `gasDrop` block shows `amountNative`, `chargedUsd`, `feeUsd` (the spread) and `principalUsd`. Example for 1 USD to Arbitrum: `chargedUsd` 1.00, `feeUsd` 0.05, `principalUsd` 0.95, delivered as ETH at the quoted price.
* The gas coin is sent after the USDC payout completes.

### CCTP V2 Domain Aliases

If you're routing via Circle's CCTP V2, you can pass the CCTP domain using the **`cctp:<N>` prefix** and the API will resolve it to the canonical Rozo chain ID before validation.

<table><thead><tr><th width="140">Alias</th><th width="180">Resolves to chainId</th><th>Chain</th></tr></thead><tbody><tr><td><code>cctp:0</code></td><td><code>1</code></td><td>Ethereum</td></tr><tr><td><code>cctp:3</code></td><td><code>42161</code></td><td>Arbitrum</td></tr><tr><td><code>cctp:5</code></td><td><code>900</code></td><td>Solana</td></tr><tr><td><code>cctp:6</code></td><td><code>8453</code></td><td>Base</td></tr><tr><td><code>cctp:7</code></td><td><code>137</code></td><td>Polygon</td></tr><tr><td><code>cctp:27</code></td><td><code>1500</code></td><td>Stellar</td></tr></tbody></table>

**Rules:**
- The `cctp:` prefix is **required**. A bare integer (e.g. `27`) is treated as a literal `chainId` and will return `invalidChainId`.
- Matching is case-insensitive and whitespace-trimmed (`cctp:27`, `CCTP:27`, ` Cctp:27 ` are all equivalent).
- `cctp:25` is **not** aliased: domain `25` belongs to Codex, which is not currently supported.
- `cctp:2` (Optimism) is not aliased: Optimism is not offered.


### USDT on Stellar (beta)

The public Beta limit is 10,000 USD per order. For fees and error responses see [Get Fees](api-for-advanced-used/get-fees.md#stellar-usdt0-beta).

Use API token symbol `USDT0` and chain ID `1500` for this asset on either side of the order. The receiver needs a trustline to the [listed issuer](../../start/token-contract-addresses.md#usdt0).

**Pay in, receive USDT0 on Stellar**

| Pay in chain | Chain ID | Pay in tokens |
| --- | --- | --- |
| Stellar | `1500` | USDC |
| Base | `8453` | USDC |
| Solana | `900` | USDC, USDT |
| Ethereum | `1` | USDC, USDT |
| BSC | `56` | USDC, USDT |
| Polygon | `137` | USDC, USDT |
| Arbitrum | `42161` | USDC, USDT |

**Pay in USDT0 on Stellar, receive**

| Payout chain | Chain ID | Payout token |
| --- | --- | --- |
| Stellar | `1500` | USDC |
| Base | `8453` | USDC |
| Solana | `900` | USDC |

USDT on Stellar to USDT on another chain is part of the [private USDT payout beta](../../start/accepted-currencies.md#pay-out-tokens-and-chains). Any other pair with Stellar USDT on one side, for example Stellar USDT to USDC on Ethereum or BSC, is rejected with `unsupportedRoute`.

### EURC PayIn  & PayOut

EURC is available on Base and Stellar. See [EURC asset identifiers](../../start/token-contract-addresses.md#eurc).
