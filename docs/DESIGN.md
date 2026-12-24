# Design principles: ROZO docs

The full visual rules, tokens and master design prompt are in `contact/media-kit/design-system.md`. This page only covers how to apply them to documentation.

This is a maintainer doc and a deliberate exception to "every new page goes into `SUMMARY.md`": do not add it there.

## Page structure

- Front matter carries a one-sentence `description`, and an `icon` where neighbouring pages have one.
- One `#` title, a short opening that says what the page helps with, then `##` sections in the order the reader needs them.
- Use a table to choose between options or compare facts, numbered steps for a sequence, and prose for the rest.
- Give a short path to a working example.
- Images live in `.gitbook/assets`.

## Voice

- Declarative, technical and quiet. State what happens; do not sell.
- Sentence case for headings and labels. Product names keep their case: ROZO, USDC, SDK, POS.
- Avoid "seamless", "revolutionary", "next-gen", "empower", "unleash" and crypto slang. No emoji.
- Write errors as what happened plus where, then give a safe next step.
- Prefer the words settle, route, intent, rail, chain, net and clear.

## Formats

- Amounts with the asset code and meaningful precision, for example `48.20 USDC`.
- Dates as `2026-06-21` or `Jun 21, 2026`. Times in 24h with the timezone.
- Shorten addresses to the first 6 and last 4 characters. OpenAPI examples must not contain real-looking addresses or keys; the validator rejects them.
- Label sample data as sample data.

## Open questions for the founder

- Some pages use emoji in titles and icons, but the design system says no emoji. Remove them?
- The company name appears as both "Rozo" and "ROZO" in these docs. Which form is right in running text?
- The media kit says "Visa for stablecoins", while the vision page says "not another layer on top of old payment rails". Which line should new pages follow?
