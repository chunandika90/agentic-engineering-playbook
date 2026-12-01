# Running 15 Claude Code sessions at once without losing context

From 14 Nov to 1 Dec 2026 I ran 167 Claude Code sessions and 779 subagent runs to build and operate two production web apps, a content team, and my own job search. In the busiest 10 minutes, 15 sessions were working at the same time.

Live demo: [open it](../demo/index.html#sessions), tab "Parallel sessions": a swimlane of every session per day, built from the real numbers (session titles removed).

## Business problem

- One person, many streams at once: app server, app UI, a knowledge hub, server operations, a content team, scheduled jobs, plus portfolio and LinkedIn work.
- A single chat cannot hold all of it. Long sessions lose early context, and one session doing everything is slow.
- Many sessions without structure fail in other ways. In the first busy days (24–25 Nov) about 10 sessions ran at once: two edited the same 310 KB UI file, a stale branch nearly overwrote live work, and two sessions got different answers from me to the same question.

## How the work is split

```mermaid
flowchart TB
  O[Owner] -->|one-line request| L[Lead session]
  L -->|row + verbatim quote| B[(Request board)]
  L -->|reads before asking| K[(Decision log)]
  L -->|brief| S1[Side session A<br/>own folder or worktree]
  L --> S2[Side session B]
  L --> S3[Side session C]
  S1 -->|research, review, checks| SA[Subagents<br/>role briefs, no agent-of-agent]
  S2 --> SA
  S1 -->|report| L
  S2 --> L
  S3 --> L
  S1 -.->|question| L
  CR[Scheduled tasks<br/>daily draft, weekly price check,<br/>nightly test confirmation] -->|report| O
  L -->|what changed, what needs my yes| O
  O -->|decisions: release, money, posting| L
```

Static image of this diagram: [flow.svg](flow.svg). A brief holds the goal, files, what done looks like and the shared rules file; a report is the first 400 characters plus files in a shared notes folder; a blocked session sends one question.

| Layer | What it does | How context is kept |
|---|---|---|
| Lead session | Takes every request, splits it, opens side sessions, checks what comes back, decides what reaches me | Reads the decision log before asking me anything; writes every request to the board with my words verbatim |
| Side sessions (108 of 167) | One task each, in its own folder or git worktree, started by another session with a written brief | The brief is the whole context: goal, files, what done looks like, what is already ruled out, the shared rules file. A shared notes folder holds hand-over notes and large findings |
| Subagents (779 runs) | Research, code review, QA, security review, release checks inside a session | 22 role briefs; an agent cannot start another agent, so delegation stays visible |
| Four lanes | App server + MCP, app UI, hub, ops + content | One lane owns each file; two tasks never touch the same core file |
| One door + decision log | Every request has one row; every owner answer is written once | Two different answers: the latest wins and the lead confirms once |
| Hand-over notes (18 sessions) | A new session starts by reading a note written by the one before | Work survives a session ending or a new account |
| Scheduled tasks (15 runs) | Daily LinkedIn draft at 07:00, weekly price check, nightly test confirmation, release reminders | Each brief has a guard ("already done today? stop") and writes a file first |
| Reports saved to files | Every agent report is written to disk before it is summarised | A session that breaks off loses its chat, not its work |

### A real example: today (1 Dec 2026)

I asked for portfolio material in five fields for one job application. The lead session:

1. Wrote one shared rules file (no brand names, numbers only from real data, nothing pushed until I approve).
2. Opened five side sessions in parallel, one per field, each in its own folder, each with a short brief pointing at that rules file.
3. When I added a rule mid-way ("every work must actually run when shown"), it added a section to the rules file and sent one message to each of the five sessions. Each session read the file and added a working demo.
4. Each session reports back in 400 characters plus its files; the lead collects them for my review. Nothing is pushed until I say so.

This page was written by one of those five sessions.

## Numbers

Counted on 1 Dec 2026 at about 10:00 WIB from the transcripts on my machine, period 14 Nov – 1 Dec 2026 (1 Dec is a partial day). Script: [`count_sessions.py`](count_sessions.py), output: [`numbers.json`](numbers.json).

| Question | Answer |
|---|---|
| Sessions in the period | 167: 108 started by another session, 26 typed by me, 18 started from a hand-over note, 15 scheduled-task runs |
| Subagent runs | 779 |
| Most sessions working at the same time | 15, in the 10 minutes from 09:50 WIB on 1 Dec. By overlapping session spans the peak is also 15, at 07:21 WIB on 24 Nov |
| Sessions active per day | 20.3 on average from 21 Nov (team setup) to 1 Dec; highest 39 on 21 Nov |
| Subagent runs per day | 65.5 on average over the same 11 days; highest 171 on 24 Nov |
| Sessions and subagent runs per week | 23–29 Nov: 96 sessions, 461 subagent runs. 16–22 Nov: 53 and 257 |
| Requests logged per week | 35 request files dated 24–27 Nov (the board started on 24 Nov) |
| Tokens | 15.0 billion processed in total, most of it cache reads; 48.7 million output tokens; 58,658 model replies |
| Cost of all of this | A flat Claude subscription, $200 a month |

Per day:

| Date | Sessions active | Started | Started by another session | Scheduled | Subagent runs | Peak at once (10 min) | Output tokens |
|---|---:|---:|---:|---:|---:|---:|---:|
| 14 Nov | 4 | 4 | 0 | 0 | 11 | 3 | 772,213 |
| 15 Nov | 3 | 0 | 0 | 0 | 3 | 3 | 799,472 |
| 16 Nov | 3 | 1 | 0 | 0 | 5 | 3 | 778,490 |
| 17 Nov | 4 | 1 | 0 | 0 | 3 | 3 | 429,795 |
| 18 Nov | 6 | 3 | 0 | 0 | 2 | 4 | 545,042 |
| 19 Nov | 6 | 2 | 0 | 0 | 7 | 4 | 1,218,894 |
| 20 Nov | 8 | 3 | 1 | 0 | 27 | 6 | 3,205,291 |
| 21 Nov | 39 | 33 | 10 | 0 | 97 | 13 | 7,886,103 |
| 22 Nov | 18 | 10 | 10 | 0 | 116 | 10 | 4,355,359 |
| 23 Nov | 15 | 9 | 9 | 0 | 102 | 6 | 3,536,816 |
| 24 Nov | 30 | 24 | 20 | 1 | 171 | 11 | 7,918,078 |
| 25 Nov | 31 | 22 | 19 | 2 | 75 | 7 | 4,550,009 |
| 26 Nov | 20 | 14 | 12 | 1 | 18 | 5 | 1,687,207 |
| 27 Nov | 22 | 18 | 12 | 5 | 71 | 6 | 3,651,811 |
| 28 Nov | 13 | 6 | 5 | 1 | 21 | 7 | 2,721,181 |
| 29 Nov | 7 | 3 | 1 | 1 | 3 | 2 | 468,737 |
| 30 Nov | 9 | 4 | 0 | 3 | 30 | 3 | 1,310,046 |
| 1 Dec (to 10:00) | 19 | 10 | 9 | 1 | 17 | 15 | 2,858,178 |

### Method (so you can check it)

| Term | Definition |
|---|---|
| Session | One top-level transcript file `~/.claude/projects/<folder>/<id>.jsonl`. Only transcripts still on disk are counted |
| Subagent run | One file under `<id>/subagents/` |
| Kind | From the first message a person or session typed: "Background/Task (from the session that started this one)" = started by another session; `<scheduled-task …>` = scheduled run; "Read <notes>/…" = hand-over note; anything else = typed by me |
| Times | Every user and assistant line with a timestamp, in WIB |
| Peak at once | Most sessions with at least one message in the same 10-minute window, so only sessions actually working count. Overlapping first-to-last spans also peak at 15 (24 Nov, 07:21), but that measure counts idle gaps as running |
| Tokens | `usage` of assistant messages, counted once per message id across all transcripts, because one reply can appear on several lines and again in a subagent transcript. Same rule as my daily usage dashboard |

Run it yourself: `python3 count_sessions.py out.json`. It only reads.

## How I work while sessions run

| What I do | How |
|---|---|
| Write requests in one line | I type what I want in my own words; the lead turns it into a board row and a brief. I do not write briefs for side sessions myself. |
| Answer question cards | A blocked session sends one short question with options, and I pick one. Decisions get written to the log so no other session asks again. |
| Review what comes back | Each side session ends with a short report and files. I read the report, open the page or the diff when it matters, and say accept, change or drop. |
| Decide what only I decide | Spending money (renders, scraping, paid APIs), posting in public, server and secret changes, content rules, choosing between options. Everything else is already approved by the request itself. |
| Release twice a day | At 12:00 and 21:00 the lead ships what is ready. I hear what went live and how to roll it back. |
| Start my day from the scheduled output | The LinkedIn draft is ready at 08:00, the price check on Monday, the test backlog question at 23:00. |

## Limits

- 15 at once is the peak, not the norm. From 21 Nov to 1 Dec, in the 646 ten-minute windows with any activity, the median was 3 sessions working, the busiest 10% had 5 or more.
- Session counts depend on transcripts still on disk; deleted sessions are not counted.
- Token totals are dominated by cache reads. Output tokens are the better measure of work produced.
- 1 Dec is counted only up to about 10:00 WIB.
