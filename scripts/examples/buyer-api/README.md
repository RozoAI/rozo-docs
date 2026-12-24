# Buyer API offline example

Quote, confirm, create and track a wallet transfer and a gift card purchase paid with Stellar USDC, against an in-memory mock. No key, no network, no funds.

```bash
node run-offline.ts               # Node.js 22.18 or later
node --test buyer-api.test.ts
npm ci --ignore-scripts && npm run typecheck   # optional
```

Guide: [Offline TypeScript Example](../../../integration/buyer-api/offline-example.md). API guide: [Buyer API Quick Start](../../../integration/buyer-api/README.md).

The mock follows the published paths, headers, field names and status values. Every address, memo, amount, fee and identifier in it is invented.
