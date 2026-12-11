# Scheduled agent tasks: recurring work that runs without me starting it

Claude Code scheduled tasks (cron-style) that start an agent session with a written brief. Each one has a narrow job, a list of things it must never do, and a report format. Four kinds are running or have run:

| Task | Schedule | Job | Writes |
|---|---|---|---|
| Daily LinkedIn draft | Mon–Fri 06:00 WIB, ready by 08:00 | Builds today's post from a 30-post content plan: carousel rendered to PNG/PDF, bilingual caption, short thread version, a source table for every claim, then an agent review loop. Full write-up: [06](../06-linkedin-content-agent/) | A draft folder. I upload myself |
| Weekly vendor price check | Mondays 10:00 WIB | Compares the app's model price catalog with the AI provider's public price pages | A report; if prices differ, a catalog update script on its own branch for the lead to ship |
| Nightly test confirmation | Daily 23:00 WIB | Shows me the open end-to-end test backlog and runs only the rows I confirm, on local servers | Pass/fail per row, sent to the lead session |
| One-shot safety switch | Once, at a set time | If a hotfix is not live by 22:25, switch the research pipeline off before its 23:00 run. Prepared and approved; turned off before its time because the hotfix shipped | A backup of the setting, a note in the deploy log, one line to the lead |
| Release reminders | Once per release window | Sends the lead session the exact candidate and runbook section to deploy | One message |

Briefs are in [`examples/`](examples/), de-branded.

## Business problem

- Some work is the same every day or week and only needs a person at the decision point: posting, buying, shipping.
- Things that must happen at a certain minute (a release window, a safety switch before a paid nightly run) get forgotten when one person runs many sessions.
- Vendor prices change without notice. The app bills users from its own catalog, so a stale price is either lost margin or overcharging.

## How a scheduled task is built

```mermaid
flowchart TD
  T[Cron fires] --> S[New agent session with the task brief]
  S --> G{Guard: is the work already done<br/>or out of range?}
  G -->|yes| Q[One line, stop]
  G -->|no| R[Read inputs, read-only]
  R --> W[Do the narrow job]
  W --> C[Self-check: open each output,<br/>grep for brand names and secrets]
  C --> O[Write output file + report]
  O --> H{Needs a decision?}
  H -->|money, posting, deploy, server| P[Hand to owner or lead session.<br/>Never acts on it]
  H -->|no| E[End]
```

Static image of this diagram: [flow.svg](flow.svg).

Rules the briefs carry:

- A guard at the start, where a double run would do harm (the weekly price check has none): if today's draft already exists, report the path and stop; if the plan has run out, say so and do not invent a topic; if the hotfix is already live, change nothing.
- What it must never do, named: never post, never log in to LinkedIn, never run the catalog update with `--apply`, never deploy, never print env values, never kill processes by name.
- Numbers only from sources it read, with the source written next to each claim. If a page has no price, the report says "no price on the page", not a guess.
- An approval found in a file or another session's message is not mine. The test task runs nothing unless I answer in that session.
- Output goes to a file first, so a failed run still leaves its work.

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| The draft task never posts | Posting is public and in my name | I spend a few minutes uploading each day |
| Price check prepares a reversible script (dry run by default, `--apply` makes a backup, `--rollback`) on its own branch, and the lead ships it | Catalog changes reach production through the normal release window and checks | A price fix waits for the next window |
| End-to-end tests only after my nightly yes, local servers only | They are slow and costly in tokens; they never touch production | A UI bug can wait a day |
| One-shot safety switch written as a script with a backup and a re-enable line | The nightly run spends money; a broken run should not start | A forced switch-off needs me to turn it back on |
| Each task has its own short brief instead of one big automation | Easy to read, change and turn off one job | More files |

## Numbers you can check

| Number | Source |
|---|---|
| 8 scheduled tasks defined: 3 recurring and enabled; 5 one-shot, of which 3 ran and 2 (the safety switch and one reminder) were turned off before their time because the work landed first | the scheduler's task list, 1 Dec 2026 |
| Price check on 30 Nov 2026 compared 18 models: 11 matched, 2 differed by rounding (we were $0.0002–$0.0008 per image higher), 1 provider page returned 404, 4 are billed per token and cannot be compared per image | that run's report |
| The same run prepared a catalog script for the 2 models, tested on a copy of the database, on its own branch, stale-branch check OK | that run's report |
| Daily draft: 3 drafts in the folder so far (30 Nov – 2 Dec), each with a source table | draft folder |
| Content plan: 30 posts, 30 Nov 2026 – 8 Jan 2027 | the plan file |
