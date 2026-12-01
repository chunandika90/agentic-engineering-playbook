<!-- De-branded. Field names follow the real pipeline; values are illustrative. Character names, accounts and reels replaced. -->

# Knowledge card, agent message, and run settings

## A knowledge card (one per hit reel)

```json
{
  "code": "<reel code>",
  "username": "<account>",
  "cluster": "office-comedy",
  "hook": "Boss asks for 'a quick favour' at 5:59 pm",
  "format": "single take, two characters, punchline in the last 2 seconds",
  "mechanism": "relatable dread, then a reversal",
  "slang": ["<term>", "<term>"],
  "why": "comment section repeats the punchline; high share count",
  "rating": "general",
  "brain": [
    { "kind": "hook", "text": "the 5:59 pm favour" },
    { "kind": "format", "text": "punchline in the last 2 seconds" }
  ],
  "run_id": "<run>",
  "batch_id": "<batch>"
}
```

## Messages on the agent board

```json
{ "from": "scout", "to": "radar", "kind": "hint",
  "body": { "accounts": ["<tagged account>"], "hashtags": ["<tag>"], "audio": ["<audio title>"] } }

{ "from": "radar", "to": "team", "kind": "shortage",
  "body": { "wanted": 10, "got": 8, "reason": "not enough accounts passed",
            "sources_tried": ["hashtags", "search page 2"] } }

{ "from": "brain", "to": "radar", "kind": "shortage",
  "body": { "kind": "joke", "ok_items": 4 } }
```

## Run settings (defaults)

| Setting | Default | Range |
|---|---|---|
| Hit: max age / min engagement | 7 days / 100 | 1–30 / 0–10,000,000 |
| Radar: min views of evidence reel / max age | 10,000 / 7 days | |
| Ideas per day | 5 | 0–20 |
| Transcripts and cards per run | 40 | 0–200 |
| Accounts Radar checks per run | 40 | 0–500 |
| New accounts per night (min / max) | 10 / 20 | 0–100 |
| Max active accounts | 50 | 1–150 |
| Auto-pause after no hit for | 14 days | 1–365 |
| Radar time box in the nightly run | 30 minutes | |

## Caps (env, read-only in the UI)

| Name | Default |
|---|---|
| `SCOUT_MAX_USD_DAY` (scraping) | 1 |
| `SCOUT_CLAUDE_MAX_USD_DAY` | 3.5 |
| `SCOUT_MAX_USD_MONTH` (both) | 120 |
| `SCOUT_USD_PER_CREDIT` | 0.00188 |

## Run kinds

| Kind | Steps |
|---|---|
| `nightly` | radar → scout → cards → (after the batch ends) brain → ideas |
| `radar` | radar |
| `scout` | scout → cards |
| `brain` | merge cards not merged yet |
| `ideas` | ideas for today |

Every kind can run with `dry: true` first, which returns the credit and cost estimate and spends nothing.
