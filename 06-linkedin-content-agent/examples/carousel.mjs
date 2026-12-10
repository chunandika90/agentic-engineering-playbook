// Build a light, image-rich LinkedIn carousel from a spec file.
// Usage: node template/iso/carousel.mjs drafts/YYYY-MM-DD/carousel.json
// Writes slide-1.html … slide-N.html next to the spec. Then: template/render.sh <folder>; python3 template/to_pdf.py <folder>
//
// Spec: { "footer": "IT & Product Manager · Jakarta", "frames": [ frame, … ] }
// Every frame: { "type": "chat"|"scene"|"end", "kicker", "title", "mark" (words of title to highlight), "caption", "hi" (caption word to box) }
// chat:  { "teaser": [stations] (small scene under the chat), "app": "Knowledge hub · assistant", "prompt", "typed" (chars shown, default all), "chips": [..],
//          "reply": [..lines], "bars": n (grey unreadable rows), "refuse": "line", "blocked": "label", "watermark": "text" }
// scene: { "stations": [{ "kind": "racks|gate|box|monitor", "name", "verb" }], "packets": [{ "at", "size", "kind" }],
//          "stops": [at], "focus": i, "tags": [{ "station": i, "text" }] }
// end:   { "lines": [..], "question" }
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { processScene, SCENE_CSS } from "./scene.mjs";

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function marked(text, mark = []) {
  const words = new Set(mark.map((w) => w.toLowerCase()));
  return text.split("\n").map((line) => esc(line).split(/(\s+)/).map((w) => (words.has(w.replace(/[.,:;!?]/g, "").toLowerCase()) ? `<span class="hl">${w}</span>` : w)).join("")).join("<br>");
}

function caption(text, hi) {
  if (!text) return "";
  const words = text.split(" ");
  const i = hi === undefined ? -1 : words.findIndex((w) => w.replace(/[.,:;!?]/g, "").toLowerCase() === String(hi).toLowerCase());
  return `<div class="cap">${words.map((w, j) => (j === i ? `<span class="on">${esc(w)}</span>` : j > i && i >= 0 ? `<span class="dim">${esc(w)}</span>` : `<span>${esc(w)}</span>`)).join(" ")}</div>`;
}

function chat(f) {
  const shown = f.typed === undefined ? f.prompt : f.prompt.slice(0, f.typed);
  const cursor = f.typed !== undefined && f.typed < f.prompt.length ? `<i class="cur"></i>` : "";
  const chips = (f.chips || []).map((c, i) => `<span class="chip"${i === f.chips.length - 1 && f.chipsLoading ? ' data-loading=""' : ""}>${esc(c)}</span>`).join("");
  const bars = Array.from({ length: f.bars || 0 }, (_, i) => `<div class="bar" style="width:${[86, 64, 74, 52][i % 4]}%"></div>`).join("");
  const reply = f.reply || f.refuse || bars
    ? `<div class="reply">${(f.reply || []).map((l) => `<p>${esc(l)}</p>`).join("")}${bars}${f.refuse ? `<p class="refuse">${esc(f.refuse)}</p>` : ""}${f.watermark ? `<div class="wmk">${Array.from({ length: 5 }, () => `<span>${esc(f.watermark)}</span>`).join("")}</div>` : ""}</div>`
    : "";
  const blocked = f.blocked ? `<div class="blocked">${esc(f.blocked)}</div>` : "";
  const solo = !chips && !reply ? " solo" : "";
  const teaser = f.teaser ? scene({ stations: f.teaser.map((st) => ({ kind: st.kind })), packets: [{ at: 0.5, size: 16 }, { at: 1.5, size: 9 }, { at: 2.5, size: 9 }], height: 470 }) : "";
  return `<div class="chatwrap${solo}"><div class="chat">
    <div class="bar-top"><span class="dots"><i></i><i></i><i></i></span><span class="app">${esc(f.app || "")}</span></div>
    <div class="prompt"><span class="spark">&gt;</span><span class="typed">${esc(shown)}${cursor}</span></div>
    ${chips ? `<div class="chips">${chips}</div>` : ""}
    ${reply}
  </div>${blocked}${teaser ? `<div class="teaser">${teaser}</div>` : ""}</div>`;
}

function scene(f) {
  const height = f.height || (f.focus === undefined ? 860 : 820);
  const { svg, anchors } = processScene({ stations: f.stations, packets: f.packets, stops: f.stops, focus: f.focus, width: 1200, height });
  const cards = f.stations
    .map((s, i) => (f.focus !== undefined && i !== f.focus) || !s.name ? "" : `<div class="card" style="left:${(Math.min(0.83, Math.max(0.17, anchors[i].x)) * 100).toFixed(2)}%;top:${(anchors[i].y * 100).toFixed(2)}%"><b>${esc(s.name)}</b><i>${esc(s.verb)}</i></div>`)
    .join("");
  const tags = (f.tags || []).map((t) => `<div class="tag" style="left:${(anchors[t.station].x * 100).toFixed(2)}%;top:${(anchors[t.station].y * 100 + (t.dy || 0)).toFixed(2)}%">${esc(t.text)}</div>`).join("");
  return `<div class="stage${f.focus === undefined ? "" : " close"}" style="height:${height}px"><div class="art">${svg}</div>${cards}${tags}</div>`;
}

function end(f) {
  return `<div class="endcard">${(f.lines || []).map((l, i) => `<p class="${i ? "sub2" : "big2"}">${marked(l, f.mark)}</p>`).join("")}${f.question ? `<p class="q">${esc(f.question)}</p>` : ""}</div>`;
}

const CSS = SCENE_CSS + `
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:1500px;background:#e9ecf1;color:#15171b;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}
.wrap{position:relative;width:1200px;height:1500px;padding:76px 72px 56px;display:flex;flex-direction:column;overflow:hidden}
.kick{font:600 30px/1.2 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#3d4350}
h1{font:700 78px/1.08 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:-.02em;margin-top:22px;color:#15171b;min-height:169px}
h1 .hl{color:#2f62f0}
.mid{flex:1;position:relative;display:flex;align-items:center;justify-content:center}
.mid.top{align-items:flex-start;padding-top:56px}
.foot{display:flex;justify-content:space-between;font:500 24px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#7a808c;padding-top:20px}
.cap{align-self:center;background:#fff;border:3px solid #15171b;border-radius:6px;padding:16px 22px;font:800 40px/1.25 -apple-system,"Helvetica Neue",Arial,sans-serif;text-align:center;max-width:1000px;box-shadow:0 6px 0 #15171b}
.cap span{padding:0 4px}.cap .on{background:#15171b;color:#fff;border-radius:6px}
.chatwrap{position:relative;width:100%}
.teaser{margin-top:10px}
.solo .prompt{font-size:60px}.solo .spark{width:60px;height:60px;font-size:38px}.solo .cur{height:56px;width:24px}.solo .chat{padding:40px 44px 56px}
.chat{position:relative;background:#16181d;color:#e8eaee;border-radius:22px;padding:34px 40px 44px;box-shadow:0 30px 60px -20px #0006,0 0 0 1px #0000001a;overflow:hidden}
.bar-top{display:flex;align-items:center;gap:18px;padding-bottom:22px;border-bottom:1px solid #2a2e36;margin-bottom:26px}
.dots i{display:inline-block;width:14px;height:14px;border-radius:50%;background:#3a3f48;margin-right:8px}
.app{font:500 26px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#9aa1ad}
.prompt{display:flex;gap:18px;font:500 44px/1.36 ui-monospace,"SF Mono",Menlo,monospace}
.spark{display:inline-flex;align-items:center;justify-content:center;flex:none;width:46px;height:46px;border-radius:10px;background:#2f62f0;color:#fff;font-size:30px;margin-top:4px}
.cur{display:inline-block;width:18px;height:40px;background:#e8eaee;vertical-align:-6px;margin-left:4px}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px;padding-left:64px}
.chip{font:500 34px/1 ui-monospace,"SF Mono",Menlo,monospace;background:#242832;color:#d7dbe2;border:1px solid #343a45;border-radius:8px;padding:11px 14px}
.tool{font:500 20px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#7d8593;align-self:center;margin-right:4px}
.reply{position:relative;overflow:hidden;margin-top:30px;margin-left:64px;padding:24px 26px;background:#1e2128;border-radius:14px;border:1px solid #2c313a}
.reply p{position:relative;font:500 36px/1.45 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#e8eaee}
.reply .bar{height:22px;border-radius:6px;background:#3a3f49;margin:16px 0}
.reply .refuse{margin-top:18px;color:#fff;font-weight:700;border-left:5px solid #2f62f0;padding-left:16px}
.wmk{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-around;transform:rotate(-14deg) scale(1.3)}
.wmk span{font:600 26px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#ffffff;opacity:.16;white-space:nowrap;letter-spacing:.04em;padding-left:40px}
.blocked{position:absolute;right:-6px;bottom:-34px;background:#15171b;color:#fff;font:800 30px/1 -apple-system,"Helvetica Neue",Arial,sans-serif;padding:16px 20px;border:3px solid #fff;border-radius:6px;box-shadow:0 0 0 3px #15171b}
.stage{position:relative;width:1200px;height:700px;margin:0 -72px}
.art{position:absolute;inset:0;overflow:hidden;-webkit-mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent),linear-gradient(to bottom,transparent,#000 6%,#000 92%,transparent);-webkit-mask-composite:source-in;mask-composite:intersect}
.qs{margin-top:10px;font-size:36px;padding:24px 30px}
.stage svg{overflow:hidden}
.card{position:absolute;transform:translate(-50%,calc(-100% - 24px));border:3px solid #15171b;background:#fff;text-align:center;min-width:170px;border-radius:4px;overflow:hidden}
.card b{display:block;white-space:nowrap;font:800 28px/1 -apple-system,"Helvetica Neue",Arial,sans-serif;letter-spacing:.03em;padding:12px 16px 9px;color:#15171b;text-transform:uppercase}
.card i{display:block;font:800 42px/1 -apple-system,"Helvetica Neue",Arial,sans-serif;font-style:normal;background:#15171b;color:#fff;padding:9px 16px 12px}
.stage:not(.close) .card{min-width:0}.stage:not(.close) .card b{font-size:24px;letter-spacing:0;padding:9px 12px 7px}.stage:not(.close) .card i{font-size:32px;padding:7px 12px 9px}
.close .card b{font-size:30px}.close .card i{font-size:48px}
.tag{position:absolute;transform:translate(-50%,0);background:#2f62f0;color:#fff;font:700 30px/1 ui-monospace,"SF Mono",Menlo,monospace;padding:9px 12px;border-radius:6px;white-space:nowrap}
.endcard{width:100%}
.big2{font:700 60px/1.15 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:-.02em}
.big2 .hl,.sub2 .hl{color:#2f62f0}
.sub2{font:600 40px/1.3 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#3d4350;margin-top:28px}
.q{margin-top:60px;background:#15171b;color:#fff;font:700 40px/1.3 -apple-system,"Helvetica Neue",Arial,sans-serif;padding:30px 34px;border-radius:10px}
`;

const specPath = process.argv[2];
if (!specPath) throw new Error("usage: node template/iso/carousel.mjs drafts/<date>/carousel.json");
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const dir = dirname(specPath);
const BUILD = { chat, scene, end };
spec.frames.forEach((f, i) => {
  const n = spec.frames.length;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body class="iso" data-theme="light"><div class="wrap">
${f.kicker ? `<div class="kick">${esc(f.kicker)}</div>` : ""}
${f.title ? `<h1>${marked(f.title, f.mark)}</h1>` : ""}
<div class="mid${f.type === "chat" ? " top" : ""}">${BUILD[f.type](f)}</div>
${f.question && f.type !== "end" ? `<p class="q qs">${esc(f.question)}</p>` : caption(f.caption, f.hi)}
<div class="foot"><span>${esc(spec.footer || "")}</span><span>${i + 1} / ${n}</span></div>
</div></body></html>`;
  writeFileSync(join(dir, `slide-${i + 1}.html`), html);
});
console.log(`wrote ${spec.frames.length} slides in ${dir}`);
