# LinkedIn content agent: a weekday post, drafted and reviewed by agents

Every weekday at 06:00 a scheduled Claude Code session drafts that day's LinkedIn post: a 5–6 slide carousel, a bilingual caption, a short thread and a source table for every claim. Agents set the format, direct the slides, write the caption and review the draft before I see it. I press Post myself.

The 10 Dec 2026 draft shown here was the pilot: the lead session wrote the caption and built the slides, and four agents (trend and format research, creative direction, fact review, finishing check) shaped and reviewed it. The scheduled runs add the writer agent for the caption.

Live demo: [chunandika90.github.io/agentic-engineering-playbook/06-linkedin-content-agent/demo/](https://chunandika90.github.io/agentic-engineering-playbook/06-linkedin-content-agent/demo/) (the 10 Dec 2026 draft, its spec, and the three review rounds it went through).

## Business problem

- A post that shows real work takes me about an evening: pick a topic, check every number, make slides, write two languages. I wasn't posting.
- Generic AI posts read as generic. A post has to tie three things together: what I can do, what I have done (my CV and current projects), and what the market is talking about this week.
- One wrong claim on a public profile costs more than a missed day, so every number needs a source and every draft needs a second reader.

## How one run works

```mermaid
flowchart TD
  C[06:00 scheduled task] --> G{Draft for today<br/>already has a spec?}
  G -->|yes| S[Report path, stop]
  G -->|no| T[content-social:<br/>what is trending this week<br/>and ties to my projects]
  T --> F[Collect facts from the plan row,<br/>project files read-only]
  F --> D[content-creative-director:<br/>frame list, hook, highlighted words]
  D --> B[Build slides from carousel.json<br/>render PNG + PDF, open each one]
  B --> W[content-writer:<br/>caption EN + ID, thread]
  W --> R1[content-reviewer<br/>facts vs sources, masking]
  W --> R2[finishing-check<br/>AI slop + UI score]
  R1 --> X[Fix, re-render]
  R2 --> X
  X --> DD{Creative director<br/>final check}
  DD -->|send back, max 2 rounds| X
  DD -->|approve| P[Write lessons to playbook.md]
  P --> O[Owner opens the local poster,<br/>checks, presses Post]
```

- **Spec in, slides out.** The creative director's frame list becomes `carousel.json`; a Node script turns it into 1200x1500 slides: typewriter-style chat panels, isometric scenes of the system (racks, cables, label cards with a component name and one verb), and a caption strip with one word boxed. Headless Chrome renders the PNGs and the PDF. Sample spec and builder: [`examples/`](examples/).
- **The playbook learns.** Each run appends what the reviewers caught to `playbook.md`, and the next run reads it first. After the first run it already held rules like "a chip must belong to the component that owns the number" and "the smallest text on a slide is 24 px".
- **Old drafts upgrade themselves.** If today's draft was made before the new format, the run keeps its caption and claims and rebuilds only the images.

Brief, de-branded: [`examples/daily-draft-brief.md`](examples/daily-draft-brief.md).

## What the review loop caught on its first run (10 Dec 2026)

| Round | Reviewer | Result |
|---|---|---|
| 1 | content-reviewer | OK WITH FIXES, 11 findings. A chip showed a page-list limit as if it were the assistant's limit; "the server holds the rules" claimed more than the source; the code-check sentence was stronger than the API doc |
| 1 | finishing-check | FIX. Smallest text 2/5 (footer rendered at 5 px on a phone), slide 1 hook 3/5, spacing 3/5, 16 findings |
| 2 | finishing-check | FIX. One label card ran into the edge fade; card gaps uneven |
| 2 | creative director | Send back, 3 slide fixes (cursor left on a sent message, caption wrapping, label wrap). Caption approved |
| 3 | finishing-check | PASS. Every area 4 or 5 of 5 |

One finding was wrong: finishing-check said the hashtags would not be posted. The poster's README says they are, so that fix was not applied. The loop records disagreements as well as fixes.

## Guards

- The agents never post, never sign in to LinkedIn and never render paid AI images. Posting goes through a local poster page with a confirm screen; I press the button.
- Every number on a slide or in the caption has a row in `sources.md`. Dramatised examples (a sample chat, a sample account) are labelled as such.
- Brand, client and people names, domains, keys, open security gaps and internal limit numbers are grepped out before the draft is finished.
- Copyrighted characters and logos are not used in the images.

## What is not here

The project files the agents read, the content plan, the poster's credentials and LinkedIn tokens. The isometric drawing kit comes from a third-party skill and is not republished; the builder in `examples/` shows how a spec becomes slides. The builder imports that kit, so it does not run on its own.
