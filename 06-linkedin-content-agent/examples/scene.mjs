// Isometric "process line" scene for LinkedIn slides: stations on a tiled floor joined by a blue floor cable.
// Geometry comes from iso-kit.mjs (copied from the anatomy skill). Output: an SVG string plus the screen
// position above each station, so the slide can place HTML label cards there.
import * as k from "./iso-kit.mjs";

const GAP = 170;
const CABLE_Y = 34;

function floor(n, P) {
  const plan = { x: -110, y: -95, w: (n - 1) * GAP + 220, d: 200, r: 6 };
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -6, 6, P)}"/>`];
  out.push(k.solidSvg(k.slabOf(plan, -6, 6, P, 8, 1), { tone: "lo", className: "fl" }));
  const lines = [];
  for (let x = plan.x + 20; x < plan.x + plan.w; x += 20) lines.push(k.lineOnTop([x, plan.y], [x, plan.y + plan.d], 0, P));
  for (let y = plan.y + 20; y < plan.y + plan.d; y += 20) lines.push(k.lineOnTop([plan.x, y], [plan.x + plan.w, y], 0, P));
  out.push(k.lineSvg(lines.join(""), { tone: "faint", className: "tile" }));
  const pads = [];
  for (let i = 0; i < n; i++) {
    const cx = i * GAP;
    pads.push(...k.dotGrid(cx - 54, 64, 6, 3, 6, 0, P));
    pads.push(...k.dotGrid(cx + 22, 64, 6, 3, 6, 0, P));
  }
  out.push(k.dotsSvg(pads, { size: 0.9, tone: "lo" }));
  return out.join("");
}

function frontLines(x0, x1, y, zs, P) {
  return zs.map((z) => k.segment([x0, y, z], [x1, y, z], P)).join("");
}

function rack(x, y, w, d, h, P) {
  const plan = { x, y, w, d, r: 1 };
  const out = [k.solidSvg(k.slabOf(plan, 0, h, P, 3, 0.6), { tone: "hi", className: "dark" })];
  const front = y + d;
  const zs = [];
  for (let z = 10; z < h - 6; z += 7) zs.push(z);
  out.push(k.lineSvg(frontLines(x + 3, x + w - 3, front, zs, P), { tone: "mid", className: "slot" }));
  const leds = zs.map((z) => k.iso([x + 4, front, z + 3], P));
  out.push(k.dotsSvg(leds, { size: 1.1, tone: "lit" }));
  return out.join("");
}

function racks(cx, P) {
  const out = [];
  for (const i of [0, 1, 2]) out.push(rack(cx - 40 + i * 27, -60, 24, 30, 112, P));
  return out.join("");
}

function gate(cx, P) {
  const out = [];
  const postA = { x: cx - 34, y: CABLE_Y - 22, w: 12, d: 44, r: 1 };
  const postB = { x: cx + 22, y: CABLE_Y - 22, w: 12, d: 44, r: 1 };
  const beam = { x: cx - 34, y: CABLE_Y - 22, w: 68, d: 44, r: 1 };
  out.push(k.solidSvg(k.slabOf(postA, 0, 58, P, 3, 0.6), { tone: "mid", className: "white" }));
  out.push(k.solidSvg(k.slabOf(postB, 0, 58, P, 3, 0.6), { tone: "mid", className: "white" }));
  out.push(k.solidSvg(k.slabOf(beam, 58, 16, P, 3, 0.6), { tone: "mid", className: "white" }));
  const front = CABLE_Y + 22;
  out.push(k.solidSvg(k.slabOf({ x: cx - 26, y: front - 0.5, w: 52, d: 1, r: 0 }, 63, 6, P, 1), { tone: "hi", className: "dark", crease: "none" }));
  out.push(k.dotsSvg([0, 1, 2, 3, 4].map((i) => k.iso([cx + 4 + i * 4, front + 0.6, 66], P)), { size: 1, tone: "lit" }));
  return out.join("");
}

function box(cx, P) {
  const plan = { x: cx - 30, y: -40, w: 60, d: 46, r: 2 };
  const out = [k.solidSvg(k.slabOf(plan, 0, 46, P, 4, 0.8), { tone: "mid", className: "white" })];
  const front = plan.y + plan.d;
  out.push(k.solidSvg(k.slabOf({ x: cx - 22, y: front - 0.5, w: 44, d: 1, r: 0 }, 26, 8, P, 1), { tone: "hi", className: "dark", crease: "none" }));
  out.push(k.dotsSvg([0, 1, 2].map((i) => k.iso([cx + 10 + i * 4, front + 0.6, 30], P)), { size: 1, tone: "lit" }));
  out.push(k.lineSvg(frontLines(cx - 22, cx + 22, front, [8, 11, 14, 17, 20], P), { tone: "lo" }));
  out.push(k.lineSvg([0, 1, 2, 3].map((i) => k.lineOnTop([cx - 18 + i * 12, plan.y + 8], [cx - 18 + i * 12, plan.y + plan.d - 8], 46, P)).join(""), { tone: "lo" }));
  return out.join("");
}

function monitor(cx, P) {
  const out = [];
  const desk = { x: cx - 44, y: -36, w: 88, d: 50, r: 2 };
  out.push(k.solidSvg(k.slabOf(desk, 0, 30, P, 4, 0.8), { tone: "mid", className: "white" }));
  out.push(k.solidSvg(k.slabOf({ x: cx - 4, y: -22, w: 8, d: 6, r: 1 }, 30, 10, P, 2), { tone: "mid", className: "white" }));
  const panel = { x: cx - 38, y: -18, w: 76, d: 4, r: 1 };
  out.push(k.solidSvg(k.slabOf(panel, 40, 50, P, 2, 0.4), { tone: "hi", className: "dark" }));
  const f = panel.y + panel.d + 0.2;
  const screen = [[cx - 34, f, 44], [cx + 34, f, 44], [cx + 34, f, 86], [cx - 34, f, 86]].map((p) => k.iso(p, P));
  out.push(`<path class="screen" d="${k.pathOf(screen, true)}"/>`);
  const rows = [80, 74, 68, 62].map((z, i) => k.segment([cx - 29, f, z], [cx - 29 + [44, 52, 36, 48][i], f, z], P)).join("");
  out.push(k.lineSvg(rows, { tone: "lo", className: "text-row", free: true }));
  const marks = [46, 58, 70].map((z) => k.segment([cx - 32, f, z], [cx + 32, f, z + 12], P)).join("");
  out.push(`<path class="wm" d="${marks}"/>`);
  return out.join("");
}

const FRONT = { racks: -30, gate: CABLE_Y, box: 6, monitor: 14 };
function cable(stations, P) {
  const n = stations.length;
  const out = [];
  const strip = { x: -40, y: CABLE_Y - 3, w: (n - 1) * GAP + 80, d: 6, r: 1 };
  out.push(k.solidSvg(k.slabOf(strip, 0, 1.6, P, 2), { tone: "hi", className: "blue", crease: "none" }));
  stations.forEach((st, i) => {
    const y0 = FRONT[st.kind];
    if (y0 >= CABLE_Y - 3) return;
    const drop = { x: i * GAP - 3, y: y0, w: 6, d: CABLE_Y - y0, r: 1 };
    out.push(k.solidSvg(k.slabOf(drop, 0, 1.6, P, 2), { tone: "hi", className: "blue", crease: "none" }));
    out.push(k.solidSvg(k.slabOf({ x: i * GAP - 6, y: y0 - 1, w: 12, d: 5, r: 1 }, 0, 5, P, 2, 0.4), { tone: "hi", className: "dark" }));
  });
  return out.join("");
}

function packet(x, size, P, kind = "blue") {
  const plan = { x: x - size / 2, y: CABLE_Y - size / 2, w: size, d: size, r: 1 };
  return k.solidSvg(k.slabOf(plan, 1.6, size * 0.6, P, 2, 0.4), { tone: "hi", className: kind });
}

function stopper(x, P) {
  const plan = { x: x - 9, y: CABLE_Y - 9, w: 18, d: 18, r: 2 };
  const out = [k.solidSvg(k.slabOf(plan, 1.6, 14, P, 2, 0.5), { tone: "hi", className: "dark" })];
  const top = 15.6;
  out.push(`<path class="xmark" d="${k.lineOnTop([x - 5, CABLE_Y - 5], [x + 5, CABLE_Y + 5], top, P)}${k.lineOnTop([x - 5, CABLE_Y + 5], [x + 5, CABLE_Y - 5], top, P)}"/>`);
  return out.join("");
}

const BUILDERS = { racks, gate, box, monitor };
const TOPS = { racks: 112, gate: 74, box: 46, monitor: 90 };
const BOXES = {
  racks: (cx) => ({ x0: cx - 40, x1: cx + 38, y0: -60, y1: -30, z: 112 }),
  gate: (cx) => ({ x0: cx - 34, x1: cx + 34, y0: CABLE_Y - 22, y1: CABLE_Y + 22, z: 74 }),
  box: (cx) => ({ x0: cx - 30, x1: cx + 30, y0: -40, y1: 6, z: 46 }),
  monitor: (cx) => ({ x0: cx - 38, x1: cx + 38, y0: -18, y1: -14, z: 90 }),
};
export { GAP };

// stations: [{ kind }]; packets: [{ at: 0..n-1 (fractional), size, kind }]; stops: [at]
// focus: index of one station to fill the frame (close-up); omit for the whole line.
export function processScene({ stations, packets = [], stops = [], width = 1100, height = 700, focus, azimuth = 62, elevation = 34 }) {
  const n = stations.length;
  const span = (n - 1) * GAP;
  const lo = focus === undefined ? -70 : focus * GAP - 80;
  const hi = focus === undefined ? span + 70 : focus * GAP + 80;
  const near = focus === undefined ? [] : stations.filter((_, i) => Math.abs(i - focus) <= 1).map((st) => TOPS[st.kind]);
  const top = focus === undefined ? 170 : Math.max(...near) + 40;
  const pts = [[lo, -40, 0], [hi, -40, 0], [lo, 70, 0], [hi, 70, 0], [lo + 30, -40, top], [hi - 30, -40, top]];
  if (focus !== undefined) stations.forEach((st, i) => { if (Math.abs(i - focus) === 1) pts.push([i * GAP + (i < focus ? 30 : -30), -60, TOPS[st.kind] + 8]); });
  const P = k.fitProjection(pts, width, height, { pad: 20, azimuth, elevation });
  const items = [];
  stations.forEach((s, i) => items.push({ depth: k.depthOf([i * GAP, -20, 0], P), svg: BUILDERS[s.kind](i * GAP, P) }));
  const front = [];
  packets.forEach((p) => front.push({ depth: k.depthOf([p.at * GAP, CABLE_Y, 0], P), svg: packet(p.at * GAP, p.size || 12, P, p.kind || "blue") }));
  stops.forEach((at) => front.push({ depth: k.depthOf([at * GAP, CABLE_Y, 0], P), svg: stopper(at * GAP, P) }));
  const gates = items.filter((_, i) => stations[i].kind === "gate");
  const behind = items.filter((_, i) => stations[i].kind !== "gate");
  const body = [
    floor(n, P),
    ...behind.sort((a, b) => a.depth - b.depth).map((it) => it.svg),
    cable(stations, P),
    ...front.sort((a, b) => a.depth - b.depth).map((it) => it.svg),
    ...gates.map((it) => it.svg),
  ].join("");
  const anchors = stations.map((s, i) => {
    const b = BOXES[s.kind](i * GAP);
    const tops = [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]].map(([x, y]) => k.iso([x, y, b.z], P));
    const [cx] = k.iso([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, b.z], P);
    return { x: cx / width, y: Math.min(...tops.map((t) => t[1])) / height };
  });
  const svg = k.figureSvg({ width, height, label: "process scene", body, className: "scene" });
  return { svg, anchors };
}

export const SCENE_CSS = k.ISO_CSS + `
.scene .fl .iso-fill,.scene .fl .iso-top{fill:#eef0f3}.scene .fl .iso-shade{fill:#d9dce2}
.scene .tile{stroke:#dde0e6}
.scene .dark .iso-fill,.scene .dark .iso-top{fill:#3a3f48}.scene .dark .iso-shade[data-shade="0"]{fill:#1f232a}.scene .dark .iso-shade[data-shade="1"]{fill:#262a32}.scene .dark .iso-shade[data-shade="2"]{fill:#2c3039}.scene .dark .iso-shade[data-shade="3"]{fill:#333842}
.scene .dark .iso-edge{stroke:#15181d}.scene .slot{stroke:#4b515c}
.scene .white .iso-fill,.scene .white .iso-top{fill:#ffffff}.scene .white .iso-shade[data-shade="0"]{fill:#d5d8de}.scene .white .iso-shade[data-shade="1"]{fill:#dfe2e7}.scene .white .iso-shade[data-shade="2"]{fill:#e8eaee}.scene .white .iso-shade[data-shade="3"]{fill:#f1f2f5}
.scene .white .iso-edge{stroke:#9aa0ab}
.scene .blue .iso-fill,.scene .blue .iso-top{fill:#3d7bff}.scene .blue .iso-shade{fill:#1f55d6}.scene .blue .iso-edge{stroke:#1442b0}
.scene .grey .iso-fill,.scene .grey .iso-top{fill:#b9bec8}.scene .grey .iso-shade{fill:#8f95a1}.scene .grey .iso-edge{stroke:#6b717c}
.scene .iso-dots[data-tone="lit"]{fill:#7fd4ff}
.scene .screen{fill:#0f1217;stroke:#2b3038;stroke-width:.6}
.scene .text-row{stroke:#6b7380;stroke-width:2.2}
.scene .wm{stroke:#ffffff;stroke-opacity:.55;stroke-width:2.2;stroke-dasharray:5 3}
.scene .xmark{stroke:#ffffff;stroke-width:2.4;stroke-linecap:round}
.scene .iso-halo{opacity:.18}
`;
