# Product principles: ROZO docs

What this documentation is for. Drawn from `README.md`, `CONTRIBUTING.md` and the pages under `start/`.

This is a maintainer doc and a deliberate exception to "every new page goes into `SUMMARY.md`": do not add it there.

## Who it is for

- Developers adding payments to a merchant or website.
- Wallet and app teams funding wallets or moving funds across chains.
- People building agents that pay invoices or paid APIs, and the agents themselves.

## What a page must do

- Start from the reader's task and recommend one guide. Nobody should have to learn every product first.
- Say what access is needed: app, key, or a feature ROZO must enable.
- Use the status labels GA, Beta, Invite-only and Dedicated route as defined in `start/overview.md`.
- Give a completion check. A quote or a created order is not a completed payment.
- Link to the canonical API reference instead of repeating schemas, prices or limits.
- Keep published paths stable, and add a redirect in `.gitbook.yaml` when one must change.

## What it must never do

- Tell a reader to pay again when a payment is unclear. Check the existing one first.
- Ask for, or show, a private key, seed phrase or real API key.
- Imply that every route, coin or account type works with every product.
- Promise that funds sent on the wrong network or to the wrong address can be recovered.
- Hide custody: say when funds are in transit and not in the payer's wallet.

## Values behind it

Users control their own funds, open systems are better than closed networks, and users are protected through mechanisms, not promises (`start/vision-and-missions.md`).

## Open questions for the founder

- Which reader comes first when a page cannot serve merchants, wallets and agents equally well?
- Should the docs be offered in languages other than English?
- What tells us a page works: a first successful API call, fewer support questions, or something else?
