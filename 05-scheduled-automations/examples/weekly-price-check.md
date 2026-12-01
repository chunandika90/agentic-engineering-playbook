---
name: weekly-vendor-price-check
description: Every Monday, compare the app's model price catalog with the AI provider's public prices and report the differences
schedule: "0 10 * * 1"
---

<!-- Translated from Indonesian and de-branded. Provider, server and paths replaced. -->

Weekly price check of the media production website's model catalog. Read-only: change nothing in production.

1. Read the active model catalog from the production database, read-only (open SQLite with `readOnly: true` inside the running container): id, label, kind, provider, model id, price, unit, options (price per resolution, per duration, with audio, edit price) and the date in the note.
2. For each model from the AI provider, open its official model page (or the provider's pricing page) and write down the price it states per resolution or duration. If the page states no price, write "no price on the page". Do not guess.
3. Compare. Any difference (per second, per clip, per resolution, per image) is written with both numbers and the source.
4. Write the report to `reports/<date>-price-check.md`: table model | our price | provider price | difference | source + date read.
5. If anything differs, prepare a catalog update script in the app repo following the existing catalog-script pattern (dry run by default, `--apply` makes a backup, `--rollback`), commit it on branch `claude/price-<date>`, then send a summary to the lead session so the lead ships it in a release window. Never run `--apply` yourself.
6. If nothing differs, the report is one line: "All prices match".

Report language: casual Indonesian, short. Never show secret values.
