# Release pipeline and rollback for an agent-built app

A media production website and a knowledge hub run on one VPS in Docker behind a reverse proxy. Code is written by AI agents in parallel lanes; two outside collaborators also deploy the hub by hand. This pipeline decides what may reach production, when, and how to go back.

Scripts and server files are private. [`examples/release-runbook.md`](examples/release-runbook.md) is the step list the lead session follows, de-branded.

Live demo: [open it](../demo/index.html#board), tab "Request board": release window with stale-branch and quiet-time checks, then one-click rollback. Sample data, runs in the browser.

## Business problem

- Agents worked from branches cut at different times. A deploy of a stale branch would silently remove a hotfix someone deployed an hour earlier.
- The health route answered "ok" while every button on the page was dead: a partial commit broke the page script on 18 Nov 2026 and the health check let it through.
- A route added in the dev server but missing in the production wrapper worked locally and returned 404 live.
- 21 deploys of the main app in two days (24–25 Nov) meant users were interrupted mid-render.
- An SSH drop during a deploy left production returning 502 for about 17 minutes (22 Nov).

## How it works

```mermaid
flowchart TD
  A[Lane finishes branch] --> B["Stale-branch check (bash, read-only)<br/>reads the live image tag on the server,<br/>refuses a hash that does not contain it,<br/>names files other branches also change"]
  B -->|clean| C[Hash to lead, 5 lines]
  C --> D{Release window<br/>12:00 / 21:00 WIB<br/>or prod hotfix}
  D --> E[Lead merges ready hashes into one candidate]
  E --> F["Release script (never deploys)<br/>1. stale-branch check<br/>2. clean worktree + npm ci<br/>3. unit tests<br/>4. deploy check: page parse, node --check,<br/>env names vs server, prod routes, live commit inside<br/>5. quiet-time check"]
  F -->|any FAIL or BUSY| X[Stop: fix or wait]
  F -->|several lanes, DB change, WARN| R[Release checker agent, read-only]
  F -->|all OK| G[Script prints the deploy command]
  R --> G
  G --> H[Lead runs deploy: build image, health check]
  H --> I[Move live tag, tell other sessions,<br/>update request board]
  I --> J[Release checker after deploy:<br/>served page parses, app log, 5xx count]
  J -->|broken| K[One-command rollback to previous image]
```

Static image of this diagram: [flow.svg](flow.svg).

### Checks and what each one catches

| Check | Catches | Cost |
|---|---|---|
| Stale-branch check (69-line bash script) | A hash that does not contain the commit running in production; files another branch also changed in the last 3 days | Seconds, no tokens. Reads the running container's image tag, not a git tag, because collaborators deploy without moving tags |
| Unit tests in a clean worktree | Regressions, without a half-edited worktree leaking in | Minutes; durations logged per run |
| Page parse + `node --check` + `require` check | A dead page script or a server file that does not load: the 18 Nov failure | Seconds |
| Env names vs the server | A new variable the code needs that the server does not have. Only names are read (`cut -d= -f1`), never values | Seconds |
| Production routes | A dev route missing in the production wrapper (404 live) | Seconds |
| Quiet-time check (46-line script) | Unfinished renders in the last 6 hours (MCP and web) and API requests in the last 10 minutes | Seconds. `BUSY` means wait or warn users of the deploy minute |
| Release checker agent | Merge order of several lanes, database changes that make rollback unsafe, warnings that need judgment | Tokens; only called when needed |

### Rollback

| Layer | How |
|---|---|
| Code | Every deploy is a Docker image tagged with commit and config hash. One command goes back one step, or to any tagged commit. The deploy tool keeps the last 5 images; named rollback points are also copied to a backup image repo that is never pruned. |
| Rollback points | Before a large change, a git tag plus a backup image, listed in a rollback table with what each point contains and whether it is database-safe. |
| Database | Manual SQLite backup on the server before risky changes; daily copies pulled to a machine outside the server, checked for integrity each time, along with a git bundle of the code and an encrypted server backup. |
| Database restore | Only with my yes, because data written after the backup point is lost. The ops agent prepares the restore script; the lead runs it. |
| Hub | No deploy tool. Each hub deploy is a reviewed script that backs up the data folder before a migration and names the previous tag for rollback. |

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| Two release windows instead of deploy-on-merge | One combined check; users are not interrupted many times a day | A finished change can wait up to half a day |
| Read the live commit from the running container | Hand deploys by collaborators do not move git tags | One SSH call per check |
| The release script prints the deploy command and never runs it | A human-supervised lead session makes the last step on purpose | One manual step |
| Unit, parse and smoke only before deploy; end-to-end goes to a nightly backlog I confirm | Faster windows, fewer tokens | Some UI bugs surface later |
| Release checker agent only on merges, database changes or warnings | Tokens are spent where judgment is needed | Simple releases rely on the script alone |
| Never call the deploy tool's status flag from checks | It writes the deploy log and sends me an alert | Checks read the log file directly |
| Env values never leave the server | Agents and scripts work with variable names only | Value mistakes are not caught by the check |
| Rollback points in a table with a database-safe column | One-step rollback is wrong after a schema change; the table says so before anyone needs it | The table must be updated on each big deploy |

## Numbers you can check

Counted 1 Dec 2026, read-only.

| Number | Source |
|---|---|
| Release script 108 lines; stale-branch check 69; quiet-time check 46; test wrapper 17 | `wc -l` on the scripts |
| 23 hub deploy scripts and 20 one-off server change scripts, each reviewed before the lead ran it | `ls` on the deploy folder |
| Deploy check hook tested on 7 cases before install: healthy commit, lost hotfix, broken page, broken page + force, tag with git-tag prefix, commit without the script, new env name | deploy check notes |
| 11 rollback points recorded on 23 Nov 2026, each with commit, contents and image | rollback table |
| 1,920 test runs logged since 21 Nov with duration and exit code | test-run log |

## What this does not cover

- The deploy-check hook inside the server's deploy tool was prepared and tested locally, but the server-side `docker run` path has not been tested on the VPS.
- No automated canary or traffic split: one VPS, one container per app.
