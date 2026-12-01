# Content research pipeline: from trending reels to daily script ideas, on a budget

A nightly pipeline inside the media production website. Two agents find and follow Instagram accounts in a niche, turn hit reels into knowledge cards with Claude (Message Batches API), merge what they learn into a shared "brain" of slang, hooks and formats, and write 5 script ideas a day for the team's characters. A person rates the ideas; a good one becomes a planned calendar slot with one click. No video is rendered by the pipeline.

Code is private. [`examples/card-and-settings.md`](examples/card-and-settings.md) shows the card format, the run settings and the caps, de-branded.

Live demo: [open it](../demo/index.html#budget), tab "Research budget": dry-run calculator: change the run settings and see the estimate against the daily and monthly caps. Sample data, runs in the browser.

## Business problem

- The content team needed a steady stream of ideas that match what is working this week in one niche-language market, for several characters, every day.
- Manual research meant scrolling public accounts, copying hooks into notes, and losing track of which account was still worth watching.
- Paid inputs on both sides: a scraping vendor charges per credit, the LLM charges per token. Without a hard cap a nightly job can quietly cost more than the content earns.
- Ideas must not copy creators' lines, and the market has words and topics the brand must never use.

## How it works

```mermaid
flowchart LR
  subgraph Night["Nightly run (23:00, one at a time)"]
    R[Radar agent<br/>hashtags + search -> new accounts<br/>Claude judges category + relevance] --> W[(Watchlist)]
    W --> S[Scout agent<br/>newest reels per account<br/>hit = recent + engagement above threshold]
    S --> C[Cards step<br/>one Batch API request per hit<br/>hook, format, mechanism, slang, why]
    C --> B[Brain merge<br/>dedupe by normalised key<br/>restricted items never reach the LLM]
    B --> I[Ideas step<br/>1 call/day, 5 ideas<br/>3-gram similarity check vs transcripts]
  end
  S -->|hint: new accounts, hashtags, audio| Board[(Agent message board)]
  B -->|shortage: weakest knowledge kind| Board
  Board --> R
  I --> UI[Idea menu: thumbs up / down]
  UI -->|Add to calendar| Slot[Planned calendar slot + dialogue<br/>no render]
  I --> D[Morning digest to a team chat]
  Caps[["Daily + monthly caps<br/>checked before every paid call"]] -.-> R
  Caps -.-> S
  Caps -.-> C
```

Static image of this diagram: [flow.svg](flow.svg).

| Step | What it does |
|---|---|
| Radar | Searches hashtags and queries, skips accounts it has already seen, keeps accounts with a recent reel above a view threshold, and asks Claude for a category and relevance score (0–3). Accepted accounts join the watchlist. If it found too few, it tries one wider pass, then posts a `shortage` message on the board. |
| Scout | Reads the newest reels of every active account. A hit is a reel posted in the last 7 days with likes, comments, shares or reposts above 100 (views do not count). Accounts with no hit for 14 days pause themselves, but only when the vendor was working, so an outage pauses nobody. Scout posts hints for Radar: accounts tagged in hits, hashtags, audio titles. |
| Cards | Sent through the Message Batches API at half the token price. The batch id is stored before polling, so a server restart keeps polling it. Refusals and unreadable JSON are counted, not carded. |
| Brain | Items are merged by a normalised key per kind (slang, joke, story, concept, idea, hook, format). Exact matches are only counted; the rest go to one Claude call that decides "same as existing item" or new. Items caught by the content rules or a restricted word list are stored as restricted and never sent to the LLM. |
| Ideas | One call a day writes ideas from up to 40 card patterns (never transcripts), the characters' voice and the brain. An idea too close to any stored transcript (3-gram Jaccard above 0.35) is asked again once, then dropped as too similar. |
| People in the loop | Thumbs up teaches the pipeline what a good idea is; "Add to calendar" is a separate button that creates a dialogue and a planned slot. The content team fills those slots through the MCP tools ([02-mcp-server](../02-mcp-server/)). Rendering stays a human decision. |

## Budget controls

| Control | Value |
|---|---|
| Scraping cap per day | $1 |
| LLM cap per day | $3.50 |
| Scraping + LLM cap per month | $120 |
| When caps are checked | Before every paid call, against a spend table by charge time |
| Batches in flight | Hold back their worst-case cost, so a second run cannot spend the same room |
| Dry run | Every run can be estimated first: credits, worst-case and expected LLM cost |
| Run state `capped` | A step that hit a cap stops; the rest of the work waits for the next night |
| Credits running low | The lead tells me at about 20 credits left; I buy more |

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| Message Batches for cards | Half the token price; cards are not urgent | Results arrive minutes to hours later, so brain and ideas run as a follow-up |
| Agents coordinate through a message board table, not direct calls | Each step stays small and restartable; the board is auditable in the UI and over MCP | One more table and a list view |
| Views do not count for a hit; engagement does | Views are inflated by paid boosts; a boosted reel (low likes per view) gets no card | Some genuine hits with hidden likes are missed |
| Ideas built from patterns, never from transcripts, plus a similarity check | Learn what works without copying anyone's lines | Some good phrasing is lost |
| Restricted items stored but never sent to the LLM | The brand's limits are enforced before the model sees anything | Extra rule code to maintain |
| Owner's caps fixed in env, shown read-only in the UI | Nobody changes the budget from the page | A cap change needs a server change |
| Captions and transcripts not seen for 90 days are deleted | Privacy: keep patterns, drop raw text | Old reels cannot be re-carded |
| Vendor errors stop the run without marking accounts | An outage does not pause or drop the watchlist | A bad night produces nothing |

## Numbers you can check

From the pipeline's own 7-day report, read through its MCP tool on 1 Dec 2026 (25 Nov – 1 Dec):

| Number | Value |
|---|---|
| Runs | 7, 0 failed |
| Total cost | $1.79 ($0.19 scraping, $1.60 LLM) |
| New hits / cards | 26 / 26 |
| Ideas written | 15 |
| Cost per card / per idea | $0.06 / $0.12 |
| Radar accounts checked / accepted | 40 / 1 (2.5%) |

What the same report also shows, and I would fix next:

- Scout account checks failed on 26 and 27 Nov (18 each night) and no run happened from 28 Nov, so the cost is low partly because the pipeline was not doing its full job.
- Radar's accept rate is low (1 of 40). Its sources and thresholds need tuning.
- One run produced 0 ideas and is flagged in the report.

Design-time numbers (from the docs, not measured): expected LLM cost per call $0.09 for judging an account, $0.05 per card, $0.31 for the daily ideas call.
