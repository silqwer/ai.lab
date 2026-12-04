// claimDots · 정비견적서가 데이터가 되는 순간 (newsprint halftone).
//
// A film in a linked project: "./core", "./film" and "./halftoneKit" come from the engine
// (tools/overlay.mjs); "./hangul" is this project's own single-stroke Hangul. Brief: BRIEF.md.
//
// MEDIUM: the halftone hand (references/styles/halftone.md). A web-offset press prints a
// PHOTOGRAPH: one continuous tone per ink, broken by an AM screen into dots whose area carries the
// tone. Black on the 45 degree screen, one warm orange spot on its own screen at 15. No line is
// drawn on the print; every edge is where dot size changes. Oil ink gains into groundwood newsprint.
//
// SUBJECT, LIGHT, REFERENCE: a desk photographed from above, a desk lamp off the top left. On it a
// computer-printed 자동차점검·정비견적서, laid out on the statutory form (자동차관리법 시행규칙 별지
// 제89호의3 서식, 2023. 6. 9. revision; reference: the law.go.kr PDF and a filled sample the person
// supplied). Every value on it is made up: the shop is "AI.LAB 모터스", its owner the placeholder
// name 홍길동, the numbers dummy ones. The photo crops the form below its totals. As the scan band
// reads each field, a white tag on the desk receives the value in the spot ink. The spot is the
// film's token: the lamp's warmth on the desk, and wherever a value has been read.
//
// PROCESS (the style's make-ready grammar): every beat a new sheet is thrown onto the delivery pile.
// Sheets 0-3 bring the press up to colour and nudge the spot into register; sheets 4-21 read the
// six fields, three sheets each; sheet 22 is the read form, clean of the band; then it holds.
import { fractal, rng, type Ctx, type Env, type Layer, type P } from "./core";
import type { Film } from "./film";
import { measure, text } from "./hangul";
import { clamp, ks, newTone, newsprint, over, plateLayer, screenDots, smoothstep, starve, type Dot, type Tone } from "./halftoneKit";

const W = 1920, H = 1080, FPS = 30, BPM = 120, BEAT = 15, N = 420;
// ---------------------------------------------------------------- the cue table (frames)
const CUE = { firstSheet: 15, readStart: 75, done: 345, lastSheet: 345 } as const;
const SLIDE = 6; // frames for a thrown sheet to land
(() => {
  if (Object.values(CUE).some((f) => f % 15)) throw new Error("claimDots: cue off the beat grid");
  if (CUE.lastSheet + SLIDE > N - 30) throw new Error("claimDots: the final sheet lands inside the hold");
})();
const SHEETS = (CUE.lastSheet - CUE.firstSheet) / BEAT + 1;   // 23 sheets; the last one is the print
const I_READ = (CUE.readStart - CUE.firstSheet) / BEAT;         // first reading sheet (4)

export const BLACK = "#1d1a17", SPOT = "#e86a2c";
// a finer screen than the plate's 5.2: the form's printed Hangul has to survive being screened
const PITCH = 3.4, ANG_K = 45, ANG_S = 15, GAIN_K = 0.32, GAIN_S = 0.24, FAN = 0.0012;
const REG_FINAL: P = [1.0, 1.2], REG_START: P = [8, -6];
const KEYS = 12, STRIPS = 54;

// ---------------------------------------------------------------- the desk and what lies on it
const PHOTO = { x0: 86, y0: 49, x1: 1834, y1: 1031 };
// the estimate: A4 at 860 x 1216 form units = px, turned a hair anticlockwise, cropped by the photo below its totals
const FORM = { cx: 544, cy: 688, w: 860, h: 1216, rot: (-1.6 * Math.PI) / 180 };
// what the band reads, top to bottom: the band's height on the form, the cell it lights, where its
// leader leaves the form (form units), and the tag it fills
type Read = { band: number; lit: [number, number, number, number]; src: P; label: string; value: string };
const READS: Read[] = [
  { band: 160, lit: [730, 130, 106, 60], src: [836, 160], label: "주행거리", value: "48,250 km" },
  { band: 220, lit: [490, 190, 346, 60], src: [836, 220], label: "차대번호", value: "KNAPH81BDN7123456" },
  { band: 570, lit: [24, 550, 812, 40], src: [836, 570], label: "작업 · 부품코드 A", value: "삼원 촉매장치 교환" },
  { band: 610, lit: [24, 590, 812, 40], src: [836, 610], label: "작업 · 부품코드 A", value: "산소센서(후방) 교환" },
  { band: 730, lit: [24, 710, 812, 40], src: [836, 730], label: "고장코드 (DTC)", value: "P0420" },
  { band: 910, lit: [710, 890, 126, 40], src: [836, 910], label: "합계액 (부가세 포함)", value: "658,000원" },
];
if ((CUE.done - CUE.readStart) / BEAT !== READS.length * 3) throw new Error("claimDots: reading does not fill its sheets");
// the tags: a column on the right of the desk, each a card turned by its own hair
const TAG = { x: 1196, w: 580, h: 84, ys: [140, 298, 456, 614, 772, 930] };
const tagRot = (i: number) => ((rng(900 + i)() - 0.5) * 2.4 * Math.PI) / 180;
const tagCentre = (i: number): P => [TAG.x + TAG.w / 2, TAG.ys[i]];

const formToWorld = ([x, y]: P): P => { const c = Math.cos(FORM.rot), s = Math.sin(FORM.rot), u = x - FORM.w / 2, v = y - FORM.h / 2; return [FORM.cx + u * c - v * s, FORM.cy + u * s + v * c]; };
const worldToForm = (x: number, y: number): P => { const c = Math.cos(-FORM.rot), s = Math.sin(-FORM.rot), u = x - FORM.cx, v = y - FORM.cy; return [FORM.w / 2 + u * c - v * s, FORM.h / 2 + u * s + v * c]; };
// signed distance to a rotated rectangle (negative inside)
const sdBox = (x: number, y: number, cx: number, cy: number, w: number, h: number, rot: number) => {
  const c = Math.cos(-rot), s = Math.sin(-rot), u = Math.abs((x - cx) * c - (y - cy) * s) - w / 2, v = Math.abs((x - cx) * s + (y - cy) * c) - h / 2;
  return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0);
};
// each tag sits level with the end of its field's box, so its leader runs straight across
// ---------------------------------------------------------------- the original: the desk (built once)
const LAMP: P = [260, 120];
const deskTone = (env: Env): Tone => {
  const key = "claim:desk"; const hit = env.cache.get(key) as Tone | undefined; if (hit) return hit;
  const T = newTone(W, H, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, d = Math.hypot(x - LAMP[0], (y - LAMP[1]) * 1.25) / W, light = Math.exp(-d * d * 3.2);
    // oak: long figure along x, a slower cathedral wave, fine pores
    const fig = fractal(611, x, y + 40 * Math.sin(x * 0.0021 + fractal(612, x, y, 0.001, 0.004, 2) * 6), 0.0016, 0.05, 3);
    const pore = fractal(613, x, y, 0.08, 0.9, 1);
    let k = 0.5 + (fig - 0.5) * 0.22 + (pore - 0.5) * 0.06 - 0.26 * light + 0.12 * smoothstep(0.55, 1.2, Math.hypot(x / W - 0.5, y / H - 0.5) * 1.6);
    const s = 0.12 + 0.3 * light + (fig - 0.5) * 0.06;
    // the form's soft shadow on the desk, cast away from the lamp
    const sd = sdBox(x, y, FORM.cx + 13, FORM.cy + 17, FORM.w, FORM.h, FORM.rot);
    k += 0.24 * (1 - smoothstep(-6, 34, sd));
    T.k[q] = clamp(k); T.s[q] = clamp(s);
  }
  env.cache.set(key, T); return T;
};

// ---------------------------------------------------------------- the original: one sheet's photograph
const PAPER_MAT = 1, TAG_MAT = 3;
// Paper's own tone, per point of the frame, built once: white stock under a lamp never prints bare
// everywhere (a news photo holds a fine grey dot in its whites), it greys away from the light, has a
// faint pulp cloud, and the form was folded once across, so its lower half dips away from the lamp.
type Shade = { k: Float32Array; s: Float32Array; fold: Float32Array };
const paperShade = (env: Env): Shade => {
  const key = "claim:paperShade"; const hit = env.cache.get(key) as Shade | undefined; if (hit) return hit;
  const sh: Shade = { k: new Float32Array(W * H), s: new Float32Array(W * H), fold: new Float32Array(W * H) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, d = Math.hypot(x - LAMP[0], (y - LAMP[1]) * 1.25) / W, light = Math.exp(-d * d * 3.2);
    sh.k[q] = 0.055 + 0.06 * (1 - light) + (fractal(621, x, y, 0.012, 0.012, 2) - 0.5) * 0.02;
    sh.s[q] = 0.08 * light;
    const u = worldToForm(x, y)[1] - FORM.h * 0.47; sh.fold[q] = u > 0 ? 0.07 * Math.exp(-u / 30) + 0.025 : -0.03 * Math.exp(u / 14);
  }
  env.cache.set(key, sh); return sh;
};

// ---------------------------------------------------------------- what one sheet shows
// lit: fields whose cell the band has lit; tags: tags landed; leader: [field, 0..1] growing;
// band: form-unit height of the scan band (null = none).
type State = { id: string; lit: number; tags: number; leader: [number, number] | null; band: number | null };
const stateOf = (i: number): State => {
  if (i < I_READ) return { id: "ready", lit: 0, tags: 0, leader: null, band: null };
  const j = i - I_READ, f = Math.floor(j / 3), sub = j % 3;
  if (f >= READS.length) return { id: "done", lit: READS.length, tags: READS.length, leader: null, band: null };
  if (sub === 0) return { id: `r${f}a`, lit: f, tags: f, leader: null, band: READS[f].band };
  if (sub === 1) return { id: `r${f}b`, lit: f + 1, tags: f, leader: [f, 0.55], band: READS[f].band };
  return { id: `r${f}c`, lit: f + 1, tags: f + 1, leader: null, band: f + 1 < READS.length ? (READS[f].band + READS[f + 1].band) / 2 : null };
};

// ---------------------------------------------------------------- the estimate, printed
// Form units are px. INK is the printer's black; FAINT the grey of a form's printed hints.
const INK = ks(0.9, 0.02), FAINT = ks(0.45, 0), PEN = ks(0.82, 0.06);
type Align = "left" | "center" | "right";
// text set in a cell: x0..x1 across, top..top+h down, centred vertically
const cell = (c: Ctx, str: string, x0: number, x1: number, top: number, h: number, size: number, align: Align = "center", pad = 10) => {
  const x = align === "left" ? x0 + pad : align === "right" ? x1 - pad : (x0 + x1) / 2;
  text(c, str, x, top + (h - size) / 2, size, { align });
};
const two = (c: Ctx, a: string, b: string, x0: number, x1: number, top: number, h: number, size: number) => { const g = 4; text(c, a, (x0 + x1) / 2, top + h / 2 - size - g / 2, size, { align: "center" }); text(c, b, (x0 + x1) / 2, top + h / 2 + g / 2, size, { align: "center" }); };
const hl = (c: Ctx, x0: number, x1: number, y: number, w = 1.4) => { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); };
const vl = (c: Ctx, x: number, y0: number, y1: number, w = 1.4) => { c.lineWidth = w; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); };

const ITEMS: [string, string, string, string, string, string, string][] = [
  ["삼원 촉매장치 교환", "A", "1", "412,000", "412,000", "39,000", "451,000"],
  ["산소센서(후방) 교환", "A", "1", "86,000", "86,000", "19,500", "105,500"],
  ["엔진오일 교환", "A", "1", "48,000", "48,000", "13,000", "61,000"],
  ["에어클리너 교환", "D", "1", "12,000", "12,000", "6,500", "18,500"],
  ["고장진단 (DTC P0420)", "", "", "", "", "22,000", "22,000"],
];
const COLS = [24, 330, 390, 445, 540, 635, 730, 836];             // 견적내용 | 코드 수량 단가 계 | 공임 | 합계
const TOT = [24, 200, 330, 460, 590, 710, 836];
const ROWS0 = 550, ROWH = 40, NROWS = 7;

const printForm = (c: Ctx, st: State) => {
  c.fillStyle = ks(0.04, 0, PAPER_MAT); c.fillRect(0, 0, FORM.w, FORM.h);
  // the cells the band has read: lit in the spot before anything is printed over them
  for (let f = 0; f < st.lit; f++) { const [x, y, w, h] = READS[f].lit; c.fillStyle = ks(0.03, 0.36, PAPER_MAT); c.fillRect(x, y, w, h); }
  c.strokeStyle = INK;
  c.lineWidth = 1.3; text(c, "■ 자동차관리법 시행규칙 [별지 제89호의3 서식] <개정 2023. 6. 9.>", 24, 12, 13);
  c.lineWidth = 2.4; c.strokeRect(24, 34, 812, 1150);
  c.lineWidth = 3.4; text(c, "자동차 점검·정비견적서", 430, 48, 42, { align: "center", track: 0.28 });
  c.lineWidth = 1.6; text(c, "일련번호 : 20261128-0417", 820, 102, 16, { align: "right" });
  // vehicle owner
  hl(c, 24, 836, 130, 2.4); hl(c, 104, 836, 190); hl(c, 24, 836, 250, 2.4);
  vl(c, 104, 130, 440); vl(c, 210, 130, 440); vl(c, 390, 130, 250); vl(c, 490, 130, 250); vl(c, 650, 130, 190); vl(c, 730, 130, 190);
  c.lineWidth = 1.6;
  two(c, "차량", "소유자", 24, 104, 130, 120, 17);
  cell(c, "등록번호", 104, 210, 130, 60, 17); cell(c, "34나 5678", 210, 390, 130, 60, 17);
  cell(c, "차명(차종)", 390, 490, 130, 60, 16); cell(c, "세단 GX 2.0", 490, 650, 130, 60, 17);
  cell(c, "주행거리", 650, 730, 130, 60, 16); cell(c, "48,250 km", 730, 836, 130, 60, 17, "right");
  cell(c, "등록년월일", 104, 210, 190, 60, 17); cell(c, "2022. 03. 14.", 210, 390, 190, 60, 17);
  cell(c, "차대번호", 390, 490, 190, 60, 17); cell(c, "KNAPH81BDN7123456", 490, 836, 190, 60, 17);
  // repair shop
  hl(c, 104, 836, 310); hl(c, 104, 836, 360); hl(c, 104, 836, 400); hl(c, 24, 836, 440, 2.4); vl(c, 390, 250, 310); vl(c, 560, 250, 310);
  two(c, "정비", "사업자", 24, 104, 250, 190, 17);
  two(c, "사업자", "등록번호", 104, 210, 250, 60, 15); cell(c, "123-45-67890", 210, 390, 250, 60, 17);
  cell(c, "정비업 등록번호", 390, 560, 250, 60, 16); cell(c, "제 2026-0417 호", 560, 836, 250, 60, 17);
  two(c, "업체명 및", "대표자", 104, 210, 310, 50, 14); cell(c, "AI.LAB 모터스   홍길동", 210, 836, 310, 50, 17, "left");
  c.strokeStyle = FAINT; cell(c, "(서명 또는 인)", 210, 836, 310, 50, 13, "right"); c.strokeStyle = INK;
  cell(c, "주소", 104, 210, 360, 40, 16); cell(c, "서울시 종이구 망점로 12", 210, 836, 360, 40, 16, "left"); cell(c, "(전화번호 02-000-0000)", 210, 836, 360, 40, 15, "right");
  cell(c, "견적구분", 104, 210, 400, 40, 16); cell(c, "□ 보험      ■ 일반", 210, 836, 400, 40, 16, "left");
  text(c, "아래와 같이 견적합니다.", 40, 452, 17);
  // the estimate table
  const tableEnd = ROWS0 + NROWS * ROWH;
  c.lineWidth = 2; c.strokeRect(24, 480, 812, tableEnd - 480);
  hl(c, COLS[1], COLS[5], 515); hl(c, 24, 836, 550, 2);
  for (let r = 1; r < NROWS; r++) hl(c, 24, 836, ROWS0 + r * ROWH, 1.1);
  [COLS[1], COLS[5], COLS[6]].forEach((x) => vl(c, x, 480, tableEnd)); [COLS[2], COLS[3], COLS[4]].forEach((x) => vl(c, x, 515, tableEnd));
  c.lineWidth = 1.6;
  cell(c, "견 적 내 용", COLS[0], COLS[1], 480, 70, 17); cell(c, "부 품 내 역", COLS[1], COLS[5], 480, 35, 16);
  ["코드", "수량", "단가", "계"].forEach((s, i) => cell(c, s, COLS[1 + i], COLS[2 + i], 515, 35, 15));
  cell(c, "공 임", COLS[5], COLS[6], 480, 70, 17); cell(c, "합 계", COLS[6], COLS[7], 480, 70, 17);
  ITEMS.forEach((row, r) => row.forEach((s, i) => { if (s) cell(c, s, COLS[i], COLS[i + 1], ROWS0 + r * ROWH, ROWH, 16, i === 0 ? "left" : i <= 2 ? "center" : "right", 8); }));
  // the technician's pen: a loop round the fault code, the one handwritten mark on the sheet
  { const r = rng(55), cx = 216, cy = ROWS0 + 4 * ROWH + 20; c.strokeStyle = PEN; c.lineWidth = 2.2; c.beginPath();
    for (let i = 0; i <= 26; i++) { const a = -0.6 + (i / 24) * Math.PI * 2, rx = 70 + (r() - 0.5) * 4, ry = 19 + (r() - 0.5) * 3; const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.strokeStyle = INK; }
  // totals
  c.lineWidth = 2; c.strokeRect(24, 850, 812, 80); hl(c, 24, 836, 890); TOT.slice(1, -1).forEach((x) => vl(c, x, 850, 930));
  c.lineWidth = 1.6;
  ["구분(보험·일반)", "부품합계", "공임합계", "공급가액", "부가세", "합계액"].forEach((s, i) => cell(c, s, TOT[i], TOT[i + 1], 850, 40, 15));
  ["일반", "558,000", "100,000", "598,182", "59,818", "658,000"].forEach((s, i) => cell(c, s, TOT[i], TOT[i + 1], 890, 40, 16, i ? "right" : "center"));
  // the issuing line, the date and the signatures: below the photo's crop, printed all the same
  text(c, "「자동차관리법」 제58조제5항 및 같은 법 시행규칙 제134조제2항에 따라 위와 같이 발급합니다.", 40, 946, 14);
  text(c, "2026 년  11 월  28 일", 820, 982, 16, { align: "right" });
  text(c, "작성자", 60, 1020, 16); text(c, "대표이사   AI.LAB 모터스  홍길동", 470, 1020, 16);
  hl(c, 24, 836, 1056, 2); cell(c, "안내사항", 24, 836, 1056, 30, 15);
  ["1. 견적요금은 교통사고 등의 처리를 목적으로 견적서를 발행한 경우에 청구가 가능합니다.", "2. 본 견적서는 교부일로부터 1개월간 유효합니다."].forEach((s, i) => text(c, s, 34, 1094 + i * 26, 13));
};

const paint = (env: Env, st: State): Tone => {
  const base = deskTone(env), T = newTone(W, H, W, H); T.k.set(base.k); T.s.set(base.s);
  // tag shadows on the desk, one per landed tag
  for (let i = 0; i < st.tags; i++) {
    const [cx, cy] = tagCentre(i), x0 = Math.floor(cx - TAG.w / 2 - 40), x1 = Math.min(W, Math.ceil(cx + TAG.w / 2 + 50)), y0 = Math.max(0, Math.floor(cy - TAG.h / 2 - 30)), y1 = Math.min(H, Math.ceil(cy + TAG.h / 2 + 40));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const q = y * W + x, sd = sdBox(x, y, cx + 7, cy + 10, TAG.w, TAG.h, tagRot(i)); T.k[q] = clamp(T.k[q] + 0.2 * (1 - smoothstep(-4, 18, sd))); }
  }
  const tk = "claim:paintLayer", L = (env.cache.get(tk) as Layer | undefined) ?? (() => { const l = env.canvas(W, H); env.cache.set(tk, l); return l; })(), c = L.ctx;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  c.save(); c.translate(FORM.cx, FORM.cy); c.rotate(FORM.rot); c.translate(-FORM.w / 2, -FORM.h / 2); printForm(c, st); c.restore();
  // the leaders: from the form's right edge at a read field out to its tag, dotted by the screen itself
  const leader = (f: number, p: number) => {
    const a = formToWorld(READS[f].src), [tx, ty] = tagCentre(f), b: P = [tx - TAG.w / 2 - 8, ty], e: P = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
    c.strokeStyle = ks(0.02, 0.9); c.fillStyle = ks(0.02, 0.9); c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
    c.beginPath(); c.arc(a[0], a[1], 8, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(e[0], e[1], 6, 0, Math.PI * 2); c.fill();
  };
  for (let f = 0; f < st.tags; f++) leader(f, 1);
  if (st.leader) leader(st.leader[0], st.leader[1]);
  // the tags
  for (let i = 0; i < st.tags; i++) {
    const [cx, cy] = tagCentre(i), { label, value } = READS[i];
    c.save(); c.translate(cx, cy); c.rotate(tagRot(i)); c.translate(-TAG.w / 2, -TAG.h / 2);
    c.fillStyle = ks(0.03, 0, TAG_MAT); c.fillRect(0, 0, TAG.w, TAG.h);
    c.fillStyle = ks(0.02, 0.92); c.fillRect(0, 0, 12, TAG.h);                                           // the spot's edge: this card carries read data
    c.strokeStyle = ks(0.75, 0); c.lineWidth = 2.6; text(c, label, 32, 8, 21);
    c.strokeStyle = ks(0.03, 0.96); c.lineWidth = 4.6; text(c, value, 32, 38, Math.min(35, (TAG.w - 56) / Math.max(1, measure(value, 1))));
    c.restore();
  }
  // composite the painted marks over the desk; paper gets its own light, fold and pulp
  const shade = paperShade(env);
  over(T, L, (x, y, mat, k, s) => {
    if (mat !== PAPER_MAT && mat !== TAG_MAT) return [k, s];
    const q = Math.min(H - 1, Math.floor(y)) * W + Math.min(W - 1, Math.floor(x));
    return [clamp(k + shade.k[q] + (mat === PAPER_MAT ? shade.fold[q] : 0)), clamp(s + shade.s[q] * (1 - k))];
  });
  // the scan band: warm light laid across the form at one height, held inside the sheet's width
  if (st.band !== null) {
    const by = st.band, pad = 90;
    for (let y = PHOTO.y0; y < PHOTO.y1; y++) for (let x = PHOTO.x0; x < Math.min(W, FORM.cx + FORM.w / 2 + pad); x++) {
      const [lx, ly] = worldToForm(x, y); if (Math.abs(ly - by) > 110) continue;
      const g = Math.exp(-Math.pow((ly - by) / 26, 2)) * (1 - smoothstep(FORM.w - 10, FORM.w + 50, lx)) * smoothstep(-50, 10, lx);
      if (g < 0.01) continue; const q = y * W + x; T.s[q] = clamp(T.s[q] + 0.6 * g); T.k[q] = clamp(T.k[q] * (1 - 0.28 * g));
    }
  }
  return T;
};

// ---------------------------------------------------------------- plates, per state
const plates = (env: Env, st: State) => {
  const tag = `${st.id}:${env.scale}`, kk = `claim:kplate:${tag}`, sk = `claim:splate:${tag}`;
  if (!env.cache.has(kk) || !env.cache.has(sk)) {
    const T = paint(env, st), tone = (ch: Float32Array) => (x: number, y: number) => { const i = Math.min(W - 1, Math.max(0, Math.floor(x))), j = Math.min(H - 1, Math.max(0, Math.floor(y))); return x < PHOTO.x0 || x > PHOTO.x1 || y < PHOTO.y0 || y > PHOTO.y1 ? 0 : ch[j * W + i]; };
    const kDots: Dot[] = screenDots(PHOTO, PITCH, ANG_K, tone(T.k), GAIN_K), sDots: Dot[] = screenDots(PHOTO, PITCH, ANG_S, tone(T.s), GAIN_S, FAN);
    plateLayer(env, kk, kDots, BLACK, 0.9, 7); plateLayer(env, sk, sDots, SPOT, 0.8, 11);
  }
  return { k: env.cache.get(kk) as Layer, s: env.cache.get(sk) as Layer, kk, sk };
};

// ---------------------------------------------------------------- the make-ready schedule
const hash = (a: number, b: number) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
const across = (level: number, seed: number) => (x: number) => {
  if (level >= 1) return 1; if (level <= 0) return 0;
  const f = x * (KEYS - 1), i = Math.floor(f), t = f - i, e = (1 - Math.cos(t * Math.PI)) / 2, key = (z: number) => clamp(level * 1.5 - hash(z, seed) * 0.6 - 0.1);
  return key(i) * (1 - e) + key(Math.min(KEYS - 1, i + 1)) * e;
};
const READY = [[0.45, 0.3], [0.8, 0.62], [1, 0.9]];   // spot, black levels for the first sheets; then at colour
const inkLevels = (i: number) => (i < READY.length ? READY[i] : [1, 1]);
const regOf = (i: number): P => { const t = clamp(i / (I_READ - 1)); return [REG_START[0] + (REG_FINAL[0] - REG_START[0]) * t, REG_START[1] + (REG_FINAL[1] - REG_START[1]) * t]; };

// one sheet off the press, composited onto its own surface
const printSheet = (env: Env, i: number): Layer => {
  const key = `claim:sheet:${i}:${env.scale}`; let L = env.cache.get(key) as Layer | undefined; if (L) return L;
  for (const ck of [...env.cache.keys()]) if (ck.startsWith("claim:sheet:")) { const n = Number(ck.split(":")[2]); if (n < i - 1 || n > i + 1) env.cache.delete(ck); }
  const k = env.scale, DW = Math.round(W * k), DH = Math.round(H * k);
  L = env.canvas(DW, DH); const c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(newsprint(env, `halftone:paper:${W}x${H}@${k}`).canvas, 0, 0);
  if (i < 0) { env.cache.set(key, L); return L; }
  const st = stateOf(i), P = plates(env, st), [lS, lK] = inkLevels(i), reg = regOf(i);
  const tk = `claim:tmp:${DW}x${DH}`, tmp = (env.cache.get(tk) as Layer | undefined) ?? (() => { const t = env.canvas(DW, DH); env.cache.set(tk, t); return t; })();
  const ink = (plate: Layer, dens: (x: number) => number, off: P, seed: number) => {
    const sw = W / STRIPS, d = Array.from({ length: STRIPS }, (_, z) => dens((z + 0.5) / STRIPS));
    if (d.every((v) => v <= 0)) return;
    const t = tmp.ctx; t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "copy"; t.drawImage(plate.canvas, Math.round(off[0] * k), Math.round(off[1] * k)); t.globalCompositeOperation = "source-over";
    const sft: P = [hash(seed, 1) * 256, hash(seed, 2) * 256];
    d.forEach((v, z) => { if (v < 1) starve(t, env, [z * sw, 0, (z + 1) * sw, H], 1 - v * 0.9, sft); });
    c.save(); c.globalCompositeOperation = "multiply";
    d.forEach((v, z) => { if (v <= 0) return; const x0 = Math.floor(z * sw * k), x1 = z === STRIPS - 1 ? DW : Math.floor((z + 1) * sw * k); c.globalAlpha = v >= 1 ? 1 : 0.3 + 0.7 * v; c.drawImage(tmp.canvas, x0, 0, x1 - x0, DH, x0, 0, x1 - x0, DH); });
    c.restore();
  };
  ink(P.s, across(lS, 3 + (i % 3)), reg, i * 2 + 1);
  ink(P.k, across(lK, 7 + (i % 2)), [0, 0], i * 2 + 2);
  // the plates are only needed to print this sheet; the blank form's are kept for the make-ready
  if (st.id !== "ready" || i >= I_READ - 1) { env.cache.delete(P.kk); env.cache.delete(P.sk); }
  env.cache.set(key, L); return L;
};

const draw = (ctx: Ctx, f: number, env: Env) => {
  const k = env.scale, DW = Math.round(W * k), DH = Math.round(H * k);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = f < CUE.firstSheet ? -1 : Math.min(SHEETS - 1, Math.floor((f - CUE.firstSheet) / BEAT)), t0 = CUE.firstSheet + n * BEAT, u = n < 0 ? 1 : clamp((f - t0) / SLIDE);
  if (f >= CUE.lastSheet + SLIDE || u >= 1) { ctx.drawImage(printSheet(env, n).canvas, 0, 0); return; }
  // a sheet in flight: thrown from the top, it slides down over the pile and lands
  ctx.drawImage(printSheet(env, n - 1).canvas, 0, 0);
  const e = 1 - Math.pow(1 - u, 3), y = Math.round(-DH * (1 - e));
  const sg = ctx.createLinearGradient(0, y + DH, 0, y + DH + 26 * k); sg.addColorStop(0, "rgba(30,25,20,0.32)"); sg.addColorStop(1, "rgba(30,25,20,0)");
  ctx.fillStyle = sg; ctx.fillRect(0, y + DH, DW, 26 * k);
  ctx.drawImage(printSheet(env, n).canvas, 0, y);
};

export const claimDots: Film = {
  meta: {
    title: "Paper into data · newsprint halftone", W, H, fps: FPS, bpm: BPM, durationFrames: N, kind: "explainer",
    holds: [[CUE.lastSheet + SLIDE, N, "the finished print: every field read, held long enough to read the six tags"]],
  },
  assets: { images: {} },
  shots: [{ id: "press", start: 0, end: N, draw }],
};
