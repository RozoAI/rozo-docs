---
name: verify
description: Check a rozo-docs change before calling it done. Use after editing Markdown pages, navigation, redirects, OpenAPI files or code examples, and before opening or updating a PR.
user-invocable: true
---

# Verify a rozo-docs change

Run from the repo root. The site is rendered by GitBook, and there is no local preview or link checker in this repo.

## Markdown pages

1. Read the changed page top to bottom as the reader it is for, then read `git diff`.
2. For every relative link you added or changed, confirm the target file exists and the `#anchor` matches a heading there.
3. A new page needs a line in `SUMMARY.md`. A moved or renamed page also needs a redirect in `.gitbook.yaml`; the destination must be a repo file path ending in `.md`, not a site URL.
4. Prices, limits and supported coins: link to the reference page instead of repeating the value.

## OpenAPI files (`docs/openapi-*.yaml`)

`node scripts/validate-openapi.mjs`, or add one file path to check only that file. CI runs the same command with Node 22. It installs its own pinned packages first, so it needs network access.

## Buyer API example (`scripts/examples/buyer-api`)

From that folder, with Node 22.18 or later. It uses a mock server: no key, no network, no funds.

- `node run-offline.ts` and read the printed quote, confirm, create and status steps
- `node --test buyer-api.test.ts`
- `npm ci --ignore-scripts && npm run typecheck`

## Not checkable here

- The rendered page: only visible on the docs site after the change is merged. Say that it was not seen rendered.
- `scripts/examples/payment.mjs` calls the live API with a real key, and `scripts/stellar-g-to-c.sh` is a mainnet flow that can send funds. Do not run them to verify; a real payment needs the founder.

Say what you ran and what it showed. If a command failed, give the error.
