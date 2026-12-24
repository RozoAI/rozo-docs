---
name: verify
description: Check a rozo-docs change before calling it done. Use after editing Markdown pages, navigation, redirects, OpenAPI files or code examples, and before opening or updating a PR.
user-invocable: true
---

# Verify a rozo-docs change

Run from the repo root. The site is rendered by GitBook, and there is no local preview or link checker in this repo.

**Allow-rule.** Start every command here with `env -i` and only the variables shown, never the inherited shell environment, and exercise only the flows this skill names as mock. Anything else needs the founder.

## Markdown pages

1. Read the changed page top to bottom as the reader it is for, then read `git diff`.
2. For every relative link you added or changed, confirm the target file exists and the `#anchor` matches a heading there.
3. A new page needs a line in `SUMMARY.md` (exception: the maintainer docs `docs/PRODUCT.md` and `docs/DESIGN.md`). A moved or renamed page also needs a redirect in `.gitbook.yaml`; the destination must be a repo file path ending in `.md`, not a site URL.
4. Prices, limits and supported coins: link to the reference page instead of repeating the value.

## OpenAPI files (`docs/openapi-*.yaml`)

```sh
env -i PATH="$PATH" HOME="$HOME" node scripts/validate-openapi.mjs    # or add one file path
```

CI runs the same command with Node 22. It first installs its own pinned packages from npm, so it needs network access.

## Buyer API example (`scripts/examples/buyer-api`)

Mock flow: run it from that folder with Node 22.18 or later. It has a mock server: no key, no funds.

```sh
env -i PATH="$PATH" HOME="$HOME" node run-offline.ts                  # read the printed steps
env -i PATH="$PATH" HOME="$HOME" node --test buyer-api.test.ts
env -i PATH="$PATH" HOME="$HOME" npm ci --ignore-scripts
env -i PATH="$PATH" HOME="$HOME" npm run typecheck
```

## Not checkable here

- The rendered page: only visible on the docs site after the change is merged. Say that it was not seen rendered.
- `scripts/examples/payment.mjs` calls the live API with a real key, and `scripts/stellar-g-to-c.sh` is a mainnet flow that can send funds. Neither is a mock: running them needs the founder. The same goes for any request in a page that calls the live API.

Say what you ran and what it showed. If a command failed, give the error.
