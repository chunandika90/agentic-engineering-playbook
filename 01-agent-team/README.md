# A team of 22 Claude Code agents with one lead

One person builds and runs two production web apps (a media production website and a knowledge hub) plus a social media content team, using 22 role-based Claude Code agents. The controls are the ones I used with human teams: one intake, written decisions, separated duties, review before every release.

Source code and the real briefs are private. The examples in [`examples/`](examples/) are the real files with names, products, servers and people replaced.

Live demo: [open it](../demo/index.html#board), tab "Request board": request board simulator: lanes, QA and security gates, stale-branch check, owner yes for money, release window, rollback. Sample data, runs in the browser.

## Business problem

In the first two days without structure (24–25 Nov 2026):

- About 10 agent sessions ran at the same time.
- 21 deploys of the main app and 9 of the hub in two days.
- Branches cut from stale versions nearly overwrote live work.
- Two sessions got different answers from me to the same question.
- Several sessions edited the same 310 KB UI file.
- Tests ran twice and long reports were read again and again, so tokens were wasted.

Earlier incidents had shown the risk: a partial commit made without context took production down (18 Nov), killing processes by name pattern stopped another session's test server and deploy (21–22 Nov), and an SSH drop during a deploy left production returning 502 for about 17 minutes (22 Nov).

## How it works

A lead session runs a written playbook (a Claude Code skill). It plans, splits the work, briefs role agents, reads what comes back, and reports to me. Role agents do the hands-on work. No agent can start another agent (`disallowedTools: Agent` in all 22 briefs), so delegation only goes through the lead.

| Group | Roles | Count |
|---|---|---|
| App development | frontend and backend for each app | 4 |
| Quality and release | QA for each app, security reviewer, release checker, server operator (read-only) | 5 |
| Product | product manager (market, pricing, specs), product owner (backlog, acceptance criteria, review as each user type) | 2 |
| Docs | technical writer, page designer for dashboards and reports | 2 |
| Content | creative director, brand lead, scraper, data engineer, social media analyst, writer, visual producer, generation analyst, reviewer | 9 |

Every brief says what the role must not do. Developers never commit or deploy. QA never fixes code and never tests against production. The security reviewer and release checker change nothing. The content team writes ideas and production sheets but never presses Generate, because renders spend money.

Model choice per role: 20 briefs run on Opus, 2 mechanical roles (scraper, data engineer) on Sonnet. QA re-checks run on Sonnet at medium effort.

### From my message to production

```mermaid
flowchart LR
  O[Owner] -->|request, quoted verbatim| L[Lead session]
  L --> B[(Request board)]
  L -->|contract + brief| D[Lane: developer agent]
  D --> CR[Lead reads diff + code review]
  CR --> S[Security reviewer]
  CR --> Q[QA agent]
  S -->|block| D
  Q -->|findings| L
  S -->|pass| H[Stale-branch check]
  Q -->|pass| H
  H --> W[Release window script]
  W -->|several lanes, DB change or warning| R[Release checker]
  W --> DEP[Deploy by lead]
  R --> DEP
  DEP --> LIVE[Live + live tag]
  LIVE --> R2[Release checker reads live site]
  L -.->|money, server, posting, content policy| O
```

Static image of this diagram: [flow.svg](flow.svg).

### Rules of work

| Rule | What it means |
|---|---|
| One door | Every request goes to the lead and becomes one row on a request board, with my words kept verbatim. |
| Status flow | `received → in progress → ready → live`, or `cancelled` by me. |
| Decision log | My answer counts once it is written in the decision log. Two different answers: the latest wins and the lead confirms once. |
| A request is a yes to deploy | Money, server and secret changes, posting, deleting data, content policy and choosing between options still need my own yes. A report from an agent or another session never counts as my yes. |
| Four fixed lanes | Main app server + MCP, main app UI, hub, ops + content. A new request joins the queue of the lane that holds the module. |
| One lane per file | Only the UI lane edits the main UI file. Four core files never have two tasks at the same time. |
| Contract first | Cross-lane work starts with a written contract (routes, fields, who sends what, limits). Only the lead changes it. |
| Release windows | 12:00 and 21:00 WIB. Hotfix for a production bug any time, one commit. |
| App = MCP | Every app feature also ships as an MCP tool in the same task ([02-mcp-server](../02-mcp-server/)). |
| No tests against production | Unit, smoke and manual checks run on localhost only. Production gets read-only checks after a deploy. |
| Five-line hand-over | A finished branch reaches the lead as: hash, what changed, tests run, env/migrations, what was not checked. |
| Reports saved before summary | Every agent report is written to a file first, so a session that breaks off loses its chat, not its work. |

### Triage

The lead sorts QA, review and security findings, not me:

- Real bug, failing test, security gap: fixed at once by the owning agent.
- Product choice (scope, cost trade-off, nice to have): one brief to the product owner agent, which answers fix now, backlog or drop, with a reason.
- Anything that spends money, changes the server or production data, or touches content policy: comes to me as a fact, with no recommended rule.
- A finding still open after two re-checks: the lead stops and asks me.

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| One door + decision log | No double work, no conflicting answers | The lead is a single point; a request can be logged late |
| Four fixed lanes | About 10 parallel sessions down to 4, each knows its modules | Work in one lane queues |
| Contract first | One cross-module change had taken 3 rounds without it | 10–20 extra minutes at the start |
| Two release windows | One combined check instead of many small deploys | A result can wait up to half a day |
| Live tag + stale-branch script | A stale branch is caught before it reaches the lead, by a bash script that costs almost no tokens | One more script to maintain |
| Unit, parse and smoke checks only; end-to-end tests go to a nightly backlog I confirm | Less test time and fewer tokens | Small bugs can survive longer |
| Keep the 310 KB UI file whole; one lane owns it | Conflicts gone without a refactor | The UI lane has the longest queue |
| Agents cannot start agents | Delegation stays visible and costed in one place | The lead does more coordination |
| Cheaper model for mechanical roles and re-checks | Fewer tokens | Cheaper models make more mistakes on work that needs thinking |
| "Decide whether the team is worth it" | A question or a one-file fix is done by the lead alone; agents start with no context and cost tokens | Judgment call each time |

## Numbers you can check

Counted 1 Dec 2026 from the files and repos, read-only.

| Number | How it was counted |
|---|---|
| 22 role briefs, 1,494 lines | `ls` and `wc -l` on the agents folder |
| Lead playbook: 174 lines | `wc -l` on the skill file |
| 70 requests on the board: 47 live, 13 received, 2 in progress, 2 ready, 2 cancelled, 4 other (parked, backlog, switched off, wave) | first word of the status column |
| 36 request files, 567 saved agent reports | `ls \| wc -l` on the two folders |
| 4 written cross-lane contracts | `ls` on the contract files |
| Main app: 403 commits, first on 14 Nov 2026, latest 1 Dec 2026 | `git rev-list --all --no-merges --count`, `git log` dates |
| 1,920 test runs logged with duration and exit code since 21 Nov | rows in the test-run log written by a wrapper every test goes through |
| Cost of the agent team: flat Claude subscription, $200 a month | my plan; invoice not attached |

## Files here

- [`examples/release-checker-brief.md`](examples/release-checker-brief.md): one full role brief, de-branded.
- [`examples/lead-playbook-excerpt.md`](examples/lead-playbook-excerpt.md): lanes, release steps, triage and QA sizes from the lead's playbook, de-branded.
