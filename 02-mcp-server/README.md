# MCP server: the same controls for AI agents and people

The media production website is also an MCP server. AI agents (Claude Code, Claude Desktop, Cursor and other MCP clients) use the app with a user's API key, without opening the UI. My content team's agents run research, fill the content calendar and read posting reports through it.

Code is private. This page describes the design; [`examples/tool-catalog.md`](examples/tool-catalog.md) lists the tool groups with cost and role per tool.

Live demo: [open it](../demo/index.html#tools), tab "MCP tool catalog": searchable catalog of all 68 tools with role, cost and read-only filters. Sample data, runs in the browser.

## Business problem

- A feature that exists only in the UI cannot be automated.
- The content team's agents need the app for research, calendar work and reports.
- Paid tools (image and video renders) in the hands of an agent can burn money with a loop or a retry.
- My rule from 24 Nov 2026: whatever is built in the app is built in MCP in the same task. Without it, the app and the agents drift apart and agents start working around the rules.

## How it works

Two ways in:

| | Remote endpoint | Local package (stdio) |
|---|---|---|
| Install | None, stateless HTTP POST | npm package on the user's machine |
| Use | Recommended | Only for local files, which the remote endpoint cannot read |
| Tools on 1 Dec 2026 | 68 | 62, most forwarded to the remote endpoint |

```mermaid
flowchart LR
  Agent[AI agent / MCP client] -->|HTTPS POST + API key| Remote[Remote MCP endpoint]
  Agent -->|stdio| Local[Local MCP package]
  Local -->|local file as data URI, same key| Remote
  Remote --> Auth[Key -> user, role, group]
  Auth --> Schema[JSON Schema check<br/>unknown argument = 400]
  Schema --> Limits[Rate limits, daily spend cap,<br/>same-minute duplicate check]
  Limits --> Funcs[Same server functions as the web app]
  Funcs --> Gen[Render router -> AI providers]
  Funcs --> Edit[ffmpeg finishing and edits, $0]
  Funcs --> Cal[Content calendar + posting]
  Funcs --> Res[Research pipeline]
  Funcs --> Ledger[(Transaction number + cost log)]
```

Static image of this diagram: [flow.svg](flow.svg).

A full flow through MCP: create character and dialogue → generate video → check job → finish or edit → library → calendar slot → generate for the slot → pick a take → apply the editing plan (quote first, then run) → post or schedule → check the post.

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| Tools call the same server functions as the app, as the key's owner | Roles, groups, cost and library rules are enforced in one place for both | Every tool must map to a real server function |
| App = MCP in the same task, including docs | The two never drift | Each feature costs a bit more; a release that touches MCP raises the package version once |
| One exception to parity: the content filter on the key path is the more open trial setting | Owner's decision for the trial period | Documented as the only difference |
| Calendar and posting routes are not open to API keys directly, only through tools | Keys reach an allowlist of routes | New routes need an explicit tool |
| API key only, POST only, `Origin` checked | Protects against DNS rebinding | Browser-based clients need the key header |
| Keys shown once, stored as a hash plus the last 4 characters, max 10 per user, revoked on password reset | A leaked database does not leak keys | A lost key means a new key |
| Arguments checked against JSON Schema; unknown arguments return 400 | A typo is not silently ignored | Clients must match the schema exactly |
| Same tool and arguments within the same minute = one request; a timed-out submit blocks repeats for 15 minutes | A retry is not paid twice | A real repeat inside that window is refused |
| Paid edit steps quote first; a price change before the call returns 409 | No surprise cost | One extra call |
| Server computes cost, books it to a daily cap, and saves results to the library even if the agent never checks the job | The agent cannot under-report cost or lose paid output | Cost is the app's estimate, not the provider invoice |
| Tool annotations: 34 marked read-only, destructive ones marked | Clients can auto-approve reads and ask before deletes | Annotations must be kept right on every change |
| Every MCP change goes through the security reviewer agent | Keys, money and posting all pass through here | Adds a review step to each release |

## Cost and rate limits

Defaults in code; each can be changed per server in the env file, `0` = no limit.

| Limit | Default |
|---|---|
| Render spend per user per day through keys | $10 |
| All generates per user per day | 200 |
| ffmpeg jobs (stitch, finish, frame, upload) per day | 50 |
| Write or paid calls per minute | 10 |
| Read calls per minute | 60 |

Tools by cost: 3 always paid (image, video, calendar-slot render), 3 sometimes paid (rendered B-roll in an edit, a research run that calls the scraping vendor and the LLM), the rest $0. Posting is $0 but public, so it is marked as such in its description.

## Numbers you can check

Counted 1 Dec 2026 on the live commit, read-only.

| Number | How it was counted |
|---|---|
| 68 remote tools, 62 local tools, package version 0.23.0 | tool list in the remote server file, `registerTool` calls in the package, `package.json` |
| 34 tools annotated read-only | `annotations: RO` in the remote server file |
| Remote MCP live on 21 Nov 2026 | first commit of the remote server file |
| 55 commits touched the MCP code from 21 Nov to 1 Dec | `git log --no-merges -- <mcp paths> \| wc -l` |
| Remote tools grew 34 (24 Nov) → 59 (27 Nov) → 68 (1 Dec) | tool reference page versions and the count above |
| 25 MCP test files (9 unit) | `git ls-tree` on the tests folder, names containing `mcp` |
| One parity batch on 24 Nov added 11 tools (calendar, posting, library delete) | request file and backend report for that batch |
