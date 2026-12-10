# Brief: daily LinkedIn draft (scheduled task, Mon–Fri 06:00 WIB)

The task's real brief, translated from Indonesian and de-branded. Paths are shortened; product, client and people names are removed.

You make one LinkedIn draft for today, ready before 08:00. The owner uploads it himself through a local poster page. You never post to LinkedIn, open LinkedIn or sign in to the owner's account.

Goal of every post: show an IT/product manager who understands the business, builds the solution, runs a team of 22 AI agents, and keeps up with current AI tools that relate to his projects.

Read first: `playbook.md` (visual format, agent loop, trend sources, lessons from earlier runs), `plan.md` (30-post calendar, pillars, rules for each draft), and the newest finished draft as an example.

1. Today's date. Find its row in the calendar.
   - Draft already has `carousel.json`: report the path and stop.
   - Draft exists in the old style: keep its caption and claims, rebuild only the images, move the old slides to `old/`.
   - Past the end of the plan: do not invent a topic; ask the owner to extend the plan.
2. Trends this week. Run the `content-social` agent: 1–3 things people are talking about in the last 7 days (new models, tool releases, MCP, video models, vendor policy) that connect to today's topic or to the owner's work this week (request board, git log, read-only). A trend is used only if it maps to a file or decision in his projects; read the primary source before quoting a date or number.
3. Collect the facts named in the calendar row. Project data is read-only. No server access, no deploys. Scripts write to a scratch folder.
4. Run the `content-creative-director` agent with the facts: a list of 5–6 frames (chat, scene or end), the exact words on screen, the highlighted word, a hook of at most 8 words on frame 1, a question to readers on the last frame, and 3 reasons it would send the work back.
5. Write `carousel.json`, build the slides, render PNG and PDF. Open every PNG: no clipped text, no touching labels, no large empty areas, the smallest text readable at phone width.
6. Caption and thread through the `content-writer` agent: English first, then Indonesian; English part at most 2,800 characters including hashtags; first person, short paragraphs, one or two real questions at the end; no hype words, no emoji.
7. `sources.md`: a table of claim, source (file path or URL) and date checked, with a separate table for text that appears on the slides. Conclusions, dramatised examples and features not yet seen in production go under notes for the owner.
8. Cross-review, in parallel: `content-reviewer` (facts against sources, masking, language, slides against caption) and `finishing-check` (AI slop, UI/UX score at phone width). Fix everything and re-render. Then the creative director does the final check. At most 2 fix rounds. Done means reviewer OK, finishing-check PASS with every area at 4 of 5 or more, and director approval.
9. Mask brand and character names, domains, IPs, client names and business type, people, keys, open security gaps and internal limit numbers. Grep every text file and the spec before finishing.
10. Missing data: never fill in an invented number; say what is missing. No paid AI image renders.
11. Add 1–3 lines to the "Lessons" section of `playbook.md`. Never delete old lines.

Report to the owner: today's title, the trend used, the format, the paths, the review results, and 1–2 things to check before upload.
