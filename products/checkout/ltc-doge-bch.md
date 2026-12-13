---
description: >-
  Pay an OpenRouter invoice with LTC, DOGE or BCH. Single-use deposit address,
  refund address required, unused coin returned to it, $500 per order. Beta.
icon: coins
---

# LTC, DOGE and BCH (Beta)

ROZO Checkout accepts Litecoin (LTC), Dogecoin (DOGE) and Bitcoin Cash (BCH) for OpenRouter invoices, in Beta. You send the coin from your own wallet to a single-use deposit address. It is converted to USDC and ROZO pays your OpenRouter invoice. ROZO holds no wallet for these coins.

| | Litecoin | Dogecoin | Bitcoin Cash |
| --- | --- | --- | --- |
| Coin | LTC | DOGE | BCH |
| Chain id | `9001` | `9003` | `9004` |
| Typical arrival after you send | About 15 minutes | About 10 minutes | About 60 minutes |
| Refund address | Required: your own Litecoin address | Required: your own Dogecoin address | Required: your own Bitcoin Cash address |
| Maximum per order | $500, service fee included | $500, service fee included | $500, service fee included |

Arrival times are typical, not guaranteed: they depend on block times and the confirmations each network needs.

## What you need

* An **OpenRouter** Coinbase payment link. These three coins pay OpenRouter invoices only; other services do not offer them.
* A **refund address** on the same coin's network, that you control. It is required to create the order. If the conversion cannot complete, or part of your coin is not used, that coin is sent back to this address. Use your own wallet address, not an exchange deposit address, and check it carefully: a wrong address cannot be corrected later.

## On the web

Open [checkout.rozo.ai](https://checkout.rozo.ai), paste your OpenRouter payment link and pick LTC, DOGE or BCH when the page offers it for your invoice. Enter your refund address, then send the exact amount shown to the deposit address before the timer ends.

## With the MCP server

Use the remote MCP server `https://mcp.rozo.ai/mcp`. Call `quote_invoice` with the payment link; the coin is available for that invoice only when `supportedSources` lists it. Then call `create_deposit_order` with `chainId` (`9001`, `9003` or `9004`), `tokenSymbol` (`LTC`, `DOGE` or `BCH`) and `refundAddress`. Without `refundAddress` the tool refuses and creates nothing.

## With the API

The same public calls as the rest of the checkout API (see [checkout.rozo.ai/llms.txt](https://checkout.rozo.ai/llms.txt)). No `?beta=` parameter is needed.

1. Quote: `POST https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/quote-invoice` with `{"url": "<payment link>"}`. The coin is available for that invoice only when `supportedSources` lists it, for example `"9001": ["LTC"]`. `sourceMeta` gives the typical arrival time (`eta_seconds`) and confirms that a refund address is required, and `nativeMaxUsd` gives the per order maximum.
2. Create: `POST https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/create-invoice` with the payment link, the `quoteReceipt` from step 1, `source: {"chainId": "9001", "tokenSymbol": "LTC"}` (or `9003` DOGE, `9004` BCH) and `refund_address`, your own address on that coin's network. Without a valid `refund_address` the order is refused. Check that the returned `source` is the coin you asked for: an unexpired order on the same link is reused as it is. Use `raw.source.amount` for the exact coin amount, `raw.source.receiverAddress` for the deposit address and `quoteExpiresAt` for the deadline. Save the top-level `rozoPaymentId` for status checks.
3. Status: poll `GET https://apiserver.mpprouter.dev/v1/services/rozo-agent-api/invoice-status?rozo_payment_id=<rozoPaymentId>`. For a real merchant invoice, `routerState.status: "paid"` confirms settlement. Once a payment is seen, do not pay again.

Example create body:

```json
{
  "url": "https://payments.coinbase.com/payment-links/pl_...",
  "quoteReceipt": "<quoteReceipt from quote-invoice>",
  "source": { "chainId": "9001", "tokenSymbol": "LTC" },
  "refund_address": "<your own Litecoin address>"
}
```

## Rules

* Send exactly `raw.source.amount` of the coin to `raw.source.receiverAddress`, on that coin's own network, once, before `quoteExpiresAt`. Your wallet's network fee goes on top. If you withdraw from an exchange, make sure its withdrawal fee is not taken out of the amount.
* The deposit address is single use: it belongs to this order only. Never reuse it, never send a second payment to it, and never copy it from wallet history.
* If the conversion cannot complete, the coin you sent is returned to your refund address. If you send more than asked, or part of the coin is not used, that part is returned to your refund address too. Returns are paid in the same coin, minus that network's fee.
* If you sent less than asked, or paid after the deadline, do not send more: contact hi@rozo.ai with the payment link and your transaction ID.

## Fees

The coin amount already includes the 1% ROZO service fee and an exchange rate margin, and is shown before you pay. The network fee for sending your coin goes to the network, not to ROZO.

## Availability

LTC, DOGE and BCH are in Beta, for OpenRouter invoices only, with a maximum of $500 per order, service fee included. For a larger invoice, pay with USDC or USDT. Availability can change per invoice; when `quote-invoice` does not list a coin, pay with another one.
