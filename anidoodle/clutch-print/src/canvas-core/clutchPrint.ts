// clutchPrint · 클러치 어셈블리 분해도 (cyanotype blueprint).
//
// A film in a linked project: "./core", "./film", "./blueprintKit" and "./drafting" come from the
// engine (tools/overlay.mjs); "./hangul" is this project's single-stroke Hangul. Brief: BRIEF.md.
//
// MEDIUM: the blueprint hand (references/styles/blueprint.md), white ink from a ruling pen and a
// spring-bow compass on Prussian-blue cyanotype stock; the kit is the engine's blueprintKit.
// No light, no shadow: an orthographic drawing's only tone is section lining.
// SUBJECT: a single-plate dry clutch with a diaphragm spring, drawn as an EXPLODED SECTION along
// the crankshaft axis: crankshaft flange (reference, phantom), flywheel with its shrunk-on ring
// gear, clutch disc, pressure plate assembly (pressure plate, diaphragm spring, cover), release
// bearing on its sleeve, gearbox input shaft (reference, phantom). Every part is a solid of
// revolution, so each is its half-profile mirrored about the axis.
// CONVENTIONS (ISO 128): adjacent parts lined in opposing directions; thin sections (cover,
// diaphragm spring, disc plates) filled solid; friction material cross-lined; shafts, balls and
// rivets never sectioned; reference parts in phantom line (long dash, two short); gear teeth not
// lined, tip line and chain pitch line shown.
// REALISM: a 240 mm clutch for a 2-litre car. Facings R120/R80, so the mean friction radius is
// Rm = 2/3 (R^3 - r^3)/(R^2 - r^2) = 101.3 mm; with clamp load 5.2 kN and mu 0.27 on two faces the
// torque capacity is 0.27 x 5200 x 0.1013 x 2 = 284 N m. Ring gear 132 T, module 2.25, tip
// diameter 2.25 x 134 = 301.5. The facing wear limit (rivet head 0.3 mm below the face) is the
// number a warranty claim on a clutch turns on, so it gets Detail A.
// ORDER OF MARKS: border, title box, construction (axis, facing-band projections), the parts from
// the engine side out, section lining, Detail A, dimensions, balloons and callouts, the parts list,
// the service limits, notes, the title block, the title the very last stroke.
import { type Env, Gfx, type P } from "./core";
import type { Film } from "./film";
import { CYAN, DIM, DRAFT, type Kit, WHITE, blit, border, cut, kit, sheet, slot, stagger, tooth } from "./blueprintKit";
import { lineStrokes, measure } from "./hangul";

const W = 1920, H = 1080, N = 720, HOLD = 30;
// ---------------------------------------------------------------- THE CUE TABLE (frames)
const CUES: [string, number, number][] = [
  ["border", 0, 40], ["titleBox", 40, 60], ["construct", 60, 110],
  ["crank", 110, 125], ["flywheel", 125, 160], ["ring", 160, 175], ["disc", 175, 225],
  ["pplate", 225, 245], ["diaphragm", 245, 265], ["cover", 265, 285], ["bearing", 285, 315], ["shaft", 315, 330],
  ["lining", 330, 390], ["assembled", 390, 440], ["detail", 440, 490], ["dims", 490, 525], ["balloons", 525, 555],
  ["table", 555, 595], ["spec", 595, 620], ["notes", 620, 650], ["title", 650, 675],
];
{ let t = 0; for (const [id, a, b] of CUES) { if (a % 5 || b % 5) throw new Error(`clutchPrint: cue ${id} off the 5-frame grid`); if (a < t) throw new Error(`clutchPrint: cue ${id} overlaps`); t = b; } if (t > N - HOLD) throw new Error("clutchPrint: hold too short"); if (N % 15) throw new Error("clutchPrint: duration off the beat"); }

// ---------------------------------------------------------------- the sheet's geometry (mm -> px)
const S = 1.8, OX = 236, AY = 410;                 // 1.8 px per mm; x along the axis, r up from it
// the view being drawn: the exploded section, or (briefly) the small assembled view; dx slides a
// part along the axis to where it sits when assembled. Always restored after use.
const V = { ox: OX, ay: AY, s: S, dx: 0 };
const X = (x: number) => V.ox + (x + V.dx) * V.s, Y = (r: number) => V.ay - r * V.s;
type Q = [number, number];                          // (x, r) in mm
const top = (h: Q[]): P[] => h.map(([x, r]) => [X(x), Y(r)]);
const bot = (h: Q[]): P[] => h.map(([x, r]) => [X(x), Y(-r)]);
const rectQ = (x0: number, r0: number, x1: number, r1: number): Q[] => [[x0, r0], [x0, r1], [x1, r1], [x1, r0]];

// the parts, as half-profiles (r > 0), mirrored about the axis
const FLY: Q[] = [[50, 20], [50, 136], [66, 136], [66, 140], [86, 140], [86, 74], [76, 64], [76, 40], [68, 40], [68, 20]];
const RING: Q[] = rectQ(52, 136, 66, 150.75), RING_BODY: Q[] = rectQ(52, 136, 66, 145.7);
const HUB: Q[] = [[140, 12.5], [140, 21], [154, 21], [154, 42], [158, 42], [158, 21], [176, 21], [176, 12.5]];
const PLATE_L = rectQ(149, 28, 150.5, 66), PLATE_R = rectQ(161.5, 28, 163, 66), CARRIER = rectQ(155.2, 60, 156.2, 120);
const FACE_L = rectQ(151.2, 80, 154.7, 120), FACE_R = rectQ(156.7, 80, 160.2, 120);
const SPRING: Q = [156, 52];
const PP: Q[] = [[237, 80], [237, 122], [251, 122], [251, 118], [254, 116], [254, 112], [251, 110], [251, 80]];
const DSPINE: Q[] = [[254.8, 118], [260.5, 100], [282, 28]];
const thick = (spine: Q[], t: number): Q[] => { // a sheet of thickness t along a polyline (mitred)
  const n = (i: number): Q => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)], dx = b[0] - a[0], dr = b[1] - a[1], L = Math.hypot(dx, dr); return [dr / L, -dx / L]; };
  const L = spine.map((p, i) => [p[0] - n(i)[0] * t / 2, p[1] - n(i)[1] * t / 2] as Q), R = spine.map((p, i) => [p[0] + n(i)[0] * t / 2, p[1] + n(i)[1] * t / 2] as Q);
  return [...L, ...R.reverse()];
};
const DIAPH = thick(DSPINE, 2.4);
const COVER: Q[] = [[228, 142], [231.5, 142], [231.5, 128.5], [270, 128.5], [270, 92], [266.5, 92], [266.5, 125], [228, 125]];
const FULCRA: Q[] = [[264.3, 101.2], [257.4, 99]];
const SLEEVE: Q[] = [[338, 17], [338, 20], [360, 20], [360, 40], [364, 40], [364, 20], [374, 20], [374, 17]];
const IRACE = rectQ(338, 20, 350, 25), ORACE: Q[] = [[332, 26], [332, 37], [350, 37], [350, 31], [336, 31], [336, 26]];
const BALL: Q = [343, 28];
const CRANK: Q[] = [[-70, 28], [-14, 28], [-14, 42], [0, 42]];
const SHAFT: Q[] = [[400, 6], [402, 7.5], [416, 7.5], [416, 12.5], [470, 12.5], [470, 15], [540, 15]];

// ---------------------------------------------------------------- the hand
const rule = (k: Kit, pts: P[], w: number, seed: number, q: number, o: { color?: string; opacity?: number } = {}) => { const n = pts.length, st = stagger(q, n, Math.min(1, 1.6 / n)); pts.forEach((a, i) => k.ln(a, pts[(i + 1) % n], w, { seed: seed + i, taper: 0.15, progress: st(i), ...o })); };
const open = (k: Kit, pts: P[], w: number, seed: number, q: number, o: { color?: string; opacity?: number } = {}) => { const n = pts.length - 1, st = stagger(q, n, Math.min(1, 1.6 / n)); for (let i = 0; i < n; i++) k.ln(pts[i], pts[i + 1], w, { seed: seed + i, taper: 0.15, progress: st(i), ...o }); };
// a line in a repeating dash pattern along a polyline, written as the pen travels (progress)
const patterned = (k: Kit, pts: P[], pat: number[], w: number, seed: number, q: number, color: string, opacity = 0.9) => {
  if (q <= 0) return; const per = pat.reduce((a, b) => a + b, 0); let total = 0; const lens = pts.slice(1).map((p, i) => { const l = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); total += l; return l; });
  const drawn = q * total; let d0 = 0, n = 0;
  lens.forEach((l, i) => { const a = pts[i], b = pts[i + 1], at = (d: number): P => [a[0] + ((b[0] - a[0]) * (d - d0)) / l, a[1] + ((b[1] - a[1]) * (d - d0)) / l];
    for (let s = Math.floor(d0 / per) * per; s < d0 + l; s += per) { let o = s; pat.forEach((len, j) => { const s0 = Math.max(o, d0), s1 = Math.min(o + len, d0 + l, drawn); if (j % 2 === 0 && s1 > s0 + 0.5) k.ln(at(s0), at(s1), w, { seed: seed + n++, color, opacity, taper: 0.3, progress: 1 }); o += len; }); }
    d0 += l; });
};
const PHANTOM = [22, 3, 3, 3, 3, 3], HIDDEN = [7, 4];
// single-stroke Hangul (and the Latin it carries), written stroke by stroke as the pen reaches it
type HanO = { align?: "left" | "center" | "right"; w?: number; color?: string; seed?: number; progress?: number; opacity?: number };
const han = (k: Kit, s: string, x: number, y: number, size: number, o: HanO = {}) => {
  const q = o.progress ?? 1; if (q <= 0) return; const st = lineStrokes(s, x, y, size, { align: o.align, track: 0.08 }), written = q * st.length;
  st.forEach((pts, i) => { const p = Math.min(1, written - i); if (p > 0 && pts.length > 1) k.pen(pts, o.w ?? Math.max(1.05, size * 0.095), { color: o.color ?? "#eef6fb", seed: (o.seed ?? 1) + i * 13, taper: 0.35, wobble: 0.25, opacity: o.opacity ?? 0.95, progress: p }); });
};
const hanW = (s: string, size: number) => measure(s, size, 0.08);
// a note with its leader, lettered in Hangul: the words, the rule under them, the leader, the dot
const note = (k: Kit, t: string, at: P, to: P, seed: number, align: "left" | "right", q: number, size = 13) => { if (q <= 0) return; const wd = hanW(t, size), x0 = align === "left" ? at[0] : at[0] - wd, s3 = (i: number) => Math.min(1, Math.max(0, q * 3 - i));
  han(k, t, x0, at[1] - size - 2, size, { seed, progress: s3(0) }); k.ln([x0 - 2, at[1] + 3], [x0 + wd + 2, at[1] + 3], 1, { seed: seed + 1, color: CYAN, progress: s3(1) });
  k.ln(align === "left" ? [x0 - 2, at[1] + 3] : [x0 + wd + 2, at[1] + 3], to, 1, { seed: seed + 2, color: CYAN, progress: s3(2) }); if (q >= 1) k.fill(k.oval(to[0], to[1], 2.3, 2.3, 7), WHITE, 0.95); };
// a thin section is filled solid; the fill runs on with the pen (top to bottom), never fades in
const solid = (k: Kit, pts: P[], q: number) => { if (q <= 0) return; const c = k.raw(), ys = pts.map((p) => p[1]), y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1, xs = pts.map((p) => p[0]);
  c.save(); c.beginPath(); c.rect(Math.min(...xs) - 2, y0, Math.max(...xs) - Math.min(...xs) + 4, (y1 - y0) * q); c.clip(); k.fill(pts, WHITE, 0.92); c.restore(); };
// a vertical diameter: witness lines out from the part, the dimension line, arrows, the figure
const dimV = (k: Kit, xd: number, r: number, fromX: number, label: string, labelAt: P, seed: number, q: number) => { if (q <= 0) return; const ya = Y(r), yb = Y(-r), sg = Math.sign(xd - fromX);
  [ya, yb].forEach((y, i) => k.ln([fromX + sg * 3, y], [xd + sg * 5, y], 0.85, { seed: seed + i, color: CYAN, progress: cut(q, i * 0.1, 0.25 + i * 0.1) }));
  k.ln([xd, ya], [xd, yb], 0.95, { seed: seed + 2, color: CYAN, progress: cut(q, 0.3, 0.6) });
  if (q >= 0.7) { k.arrow([xd, ya], -Math.PI / 2, 10, CYAN); k.arrow([xd, yb], Math.PI / 2, 10, CYAN); }
  han(k, label, labelAt[0], labelAt[1], 14, { seed: seed + 3, w: 1.35, progress: cut(q, 0.7, 1) }); };

// ---------------------------------------------------------------- the parts, each at a progress
// a sectioned solid of revolution: the top half's cut outline, the bottom's, then the edges seen
// across the bore behind the cutting plane
const section = (k: Kit, half: Q[], edges: Q[], seed: number, q: number, w = 1.7) => { if (q <= 0) return;
  rule(k, top(half), w, seed, cut(q, 0, 0.45)); rule(k, bot(half), w, seed + 40, cut(q, 0.4, 0.85));
  const es = stagger(cut(q, 0.8, 1), Math.max(1, edges.length), 0.6); edges.forEach(([x, r], i) => k.ln([X(x), Y(r)], [X(x), Y(-r)], 1.25, { seed: seed + 80 + i, taper: 0.2, progress: es(i) })); };
const both = (half: Q[]) => [top(half), bot(half)];
const breakLine = (k: Kit, x: number, r: number, seed: number, q: number) => { const pts: P[] = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([X(x) + Math.sin(t * Math.PI * 2) * 5 * (t < 0.5 ? 1 : 0.7), Y(r - 2 * r * t)]); } k.pen(pts, 1.1, { seed, color: DIM, wobble: 0.3, taper: 0.4, progress: q }); };

const titleBox = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const x0 = 1300, x1 = 1886, y0 = 860, y1 = 1046, bq = cut(q, 0, 0.6), lq = cut(q, 0.5, 1);
  [[0, 2.6], [5, 1.1]].forEach(([m, w], j) => rule(k, [[x0 + m, y0 + m], [x1 - m, y0 + m], [x1 - m, y1 - m], [x0 + m, y1 - m]], w, 800 + j * 4, stagger(bq, 2, 0.8)(j)));
  k.ln([x0 + 5, 946], [x1 - 5, 946], 1.2, { seed: 812, progress: cut(lq, 0, 0.5) }); k.ln([x0 + 5, 996], [x1 - 5, 996], 1, { seed: 813, color: CYAN, progress: cut(lq, 0.3, 0.8) });
  [1495, 1690].forEach((x, i) => k.ln([x, 946], [x, y1 - 5], 1, { seed: 814 + i, color: CYAN, progress: cut(lq, 0.5, 1) }));
}); };

const construct = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 3, 0.5), o = { color: DIM, opacity: 0.85 };
  k.chain([X(-95), AY], [X(565), AY], 0.8, { ...o, seed: 1000, progress: s(0) }); /* the one axis every part is threaded on */
  const ps = stagger(s(1), 4, 0.5); [120, 80, -80, -120].forEach((r, i) => k.ln([X(44), Y(r)], [X(258), Y(r)], 0.6, { ...o, opacity: 0.45, seed: 1010 + i, progress: ps(i) })); /* the facing band, projected across flywheel, disc and pressure plate */
  const fs = stagger(s(2), 2, 0.7); [30, -30].forEach((r, i) => k.ln([X(272), Y(r)], [X(336), Y(r)], 0.6, { ...o, opacity: 0.45, seed: 1020 + i, progress: fs(i) })); /* finger tips to the bearing face */
}); };

const crank = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const pts = [...top(CRANK), ...bot(CRANK).reverse()]; patterned(k, pts, PHANTOM, 1.1, 1100, cut(q, 0, 0.8), DIM);
  breakLine(k, -70, 28, 1150, cut(q, 0.75, 1));
}); };
const flywheel = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => section(k, FLY, [[50, 20], [68, 40], [76, 64], [86, 74]], 1200, q, 1.8)); };
const ring = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  section(k, RING, [], 1300, cut(q, 0, 0.7), 1.6);
  const s = stagger(cut(q, 0.6, 1), 2, 0.7);
  [145.7, -145.7].forEach((r, i) => k.ln([X(52), Y(r)], [X(66), Y(r)], 1, { seed: 1350 + i, progress: s(0) })); /* root line */
  [148.5, -148.5].forEach((r, i) => k.chain([X(48), Y(r)], [X(70), Y(r)], 0.75, { seed: 1360 + i, color: CYAN, progress: s(1) })); /* pitch line */
}); };
const disc = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 5, 0.3);
  section(k, HUB, [[140, 12.5], [176, 12.5]], 1400, s(0), 1.6);
  [14.2, -14.2].forEach((r, i) => k.ln([X(140), Y(r)], [X(176), Y(r)], 0.8, { seed: 1460 + i, color: CYAN, progress: s(0) })); /* the spline's major diameter */
  const ps = stagger(s(1), 4, 0.5); [PLATE_L, PLATE_R].forEach((h, i) => both(h).forEach((pts, j) => rule(k, pts, 1.1, 1470 + i * 10 + j * 5, ps(i * 2 + j))));
  const sp = stagger(s(2), 2, 0.7); [SPRING[1], -SPRING[1]].forEach((r, i) => { k.circle(X(SPRING[0]), Y(r), 5.2 * V.s, 1.3, { seed: 1490 + i, progress: sp(i), a0: 1 + i }); k.circle(X(SPRING[0]), Y(r), 3.4 * V.s, 0.9, { seed: 1494 + i, progress: sp(i), a0: 2 + i, color: CYAN }); }); /* damper springs, end on */
  both(CARRIER).forEach((pts, j) => rule(k, pts, 1.1, 1500 + j * 5, stagger(s(3), 2, 0.7)(j)));
  const fs = stagger(s(4), 4, 0.45); [FACE_L, FACE_R].forEach((h, i) => both(h).forEach((pts, j) => rule(k, pts, 1.6, 1520 + i * 10 + j * 5, fs(i + j * 2))));
}); };
const pplate = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => section(k, PP, [[237, 80], [251, 80]], 1600, q, 1.8)); };
const diaphragm = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  both(DIAPH).forEach((pts, j) => rule(k, pts, 1.2, 1700 + j * 10, stagger(cut(q, 0, 0.75), 2, 0.7)(j)));
  const fs = stagger(cut(q, 0.7, 1), 4, 0.5); FULCRA.forEach(([x, r], i) => [r, -r].forEach((rr, j) => k.circle(X(x), Y(rr), 2 * V.s, 1.1, { seed: 1720 + i * 2 + j, progress: fs(i * 2 + j) }))); /* fulcrum rings */
}); };
const cover = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => both(COVER).forEach((pts, j) => rule(k, pts, 1.3, 1800 + j * 10, stagger(q, 2, 0.7)(j)))); };
const bearing = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 4, 0.35);
  section(k, SLEEVE, [[338, 17], [374, 17]], 1900, s(0), 1.6);
  both(IRACE).forEach((pts, j) => rule(k, pts, 1.5, 1950 + j * 5, stagger(s(1), 2, 0.7)(j)));
  both(ORACE).forEach((pts, j) => rule(k, pts, 1.6, 1960 + j * 10, stagger(s(2), 2, 0.7)(j)));
  [BALL[1], -BALL[1]].forEach((r, i) => k.circle(X(BALL[0]), Y(r), 2.9 * V.s, 1.3, { seed: 1980 + i, progress: stagger(s(3), 2, 0.7)(i), a0: i })); /* balls are never sectioned */
  if (s(3) >= 1) k.ln([X(332), Y(26)], [X(332), Y(-26)], 1.2, { seed: 1985 });
}); };
const shaft = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const pts = [...bot(SHAFT).reverse(), ...top(SHAFT)]; patterned(k, pts, PHANTOM, 1.1, 2000, cut(q, 0, 0.7), DIM);
  patterned(k, [[X(416), Y(11)], [X(470), Y(11)]], PHANTOM, 0.8, 2050, cut(q, 0.6, 0.8), DIM, 0.7); patterned(k, [[X(416), Y(-11)], [X(470), Y(-11)]], PHANTOM, 0.8, 2060, cut(q, 0.6, 0.8), DIM, 0.7);
  breakLine(k, 540, 15, 2070, cut(q, 0.8, 1));
}); };

// SECTION LINING: one part after another; same part, same direction in both halves
const lining = (k: Kit, q: number, off: Record<string, number> = {}) => { if (q <= 0) return; k.ink(() => {
  const at = (key: string, f: (p: number) => void) => (p: number) => { V.dx = off[key] ?? 0; f(p); V.dx = 0; };
  const jobs: ((p: number) => void)[] = [
    at("fly", (p) => both(FLY).forEach((pts, j) => k.hatch(pts, 0.785, 4, 0.75, 2100 + j * 50, { progress: p }))),
    at("fly", (p) => both(RING_BODY).forEach((pts, j) => k.hatch(pts, -0.785, 3.2, 0.7, 2200 + j * 20, { progress: p }))),
    at("disc", (p) => both(HUB).forEach((pts, j) => k.hatch(pts, 0.785, 3.2, 0.7, 2250 + j * 20, { progress: p }))),
    at("disc", (p) => [PLATE_L, PLATE_R, CARRIER].forEach((h, i) => both(h).forEach((pts) => solid(k, pts, cut(p, i * 0.3, i * 0.3 + 0.4))))),
    at("disc", (p) => [FACE_L, FACE_R].forEach((h, i) => both(h).forEach((pts, j) => { k.hatch(pts, 0.785, 3, 0.7, 2300 + i * 40 + j * 20, { progress: cut(p, 0, 0.55) }); k.hatch(pts, -0.785, 3, 0.7, 2310 + i * 40 + j * 20, { progress: cut(p, 0.45, 1) }); }))), /* friction material: cross-lined */
    at("cover", (p) => both(PP).forEach((pts, j) => k.hatch(pts, -0.785, 4, 0.75, 2400 + j * 50, { progress: p }))),
    at("cover", (p) => [DIAPH, COVER].forEach((h, i) => both(h).forEach((pts) => solid(k, pts, cut(p, i * 0.5, i * 0.5 + 0.5))))),
    at("brg", (p) => { both(SLEEVE).forEach((pts, j) => k.hatch(pts, 0.785, 3, 0.7, 2500 + j * 20, { progress: cut(p, 0, 0.4) })); both(IRACE).forEach((pts, j) => k.hatch(pts, -0.785, 2.6, 0.7, 2540 + j * 20, { progress: cut(p, 0.3, 0.7) })); both(ORACE).forEach((pts, j) => k.hatch(pts, 0.785, 2.6, 0.7, 2580 + j * 20, { progress: cut(p, 0.6, 1) })); }),
  ];
  const st = stagger(q, jobs.length, 0.3); jobs.forEach((f, i) => { const p = st(i); if (p > 0) f(p); });
}); };

// THE ASSEMBLED VIEW (reference, 1 : 8): the same parts slid home along the axis. The cover's
// flange lands on the flywheel face (228 -> 86), so the pressure plate face (237 -> 95) meets the
// disc's outer facing (160.2 - 65.2 = 95); the release bearing touches the finger tips (332 -> 140);
// the input shaft's nose runs into the crankshaft's pilot bore and its splines into the disc hub.
const OFF = { crank: 50, fly: 0, disc: -65.2, cover: -142, brg: -192, shaft: -364 };
const assembled = (k: Kit, q: number) => { if (q <= 0) return; const keep = { ...V };
  Object.assign(V, { ox: 776, ay: 892, s: 0.9 });
  try {
    k.ink(() => k.chain([X(-30), Y(0)], [X(190), Y(0)], 0.75, { seed: 3500, color: DIM, opacity: 0.85, progress: cut(q, 0, 0.12) }));
    const parts: [Part, number][] = [[crank, OFF.crank], [flywheel, OFF.fly], [ring, OFF.fly], [disc, OFF.disc], [pplate, OFF.cover], [diaphragm, OFF.cover], [cover, OFF.cover], [bearing, OFF.brg], [shaft, OFF.shaft]];
    const st = stagger(cut(q, 0.08, 0.7), parts.length, 0.3); parts.forEach(([fn, dx], i) => { V.dx = dx; fn(k, st(i)); }); V.dx = 0;
    lining(k, cut(q, 0.65, 0.92), OFF);
  } finally { Object.assign(V, keep); }
  k.ink(() => { han(k, "조립 상태 (참고)", 958, 850, 18, { seed: 3520, w: 1.6, progress: cut(q, 0.9, 0.97) }); han(k, "축척 1 : 8", 958, 878, 13, { seed: 3525, color: CYAN, w: 1.15, progress: cut(q, 0.95, 1) }); });
};

// DETAIL A: the facing at a rivet, 3 : 1 (12 x the plan). Facing left (flywheel side, worn face at
// u = 0), cushion spring between, facing right. The rivet head sits in a counterbore 1.3 deep when
// new; the facing is worn out when the face is 0.3 above the head.
const DA: P = [370, 885], DR = 128, DK = 17;
const DP = (u: number, r: number): P => [DA[0] + (u - 3.2) * DK, DA[1] - (r - 100) * DK];
const dpoly = (pts: Q[]) => pts.map(([u, r]) => DP(u, r));
const mirr = (pts: Q[]): Q[] => pts.map(([u, r]) => [u, 200 - r]);
const DFACE_L: Q[] = [[0, 108.5], [3.5, 108.5], [3.5, 102.1], [2.1, 102.1], [2.1, 103.6], [0, 103.6]];
const DFACE_R: Q[] = rectQ(5.5, 91.5, 9, 108.5);
const cushion = (): Q[] => { const c = (r: number) => { const d = Math.abs(r - 100); return d < 4.4 ? 3.85 : d > 6.2 ? 5.15 : 3.85 + 1.3 * (0.5 - 0.5 * Math.cos(((d - 4.4) / 1.8) * Math.PI)); }; const a: Q[] = [], b: Q[] = []; for (let r = 102.1; r <= 108.6; r += 0.25) { a.push([c(r) - 0.35, r]); b.push([c(r) + 0.35, r]); } return [...a, ...b.reverse()]; };
const DCUSH = cushion();
const RIVET: Q[] = [[1.3, 96.6], [1.3, 103.4], [2.1, 103.4], [2.1, 102], [4.2, 102], [4.9, 103], [4.9, 97], [4.2, 98], [2.1, 98], [2.1, 96.6]];
const detail = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 6, 0.3), c = k.raw();
  k.circle(DA[0], DA[1], DR, 1.5, { seed: 2600, progress: s(0), a0: -2.6 });
  c.save(); c.beginPath(); c.arc(DA[0], DA[1], DR - 2, 0, Math.PI * 2); c.clip(); k.g.touch(DA[0] - DR, DA[1] - DR, DA[0] + DR, DA[1] + DR);
  const fs = stagger(s(1), 3, 0.5); [DFACE_L, mirr(DFACE_L)].forEach((h, j) => rule(k, dpoly(h), 1.7, 2610 + j * 10, fs(j))); rule(k, dpoly(DFACE_R), 1.7, 2630, fs(2));
  const cs = stagger(s(2), 3, 0.5); [DCUSH, mirr(DCUSH)].forEach((h, j) => { k.pen(dpoly(h), 1.1, { seed: 2640 + j, closed: true, wobble: 0.1, taper: 0.1, progress: cs(j) }); solid(k, dpoly(h), cut(cs(j), 0.6, 1)); }); /* the cushion spring: thin, solid */
  k.pen(dpoly(RIVET), 1.6, { seed: 2650, closed: true, wobble: 0.08, taper: 0.1, progress: cs(2) }); /* the rivet, not sectioned */
  const hs = stagger(s(3), 3, 0.5); [DFACE_L, mirr(DFACE_L), DFACE_R].forEach((h, i) => { const pts = dpoly(h); k.hatch(pts, 0.785, 6, 0.75, 2660 + i * 20, { progress: cut(hs(i), 0, 0.55) }); k.hatch(pts, -0.785, 6, 0.75, 2670 + i * 20, { progress: cut(hs(i), 0.45, 1) }); });
  patterned(k, [DP(1.0, 108.5), DP(1.0, 91.5)], HIDDEN, 1.1, 2700, cut(s(4), 0, 0.5), CYAN); /* the wear limit */
  c.restore();
  const dq = cut(s(4), 0.4, 1), a = DP(0, 102.7), b = DP(1.3, 102.7); /* the new depth, measured inside the counterbore */
  k.ln(a, b, 0.95, { seed: 2710, color: CYAN, progress: cut(dq, 0, 0.5) }); if (dq >= 0.6) { k.arrow(a, Math.PI, 7, CYAN); k.arrow(b, 0, 7, CYAN); } k.ln(DP(-2.2, 102.7), DP(-0.4, 102.7), 0.85, { seed: 2712, color: CYAN, progress: cut(dq, 0.55, 0.8) });
  k.text("1.3", DP(-2.4, 102.7)[0], DP(0, 102.7)[1] - 5, { cap: 10, align: "right", seed: 2714, progress: cut(dq, 0.75, 1) });
  const ns = stagger(s(5), 6, 0.35);
  note(k, "마모 한계: 머리 위 0.3", [DA[0] - DR - 6, DA[1] - 78], DP(1.0, 105.6), 2730, "right", ns(0));
  note(k, "리벳 머리 (신품 깊이 1.3)", [DA[0] - DR - 6, DA[1] + 60], DP(1.7, 97.2), 2740, "right", ns(1));
  note(k, "쿠션 스프링", [DA[0] + DR + 8, DA[1] - 84], DP(5.15, 107), 2750, "left", ns(2));
  note(k, "페이싱 (유기질)", [DA[0] + DR + 8, DA[1] + 40], DP(7.4, 96), 2760, "left", ns(3));
  han(k, "상세 A", DA[0] + DR + 10, DA[1] + 74, 20, { seed: 2770, w: 1.8, progress: ns(4) });
  han(k, "페이싱 리벳부  축척 3 : 1", DA[0] + DR + 10, DA[1] + 102, 13, { seed: 2780, color: CYAN, w: 1.15, progress: ns(5) });
}); };
const detailMark = (k: Kit, q: number) => { const c: P = [X(152.95), Y(100)]; k.circle(c[0], c[1], 17, 1.1, { color: CYAN, seed: 2790, progress: cut(q, 0, 0.6) }); han(k, "A", c[0] + 14, c[1] - 36, 15, { seed: 2795, w: 1.5, progress: cut(q, 0.55, 1) }); };

const dims = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 4, 0.4);
  dimV(k, X(28), 150.75, X(52), "Ø302", [X(28) - 50, Y(18)], 2800, s(0)); /* ring gear tip: 2.25 x 134 */
  dimV(k, X(194), 120, X(160.2), "Ø240", [X(194) + 7, Y(104)], 2810, s(1));
  dimV(k, X(184), 80, X(160.2), "Ø160", [X(184) + 7, Y(48)], 2820, s(2));
  const ls = s(3); han(k, "분해 단면 A-A", 1030, 70, 20, { seed: 2830, w: 1.8, progress: cut(ls, 0, 0.5) }); han(k, "축척 1 : 4", 1030, 100, 13, { seed: 2835, color: CYAN, w: 1.15, progress: cut(ls, 0.4, 0.7) });
  detailMark(k, cut(ls, 0.6, 1));
}); };

const balloons = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const s = stagger(q, 3, 0.45), sp = (r: number): Q => { const t = (DSPINE[1][1] - r) / (DSPINE[1][1] - DSPINE[2][1]); return [DSPINE[1][0] + (DSPINE[2][0] - DSPINE[1][0]) * t, r]; };
  const b: [P, P][] = [[[X(66), 86], [X(58), Y(100)]], [[X(28), 86], [X(59), Y(141)]], [[X(170), 86], [X(152.9), Y(110)]], [[X(205), 712], [X(244), Y(-100)]], [[X(300), 712], [X(sp(50)[0]), Y(-50)]], [[X(258), 734], [X(250), Y(-126.8)]], [[X(352), 712], [X(344), Y(-34)]]];
  const bs = stagger(s(0), b.length, 0.35); b.forEach(([at, to], i) => k.balloon(String(i + 1), at, to, 2900 + i * 3, bs(i)));
  const cs = stagger(s(1), 2, 0.6); note(k, "크랭크축 (참고)", [X(-62), 282], [X(-40), Y(28)], 2930, "left", cs(0)); note(k, "변속기 입력축 (참고)", [X(460), 330], [X(500), Y(15)], 2935, "left", cs(1));
  const es = stagger(s(2), 2, 0.6); [[-1, X(-60), "엔진 쪽"], [1, X(520), "변속기 쪽"]].forEach(([d, x, t], i) => { const qq = es(i), y = 520; han(k, t as string, (x as number) + ((d as number) < 0 ? 18 : -18 - hanW(t as string, 14)), y - 7, 14, { seed: 2940 + i * 5, w: 1.3, progress: cut(qq, 0, 0.6) }); const tip: P = [(x as number) + (d as number) * 0, y]; k.ln([tip[0] - (d as number) * -2, y], [tip[0] - (d as number) * 34, y], 1, { seed: 2944 + i, color: CYAN, progress: cut(qq, 0.5, 0.9) }); if (qq >= 1) k.arrow([tip[0] + (d as number) * 2, y], (d as number) < 0 ? Math.PI : 0, 9, CYAN); });
}); };

// ---------------------------------------------------------------- the right-hand column
const grid = (k: Kit, x: number[], y0: number, rows: number, rh: number, seed: number, q: number) => { const x0 = x[0], x1 = x[x.length - 1], yb = y0 + rh * rows;
  rule(k, [[x0, y0], [x1, y0], [x1, yb], [x0, yb]], 1.6, seed, cut(q, 0, 0.4)); k.ln([x0, y0 + rh], [x1, y0 + rh], 1.3, { seed: seed + 5, progress: cut(q, 0.3, 0.6) });
  x.slice(1, -1).forEach((xx, i) => k.ln([xx, y0], [xx, yb], 0.95, { seed: seed + 6 + i, color: CYAN, progress: cut(q, 0.4, 0.8) }));
  for (let i = 2; i < rows; i++) k.ln([x0, y0 + rh * i], [x1, y0 + rh * i], 0.7, { seed: seed + 20 + i, color: DIM, opacity: 0.7, progress: cut(q, 0.6, 1) }); };
const fillRows = (k: Kit, x: number[], y0: number, rh: number, rows: string[][], seed: number, q: number, lefts: number[]) => { const rs = stagger(q, rows.length, 0.3);
  rows.forEach((row, i) => { const ws = stagger(rs(i), row.length, 0.5), y = y0 + rh * i + (rh - 15) / 2 + 1; row.forEach((t, j) => { if (!t) return; const left = lefts.includes(j); han(k, t, left ? x[j] + 8 : (x[j] + x[j + 1]) / 2, y, 14, { align: left ? "left" : "center", seed: seed + i * 11 + j, w: 1.25, color: i === 0 ? CYAN : "#eef6fb", progress: ws(j) }); }); }); };
const PCOL = [1300, 1350, 1560, 1610, 1740, 1886];
const PARTS = [["번호", "부품명", "수량", "재질", "비고"], ["1", "플라이휠", "1", "FC250", "볼트 M10×6"], ["2", "링기어", "1", "S48C", "132T 열박음"], ["3", "클러치 디스크", "1", "유기질", "Ø240"], ["4", "압력판", "1", "FC250", "4-6 일체"], ["5", "다이어프램 스프링", "1", "SUP10", "4-6 일체"], ["6", "클러치 커버", "1", "SAPH440", "4-6 일체"], ["7", "릴리스 베어링", "1", "SUJ2", "슬리브 포함"]];
const table = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  han(k, "부품표", 1300, 42, 18, { seed: 3000, w: 1.7, progress: cut(q, 0, 0.12) });
  grid(k, PCOL, 74, PARTS.length, 28, 3010, cut(q, 0.08, 0.35)); fillRows(k, PCOL, 74, 28, PARTS, 3050, cut(q, 0.3, 1), [1, 4]);
}); };
const SCOL = [1300, 1600, 1886];
const SPEC = [["항목", "정비 기준"], ["페이싱 리벳 깊이", "0.3 mm 이상"], ["디스크 흔들림", "0.5 mm 이하"], ["다이어프램 핑거 높이 차", "0.5 mm 이하"], ["플라이휠 흔들림", "0.1 mm 이하"]];
const spec = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  han(k, "정비 기준", 1300, 330, 18, { seed: 3200, w: 1.7, progress: cut(q, 0, 0.15) });
  grid(k, SCOL, 362, SPEC.length, 28, 3210, cut(q, 0.1, 0.4)); fillRows(k, SCOL, 362, 28, SPEC, 3250, cut(q, 0.35, 1), [0]);
}); };
const NOTES = ["주기", "1. 전달 토크 T = μ × F × Rm × 2", "   = 0.27 × 5.2 kN × 101 mm × 2 ≈ 284 N·m", "2. Rm: 페이싱 유효 반경 (R120, R80)", "3. 축, 볼, 리벳은 단면하지 않음", "4. 크랭크축과 입력축은 가상선 (참고)", "5. 치수 단위 mm"];
const notes = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => { const ns = stagger(q, NOTES.length, 0.3); NOTES.forEach((t, i) => han(k, t, 1300, 540 + i * 32 + (i ? 10 : 0), i ? 14 : 18, { seed: 3300 + i * 7, w: i ? 1.25 : 1.7, progress: ns(i) })); }); };

const title = (k: Kit, q: number) => { if (q <= 0) return; k.ink(() => {
  const f1 = cut(q, 0, 0.3), f2 = cut(q, 0.25, 0.5), sq = cut(q, 0.5, 0.65), tq = cut(q, 0.63, 1), cx = [1398, 1593, 1788];
  ([["도면번호", "CL-240-01"], ["축척", "1 : 4"], ["단위", "mm"]] as [string, string][]).forEach(([a, v], i) => { const qq = stagger(f1, 3, 0.55)(i); han(k, a, cx[i], 951, 11, { align: "center", seed: 3400 + i, color: CYAN, w: 1, progress: cut(qq, 0, 0.5) }); han(k, v, cx[i], 969, 16, { align: "center", seed: 3410 + i, w: 1.45, progress: cut(qq, 0.4, 1) }); });
  ([["작성", "AI.LAB"], ["날짜", "2026. 12. 04"], ["시트", "1 / 1"]] as [string, string][]).forEach(([a, v], i) => { const qq = stagger(f2, 3, 0.55)(i); han(k, a, cx[i], 1001, 11, { align: "center", seed: 3420 + i, color: CYAN, w: 1, progress: cut(qq, 0, 0.5) }); han(k, v, cx[i], 1019, 16, { align: "center", seed: 3430 + i, w: 1.45, progress: cut(qq, 0.4, 1) }); });
  han(k, "단판 건식 · 다이어프램 스프링식", 1593, 914, 14, { align: "center", seed: 3440, color: CYAN, w: 1.2, progress: sq });
  han(k, "클러치 어셈블리 분해도", 1593, 872, 30, { align: "center", seed: 3450, w: 2.5, progress: tq }); /* the last stroke on the sheet */
}); };

// ---------------------------------------------------------------- composition
type Part = (k: Kit, q: number) => void;
const PART: Record<string, Part> = {
  border: (k, q) => border(k, q), titleBox, construct, crank, flywheel, ring, disc, pplate, diaphragm, cover, bearing, shaft,
  lining: (k, q) => lining(k, q), assembled, detail, dims, balloons, table, spec, notes, title,
};
const progressAt = (f: number, a: number, b: number) => (f >= b ? 1 : f <= a ? 0 : (f - a) / (b - a));
// everything finished is flattened onto one cached surface keyed by how many parts are finished
const stack = (env: Env, n: number) => {
  const s = slot(env, "clutch-stack"), have = s.key === null ? -1 : Number(s.key);
  if (have === n) return s.L;
  const g = new Gfx(s.L.ctx, env, 0, DRAFT), k = kit(g); let from = have;
  if (have < 0 || have > n) { s.L.ctx.setTransform(1, 0, 0, 1, 0, 0); s.L.ctx.clearRect(0, 0, s.L.canvas.width, s.L.canvas.height); g.cur = s.L.ctx; sheet(k); from = 0; }
  for (let i = from; i < n; i++) PART[CUES[i][0]](k, 1);
  s.key = String(n); return s.L;
};

export const clutchPrint: Film = {
  meta: { title: "Clutch assembly, exploded · cyanotype blueprint", W, H, fps: 30, bpm: 120, durationFrames: N, kind: "explainer", holds: [[675, N, "the finished sheet, title last: held to read the parts list"]] },
  assets: { images: {} },
  shots: [{ id: "sheet", start: 0, end: N, draw: (ctx, frame, env) => {
    const f = Math.max(0, Math.min(N - 1, frame)), n = CUES.filter(([, , b]) => f >= b).length;
    blit(ctx, stack(env, n));
    const g = new Gfx(ctx, env, 0, DRAFT), k = kit(g);
    CUES.forEach(([id, a, b], i) => { if (i < n) return; const q = progressAt(f, a, b); if (q > 0) PART[id](k, q); });
    tooth(g);
  } }],
};
