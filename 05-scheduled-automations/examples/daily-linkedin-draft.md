---
name: linkedin-daily-draft
description: Every working day from 07:00 WIB, build today's LinkedIn post draft (images + caption + sources) in the drafts folder, ready before 08:00
schedule: "0 7 * * 1-5"
---

<!-- Translated from Indonesian and de-branded. Paths shortened. -->

You make one LinkedIn post draft for today, ready before 08:00 WIB. The owner uploads it. You NEVER post to LinkedIn, open LinkedIn, or sign in to the owner's account.

Owner: IT/product manager in Jakarta. Goal of the posts: show an IT/product manager who understands business, builds solutions, and now runs a team of 22 AI agents in Claude Code.

Read first:
- `plan.md` (30-post calendar, pillars, news-day rules, per-draft rules). Its rules are binding.
- `template/README.md` (how slides are made and rendered).
- The three drafts the owner already approved, for style.

Steps:
1. Today's date (WIB): `date +%F`. Find its row in the calendar. If `drafts/<date>/caption.md` exists, do not rebuild: tell the owner the draft is ready with the path, and stop. If today is past the last row, do not invent a topic: tell the owner the plan has run out.
2. Collect data from the sources named in that row. Project data is read-only. Do not edit anything there, do not SSH, do not start servers or deploy. Scripts that write output point at the scratchpad.
3. Tuesday (news pillar): search the web, then read the original source before quoting a date or a number. No relevant news in the last 7 days: use the fallback topic in the row.
4. Salaries, prices, exchange rates from outside: find a web source and put the link in `sources.md`.
5. Build `drafts/<date>/`: `slide-N.html` from the layouts, render to PNG, open each PNG and check that text is not cut off, does not hit the footer, and has no large empty space; fix and render again. Carousel: also build the PDF.
6. `caption.md`: English first, then a separator, then Indonesian (everyday words). Hashtags once at the bottom, at most 5. Casual, first person, short paragraphs, may admit still learning. Close with one or two natural questions to readers. No hype words, no emoji, no "not X, but Y". Open with a fact or an event.
7. `threads.md`: 3–4 posts of at most 500 characters each (count with a script), each in both languages.
8. Terms: the main project is "media production website". AI team cost: a flat $200/month subscription; any API-price figure is only a comparison and must be called that.
9. `sources.md`: table Claim | Source (file path or URL) | Checked (date). Every number and every claim about what the owner did has a row. Conclusions that are not written in a source go under "Notes for the owner".
10. Mask: brand and character names, domains, IPs, client names, client business type, people's names, env/key/token contents, details of open security gaps. Grep your output for those words before finishing.
11. Missing or uncheckable data: no made-up numbers. Write in the draft what is missing, make a version without that number, and say so in the report.

Final report to the owner (casual Indonesian, short): today's title, format, draft folder path, 1–2 things to check before uploading. No opening pleasantries.
