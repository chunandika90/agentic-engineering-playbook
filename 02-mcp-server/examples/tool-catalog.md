# Tool catalog (de-branded, 1 Dec 2026)

68 tools on the remote endpoint. Grouped as in the internal reference; a few recent tools are left out of the table. Roles: All = any signed-in role; Manager+ = manager, admin, superadmin.

## Connect

```bash
claude mcp add --transport http app https://app.example.com/api/mcp --header "Authorization: Bearer <YOUR_API_KEY>"
```

Local package, for local files:

```json
{ "mcpServers": { "app": { "command": "app-mcp", "env": { "APP_API_KEY": "<YOUR_API_KEY>" } } } }
```

## Render

| Tool | What | Role | Cost |
|---|---|---|---|
| `generate_image` | One image from a prompt or a preset; waits up to 45 s, then returns a URL or a request id | All | paid |
| `generate_video` | Image-to-video from a first frame; dialogue spoken by the model; captions, logo and watermark burned in by the server ($0) | All | paid |
| `get_job` | Status of a render or ffmpeg job: URL, library id, cost, ETA, moderation reason | All | $0 |
| `cancel_job` | Cancel a queued render, money back; a started render returns 409 | All | $0 |
| `list_models` | Active models with price, durations, resolutions, reference and audio support | All | $0 |

## Presets, characters, dialogues

| Tool | What | Role | Cost |
|---|---|---|---|
| `list_presets` | Presets with slots, ratio, duration, usage count, example cover | All | $0 |
| `list_characters` / `create_character` | Group characters: name, language, voice, speaking style, photo | All | $0 |
| `list_dialogs` / `create_dialog` / `update_dialog` / `delete_dialog` | Master dialogues: lines, language, caption settings, multi-shot actions | All (edit: manager+ or the author) | $0 |

## Content calendar

| Tool | What | Role | Cost |
|---|---|---|---|
| `list_calendar` / `get_slot` | Slots of a month; one slot with its takes and edit runs | Manager+ | $0 |
| `update_slot` | Edit a slot; a version field refuses writes over someone else's change | Manager+ | $0 |
| `generate_slot` | Render the slot's video from its preset, character, dialogue and prompts; max 5 per slot | Manager+ | paid |
| `use_take` | Pick the take to post | Manager+ | $0 |
| `apply_edit_plan` | Run the slot's edit plan on a take: without `quote_cost` it only quotes; with it, it starts | Manager+ | sometimes paid |
| `mark_posted` | Mark a slot posted outside the app, with the post URL | Manager+ | $0 |

## Library and edits

| Tool | What | Role | Cost |
|---|---|---|---|
| `list_library` / `list_edits` | Library items with cost and source transaction; every edit made from one transaction | All | $0 |
| `stitch_videos` / `finish_video` / `last_frame` | Join 2–10 videos; burn captions, logo, watermark again from the raw file; last frame as the next first frame | All | $0 |
| `edit_video` / `get_edit_run` | Edit plan (B-roll, punch-in, freeze, CTA, counter, sound effects) into a new item | All | sometimes paid |
| `get_caption_times` | When each caption line is spoken, without making a file | All | $0 |
| `delete_library_item` | Delete an item and unused files; cannot be undone; a take of an unposted slot is refused | Superadmin | $0 |

## Social and posting

| Tool | What | Role | Cost |
|---|---|---|---|
| `list_social_accounts` | Connected accounts, never tokens | Manager+ | $0 |
| `post_video` / `get_post` | Post now or at a time to one account; status | Manager+ | $0, public |
| `list_scheduled` / `approve_post` / `reject_post` / `update_scheduled` | Approval queue for scheduled posts | Manager+ | $0 |
| `get_social_growth` / `get_distribution_report` | Followers per platform; views and engagement per account and post, with render source and cost | Manager+ | $0 |

## Reports

| Tool | What | Role | Cost |
|---|---|---|---|
| `get_usage` | API spend today and this month plus the daily cap in force | All | $0 |
| `get_cost_report` | Cost per vendor and module (estimates, not invoices) | Superadmin | $0 |
| `get_api_key_report` | Key state per vendor, balance, usage; never a key value | Superadmin | $0 |
| `get_connections` | Service and token status, 5-minute cache, spends no credit | Superadmin | $0 |

## Research pipeline (see [04-content-research-pipeline](../../04-content-research-pipeline/))

17 tools: status and caps, watchlist, candidates, hit reels, knowledge cards, daily ideas, rating an idea, idea to calendar slot, run (dry run first for an estimate), run history and reports, per-account log, agent message board, knowledge brain list and flagging, import.

## Upload

| Tool | What | Role | Cost |
|---|---|---|---|
| `upload_image` / `upload_video` / `upload_audio` / `get_upload` | Put files into the library; the local package accepts local paths | All | $0 |
