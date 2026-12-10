# Agentic engineering playbook

Parallel AI agents kept overwriting each other's work: two sessions edited the same UI file, a stale branch nearly replaced live code, and two sessions got different answers from me to the same question. This repo is the setup that stopped it, for one person running two production web apps and a content team: a lead session, written briefs, four work lanes, one request board and a decision log.

Period 14 Nov – 1 Dec 2026: 167 sessions, up to 15 at once, on a flat $200/month Claude plan.

This repo shows how the work is split so the sessions do not collide or lose context, the numbers behind it (with the script that counts them), and working demos.

Live page: https://chunandika90.github.io/agentic-engineering-playbook/ ([`index.html`](index.html))

## Works

| # | Work | What it shows | Demo |
|---|---|---|---|
| 0 | [Running 15 Claude Code sessions at once](00-parallel-sessions/) | Lead session, side sessions with written briefs, subagents, shared rules file, decision log; real counts per day; how I work while sessions run | [Parallel sessions](demo/index.html#sessions) |
| 1 | [A team of 22 agents with one lead](01-agent-team/) | Role briefs, four lanes, one request board, release windows, triage | [Request board](demo/index.html#board) |
| 2 | [MCP server](02-mcp-server/) | 68 tools with the same roles, cost caps and rules as the app | [MCP tool catalog](demo/index.html#tools) |
| 3 | [Release pipeline and rollback](03-release-pipeline/) | Stale-branch check, release script that never deploys, quiet-time check, rollback points | [Request board](demo/index.html#board) |
| 4 | [Content research pipeline](04-content-research-pipeline/) | Nightly agents, Batch API cards, daily ideas under hard caps | [Research budget](demo/index.html#budget) |
| 5 | [Scheduled agent tasks](05-scheduled-automations/) | Daily draft, weekly price check, nightly test confirmation, one-shot safety switch | – |
| 6 | [LinkedIn content agent](06-linkedin-content-agent/) | A weekday carousel drafted from a spec, cross-reviewed by agents until it passes; I press Post | [Run, spec and review rounds](06-linkedin-content-agent/demo/index.html) |

## The short version

- A lead session takes every request, writes it on a board with my words verbatim, and opens a side session per task with a written brief: goal, files, what done looks like, the shared rules file.
- Side sessions work in their own folder or git worktree and use subagents (22 role briefs) for research, review, QA and release checks. An agent cannot start another agent.
- Context survives across sessions through files, not chat: the request board, a decision log, hand-over notes, and every agent report saved before it is summarised.
- Four lanes own the files, so two sessions never edit the same core file.
- Releases go out in two daily windows after scripted checks; money, posting, server changes and content rules stay with me.

## What is not here

Source code of the apps, real prompts with brand names, env files, keys and server addresses. Names of the product, clients and people are replaced. Example briefs are real files with those names swapped out.

## Run the demo locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/. No build step, no dependencies.
