# Counts parallel Claude Code sessions from local transcripts (read-only).
# Usage: python3 -I count_sessions.py <out.json>
# - Session = one top-level transcript ~/.claude/projects/<folder>/<id>.jsonl
# - Subagent run = one transcript under <session>/subagents/
# - Times: every user/assistant line with a timestamp, in WIB (UTC+7)
# - Tokens: assistant usage, counted once per message id across all transcripts (same rule as the team's daily dashboard script)
# - Concurrency A: sessions whose first..last message spans overlap (upper bound; idle gaps count as running)
# - Concurrency B: sessions with at least one message inside the same 10-minute window (strict: actually working)
import datetime as dt, glob, json, os, re, sys
from collections import defaultdict, Counter

WIB = dt.timezone(dt.timedelta(hours=7))
BUCKET = 600
ROOT = os.path.expanduser("~/.claude/projects")

# A session that opens by reading a hand-over note ("Read <notes folder>/<file>.md ...")
HANDOFF = r"(?i)(baca|read) (dulu )?\S*/(sesi-lanjutan|handover)/"

def kind_of(first):
    if first.startswith(("Background (from the session", "Task (from the session")): return "side"
    if first.startswith("<scheduled-task"): return "scheduled"
    if re.match(HANDOFF, first): return "handoff"
    return "owner"

# Map project-folder name fragments to a neutral work-area label (edit for your own folders; first match wins).
AREA = [("app-repo", "App repo"), ("hub-repo", "Hub repo"), ("worktrees", "App repo"), ("workspace", "Team workspace"),
        ("portfolio", "LinkedIn + portfolio"), ("scratch", "No folder")]
def area_of(folder):
    for k, v in AREA:
        if k in folder: return v
    return "Personal"

seen = set()
tok = defaultdict(lambda: Counter())
sessions = []
subagents = defaultdict(int)
sub_by_session = Counter()
for path in glob.glob(os.path.join(ROOT, "**", "*.jsonl"), recursive=True):
    is_sub = "/subagents/" in path
    times, first = [], None
    for line in open(path, encoding="utf-8", errors="replace"):
        try: d = json.loads(line)
        except ValueError: continue
        t = d.get("type")
        if t in ("user", "assistant") and d.get("timestamp"):
            ts = dt.datetime.fromisoformat(d["timestamp"].replace("Z", "+00:00"))
            times.append(ts)
            if t == "user" and first is None and not d.get("isMeta") and not is_sub:
                c = d.get("message", {}).get("content")
                txt = " ".join(x.get("text", "") for x in c if isinstance(x, dict) and x.get("type") == "text") if isinstance(c, list) else str(c or "")
                txt = re.sub(r"<system-reminder>.*?</system-reminder>", "", txt, flags=re.S).strip()
                if txt: first = txt
            m = d.get("message")
            if t == "assistant" and isinstance(m, dict) and m.get("usage"):
                mid = m.get("id") or d.get("uuid")
                if mid not in seen:
                    seen.add(mid)
                    u = m["usage"]
                    day = ts.astimezone(WIB).date().isoformat()
                    tok[day]["input"] += u.get("input_tokens", 0) or 0
                    tok[day]["output"] += u.get("output_tokens", 0) or 0
                    tok[day]["cache_read"] += u.get("cache_read_input_tokens", 0) or 0
                    tok[day]["cache_write"] += u.get("cache_creation_input_tokens", 0) or 0
                    tok[day]["msgs"] += 1
    if not times: continue
    times.sort()
    if is_sub:
        subagents[times[0].astimezone(WIB).date().isoformat()] += 1
        sub_by_session[path.split("/subagents/")[0].rsplit("/", 1)[-1]] += 1
        continue
    folder = path[len(ROOT) + 1:].split("/")[0]
    sessions.append({"id": os.path.basename(path)[:-6], "kind": kind_of(first or ""), "area": area_of(folder),
                     "start": times[0], "end": times[-1],
                     "buckets": sorted({int(x.timestamp()) // BUCKET for x in times})})

for s in sessions: s["subagents"] = sub_by_session.get(s["id"], 0)

# per day
days = defaultdict(lambda: {"active": set(), "started": 0, "kinds": Counter()})
for s in sessions:
    d0 = s["start"].astimezone(WIB).date().isoformat()
    days[d0]["started"] += 1; days[d0]["kinds"][s["kind"]] += 1
    for b in s["buckets"]:
        days[dt.datetime.fromtimestamp(b * BUCKET, WIB).date().isoformat()]["active"].add(s["id"])

# concurrency A: sweep over first..last spans
ev = sorted([(s["start"], 1) for s in sessions] + [(s["end"], -1) for s in sessions], key=lambda x: (x[0], x[1]))
cur = peakA = 0; peakA_at = None; dayA = defaultdict(int)
for t, k in ev:
    cur += k
    dkey = t.astimezone(WIB).date().isoformat()
    dayA[dkey] = max(dayA[dkey], cur)
    if cur > peakA: peakA, peakA_at = cur, t
# concurrency B: sessions per 10-minute window
bc = Counter()
for s in sessions:
    for b in s["buckets"]: bc[b] += 1
dayB = defaultdict(int); peakB = 0; peakB_at = None
for b, n in bc.items():
    dkey = dt.datetime.fromtimestamp(b * BUCKET, WIB).date().isoformat()
    dayB[dkey] = max(dayB[dkey], n)
    if n > peakB: peakB, peakB_at = n, b

all_days = sorted(set(days) | set(tok) | set(subagents))
rows = []
for d in all_days:
    t = tok[d]
    rows.append({"date": d, "sessions_active": len(days[d]["active"]), "sessions_started": days[d]["started"],
                 "side": days[d]["kinds"]["side"], "scheduled": days[d]["kinds"]["scheduled"],
                 "subagents": subagents[d], "peak_overlap": dayA.get(d, 0), "peak_10min": dayB.get(d, 0),
                 "tokens_total": t["input"] + t["output"] + t["cache_read"] + t["cache_write"], "tokens_output": t["output"],
                 "messages": t["msgs"]})

weeks = defaultdict(lambda: Counter())
for s in sessions:
    y, w, _ = s["start"].astimezone(WIB).isocalendar(); weeks[f"{y}-W{w:02d}"]["sessions"] += 1
for d, n in subagents.items():
    y, w, _ = dt.date.fromisoformat(d).isocalendar(); weeks[f"{y}-W{w:02d}"]["subagents"] += n

# swimlane per day: which 10-minute windows each session was active in
lanes = {}
for day in all_days:
    lane = []
    for s in sorted(sessions, key=lambda s: s["start"]):
        bs = [b for b in s["buckets"] if dt.datetime.fromtimestamp(b * BUCKET, WIB).date().isoformat() == day]
        if bs:
            lane.append({"kind": s["kind"], "area": s["area"], "subagents": s["subagents"],
                         "active": [dt.datetime.fromtimestamp(b * BUCKET, WIB).strftime("%H:%M") for b in bs]})
    lanes[day] = lane

out = {"generated": dt.datetime.now(WIB).isoformat(timespec="minutes"),
       "period": [all_days[0], all_days[-1]],
       "totals": {"sessions": len(sessions), "subagents": sum(subagents.values()),
                  "kinds": Counter(s["kind"] for s in sessions),
                  "tokens_total": sum(r["tokens_total"] for r in rows), "tokens_output": sum(r["tokens_output"] for r in rows),
                  "messages": sum(r["messages"] for r in rows)},
       "peak_overlap": {"n": peakA, "at": peakA_at.astimezone(WIB).isoformat(timespec="minutes")},
       "peak_10min": {"n": peakB, "at": dt.datetime.fromtimestamp(peakB_at * BUCKET, WIB).isoformat(timespec="minutes")},
       "days": rows, "weeks": dict(sorted(weeks.items())), "swimlanes": lanes}
json.dump(out, open(sys.argv[1], "w"), indent=1, default=str)
print(json.dumps({k: out[k] for k in ("period", "totals", "peak_overlap", "peak_10min", "weeks")}, indent=1, default=str))
for r in rows: print(r["date"], r["sessions_active"], r["sessions_started"], r["side"], r["scheduled"], r["subagents"], r["peak_overlap"], r["peak_10min"], r["tokens_total"], r["tokens_output"])
