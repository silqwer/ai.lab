// 디스크 브레이크 코너 분해도 · anatomy 스킬 키트로 빌드
// node build.mjs [--light] [--audit]
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SPEC, MC_AREA, PISTON_AREA, brake } from "./model.mjs";

const SKILL = process.env.ANATOMY_DIR ?? join(homedir(), ".claude/skills/anatomy");
const load = (path) => import(pathToFileURL(join(SKILL, path)).href);
const k = await load("kit/iso-kit.mjs");
const G = await load("kit/lathe.mjs");
const { tubePieces, tubeSvg } = await load("kit/tube.mjs");
const A = await load("kit/audit.mjs");
const { kitScript } = await load("scripts/inline-kit.mjs");

const HERE = dirname(fileURLToPath(import.meta.url));
const THEME = process.argv.includes("--light") ? "light" : "dark";
const DEG = Math.PI / 180;

// ── 세계 좌표: 1 단위 = 1 mm. x = 차축(바깥쪽 +), y = 앞(+), z = 위.
const W = 980;
const H = 760;
const AZ = 62;
const EL = 30;
const ZC = 260; // 차축 높이
const PLATE = { x: -420, y: -200, w: 660, d: 340, r: 12 };
const PLATE_H = 16;
const FOOT_H = 10;
const GAP = 4; // 패드 간극(실제 0.2 mm, 20배 과장)

const PIECES = {
  nuts: { name: "휠 너트", say: "휠 너트 5개 · M12×1.5 · 체결 110 N·m", move: [700, 0, 0] },
  wheel: { name: "휠", say: "스틸 휠 16×6.5J · 오프셋 45", move: [520, 0, 0] },
  caliper: { name: "캘리퍼 · 피스톤 · 패드", say: "플로팅 캘리퍼 · 피스톤 Ø57 · 패드 2장", move: [0, 0, 240] },
  bracket: { name: "캘리퍼 브래킷", say: "브래킷 · 패드가 받는 마찰력을 너클로 넘긴다", move: [0, 0, 130] },
  rotor: { name: "브레이크 로터", say: "벤틸레이티드 로터 Ø300 × 28", move: [200, 0, 0] },
  hub: { name: "허브 · 베어링", say: "허브 베어링 · 스터드 5개 · PCD 114.3", move: [90, 0, 0] },
  knuckle: { name: "너클", say: "스티어링 너클 · 브레이크 반력이 모이는 곳", move: [0, 0, 0] },
  pedal: { name: "페달 · 마스터 실린더", say: `페달비 ${SPEC.pedalRatio} · 부스터 ${SPEC.boost}배 · 마스터 Ø${SPEC.mcBore}`, move: [0, 0, 0] },
  stand: { name: "", say: "", move: [0, 0, 0] },
};
const STAGGER = ["nuts", "wheel", "caliper", "bracket", "rotor", "hub"];
const STEPS = ["nuts", "wheel", "caliper", "bracket", "rotor", "hub"];
const SPRING = { stagger: 0.34, stiffness: 144, damping: 24, substeps: 4 };

const wheelApart = Array.from({ length: 12 }, (_, i) => i * 30 * DEG).flatMap((t) => [
  [-92 + 520, 216 * Math.cos(t), ZC + 216 * Math.sin(t)],
  [84 + 700, 57 * Math.cos(t), ZC + 57 * Math.sin(t)],
]);
const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [-410, 60, 240],
    ...wheelApart,
    [-70, -74, ZC + 172 + 240],
    [35, 44, ZC + 172 + 240],
    [-160, -95, ZC + 175],
  ],
  W,
  H,
  { pad: 26, azimuth: AZ, elevation: EL },
);
const V = G.viewOf(P);
const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const Dots = (points, style) => k.dotsSvg(points, style);
const FADE = [0.04, 0.42];

// ── 기록기: 모든 부품을 깊이 정렬 대상 + 감사(audit) 대상으로 넣는다.
const R = A.recorder(P, { order: STAGGER, spring: SPRING });
const { nameFor } = R;
const record = R.solid;
let batch = null;
function put(piece, ref, svg, { bias = 0, shapes = [], name, route, chunk, c = "", hyd = false } = {}) {
  if (batch) {
    batch.svg.push(svg);
    batch.shapes.push(...shapes);
    return;
  }
  R.put({ piece, ride: piece, at: ref, bias, svg, move: PIECES[piece].move, shapes, name: name ?? nameFor(`${piece}.item`), route, chunk, c, hyd });
}

// 여러 고체를 한 아이템으로: 안쪽 그리기 순서는 호출 순서, 깊이 정렬은 묶음 전체로 한다.
function group(piece, name, ref, build, options = {}) {
  batch = { svg: [], shapes: [] };
  build();
  const done = batch;
  batch = null;
  put(piece, ref, done.svg.join(""), { ...options, name, shapes: done.shapes });
}
const frame = (o, a = [1, 0, 0], u = [0, 1, 0], v = [0, 0, 1]) => G.frameOf(o, a, u, v);
const xf = (y = 0, zr = 0) => frame([0, y, ZC + zr]);
const AX = xf();

function discF(piece, F, s0, s1, r, { tone = "hi", bevel = 0, rims, extra = "", inner = "", bias = 0, name, owner, cut, c, hyd, lit = false, crease } = {}) {
  const id = nameFor(name ?? `${piece}.disc`);
  const shape = record(A.disc(F, s0, s1, r, { name: id, owner, cut }));
  put(piece, G.pointOf(F, (s0 + s1) / 2, 0, 0), S(G.disc(s0, s1, r, F, P, { bevel, ...(rims ? { rims } : {}) }), { tone, inner, lit, ...(crease ? { crease } : {}) }) + extra, { bias, name: id, shapes: [shape], c, hyd });
  return shape;
}
function ringF(piece, F, s0, s1, rIn, rOut, { tone = "hi", extra = "", inner = "", bias = 0, name, owner, cut, c, hole = false } = {}) {
  const id = nameFor(name ?? `${piece}.ring`);
  const shape = record(A.ring(F, s0, s1, rIn, rOut, { name: id, owner, cut }));
  const towards = G.dot3(F.a, V) > 0 ? s1 : s0;
  put(piece, G.pointOf(F, (s0 + s1) / 2, 0, 0), S(G.ringBand(s0, s1, rIn, rOut, F, P, hole ? { hole: [towards, rIn] } : {}), { tone, inner, ...(hole ? { className: "bc-holed" } : {}) }) + extra, { bias, name: id, shapes: [shape], c });
  return shape;
}
function prismF(piece, F, polygon, s0, s1, { tone = "hi", extra = "", bias = 0, name, owner, c, hyd, ref, cut } = {}) {
  const id = nameFor(name ?? `${piece}.prism`);
  const shape = record(A.prism(F, polygon, s0, s1, { name: id, owner, cut }));
  const cx = polygon.reduce((sum, p) => sum + p[0], 0) / polygon.length;
  const cy = polygon.reduce((sum, p) => sum + p[1], 0) / polygon.length;
  put(piece, ref ?? G.add3(G.add3(F.o, G.mul3(F.a, (s0 + s1) / 2)), G.add3(G.mul3(F.u, cx), G.mul3(F.v, cy))), S(G.prismOf(F, polygon, s0, s1, P), { tone }) + extra, { bias, name: id, shapes: [shape], c, hyd });
  return shape;
}
function solidF(piece, F, profile, { tone = "hi", extra = "", inner = "", bias = 0, name, owner, c, hyd, smooth, cut } = {}) {
  const id = nameFor(name ?? `${piece}.turned`);
  const soft = profile.some((p) => p[2]);
  const shape = record(A.solid(F, profile, { name: id, owner, cut, curve: soft && !smooth ? profile : undefined }));
  const mid = (profile[0][0] + profile[profile.length - 1][0]) / 2;
  put(piece, G.pointOf(F, mid, 0, 0), S(G.solidOf(profile, F, P, smooth ? { smooth } : {}), { tone, inner }) + extra, { bias, name: id, shapes: [shape], c, hyd });
  return shape;
}
function box(piece, [x0, y0, z0], [x1, y1, z1], { tone = "hi", bevel = 0.5, steps = 3, r = 1.2, extra = "", inner, bias = 0, name, owner, c, hyd } = {}) {
  const id = nameFor(name ?? `${piece}.box`);
  const plan = { x: x0, y: y0, w: x1 - x0, d: y1 - y0, r };
  const shape = record(A.slab(plan, z0, z1 - z0, { name: id, owner }, steps));
  put(piece, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], S(k.slabOf(plan, z0, z1 - z0, P, steps, bevel), { tone, ...(inner ? { inner } : {}) }) + extra, { bias, name: id, shapes: [shape], c, hyd });
  return shape;
}
function cylZ(piece, cx, cy, r, z0, z1, { tone = "hi", bevel = 0, extra = "", bias = 0, name, owner, steps = 32, c, hyd } = {}) {
  const id = nameFor(name ?? `${piece}.cyl`);
  const shape = record(A.cylinder(cx, cy, r, z0, z1 - z0, { name: id, owner }));
  put(piece, [cx, cy, (z0 + z1) / 2], S(k.cylinder(cx, cy, r, z0, z1 - z0, P, steps, bevel), { tone }) + extra, { bias, name: id, shapes: [shape], c, hyd });
  return shape;
}
function tube(piece, control, r, { name, bend = 2.6, tone = "hi", flanges = [true, true], flangeR = 1.7, c, hyd = false, free = [false, false], maxLength = 36, rims } = {}) {
  const line = G.fillet(control, Math.max(r * bend, 3), 12, { P, tube: r });
  const total = G.pathLength(line);
  const id = nameFor(name ?? `${piece}.tube`);
  const collars = [];
  [[0, -1], [total, 1]].forEach(([along, sign], index) => {
    if (!flanges[index]) return;
    const thick = Math.max(2.2, r * 1.3);
    const tangent = G.tangentAlong(line, along);
    collars.push({ centre: G.add3(G.pointAlong(line, along), G.mul3(tangent, (-sign * thick) / 2)), tangent, radius: r * flangeR, thick, gap: sign < 0 ? [0, thick] : [total - thick, total] });
  });
  const gaps = collars.map(({ gap }) => gap);
  R.route(id, line, r, { owner: id, gaps, ends: [true, true], rims: rims ?? flanges.map((f) => (f ? r * flangeR : r)), free, piece, move: PIECES[piece].move, ride: piece });
  tubePieces(line, r, P, { maxLength, gaps }).forEach((part, index) =>
    put(piece, part.mid, tubeSvg(part, { tone }), { name: `${id}:${index}`, route: id, chunk: index, shapes: [A.tube(part.points, part.radii)], c, hyd }),
  );
  collars.forEach(({ centre, tangent, radius, thick }, index) => {
    const F = G.frameAlong(centre, tangent);
    const cid = `${id}.nut${index}`;
    put(piece, centre, S(G.disc(-thick / 2, thick / 2, radius, F, P, { bevel: 0.3 }), { tone: "mid" }), { name: cid, shapes: [record(A.disc(F, -thick / 2, thick / 2, radius, { name: cid, owner: id }))], c, hyd });
  });
  return { id, line };
}
const hexagon = (r, phase = 30) => Array.from({ length: 6 }, (_, i) => [r * Math.cos((phase + i * 60) * DEG), r * Math.sin((phase + i * 60) * DEG)]);
const arcLine = (F, s, r) => G.arcOf(F, s, r, P, { least: -1 });
const circleAt = (point, r, a = [1, 0, 0]) => G.circleOf(G.frameAlong(point, a), 0, r, P);

// ══ 받침대 (고정) ════════════════════════════════════════════════════════
const back = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
for (const [x, y] of k.corners(PLATE, 30)) {
  cylZ("stand", x, y, 12, -PLATE_H - FOOT_H, -PLATE_H - FOOT_H + 2, { tone: "lo", name: "stand.foot-pad" });
  cylZ("stand", x, y, 9, -PLATE_H - FOOT_H + 2, -PLATE_H, { tone: "mid", name: "stand.foot" });
}
{
  const strip = { x: -396, y: PLATE.y + PLATE.d - 22, w: 600, d: 9, r: 1 };
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.8, 0.8, [2.6, 4.6], P);
  const screws = k.corners(PLATE, 14);
  const label = { x: 150, y: -186, w: 70, d: 26, r: 2 };
  put(
    "stand",
    [PLATE.x + PLATE.w / 2, PLATE.y + PLATE.d / 2, -PLATE_H / 2],
    S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }) +
      Ln(k.planOutline(k.insetPlan(PLATE, 7), 0, P), { tone: "lo" }) +
      Ln(screws.map(([x, y]) => k.ring(x, y, 3, 0, P, 16)).join(""), { tone: "lo" }) +
      Dots(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }) +
      S(k.slabOf(strip, 0, 0.8, P, 3), { tone: "lo", crease: "none" }) +
      Ln(ticks.minor, { tone: "lo" }) +
      Ln(ticks.major, { tone: "mid" }) +
      S(k.slabOf(label, 0, 1, P, 3), { tone: "lo" }) +
      Ln(k.planOutline(k.insetPlan(label, 2), 1, P, 3), { tone: "faint" }) +
      Ln([0, 1, 2].map((i) => k.lineOnTop([label.x + 6, label.y + 7 + i * 6], [label.x + 6 + [46, 34, 52][i], label.y + 7 + i * 6], 1, P)).join(""), { tone: "lo", free: true }),
    { name: "stand.plate", shapes: [record(A.slab(PLATE, -PLATE_H, PLATE_H, { name: "stand.plate" }))], bias: -50 },
  );
}

// 수직 고정판(너클 지그) · 위/아래 암 · 거싯
box("stand", [-160, -95, 0], [-140, 35, ZC + 175], { tone: "mid", bevel: 0.8, name: "stand.upright", extra: Dots([[-140, -85, ZC + 165], [-140, 25, ZC + 165], [-140, -85, 12], [-140, 25, 12], [-140, -60, ZC + 140], [-140, 0, ZC - 177]].map(at), { size: 0.55 }) });
for (const y of [-86, 18]) {
  const F = frame([0, y, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
  prismF("stand", F, [[0, -160], [0, -236], [150, -160]], 0, 8, { tone: "mid", name: "stand.gusset" });
}
box("stand", [-140, -75, ZC + 130], [-92, -45, ZC + 150], { tone: "mid", name: "stand.upper-arm", extra: Dots([at([-128, -60, ZC + 150]), at([-104, -60, ZC + 150])], { size: 0.45 }) });
box("stand", [-140, -20, ZC - 185], [-62, 20, ZC - 170], { tone: "mid", name: "stand.lower-arm", extra: Dots([at([-128, -12, ZC - 170]), at([-128, 12, ZC - 170])], { size: 0.45 }) });
cylZ("stand", -81, 0, 16, ZC - 170, ZC - 167, { tone: "mid", name: "stand.ball-seat" });
{
  const c = [-81, 0, ZC - 155];
  put("stand", c, S(G.sphereOf(c, 12, P, { steps: 40 }), { tone: "mid" }), { name: "stand.ball", shapes: [record(A.ball(c, 12, { name: "stand.ball" }))] });
}

// ══ 너클 (고정) ══════════════════════════════════════════════════════════
const KN = [-92, -72];
const knuckle = { owner: "knuckle" };
group("knuckle", "knuckle.body", [-82, 0, ZC], () => {
  prismF("knuckle", AX, [[-30, -40], [30, -40], [14, -143], [-14, -143]], KN[0], KN[1], { ...knuckle, name: "knuckle.lower" });
  prismF("knuckle", AX, [[30, -12], [44, -40], [140, -54], [140, -26]], KN[0], KN[1], { ...knuckle, name: "knuckle.steer" });
  cylZ("knuckle", -82, 140, 13, ZC - 56, ZC - 24, { ...knuckle, name: "knuckle.steer-eye", extra: Ln(k.ring(-82, 140, 6, ZC - 24, P, 20), { tone: "faint" }) });
  prismF("knuckle", AX, Array.from({ length: 8 }, (_, i) => [58 * Math.cos((22.5 + i * 45) * DEG), 58 * Math.sin((22.5 + i * 45) * DEG)]), KN[0], KN[1], { ...knuckle, name: "knuckle.boss" });
  prismF("knuckle", AX, [[-40, 30], [-12, 50], [-48, 160], [-78, 150]], KN[0], KN[1], { ...knuckle, name: "knuckle.upper" });
  prismF("knuckle", AX, [[-78, 122], [-42, 122], [-42, 160], [-78, 160]], KN[0], KN[1], { ...knuckle, name: "knuckle.ear" });
  prismF("knuckle", AX, [[35, 40], [52, 26], [74, 90], [50, 104]], KN[0], KN[1], { ...knuckle, name: "knuckle.lug" });
  prismF("knuckle", AX, [[50, 84], [74, 84], [74, 106], [50, 106]], KN[0], KN[1], { ...knuckle, name: "knuckle.lug-pad" });
  prismF("knuckle", AX, [[-74, 84], [-50, 84], [-50, 106], [-74, 106]], KN[0], KN[1], { ...knuckle, name: "knuckle.lug-pad" });
});

// ══ 허브 · 베어링 ════════════════════════════════════════════════════════
const PCD = 57.15;
const STUD_AT = Array.from({ length: 5 }, (_, i) => (90 + i * 72) * DEG).map((t) => [PCD * Math.cos(t), PCD * Math.sin(t)]);
discF("hub", AX, -72, -64, 52, { bevel: 0.5, name: "hub.bearing-flange", extra: Dots(G.dotsOf(AX, -64, 45, 4, P, { all: true, phase: 45 * DEG }), { size: 0.55 }) });
discF("hub", AX, -64, 22, 40, { name: "hub.bearing", inner: Ln(G.arcOf(AX, -20, 40, P), { tone: "faint" }) + k.fadedSvg(G.ribsOf(AX, 2, 14, 40, 64, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }) });
discF("hub", AX, 22, 30, 68, { bevel: 0.5, name: "hub.flange" });
discF("hub", AX, 30, 36, 34.2, { name: "hub.pilot", extra: Ln(arcLine(AX, 36, 20), { tone: "faint" }) });
const studs = { 0: [], 1: [], 2: [] };
const HOLES = STUD_AT.map(([y, zr], i) => A.disc(xf(y, zr), -300, 900, 5.95, { name: `hole${i}` }));
STUD_AT.forEach(([y, zr], i) => {
  [[30, 36], [36, 58], [58, 76]].forEach(([s0, s1], seg) => {
    studs[seg].push(discF("hub", xf(y, zr), s0, s1, 6, { tone: "mid", rims: ["first", "none", "last"][seg], name: `hub.stud${i}.${seg}`, owner: `hub.stud${i}` }));
  });
});

// ══ 로터 ════════════════════════════════════════════════════════════════
const ribs = G.ribsOf(AX, -13, -3, 150, 72, P, { fade: [0.1, 0.55], seams: true });
{
  const BODY = [[-22, 84], [-22, 150], [6, 150], [6, 88], [36, 88], [36, 34], [30, 34], [30, 78], [6, 78], [6, 84]];
  const svgs =
    S(G.ringBand(-22, 6, 84, 150, AX, P), { tone: "hi", inner: k.fadedSvg(ribs, { tone: "lo" }) }) +
    Ln(arcLine(AX, 6, 97) + arcLine(AX, 6, 147), { tone: "faint" }) +
    S(G.ringBand(6, 30, 78, 88, AX, P), { tone: "hi" }) +
    S(G.ringBand(30, 36, 34, 88, AX, P, { hole: [36, 34] }), { tone: "hi", className: "bc-holed" }) +
    Ln(STUD_AT.map(([y, zr]) => circleAt([36, y, ZC + zr], 6.5)).join(""), { tone: "lo" });
  const shape = record(A.body(AX, BODY, { name: "rotor.body", owner: "rotor", cut: HOLES }));
  put("rotor", [7, 0, ZC], svgs, { name: "rotor.body", shapes: [shape] });
}

// ══ 브래킷 ══════════════════════════════════════════════════════════════
for (const side of [-1, 1]) {
  const ys = side < 0 ? [-70, -54] : [54, 70];
  const b = { owner: "bracket", tone: "mid" };
  group("bracket", `bracket.mount${side}`, [-62, side * 62, ZC + 98], () => {
    box("bracket", [-72, side < 0 ? -72 : 52, ZC + 84], [-62, side < 0 ? -52 : 72, ZC + 106], { ...b, name: "bracket.ear" });
    box("bracket", [-62, ys[0], ZC + 84], [-44, ys[1], ZC + 112], { ...b, name: "bracket.post", extra: Dots([at([-53, side * 62, ZC + 112])], { size: 0.45 }) });
  });
  box("bracket", [-44, ys[0], ZC + 112], [-28, ys[1], ZC + 152], { ...b, name: "bracket.riser-in" });
  group("bracket", `bracket.outer${side}`, [0, side * 62, ZC + 140], () => {
    box("bracket", [10, ys[0], ZC + 100], [22, ys[1], ZC + 152], { ...b, name: "bracket.riser-out" });
    box("bracket", [-44, ys[0], ZC + 152], [22, ys[1], ZC + 166], { ...b, name: "bracket.bridge", extra: Dots([at([-36, side * 62, ZC + 166]), at([14, side * 62, ZC + 166])], { size: 0.45 }) });
  });
}

// ══ 캘리퍼 (피스톤 · 패드) ══════════════════════════════════════════════
const PAD = (inset = 0) => {
  const r = 147 - inset;
  const arc = Array.from({ length: 7 }, (_, i) => (-21 + i * 7 + (inset ? Math.sign(-21 + i * 7) * -1.5 : 0)) * DEG).map((t) => [r * Math.sin(t), r * Math.cos(t)]);
  return [[-40 + inset, 104 + inset], [40 - inset, 104 + inset], ...arc.reverse()];
};
const cal = { c: "body", owner: "caliper" };
prismF("caliper", AX, [[-42, 92], [-30, 80], [30, 80], [42, 92], [42, 152], [30, 164], [-30, 164], [-42, 152]], -70, -44, {
  ...cal,
  name: "caliper.housing",
  extra: Ln(G.circleOf(xf(0, 122), -44, 31, P), { tone: "faint" }),
});
for (const side of [-1, 1]) {
  const s = (a, b) => (side < 0 ? [-b, -a] : [a, b]);
  const [l0, l1] = s(42, 74);
  prismF("caliper", AX, [[l0, 112], [l1, 112], [l1, 136], [l0, 136]], -60, -44, { ...cal, name: "caliper.lug" });
  prismF("caliper", xf(side * 62, 124), hexagon(8), -66, -60, { ...cal, tone: "mid", name: "caliper.pin-bolt" });
  const [r0, r1] = s(26, 44);
  prismF("caliper", AX, [[r0, 152], [r1, 152], [r1, 172], [r0, 172]], -44, 35, { ...cal, name: "caliper.rail", extra: Dots([at([30, side * 35, ZC + 172]), at([-38, side * 35, ZC + 172])], { size: 0.45 }) });
  const [f0, f1] = s(8, 40);
  prismF("caliper", AX, [[f0, 96], [f1, 96], [f1, 140], [f0, 140]], 23, 35, { ...cal, name: "caliper.finger" });
}
prismF("caliper", AX, [[-40, 140], [40, 140], [40, 152], [-40, 152]], 23, 35, { ...cal, name: "caliper.yoke" });
// 피스톤과 안쪽 패드는 피스톤 쪽으로, 바깥 패드는 캘리퍼 몸체와 함께 움직인다.
discF("caliper", xf(0, 122), -44, -39, 28.5, { name: "caliper.piston", c: "pad", owner: "caliper", lit: true });
prismF("caliper", AX, PAD(), -39, -34, { name: "caliper.pad-in-back", c: "pad", tone: "mid", owner: "caliper" });
prismF("caliper", AX, PAD(3), -34, -22 - GAP, { name: "caliper.pad-in", c: "pad", owner: "caliper" });
prismF("caliper", AX, PAD(3), 6 + GAP, 18, { name: "caliper.pad-out", c: "body", owner: "caliper" });
prismF("caliper", AX, PAD(), 18, 23, { name: "caliper.pad-out-back", c: "body", tone: "mid", owner: "caliper" });
cylZ("caliper", -50, -24, 4, ZC + 164, ZC + 170, { ...cal, tone: "mid", name: "caliper.bleed" });
cylZ("caliper", -50, -24, 5.2, ZC + 170, ZC + 174, { ...cal, tone: "lo", name: "caliper.bleed-cap" });
box("caliper", [-64, 2, ZC + 164], [-46, 18, ZC + 178], { ...cal, name: "caliper.banjo" });
prismF("caliper", frame([-55, 10, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]), hexagon(6.5), ZC + 178, ZC + 184, { ...cal, tone: "mid", name: "caliper.banjo-bolt", ref: [-55, 10, ZC + 181] });

// ══ 휠 · 너트 ═══════════════════════════════════════════════════════════
const WINDOWS = Array.from({ length: 6 }, (_, i) => (i * 60 + 30) * DEG).map((t) => [138 * Math.cos(t), 138 * Math.sin(t)]);
// 휠은 배럴 · 디스크 · 림이 하나로 닫힌 컵이다. 한 아이템, 한 형상으로 기록해야 안쪽 부품과 순환이 생기지 않는다.
{
  const CUP = [[-92, 194], [-92, 216], [-84, 216], [-84, 204], [58, 204], [58, 216], [64, 216], [64, 194], [58, 194], [58, 0], [36, 0], [36, 194]];
  const svgs =
    S(G.ringBand(-92, -84, 196, 216, AX, P), { tone: "hi" }) +
    S(G.ringBand(-84, 58, 194, 204, AX, P), { tone: "hi", inner: Ln(G.arcOf(AX, -40, 204, P) + G.arcOf(AX, 20, 204, P), { tone: "faint" }) }) +
    S(G.disc(36, 58, 194, AX, P), { tone: "hi" }) +
    WINDOWS.map(([y, zr]) => `<path class="bc-void" d="${circleAt([58, y, ZC + zr], 21)}"/>`).join("") +
    `<path class="bc-void" d="${circleAt([58, 0, ZC], 34)}"/>` +
    Ln(arcLine(AX, 58, 82) + arcLine(AX, 58, 172), { tone: "faint" }) +
    Ln(STUD_AT.map(([y, zr]) => circleAt([58, y, ZC + zr], 13)).join(""), { tone: "lo" }) +
    S(G.ringBand(58, 64, 194, 216, AX, P, { hole: [64, 194] }), { tone: "hi", className: "bc-holed" }) +
    Ln(arcLine(AX, 64, 206), { tone: "faint" });
  const shape = record(A.body(AX, CUP, { name: "wheel.cup", owner: "wheel", cut: HOLES }));
  put("wheel", [0, 0, ZC], svgs, { name: "wheel.cup", shapes: [shape] });
}

{
  const t = 214 * DEG;
  const F = xf(184 * Math.cos(t), 184 * Math.sin(t));
  group("wheel", "wheel.valve", G.pointOf(F, 66, 0, 0), () => {
  discF("wheel", F, 58, 64, 4.2, { tone: "mid", name: "wheel.valve", owner: "wheel.valve" });
  discF("wheel", F, 64, 72, 2.6, { tone: "mid", name: "wheel.valve-stem", owner: "wheel.valve" });
  discF("wheel", F, 72, 77, 3.4, { tone: "lo", bevel: 0.3, name: "wheel.valve-cap", owner: "wheel.valve", extra: k.fadedSvg(G.ribsOf(F, 72, 77, 3.4, 12, P, { fade: [0.1, 0.55] }), { tone: "lo" }) });
  });
}
STUD_AT.forEach(([y, zr], i) => {
  const F = xf(y, zr);
  group("nuts", `nuts.${i}`, [70, y, ZC + zr], () => {
  discF("nuts", F, 58, 61, 12, { tone: "mid", bevel: 0.3, name: `nuts.seat${i}`, owner: `nuts.${i}`, cut: HOLES[i] });
  prismF("nuts", F, hexagon(11), 61, 78, { name: `nuts.hex${i}`, owner: `nuts.${i}`, cut: HOLES[i] });
  solidF("nuts", F, [[78, 9.5], [80, 9, 1], [82, 7, 1], [83.5, 4, 1], [84, 0]], { name: `nuts.cap${i}`, owner: `nuts.${i}`, smooth: true });
  });
});

// ══ 페달 · 부스터 · 마스터 실린더 · 게이지 · 라인 ══════════════════════
const PED = { owner: "pedal" };
const PIVOT = [-368, 60, 34];
group("pedal", "pedal.pivot-far", [-368, 44, 20], () => {
box("pedal", [-392, 34, 0], [-344, 86, 6], { ...PED, tone: "mid", name: "pedal.base", extra: Dots([at([-386, 40, 6]), at([-350, 40, 6]), at([-386, 80, 6]), at([-350, 80, 6])], { size: 0.45 }) });
discF("pedal", frame([PIVOT[0], 0, PIVOT[2]], [0, 1, 0], [0, 0, 1], [1, 0, 0]), 36, 40, 6, { ...PED, tone: "mid", name: "pedal.pin-head" });
box("pedal", [-384, 40, 6], [-352, 48, 46], { ...PED, tone: "mid", name: "pedal.cheek" });
discF("pedal", frame([PIVOT[0], 0, PIVOT[2]], [0, 1, 0], [0, 0, 1], [1, 0, 0]), 48, 54, 4.5, { ...PED, tone: "mid", name: "pedal.pin" });
});
group("pedal", "pedal.pivot-near", [-368, 76, 20], () => {
discF("pedal", frame([PIVOT[0], 0, PIVOT[2]], [0, 1, 0], [0, 0, 1], [1, 0, 0]), 66, 72, 4.5, { ...PED, tone: "mid", name: "pedal.pin" });
box("pedal", [-384, 72, 6], [-352, 80, 46], { ...PED, tone: "mid", name: "pedal.cheek" });
discF("pedal", frame([PIVOT[0], 0, PIVOT[2]], [0, 1, 0], [0, 0, 1], [1, 0, 0]), 80, 84, 6, { ...PED, tone: "mid", name: "pedal.pin-head" });
});
const FY = frame([0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]);
group("pedal", "pedal.lever", [-388, 60, 130], () => {
  prismF("pedal", FY, [[22, -378], [22, -358], [222, -382], [222, -400]], 54, 66, { ...PED, name: "pedal.arm", c: "arm" });
  box("pedal", [-412, 42, 212], [-382, 78, 236], { ...PED, name: "pedal.pad", c: "arm", extra: "" });
}, { c: "arm" });
for (const [y0, y1] of [[50, 54], [66, 70]]) discF("pedal", frame([-378, 0, 110], [0, 1, 0], [0, 0, 1], [1, 0, 0]), y0, y1, 4, { ...PED, tone: "mid", name: "pedal.clevis-pin", c: "arm" });
const FB = frame([0, 60, 110]);
discF("pedal", FB, -369, -282, 4, { ...PED, tone: "mid", name: "pedal.pushrod", c: "rod" });
group("pedal", "pedal.servo", [-240, 60, 80], () => {
  box("pedal", [-262, 28, 0], [-214, 96, 48], { ...PED, tone: "mid", name: "pedal.cradle" });
  discF("pedal", FB, -284, -272, 12, { ...PED, tone: "lo", name: "pedal.boot" });
  solidF("pedal", FB, [[-272, 30], [-271, 48, 1], [-268, 56, 1], [-263, 61, 1], [-258, 62], [-218, 62], [-213, 61, 1], [-208, 56, 1], [-205, 48, 1], [-204, 30]], { ...PED, name: "pedal.booster", smooth: true });
  ringF("pedal", FB, -241, -235, 58, 64.5, { ...PED, tone: "mid", name: "pedal.booster-band", extra: Dots(G.dotsOf(FB, -235, 61, 12, P, { fade: FADE }), { size: 0.4 }) });
});
group("pedal", "pedal.master", [-158, 62, 110], () => {
  discF("pedal", FB, -204, -198, 30, { ...PED, bevel: 0.4, name: "pedal.mc-flange", hyd: true });
  for (const y of [36, 84]) prismF("pedal", frame([0, y, 110]), hexagon(5.5), -198, -193, { ...PED, tone: "mid", name: "pedal.mc-nut", ref: [-195.5, y, 110] });
  discF("pedal", FB, -198, -118, 19, { ...PED, name: "pedal.mc", hyd: true, inner: Ln(G.arcOf(FB, -160, 19, P), { tone: "faint" }) });
  discF("pedal", FB, -118, -114, 15, { ...PED, tone: "mid", name: "pedal.mc-cap", hyd: true });
  for (const x of [-176, -140]) discF("pedal", frame([x, 0, 110], [0, 1, 0], [0, 0, 1], [1, 0, 0]), 76, 86, 6, { ...PED, tone: "mid", name: "pedal.port", hyd: x === -176 });
  prismF("pedal", frame([-140, 0, 110], [0, 1, 0], [0, 0, 1], [1, 0, 0]), hexagon(5), 86, 91, { ...PED, tone: "lo", name: "pedal.plug", ref: [-140, 88.5, 110] });
}, { hyd: true });
box("pedal", [-186, 44, 129], [-142, 76, 158], {
  ...PED,
  name: "pedal.reservoir",
  inner: Ln(k.sideSeam({ x: -186, y: 44, w: 44, d: 32, r: 1.2 }, 152, P, 3) + k.sideSeam({ x: -186, y: 44, w: 44, d: 32, r: 1.2 }, 140, P, 3), { tone: "faint" }),
  extra: k.faceTextSvg(k.sideMatrix([-182, 76], 133, P, "left"), "DOT 4", { size: 4.2, tone: "lo" }),
});
cylZ("pedal", -164, 60, 9, 158, 165, { ...PED, tone: "mid", name: "pedal.res-cap", extra: Ln(k.knurl(-164, 60, 9, 158, 165, 28, P), { tone: "lo" }) });
box("pedal", [-156, 88, 0], [-124, 112, 34], { ...PED, tone: "mid", name: "pedal.block", hyd: true, extra: Dots([at([-148, 92, 34]), at([-132, 108, 34])], { size: 0.45 }) });
cylZ("pedal", -140, 100, 5, 34, 56, { ...PED, tone: "mid", name: "pedal.gauge-stem" });
const GAUGE = { x: -140, y: 100, r: 24, z: 56, top: 68 };
{
  const t = k.radialTicks(GAUGE.x, GAUGE.y, GAUGE.r - 4, 32, 4, GAUGE.top, [1.6, 3.2], P, -135 * DEG, 270 * DEG);
  cylZ("pedal", GAUGE.x, GAUGE.y, GAUGE.r, GAUGE.z, GAUGE.top, {
    ...PED,
    bevel: 0.7,
    name: "pedal.gauge",
    extra:
      Ln(k.knurl(GAUGE.x, GAUGE.y, GAUGE.r, GAUGE.top - 3, GAUGE.top, 64, P, 0.3), { tone: "lo" }) +
      Ln(k.ring(GAUGE.x, GAUGE.y, GAUGE.r - 2.2, GAUGE.top, P, 64), { tone: "lo" }) +
      Ln(t.minor, { tone: "lo" }) +
      Ln(t.major, { tone: "mid" }) +
      Ln(k.ring(GAUGE.x, GAUGE.y, 1.8, GAUGE.top, P, 16), { tone: "mid" }),
  });
}
box("pedal", [-140, 8, ZC + 142], [-116, 36, ZC + 162], { ...PED, tone: "mid", name: "pedal.hose-bracket", extra: Dots([at([-136, 14, ZC + 162]), at([-136, 30, ZC + 162])], { size: 0.45 }) });
tube("pedal", [[-176, 86, 110], [-176, 100, 110], [-176, 100, 17], [-156, 100, 17]], 2.4, { name: "pedal.line-mc", hyd: true });
tube("pedal", [[-132, 88, 17], [-132, 27, 17], [-132, 27, ZC + 142]], 2.4, { name: "pedal.line", hyd: true });
tube("caliper", [[-116, 22, ZC + 152], [-96, 22, ZC + 152], [-80, 10, ZC + 171], [-64, 10, ZC + 171]], 4.5, { name: "caliper.hose", tone: "mid", flangeR: 1.5, c: "body", hyd: true, free: [true, false] });

// ══ 정렬 · 출력 ═════════════════════════════════════════════════════════
A.settle(R, P, process.env.FAST ? { states: [0, 1, ...A.prefixStates(STAGGER)] } : {});
R.items.sort((a, b) => a.key - b.key);
const groups = R.items.map((item, index) => {
  const [mx, my, mz] = item.move;
  return `<g class="it" data-piece="${item.piece}" data-k="${item.key.toFixed(2)}" data-m="${mx},${my},${mz}"${item.c ? ` data-c="${item.c}"` : ""}${item.hyd ? " data-hyd" : ""} data-i="${index}">${item.svg}</g>`;
});

const needleAt = (bar) => {
  const t = (-135 + (Math.min(bar, 160) / 160) * 270) * DEG;
  return k.lineOnTop([GAUGE.x - Math.sin(t) * 4, GAUGE.y + Math.cos(t) * 4], [GAUGE.x + Math.sin(t) * (GAUGE.r - 5), GAUGE.y - Math.cos(t) * (GAUGE.r - 5)], GAUGE.top + 0.2, P);
};

const LABEL =
  "자동차 앞바퀴 디스크 브레이크 코너가 받침대 위에 있다. 너클이 수직 지그에 고정되어 있고, 그 위에 허브 베어링, 벤틸레이티드 로터, 캘리퍼 브래킷, 플로팅 캘리퍼와 패드 두 장, 스틸 휠, 휠 너트 다섯 개가 차례로 조립되어 있다. 왼쪽에는 브레이크 페달, 진공 부스터, 마스터 실린더, 압력 게이지가 있고 스틸 라인과 고무 호스가 캘리퍼까지 이어진다. 분해하면 각 부품이 실제로 떼어내는 방향으로 빠진다.";

const svg = k.figureSvg({ width: W, height: H, label: LABEL, body: [back.join(""), `<g class="bc-parts">${groups.join("")}</g>`, `<path class="iso-line bc-needle" data-tone="lit" data-free="start" d="${needleAt(0)}" style="stroke-width:1.2"/>`].join("") });

const unit = (vector) => {
  const o = at([0, 0, 0]);
  const p = at(vector);
  return [p[0] - o[0], p[1] - o[1]];
};
const DATA = {
  P,
  V,
  EX: unit([1, 0, 0]),
  EY: unit([0, 1, 0]),
  EZ: unit([0, 0, 1]),
  pivot: at(PIVOT),
  gauge: GAUGE,
  gap: GAP,
  spec: SPEC,
  mcArea: MC_AREA,
  pistonArea: PISTON_AREA,
  pieces: Object.fromEntries(Object.entries(PIECES).map(([id, piece]) => [id, { name: piece.name, say: piece.say }])),
  stagger: STAGGER,
  steps: STEPS,
  spring: SPRING,
  order: [...STEPS, "knuckle", "pedal"],
};

const PARTS = DATA.order.map((id, index) => `<button type="button" class="bc-part" data-part="${id}"><span class="bc-num">${String(index + 1).padStart(2, "0")}</span>${PIECES[id].name}</button>`).join("");
const corners = `<div class="iso-plate-corners" aria-hidden="true"><span class="iso-plate-corner" data-corner="fig">Fig 1</span><span class="iso-plate-corner" data-corner="title">디스크 브레이크 코너</span><span class="iso-plate-corner" data-corner="readout" data-readout>조립 완료 · 페달 0 N</span></div>`;
const controls = `<div class="bc-controls"><button type="button" class="bc-brake" data-brake><span class="bc-lamp" aria-hidden="true"></span>브레이크 (길게)</button><span class="bc-hint">클릭: 분해 · ← → 한 단계씩</span><span class="bc-live" aria-live="polite" data-live></span></div>`;
const stage = `<div class="bc-stage" tabindex="0" role="slider" aria-label="디스크 브레이크 코너. 클릭하거나 Enter로 분해·조립, 좌우 화살표로 한 단계씩 분해, 스페이스나 브레이크 버튼을 누르고 있으면 페달을 밟는다, Esc로 원위치." aria-valuemin="0" aria-valuemax="6" aria-valuenow="0" aria-valuetext="조립 완료">${svg}</div>`;
const r250 = brake(250);
const caption = `페달을 밟으면 레버(${SPEC.pedalRatio}배)와 진공 부스터(${SPEC.boost}배)가 힘을 키워 마스터 실린더(Ø${SPEC.mcBore})의 브레이크액을 밀고, 그 압력이 라인과 호스를 거쳐 캘리퍼 피스톤(Ø${SPEC.pistonBore})을 민다. 피스톤은 안쪽 패드를, 핀 위에서 미끄러지는 캘리퍼 몸체는 바깥 패드를 당겨 로터를 양쪽에서 문다. 250 N으로 밟으면 ${r250.bar.toFixed(0)} bar, 클램프력 ${r250.clamp.toFixed(1)} kN, 마찰계수 ${SPEC.mu}에서 제동 토크 ${r250.torque.toFixed(2)} kN·m. 패드 간극은 실제 0.2 mm를 20배로 과장해 그렸다.`;
const keys = `<span class="iso-keys"><span class="iso-key"><svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path class="iso-line" data-tone="lit" d="M1 5H17" style="stroke-width:1.4"/></svg>압력이 걸린 유압 경로 · 피스톤</span><span class="iso-key"><svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path class="iso-line" data-tone="hi" d="M1 5H17"/></svg>부품 이름이나 그림 위에 올리면 그 부품이 밝아진다</span></span>`;
const body = `<figure class="iso-figure bc"><div class="iso-plate">${corners}${stage}${controls}</div><figcaption class="iso-legend"><span class="bc-parts-list">${PARTS}</span>${keys}<span class="iso-caption">${caption}</span></figcaption></figure>`;

const CSS = readFileSync(join(HERE, "brake.css"), "utf8");
const LIVE = readFileSync(join(HERE, "live.js"), "utf8").replace("__DATA__", JSON.stringify(DATA)).replace("__NEEDLE__", needleAt.toString().replace(/k\.lineOnTop/g, "lineOnTop").replace(/GAUGE/g, "D.gauge").replace(/DEG/g, "(Math.PI / 180)"));
const page = k.pageHtml({ title: "디스크 브레이크 코너", theme: THEME, body: `<style>${CSS}</style>${body}`, script: kitScript() + LIVE, width: 1000 });
const out = THEME === "light" ? "brake-corner-light.html" : "brake-corner.html";
writeFileSync(join(HERE, out), page);
console.log("wrote", out, `${(page.length / 1024).toFixed(0)} KB`, `${R.items.length} items`);

{
  const states = A.explodeStates(STAGGER, SPRING);
  const frames = [...states.frames.filter((_, index) => index % 6 === 0), ...A.prefixStates(STAGGER)];
  A.auditOrExit(R, P, { frames, allow: [["hub.*", "rotor.body"], ["hub.stud*", "wheel.cup"]] });
}
