---
description: >-
  A TypeScript example of the buyer flow that runs against an in-memory mock:
  no key, no network, no funds.
---

# Offline TypeScript Example

The example in [`scripts/examples/buyer-api`](https://github.com/RozoAI/rozo-docs/tree/main/scripts/examples/buyer-api) walks through two purchases paid with Stellar USDC, a wallet transfer and a gift card, from quote to arrival. It talks only to a mock server inside the same process, so you can study and test your flow logic before you hold any credential.

## Run it

Node.js 22.18 or later runs the TypeScript files directly. No packages are needed to run or test.

```bash
cd scripts/examples/buyer-api
node run-offline.ts               # the walk-through
node --test buyer-api.test.ts     # 15 tests
```

Optional type check, which installs two pinned development packages:

```bash
npm ci --ignore-scripts && npm run typecheck
```

## What is in it

| File | Purpose |
| --- | --- |
| `client.ts` | A small client. Sends the Orders key only to the payment API and the Buyer Bearer only to the gift purchase API. The transport is injected |
| `flows.ts` | Quote, confirm, create and recover; payment instructions for Stellar USDC; mapping of order status to "paid" and "delivered" |
| `mock-server.ts` | The in-memory stand-in for both services, with a clock and switches for a lost answer, a confirmed payment, a ready card and a review case |
| `run-offline.ts` | Prints one transfer and one gift card purchase step by step |
| `buyer-api.test.ts` | The rules below, as tests |

## Rules the tests hold

* Each credential reaches its own service and never the other one. Swapped credentials are refused.
* A quote creates nothing. No order exists unless the user said yes to the quoted summary.
* A quote that expired during confirmation is quoted and confirmed again, never ordered.
* A lost create answer is read back (transfer) or retried with the same idempotency key and body (gift card). There is never a second order.
* Payment instructions come only from a created, unpaid, unexpired order. A shared Stellar address without its memo is refused; a single-use address is shown only when it is ready and memo-free.
* The amount to send is the one on the order, not the quote total.
* "Payment received" is not "delivered" for a transfer, and not "card ready" for a gift card. A review state stops the flow and never asks for a second payment.
* An order read never contains the card. Only the claim URL is passed on.

## What the mock is and is not

Paths, headers, field names and status values follow the published references. Addresses, memos, amounts, fees, validity windows and identifiers are invented, and the Stellar address is deliberately invalid so that no wallet will send to it. The mock models only the fields the example reads, and only a few error cases. It is not a sandbox and does not predict fees, limits, timing or availability.

## Going from the mock to production

1. Replace the mock transport with one that calls `fetch`, with a timeout, on your server.
2. Read the Orders key and any buyer credential from your secret manager. Do not print them.
3. Replace the automatic `confirm` with your real user confirmation.
4. Start with read-only calls: `GET /payments/supported` and a dry-run quote.
5. Follow the [quick start](README.md) for the first real order, with an amount you are authorised to spend.
