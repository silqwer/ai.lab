// HANGUL, SINGLE-STROKE. Korean drawn as pen strokes so the film needs no font file (the contract:
// lettering is pen strokes). Every syllable is ASSEMBLED, the way Hangul itself is: the Unicode
// code point is split into its initial consonant, vowel and optional final (0xAC00 + (cho*21 +
// jung)*28 + jong), each jamo is a few strokes in a unit box, and the vowel's shape decides where
// the boxes sit (a vertical vowel puts the consonant on its left, a horizontal one puts it on top,
// a compound vowel wraps it; a final takes the bottom). One pen width throughout: the look of a
// computer-printed form, a plain gothic, not a brush.
//
// Latin, digits and punctuation come from the engine's draftsman's capitals (drafting.ts G, 6 units
// tall), plus the few marks a Korean form needs that G lacks (「」·■□ and a lowercase k and m).
import type { Ctx, P } from "./core";
import { G, type Glyph } from "./drafting";

type Strokes = P[][];
type Box = [number, number, number, number]; // x0, y0, x1, y1 in the syllable's unit cell

const ring = (cx: number, cy: number, rx: number, ry: number, n = 20): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as P; });

// ---------------------------------------------------------------- consonants, in a unit box
const C: Record<string, Strokes> = {
  "ㄱ": [[[0.06, 0.1], [0.92, 0.1], [0.9, 0.95]]],
  "ㄴ": [[[0.1, 0.04], [0.1, 0.9], [0.96, 0.9]]],
  "ㄷ": [[[0.92, 0.1], [0.1, 0.1], [0.1, 0.9], [0.96, 0.9]]],
  "ㄹ": [[[0.08, 0.08], [0.9, 0.08], [0.9, 0.48], [0.1, 0.48], [0.1, 0.92], [0.96, 0.92]]],
  "ㅁ": [[[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9], [0.1, 0.1]]],
  "ㅂ": [[[0.1, 0.04], [0.1, 0.92], [0.9, 0.92], [0.9, 0.04]], [[0.1, 0.48], [0.9, 0.48]]],
  "ㅅ": [[[0.52, 0.04], [0.06, 0.95]], [[0.5, 0.42], [0.95, 0.95]]],
  "ㅇ": [ring(0.5, 0.5, 0.42, 0.42)],
  "ㅈ": [[[0.08, 0.1], [0.92, 0.1]], [[0.52, 0.1], [0.06, 0.95]], [[0.5, 0.46], [0.95, 0.95]]],
  "ㅊ": [[[0.5, 0], [0.5, 0.15]], [[0.08, 0.22], [0.92, 0.22]], [[0.52, 0.22], [0.06, 0.96]], [[0.5, 0.54], [0.95, 0.96]]],
  "ㅋ": [[[0.06, 0.1], [0.92, 0.1], [0.9, 0.95]], [[0.06, 0.5], [0.9, 0.5]]],
  "ㅌ": [[[0.92, 0.08], [0.1, 0.08], [0.1, 0.92], [0.96, 0.92]], [[0.1, 0.5], [0.88, 0.5]]],
  "ㅍ": [[[0.04, 0.1], [0.96, 0.1]], [[0.32, 0.1], [0.3, 0.9]], [[0.68, 0.1], [0.7, 0.9]], [[0.02, 0.9], [0.98, 0.9]]],
  "ㅎ": [[[0.5, 0], [0.5, 0.14]], [[0.1, 0.21], [0.9, 0.21]], ring(0.5, 0.64, 0.33, 0.29)],
};
const pair = (a: string, b: string): Strokes => [...fit(C[a], [0, 0, 0.47, 1]), ...fit(C[b], [0.53, 0, 1, 1])];
Object.assign(C, { "ㄲ": pair("ㄱ", "ㄱ"), "ㄸ": pair("ㄷ", "ㄷ"), "ㅃ": pair("ㅂ", "ㅂ"), "ㅆ": pair("ㅅ", "ㅅ"), "ㅉ": pair("ㅈ", "ㅈ"),
  "ㄳ": pair("ㄱ", "ㅅ"), "ㄵ": pair("ㄴ", "ㅈ"), "ㄶ": pair("ㄴ", "ㅎ"), "ㄺ": pair("ㄹ", "ㄱ"), "ㄻ": pair("ㄹ", "ㅁ"), "ㄼ": pair("ㄹ", "ㅂ"),
  "ㄽ": pair("ㄹ", "ㅅ"), "ㄾ": pair("ㄹ", "ㅌ"), "ㄿ": pair("ㄹ", "ㅍ"), "ㅀ": pair("ㄹ", "ㅎ"), "ㅄ": pair("ㅂ", "ㅅ") });
function fit(s: Strokes, [x0, y0, x1, y1]: Box): Strokes { return s.map((st) => st.map(([u, v]) => [x0 + u * (x1 - x0), y0 + v * (y1 - y0)] as P)); }

const CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const JUNG = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"];
const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];

// ---------------------------------------------------------------- vowels: a vertical part and/or a horizontal part
// vertical: stems at fractions of its region; ticks off a stem to the right (r), to the left (l)
// or between two stems (b), one or two of them. horizontal: a bar with ticks up (u) or down (d).
type Vert = { stems: number[]; tick?: "r" | "l" | "b"; n?: 1 | 2 };
type Horiz = { tick?: "u" | "d"; n?: 1 | 2 };
const V: Record<string, Vert> = {
  "ㅏ": { stems: [0.34], tick: "r", n: 1 }, "ㅑ": { stems: [0.34], tick: "r", n: 2 },
  "ㅓ": { stems: [0.78], tick: "l", n: 1 }, "ㅕ": { stems: [0.78], tick: "l", n: 2 },
  "ㅐ": { stems: [0.28, 0.86], tick: "b", n: 1 }, "ㅒ": { stems: [0.28, 0.86], tick: "b", n: 2 },
  "ㅔ": { stems: [0.52, 0.92], tick: "l", n: 1 }, "ㅖ": { stems: [0.52, 0.92], tick: "l", n: 2 },
  "ㅣ": { stems: [0.5] },
};
const Hz: Record<string, Horiz> = { "ㅗ": { tick: "u", n: 1 }, "ㅛ": { tick: "u", n: 2 }, "ㅜ": { tick: "d", n: 1 }, "ㅠ": { tick: "d", n: 2 }, "ㅡ": {} };
const COMBO: Record<string, [string, string]> = { "ㅘ": ["ㅗ", "ㅏ"], "ㅙ": ["ㅗ", "ㅐ"], "ㅚ": ["ㅗ", "ㅣ"], "ㅝ": ["ㅜ", "ㅓ"], "ㅞ": ["ㅜ", "ㅔ"], "ㅟ": ["ㅜ", "ㅣ"], "ㅢ": ["ㅡ", "ㅣ"] };

const vert = (v: Vert, [x0, y0, x1, y1]: Box): Strokes => {
  const w = x1 - x0, h = y1 - y0, xs = v.stems.map((s) => x0 + s * w), out: Strokes = xs.map((x) => [[x, y0], [x, y1]]);
  const ys = (v.n ?? 1) === 1 ? [y0 + h * 0.48] : [y0 + h * 0.36, y0 + h * 0.6];
  for (const y of ys) {
    if (v.tick === "r") out.push([[xs[0], y], [x1, y]]);
    if (v.tick === "l") out.push([[x0, y], [xs[0], y]]);
    if (v.tick === "b") out.push([[xs[0], y], [xs[1], y]]);
  }
  return out;
};
const horiz = (hz: Horiz, x0: number, x1: number, yb: number, t: number): Strokes => {
  const out: Strokes = [[[x0, yb], [x1, yb]]], xs = (hz.n ?? 1) === 1 ? [(x0 + x1) / 2] : [x0 + (x1 - x0) * 0.34, x0 + (x1 - x0) * 0.66];
  for (const x of xs) { if (hz.tick === "u") out.push([[x, yb - t], [x, yb]]); if (hz.tick === "d") out.push([[x, yb], [x, yb + t]]); }
  return out;
};

// one syllable's strokes in its unit cell (x right, y down)
const syllable = (code: number): Strokes => {
  const s = code - 0xac00, cho = CHO[Math.floor(s / 588)], jung = JUNG[Math.floor((s % 588) / 28)], jong = JONG[s % 28], hasJ = jong !== "";
  const out: Strokes = [];
  if (V[jung]) {                                                     // vertical vowel: consonant on the left
    out.push(...fit(C[cho], hasJ ? [0.06, 0.05, 0.56, 0.5] : [0.04, 0.14, 0.58, 0.86]));
    out.push(...vert(V[jung], hasJ ? [0.6, 0.0, 0.98, 0.58] : [0.6, 0.02, 0.98, 0.98]));
    if (hasJ) out.push(...fit(C[jong], [0.16, 0.63, 0.86, 0.98]));
  } else if (Hz[jung]) {                                             // horizontal vowel: consonant on top
    out.push(...fit(C[cho], hasJ ? [0.2, 0.0, 0.8, 0.32] : [0.18, 0.02, 0.82, 0.5]));
    out.push(...(hasJ ? horiz(Hz[jung], 0.04, 0.96, 0.45, 0.1) : horiz(Hz[jung], 0.04, 0.96, 0.66, 0.14)));
    if (hasJ) out.push(...fit(C[jong], [0.18, 0.64, 0.82, 0.98]));
  } else {                                                           // compound: wrapped
    const [hz, vt] = COMBO[jung];
    out.push(...fit(C[cho], hasJ ? [0.06, 0.0, 0.5, 0.28] : [0.05, 0.03, 0.52, 0.42]));
    out.push(...(hasJ ? horiz(Hz[hz], 0.02, 0.66, 0.4, 0.09) : horiz(Hz[hz], 0.02, 0.66, 0.58, 0.13)));
    out.push(...vert(V[vt], hasJ ? [0.6, 0.0, 0.98, 0.6] : [0.6, 0.0, 0.98, 1.0]));
    if (hasJ) out.push(...fit(C[jong], [0.14, 0.66, 0.8, 0.98]));
  }
  return out;
};

// ---------------------------------------------------------------- the marks G lacks (G's 6-unit cap height)
const X: Record<string, Glyph> = {
  "·": { l: [[[0.5, 3], [0.7, 3.2]]], w: 1.4 },
  "「": { l: [[[2, -0.4], [0.4, -0.4], [0.4, 3]]], w: 2.4 }, "」": { l: [[[2, 3], [2, 6.4], [0.4, 6.4]]], w: 2.4 },
  "[": { l: [[[1.8, -0.4], [0.4, -0.4], [0.4, 6.4], [1.8, 6.4]]], w: 2.2 }, "]": { l: [[[0.4, -0.4], [1.8, -0.4], [1.8, 6.4], [0.4, 6.4]]], w: 2.2 },
  "<": { l: [[[3, 0.8], [0.4, 3], [3, 5.2]]], w: 3.4 }, ">": { l: [[[0.4, 0.8], [3, 3], [0.4, 5.2]]], w: 3.4 },
  "□": { l: [[[0.2, 0.6], [5, 0.6], [5, 5.4], [0.2, 5.4], [0.2, 0.6]]], w: 5.2 },
  "■": { l: [[[0.2, 0.6], [5, 0.6], [5, 5.4], [0.2, 5.4], [0.2, 0.6]], [[0.2, 1.6], [5, 1.6]], [[0.2, 2.6], [5, 2.6]], [[0.2, 3.5], [5, 3.5]], [[0.2, 4.4], [5, 4.4]]], w: 5.2 },
  "k": { l: [[[0.3, 0], [0.3, 6]], [[3, 2.4], [0.3, 4.6]], [[1.3, 3.8], [3.2, 6]]], w: 3.4 },
  // drafting marks for figures and notes: diameter, times, mu, approximately
  "Ø": { l: [Array.from({ length: 15 }, (_, i) => [2.2 + 2.2 * Math.cos((i / 14) * Math.PI * 2), 3.2 + 2.4 * Math.sin((i / 14) * Math.PI * 2)] as P), [[0, 6.2], [4.4, 0.2]]], w: 4.6 },
  "×": { l: [[[0.5, 1.9], [3.1, 4.5]], [[3.1, 1.9], [0.5, 4.5]]], w: 3.6 },
  "μ": { l: [[[0.4, 2.2], [0.4, 7.6]], [[3.4, 2.2], [3.4, 6]]], c: [[[0.4, 4.6], [0.9, 6], [2.4, 6], [3.4, 4.6]]], w: 4 },
  "≈": { c: [[[0.2, 2.4], [1, 1.8], [2, 2.4], [3, 3], [3.8, 2.4]], [[0.2, 4.1], [1, 3.5], [2, 4.1], [3, 4.7], [3.8, 4.1]]], w: 4.2 },
  "m": { l: [[[0.3, 2.4], [0.3, 6]], [[3.9, 6], [3.9, 3]], [[2.1, 6], [2.1, 3]]], c: [[[0.3, 3], [0.8, 2.4], [1.6, 2.4], [2.1, 3]], [[2.1, 3], [2.6, 2.4], [3.4, 2.4], [3.9, 3]]], w: 4.2 },
};
const latin = (ch: string): Glyph => X[ch] ?? G[ch] ?? G[ch.toUpperCase()] ?? G["-"];
const isHangul = (ch: string) => { const c = ch.codePointAt(0) ?? 0; return c >= 0xac00 && c <= 0xd7a3; };

// ---------------------------------------------------------------- setting a line
// `size` is the Hangul cell's height in px; Latin sits on the same baseline at 0.72 of it.
export type TextOpts = { align?: "left" | "center" | "right"; track?: number };
const CAP = 0.72, TOP = 0.14;
const advance = (ch: string, size: number, track: number) => {
  if (ch === " ") return size * 0.36;
  if (isHangul(ch)) return size * (0.94 + track);
  const s = (size * CAP) / 6; return ((latin(ch).w ?? 4) + 1.25) * s + track * size;
};
export const measure = (text: string, size: number, track = 0.06) => [...text].reduce((a, ch) => a + advance(ch, size, track), 0);

// strokes of a whole line, in px, top-left at (x, y)
export const lineStrokes = (text: string, x: number, y: number, size: number, o: TextOpts = {}): Strokes => {
  const track = o.track ?? 0.06, W = measure(text, size, track), out: Strokes = [];
  let cx = o.align === "center" ? x - W / 2 : o.align === "right" ? x - W : x;
  for (const ch of text) {
    if (isHangul(ch)) out.push(...syllable(ch.codePointAt(0)!).map((st) => st.map(([u, v]) => [cx + u * size * 0.94, y + v * size] as P)));
    else if (ch !== " ") {
      const g = latin(ch), s = (size * CAP) / 6, T = ([u, v]: P): P => [cx + u * s, y + size * TOP + v * s];
      for (const st of g.l ?? []) out.push(st.map(T));
      for (const st of g.c ?? []) out.push(smooth(st).map(T));
    }
    cx += advance(ch, size, track);
  }
  return out;
};
// G's curve strokes are skeletons meant to be smoothed: run them through midpoint quadratics
const smooth = (p: P[]): P[] => {
  if (p.length < 3) return p; const out: P[] = [p[0]];
  for (let i = 1; i < p.length - 1; i++) { const a: P = [(p[i - 1][0] + p[i][0]) / 2, (p[i - 1][1] + p[i][1]) / 2], b: P = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; for (let t = 0.25; t <= 1; t += 0.25) { const u = 1 - t; out.push([u * u * a[0] + 2 * u * t * p[i][0] + t * t * b[0], u * u * a[1] + 2 * u * t * p[i][1] + t * t * b[1]]); } }
  out.push(p[p.length - 1]); return out;
};

// draw a line of text with the context's current strokeStyle and lineWidth
export const text = (c: Ctx, str: string, x: number, y: number, size: number, o: TextOpts = {}) => {
  c.lineCap = "round"; c.lineJoin = "round";
  for (const st of lineStrokes(str, x, y, size, o)) { c.beginPath(); st.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.stroke(); }
};
