# Agent operations demo

A static page with four tabs. No server, no build step: open `index.html` (GitHub Pages, or any static server). The board, catalog and budget use sample data in `data.js`; the sessions tab uses real counts in `sessions-data.js` (no titles, ids or folder names); board changes are saved in the browser's localStorage, and "Reset demo" puts the sample back.

| Tab | Try this |
|---|---|
| Parallel sessions | Real counts from my Claude Code transcripts (titles removed). Pick a day: each row is a session, each block a 10-minute window with activity. Try 21 Nov (39 sessions) and 1 Dec (15 at once). |
| Request board | Start R6 (refused until "Owner says yes", because it spends money). Run the release window to ship R4. Then open R3: QA, security review, "Send hash to lead": the stale-branch check refuses it because live moved. Rebase, QA again, send, run the window, then "Roll back". Add a "Hub search" request and start it while R5 is in progress: it waits, because both touch the same core file. |
| MCP tool catalog | Search "calendar" or "post"; filter cost "paid" (3 tools) or read-only. |
| Research budget | With the defaults the LLM estimate is over the $3.50 daily cap. Lower "Accounts Radar judges" to 20 and "Cards per run" to 10: it fits. |

Tested on 1 Dec 2026 at 1440 px in Chromium: every flow above clicked through (Parallel sessions tab added and checked the same day), console 0 errors, state kept after reload. Screenshots in [`screenshots/`](screenshots/).
