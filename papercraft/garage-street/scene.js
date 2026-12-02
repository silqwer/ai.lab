// papercraft / garage-street / scene.js: 정비소 골목 (a neighbourhood car-repair alley) as a pop-up paper diorama.
// Built with the papercraft skill (.claude/skills/papercraft): harness.js is the skill's fixed popup-3d harness, kept
// as it is; everything in this file is this world's own: palette, printed ground, pieces, layout and life.
//
// PAPER SPEC
// BRIEF    a Korean neighbourhood car-repair alley on a clear late-autumn morning; a garage with two open bays and a car
//          up on a lift, a tyre shop, a parts shop, ginkgo trees turning yellow, cars on the road; calm, toy-like, lived in.
//          Must-not: real brands or logos, sky, glossy cars.
// SUBJECT  the garage "ai.lab 모터스" with its lift in the forecourt; the eye lands on the raised teal car, then follows the road.
// STOCK    smooth cardstock for buildings and cars, kraft backs, quiet fibre (felt 0.4-0.5).
// PALETTE  ground '#d6d0c2' (pale concrete) / asphalt '#a39f96'; lead family garage teal '#3f8090' '#2f6877';
//          accents signal orange '#e07a35', ginkgo '#e9b93c'; cream '#efe3ca'; brick '#b9634a'; ink '#2a221c';
//          shadow tint warm amber (harness day light); haze default.
// LIGHT    harness day key from the left (~50 deg up), frontal fill; lit bay strips glow at dusk (?mood=dusk|night).
// LENS     harness defaults: fov ~28, pitch 47, sharp band across the garage row, ginkgo + hedge blurred at the bottom edge.
// FORMAT   16:9 page (any window), 9:16 via ?size=1080x1920.
// GROUND   pale concrete page; a torn asphalt road with cream lane dashes and a crosswalk; tiled sidewalks with a curb;
//          a forecourt with parking lines and oil stains; manholes; drifts of gravel and fallen ginkgo leaves.
// LAYOUT   the road bends twice from lower right to upper left (the leading line); the shop row stands behind it; the
//          near side holds parked cars, hedges, trees and small groups; villas and ginkgos fill the far rows.
// MOTION   harness rise / fall (click folds the world flat); two cars drive the road on the fixed clock.
// LIFE     falling ginkgo leaves, pigeons crossing, cloud shadows, a cat, the moving cars.
// TYPES    prism folds (shops, villas), a box fold (a gable house), a platform (the 2-post lift) with a car on its deck,
//          full crosses (cars: side + front planes; trees, tyre stacks, drums, cones, poles), a V-fold (A-frame sign),
//          layered cards (hedges), single cards (carts, cans, crates, plants, bollards).
// SOUND    harness default flaps only.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { prismFold, boxFold, platform, layeredCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

// ---- 1. palette ---------------------------------------------------------------------------------------------------
const C = {
  ground: '#d6d0c2', concrete: '#cbc6ba', asphalt: '#a39f96', asphaltDark: '#8d8a83', tile: '#dccbb2', tileB: '#cfb79e', curb: '#eee6d6',
  teal: '#3f8090', tealDark: '#2f6877', tealPale: '#8fb7bd', orange: '#e07a35', mustard: '#e3b445', cream: '#efe3ca', brick: '#b9634a',
  brickB: '#a85640', villa: '#d9b8a2', villaB: '#c8a48c', ginkgo: '#efc443', ginkgoB: '#e2a92c', ginkgoC: '#f4d872', trunk: '#6b4a32',
  hedge: '#5f7f4e', hedgeB: '#7d9358', tyre: '#3a3430', steel: '#9aa3a3', glass: '#a9c7c9', lamp: '#ffd27a', ink: '#2a221c', dark: '#3a2f2a',
};
const FONT = '"Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", "Nanum Gothic", sans-serif';

// the road: the leading line, bending twice across the frame (lower right -> upper left)
const ROAD = P2.pathLine([[52, 16], [34, 9], [18, 5.5], [6, 1], [-6, -1.5], [-18, -6.5], [-32, -9], [-54, -17]], { step: 0.4 });
const ROAD_HALF = 3.3, WALK_HALF = 5.6;
const roadZ = (x) => {   // z of the road's centre at x (the road runs monotonic in x)
  const p = ROAD.pts; for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1]; if ((ax - x) * (bx - x) <= 0) return az + (bz - az) * ((x - ax) / ((bx - ax) || 1e-6)); }
  return x > 0 ? p[0][1] : p[p.length - 1][1];
};
const roadYaw = (x) => { const dz = roadZ(x + 0.5) - roadZ(x - 0.5); return Math.atan2(-dz, 1); };   // a card along the road, front toward the camera

const H = createHarness({ ground: C.ground, view: { pitch: 48, dist: 68, target: [0, 1.5, -4.5] }, bounds: { x0: -64, x1: 64, z0: -62, z1: 38 },
  focus: [-3, 2, -9], subject: [-3, -9], stock: '#f6f0e4' });
const { flags } = H;
let rnd = P2.rng(11);
const between = (a, b) => a + rnd() * (b - a);
const D = P2.draw2;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);

// ---- print helpers -------------------------------------------------------------------------------------------------
const base = (c, k = 0.08, felt = 0.45) => (P) => { P.gradient(P2.shade(c, k), P2.shade(c, -k), 0.4); P.felt(felt); };
const finish = (P, c, a = 0.32) => P.innerShade(P2.shade(c, -0.6), { alpha: a, blurPx: 8 });
// cut-paper lettering: one layer of letters with lip and shadow, in shape units (x, y = centre of the line)
const letters = (P, str, x, y, size, color, { weight = 900, align = 'center', maxW = Infinity } = {}) => P.layer((g) => {
  const m = g.getTransform(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  let px = Math.max(6, size * m.a); g.font = `${weight} ${px}px ${FONT}`;
  const fit = maxW * m.a / g.measureText(str).width; if (fit < 1) { px *= fit; g.font = `${weight} ${px}px ${FONT}`; }   // shrink to fit its band
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
  g.fillText(str, m.a * x + m.e, m.d * y + m.f); g.restore();
}, color, { depth: 0.6 });
const rect = (x, y, w, h) => (g) => { g.fillRect(x, y, w, h); };

// ---- 2. the printed ground ------------------------------------------------------------------------------------------
const FORECOURT = [[-15, -6.4], [3.5, -3.6], [4.2, -10.8], [-14.6, -12.4]];
// the near-side parking lot: a torn concrete patch beside the road with its own bays
const lotPoly = () => { const zf = (x) => roadZ(x) + WALK_HALF + 0.5; return [[-27, zf(-27)], [-7, zf(-7)], [-7.4, zf(-7) + 7.2], [-26.6, zf(-27) + 7]]; };
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, bandOf, line, drifts }) => {
  washes([C.ground, C.concrete, '#d9d3c4', '#cfc9bb']);
  // the sidewalk (tiles) under the road, a curb line, then the asphalt on top
  torn(bandOf(ROAD.pts, WALK_HALF), C.tile, 'rgba(250,244,230,0.75)');
  const tileLines = (sd) => { for (let k = 1; k <= 3; k++) line(bandOf(ROAD.pts, ROAD_HALF + k * 0.55).slice(sd < 0 ? 0 : ROAD.pts.length, sd < 0 ? ROAD.pts.length : undefined), 0.05, P2.rgba(C.tileB, 0.7)); };
  tileLines(-1); tileLines(1);
  for (let i = 0; i < ROAD.pts.length - 1; i += 2) {   // cross joints between the tiles
    const [ax, az] = ROAD.pts[i], [bx, bz] = ROAD.pts[i + 1], tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1, nx = -tz / n, nz = tx / n;
    for (const sd of [-1, 1]) { g.strokeStyle = P2.rgba(C.tileB, 0.6); g.lineWidth = 0.05 * ppu; g.beginPath(); g.moveTo(X(ax + nx * sd * (ROAD_HALF + 0.3)), Z(az + nz * sd * (ROAD_HALF + 0.3))); g.lineTo(X(ax + nx * sd * (WALK_HALF - 0.2)), Z(az + nz * sd * (WALK_HALF - 0.2))); g.stroke(); }
  }
  torn(bandOf(ROAD.pts, ROAD_HALF + 0.35), C.curb, 'rgba(255,250,238,0.8)');
  torn(bandOf(ROAD.pts, ROAD_HALF), C.asphalt, 'rgba(240,232,214,0.55)');
  // asphalt texture: patches and fine grit
  for (let k = 0; k < 900; k++) { const i = Math.floor(r() * ROAD.pts.length), [x, z] = ROAD.pts[i], d = (r() - 0.5) * ROAD_HALF * 1.8, rr = (0.04 + r() * 0.06) * ppu;
    g.fillStyle = r() < 0.5 ? P2.rgba(C.asphaltDark, 0.5) : P2.rgba('#c4bfb4', 0.5); g.beginPath(); g.arc(X(x + d * 0.3), Z(z + d), rr, 0, 7); g.fill(); }
  for (let k = 0; k < 14; k++) { const i = Math.floor(r() * ROAD.pts.length), [x, z] = ROAD.pts[i]; torn([[x - 1.4, z - 0.6], [x + 1.2, z - 0.8], [x + 1.5, z + 0.5], [x - 1.1, z + 0.7]].map(([a, b]) => [a + (r() - 0.5) * 2, b + (r() - 0.5) * 2]), P2.rgba(C.asphaltDark, 0.35), 'rgba(0,0,0,0)'); }
  // cream lane dashes along the centre
  for (let i = 0; i < ROAD.pts.length - 3; i += 7) line(ROAD.pts.slice(i, i + 4), 0.28, P2.rgba('#f3e7c8', 0.92));
  // a crosswalk near the parts shop: stripes across the road
  { const cx = 14, cz = roadZ(cx), yaw = roadYaw(cx), ca = Math.cos(yaw), sa = -Math.sin(yaw);   // along-road unit (ca, sa)
    for (let s = -2; s <= 2; s++) { const ox = cx + ca * s * 1.05, oz = cz + sa * s * 1.05, nx = -sa, nz = ca, hw = 0.36, L = ROAD_HALF - 0.4;
      torn([[ox - ca * hw - nx * L, oz - sa * hw - nz * L], [ox + ca * hw - nx * L, oz + sa * hw - nz * L], [ox + ca * hw + nx * L, oz + sa * hw + nz * L], [ox - ca * hw + nx * L, oz - sa * hw + nz * L]], '#f3ead4', 'rgba(255,250,236,0.6)'); } }
  // manholes
  for (const mx of [-20, 4, 26]) { const mz = roadZ(mx) + 1.4; g.fillStyle = '#7d7a72'; g.beginPath(); g.ellipse(X(mx), Z(mz), 0.75 * ppu, 0.75 * ppu, 0, 0, 7); g.fill();
    g.strokeStyle = P2.rgba('#5f5c56', 0.9); g.lineWidth = 0.08 * ppu; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(X(mx - 0.55), Z(mz + k * 0.22)); g.lineTo(X(mx + 0.55), Z(mz + k * 0.22)); g.stroke(); } }
  // the garage forecourt: torn concrete, parking lines, oil stains
  torn(FORECOURT, '#cdc8bd', 'rgba(250,246,236,0.7)');
  { const lp = lotPoly(); torn(lp, '#c3beb3', 'rgba(250,246,236,0.7)'); for (let k = 0; k <= 5; k++) { const t = k / 5, x0 = lp[0][0] + (lp[1][0] - lp[0][0]) * t, z0 = lp[0][1] + (lp[1][1] - lp[0][1]) * t + 1.2; line([[x0, z0], [x0 + 0.2, z0 + 5.2]], 0.14, P2.rgba('#f2ead8', 0.95)); }
    for (let k = 0; k < 6; k++) { const x = -25 + r() * 16, z = roadZ(x) + WALK_HALF + 3 + r() * 4, rx = (0.5 + r() * 0.8) * ppu; g.fillStyle = P2.rgba('#4a4038', 0.12); g.beginPath(); g.ellipse(X(x), Z(z), rx, rx * 0.6, r() * 3, 0, 7); g.fill(); } }
  for (const px of [-11.5, -6.5, -1.5]) { line([[px, -6], [px + 0.5, -11.6]], 0.14, P2.rgba('#f2ead8', 0.95)); }
  for (let k = 0; k < 9; k++) { const x = -13 + r() * 15, z = -11 + r() * 4, rx = (0.5 + r() * 0.9) * ppu; g.fillStyle = P2.rgba('#4a4038', 0.12 + r() * 0.1); g.beginPath(); g.ellipse(X(x), Z(z), rx, rx * 0.6, r() * 3, 0, 7); g.fill(); }
  // gravel and fallen ginkgo leaves gathered in drifts
  drifts((x, y) => {
    if (r() < 0.55) { g.fillStyle = P2.rgba(r() < 0.5 ? '#b5ae9f' : '#efe8da', 0.7); g.beginPath(); g.arc(x, y, 0.9 + r() * 1.2, 0, 7); g.fill(); }
    else { g.fillStyle = [C.ginkgo, C.ginkgoB, C.ginkgoC][Math.floor(r() * 3)]; const a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 3 + r() * 2, a, a + 1.4); g.closePath(); g.fill(); }
  }, { n: 11000 });
});

// ---- 3. the pieces ------------------------------------------------------------------------------------------------
// a car: a folded paper toy (references/structures.md, folded volumes): a body box (prism fold) with the wheels printed
// on its sides and a cabin box standing on its lid, so it reads from every side; toy proportions (~6.2 long, ~2.6 high)
const CAR_COLORS = [['#3f8090', '#f3e6c8'], ['#e07a35', '#f3e6c8'], ['#efe3ca', '#3f8090'], ['#8a5a8c', '#f0d9a0'], ['#c9443a', '#f3e6c8'], ['#6f8f5a', '#efe3ca']];
const carSide = (body, trim, { L, hb, cabin = null }) => (P) => {
  const { box } = P, X0 = box.x0, wr = Math.min(0.62, hb * 0.42);
  base(body, 0.06)(P);
  P.layer(rect(X0, 0, L, 0.28), '#2e2622', { lip: 0 });                                   // the shadow under the sill
  P.layer(rect(X0 + 0.08, hb * 0.48, L - 0.16, 0.16), trim, { depth: 0.6 });                 // the side stripe
  if (cabin) P.layer(cabin, C.glass, { depth: 0.6 });                                         // a van's own windows
  P.layer((g) => { g.fillRect(X0 + L * 0.42, hb * 0.18, 0.05, hb * 0.7); }, P2.shade(body, -0.3), { depth: 0.3 });   // the door line
  P.layer((g) => { for (const wx of [0.2, 0.8]) { g.beginPath(); g.arc(X0 + L * wx, wr * 0.92, wr, 0, 7); g.fill(); } }, C.tyre, { depth: 0.8 });
  P.layer((g) => { for (const wx of [0.2, 0.8]) { g.beginPath(); g.arc(X0 + L * wx, wr * 0.92, wr * 0.46, 0, 7); g.fill(); } }, C.steel, { depth: 0.4 });
  P.layer(rect(X0 + L - 0.2, hb * 0.62, 0.14, 0.24), '#ffe3a0', { depth: 0.3 }); P.layer(rect(X0 + 0.06, hb * 0.62, 0.14, 0.24), '#c9443a', { depth: 0.3 });
  finish(P, body, 0.25);
};
const carEnd = (body, front) => (P) => {
  const { box } = P, Wd = box.w, X0 = box.x0, hb = box.y1;
  base(body, 0.06)(P);
  P.layer(rect(X0, 0, Wd, 0.28), '#2e2622', { lip: 0 });
  P.layer(rect(X0 + 0.05, 0.3, Wd - 0.1, 0.22), P2.shade(body, -0.28));                    // the bumper
  if (front) { P.layer(rect(X0 + Wd * 0.3, hb * 0.42, Wd * 0.4, hb * 0.24), P2.shade(body, -0.35)); P.layer((g) => { for (const sx of [0.14, 0.86]) { g.beginPath(); g.arc(X0 + Wd * sx, hb * 0.56, 0.17, 0, 7); g.fill(); } }, '#ffe3a0', { depth: 0.5 }); }
  else { P.layer((g) => { g.fillRect(X0 + 0.12, hb * 0.5, 0.3, 0.2); g.fillRect(X0 + Wd - 0.42, hb * 0.5, 0.3, 0.2); }, '#c9443a', { depth: 0.5 }); P.layer(rect(X0 + Wd * 0.36, hb * 0.36, Wd * 0.28, 0.24), '#f3ead4', { depth: 0.4 }); }
  finish(P, body, 0.25);
};
const cabinWall = (body, kind) => (P) => {
  const { box } = P, Wd = box.w, X0 = box.x0, ch = box.y1;
  base(P2.shade(body, 0.04), 0.05)(P);
  if (kind === 'side') P.layer((g) => { g.fillRect(X0 + 0.18, ch * 0.22, Wd * 0.44 - 0.2, ch * 0.62); g.fillRect(X0 + Wd * 0.5 + 0.06, ch * 0.22, Wd * 0.5 - 0.26, ch * 0.62); }, C.glass, { depth: 0.6 });
  else P.layer(rect(X0 + 0.16, ch * 0.2, Wd - 0.32, ch * 0.66), C.glass, { depth: 0.6 });
  P.layer((g) => { g.fillRect(X0 + Wd * 0.12, ch * 0.62, Wd * 0.18, 0.06); }, '#e6f0ee', { depth: 0.2, shadow: 0 });   // a glint
  finish(P, body, 0.2);
};
const carLid = (body) => (P) => { base(P2.shade(body, 0.06), 0.05)(P); P.marks('panel', { color: P2.shade(body, -0.3), alpha: 0.25, size: 0.3 }); finish(P, body, 0.15); };
const rectFoot = (L, Wd) => [[-L / 2, 0], [L / 2, 0], [L / 2, -Wd], [-L / 2, -Wd]];
/** carPopup(spec, x, z, yaw, opts): a box-fold car on a hinge, its long side toward +z at yaw 0; the cabin rides its lid. */
function carPopup({ kind = 'hatch', body = '#3f8090', trim = '#f3e6c8' } = {}, x, z, yaw = 0, o = {}) {
  const L = kind === 'truck' ? 6.8 : kind === 'van' ? 6.4 : 6.0, Wd = 2.5, hb = kind === 'van' ? 2.7 : 1.45, seed = 700 + Math.floor(rnd() * 900);
  const print = H.cardOpts(o.wx ?? x, o.wz ?? z, 1, o.parent || null);
  const vanWin = kind === 'van' ? (g) => { g.fillRect(0.35, hb * 0.6, L * 0.3, hb * 0.3); g.fillRect(L * 0.42, hb * 0.6, L * 0.24, hb * 0.3); g.fillRect(L * 0.74, hb * 0.6, L * 0.2, hb * 0.3); } : null;
  const side = carSide(body, trim, { L, hb, cabin: vanWin });
  const node = prismFold(rectFoot(L, Wd), { h: hb, roof: 'flat', paper: H.paper, seed, print, paints: { wall: [side, carEnd(body, true), side, carEnd(body, false)], roof: carLid(body) } });
  const hd = popup(null, null, { node, height: hb, x, z, yaw, level: true, solid: o.parent ? 0 : 1.4, ...o });
  if (kind !== 'van') {   // the cabin: its own box on the body's lid, set back (a hatch) or forward (a truck's cab)
    const cl = kind === 'truck' ? L * 0.3 : L * 0.56, cw = Wd * 0.86, chh = kind === 'truck' ? 1.4 : 1.05, cx = kind === 'truck' ? L * 0.32 : -L * 0.06;
    const cab = prismFold(rectFoot(cl, cw), { h: chh, roof: 'flat', paper: H.paper, seed: seed + 50, print: { ...print, pxPerUnit: 44 },
      paints: { wall: [cabinWall(body, 'side'), cabinWall(body, 'end'), cabinWall(body, 'side'), cabinWall(body, 'end')], roof: carLid(P2.shade(body, 0.08)) } });
    popup(null, null, { node: cab, height: chh, parent: node.userData.top, x: cx, z: cw / 2, yaw: 0, level: true, order: hd.order + 0.6 });
    if (kind === 'truck') { const bed = prismFold(rectFoot(L * 0.58, Wd * 0.96), { h: 0.55, roof: 'none', paper: H.paper, seed: seed + 70, print, paints: { wall: carLid(trim) } });
      popup(null, null, { node: bed, height: 0.55, parent: node.userData.top, x: -L * 0.19, z: Wd * 0.48, yaw: 0, level: true, order: hd.order + 0.55 }); }
  }
  return hd;
}

// the ginkgo: a full cross, a tall fan-shaped crown in printed leaf layers on a trunk
const ginkgo = () => {
  const h = between(8, 10.5), w = h * between(0.55, 0.66), lobes = 9 + Math.floor(rnd() * 4);
  const pts = P2.roughen(P2.shape.radial(rnd, { cx: 0, cy: h * 0.6, rx: w / 2, ry: h * 0.42, lobes, depth: 0.16, stalk: { w: h * 0.07, base: 0 } }), rnd);
  const cols = [C.ginkgo, C.ginkgoB, C.ginkgoC];
  const paint = (P) => {
    const { box } = P, lead = cols[Math.floor(rnd() * 3)];
    P.fill(C.trunk);
    P.layer((g) => { g.beginPath(); g.ellipse(0, h * 0.6, w / 2 + 0.2, h * 0.43, 0, 0, 7); g.fill(); }, P2.shade(lead, -0.12), { rim: 0.6 });
    P.layer((g) => { g.beginPath(); g.ellipse(-w * 0.05, h * 0.64, w * 0.42, h * 0.34, 0, 0, 7); g.fill(); }, lead, { rim: 0.4 });
    P.layer((g) => { for (let k = 0; k < 26; k++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 0.86, x = Math.cos(a) * w * 0.44 * rr, y = h * 0.6 + Math.sin(a) * h * 0.38 * rr, L = w * 0.13;
      g.beginPath(); g.moveTo(x, y - L * 0.5); g.arc(x, y - L * 0.5, L, Math.PI * 0.3, Math.PI * 0.7); g.closePath(); g.fill(); } }, P2.shade(lead, 0.16), { depth: 0.5 });
    P.layer((g) => { for (let k = 0; k < 8; k++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 0.7, x = Math.cos(a) * w * 0.4 * rr, y = h * 0.62 + Math.sin(a) * h * 0.34 * rr, L = w * 0.12;
      g.beginPath(); g.moveTo(x, y - L * 0.5); g.arc(x, y - L * 0.5, L, Math.PI * 0.3, Math.PI * 0.7); g.closePath(); g.fill(); } }, '#f6e3a6', { depth: 0.5 });
    P.marks('tick', { color: P2.shade(C.trunk, -0.4), alpha: 0.35, size: 0.04, region: { ...box, y1: box.y0 + h * 0.2 } });
    finish(P, lead, 0.28);
  };
  return [pts, paint];
};
// a hedge: two scalloped cards on one hinge, darker behind, lighter in front with printed sprigs
function hedge(x, z, { scale = 1, yaw = null } = {}) {
  const w = between(5, 7), col = rnd() < 0.5 ? C.hedge : C.hedgeB;
  const paintH = (c, sprigs) => (P) => { base(c, 0.1)(P); if (sprigs) { P.layer((g) => { for (let k = 0; k < 18; k++) { const x0 = P.box.x0 + rnd() * P.box.w, y0 = P.box.y0 + rnd() * P.box.h * 0.8; g.beginPath(); g.ellipse(x0, y0, 0.28, 0.14, rnd() * 3, 0, 7); g.fill(); } }, P2.shade(c, 0.22), { depth: 0.5 });
    P.layer((g) => { for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(P.box.x0 + rnd() * P.box.w, P.box.y0 + rnd() * P.box.h * 0.7, 0.12, 0, 7); g.fill(); } }, '#c9443a', { depth: 0.4 }); } finish(P, c); };
  const node = layeredCard([
    { pts: P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.36, lobes: 7, depth: 0.2 }), rnd), paint: paintH(P2.shade(col, -0.12), false) },
    { pts: P2.roughen(P2.shape.mound(rnd, { w: w * 0.8, h: w * 0.26, lobes: 6, depth: 0.15 }), rnd), paint: paintH(P2.mix(col, '#e8dba8', 0.25), true), z: 0.4 },
  ], H.cardOpts(x, z, scale));
  return popup(null, null, { node, height: w * 0.36, x, z, yaw: yaw ?? 0, scale, sway: 0.3 });
}
const K = {
  bench: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#6b4a32'); D.rect(g, -1.1, 0, 0.16, 0.7); D.rect(g, 0.94, 0, 0.16, 0.7); g.fillStyle = ink('#b07a48'); D.rect(g, -1.25, 0.6, 2.5, 0.22, 0.05); D.rect(g, -1.25, 0.95, 2.5, 0.42, 0.05);
    g.fillStyle = ink(P2.shade('#b07a48', -0.25), 'print'); D.rect(g, -1.25, 1.14, 2.5, 0.05); }, { w: 2.6, h: 1.4, name: 'bench' }),
  acUnit: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#e9e4d8'); D.rect(g, -0.85, 0, 1.7, 1.15, 0.06); g.fillStyle = ink('#9aa3a3'); D.ell(g, 0.25, 0.58, 0.42, 0.42);
    g.fillStyle = ink('#6f7878', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.75, 0.15 + k * 0.24, 0.45, 0.06); }, { w: 1.8, h: 1.2, name: 'outdoor unit' }),
  cone: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#3a3430'); D.rect(g, -0.45, 0, 0.9, 0.14, 0.04); g.fillStyle = ink(C.orange); D.poly(g, [[-0.32, 0.12], [0.32, 0.12], [0.06, 1.25], [-0.06, 1.25]]);
    g.fillStyle = ink('#f6ecd6'); D.poly(g, [[-0.24, 0.45], [0.24, 0.45], [0.19, 0.65], [-0.19, 0.65]]); }, { w: 1.0, h: 1.3, name: 'cone' }),
  cart: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.tyre); D.ell(g, -0.6, 0.17, 0.17, 0.17); D.ell(g, 0.6, 0.17, 0.17, 0.17); g.fillStyle = ink('#c9443a'); D.rect(g, -0.85, 0.3, 1.7, 1.3, 0.06);
    g.fillStyle = ink(P2.shade('#c9443a', -0.25)); for (let k = 0; k < 3; k++) D.rect(g, -0.75, 0.42 + k * 0.38, 1.5, 0.3, 0.04); g.fillStyle = ink(C.steel, 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.15, 0.53 + k * 0.38, 0.3, 0.07); }, { w: 1.8, h: 1.65, name: 'tool cart' }),
  jerry: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.mustard); D.rect(g, -0.42, 0, 0.84, 1.05, 0.08); D.rect(g, -0.3, 1.0, 0.36, 0.18, 0.05); g.fillStyle = ink(P2.shade(C.mustard, -0.25), 'print'); D.poly(g, [[-0.3, 0.2], [0.3, 0.85], [0.3, 0.7], [-0.15, 0.2]]); }, { w: 0.9, h: 1.25, name: 'jerry can' }),
  crate: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#b07a48'); D.rect(g, -0.75, 0, 1.5, 1.0, 0.04); g.fillStyle = ink(P2.shade('#b07a48', -0.2)); for (let k = 0; k < 3; k++) D.rect(g, -0.7, 0.08 + k * 0.32, 1.4, 0.2, 0.03);
    g.fillStyle = ink('#6f8f5a'); for (let k = 0; k < 5; k++) D.ell(g, -0.55 + k * 0.27, 1.05, 0.18, 0.14); }, { w: 1.6, h: 1.25, name: 'crate' }),
  planter: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#4f7a3e'); for (let k = 0; k < 5; k++) D.ell(g, -0.6 + k * 0.3, 0.95 + (k % 2) * 0.2, 0.28, 0.42); g.fillStyle = ink('#c9443a'); D.ell(g, -0.2, 1.3, 0.12, 0.12); D.ell(g, 0.35, 1.18, 0.12, 0.12);
    g.fillStyle = ink('#f1ece0'); D.rect(g, -0.8, 0, 1.6, 0.75, 0.05); g.fillStyle = ink('#3f8090', 'print'); D.rect(g, -0.8, 0.5, 1.6, 0.08); }, { w: 1.8, h: 1.95, name: 'styrofoam planter' }),
  bollard: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.mustard); D.rect(g, -0.2, 0, 0.4, 1.3, 0.16); g.fillStyle = ink(C.ink, 'print'); D.rect(g, -0.2, 0.75, 0.4, 0.14); D.rect(g, -0.2, 1.0, 0.4, 0.14); }, { w: 0.5, h: 1.35, name: 'bollard' }),
  vending: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c9443a'); D.rect(g, -0.85, 0, 1.7, 3.0, 0.1); g.fillStyle = ink('#f3e6c8'); D.rect(g, -0.7, 1.2, 1.0, 1.55, 0.06);
    g.fillStyle = ink(C.teal, 'print'); for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 4; c++) D.rect(g, -0.62 + c * 0.23, 1.32 + r2 * 0.5, 0.15, 0.32, 0.03);
    g.fillStyle = ink('#2e2622'); D.rect(g, -0.7, 0.25, 1.0, 0.4, 0.05); g.fillStyle = ink(C.mustard, 'print'); D.rect(g, 0.45, 1.6, 0.2, 0.5, 0.03); }, { w: 1.8, h: 3.05, name: 'vending machine' }),
  scooter: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.tyre); D.ell(g, -0.75, 0.32, 0.32, 0.32); D.ell(g, 0.8, 0.32, 0.32, 0.32); g.fillStyle = ink('#efe3ca'); D.rect(g, -1.0, 0.45, 1.68, 0.55, 0.2); D.rect(g, 0.55, 0.3, 0.2, 1.4, 0.05);
    g.fillStyle = ink(C.teal); D.rect(g, -1.05, 0.9, 1.0, 0.8, 0.08); g.fillStyle = ink('#3a2f2a'); D.rect(g, -0.85, 0.98, 0.8, 0.16, 0.06); D.rect(g, 0.4, 1.62, 0.6, 0.1, 0.04); }, { w: 2.3, h: 1.85, name: 'delivery scooter' }),
  chairs: () => P2.drawnPiece((g, ink) => { for (const [cx, c] of [[-0.32, '#3f8090'], [0.32, '#e07a35']]) { g.fillStyle = ink(c); D.rect(g, cx - 0.4, 0.75, 0.8, 0.12); D.rect(g, cx - 0.4, 0.8, 0.12, 0.9); D.rect(g, cx - 0.38, 0, 0.1, 0.8); D.rect(g, cx + 0.28, 0, 0.1, 0.8); } }, { w: 1.6, h: 1.75, name: 'plastic chairs' }),
  cat: () => P2.drawnPiece((g, ink) => { const c = rnd() < 0.5 ? '#d98a3e' : '#8f8172'; g.fillStyle = ink(c); D.ell(g, 0, 0.42, 0.62, 0.36); D.ell(g, 0.62, 0.78, 0.3, 0.27); D.poly(g, [[0.42, 0.95], [0.5, 1.2], [0.6, 0.98]]); D.poly(g, [[0.68, 0.98], [0.8, 1.2], [0.86, 0.95]]);
    D.rect(g, -0.45, 0, 0.16, 0.4, 0.06); D.rect(g, 0.25, 0, 0.16, 0.4, 0.06); g.fillStyle = ink(c); D.poly(g, [[-0.55, 0.5], [-0.95, 1.05], [-0.85, 1.1], [-0.45, 0.6]]);
    g.fillStyle = ink('#f3e6c8', 'print'); D.ell(g, 0.62, 0.68, 0.14, 0.1); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.58, 0.84, 0.035, 0.045); D.ell(g, 0.72, 0.84, 0.035, 0.045); }, { w: 1.9, h: 1.25, name: 'cat' }),
  pole: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#8a8378'); D.rect(g, -0.16, 0, 0.32, 9.5, 0.05); g.fillStyle = ink('#6f685e'); D.rect(g, -1.1, 8.6, 2.2, 0.22, 0.04); D.rect(g, -0.8, 7.8, 1.6, 0.18, 0.04);
    g.fillStyle = ink('#efe3ca'); D.rect(g, -0.16, 3.0, 0.5, 0.9, 0.04); g.fillStyle = ink(C.ink, 'print'); for (let k = 0; k < 3; k++) D.rect(g, -0.08, 3.15 + k * 0.25, 0.34, 0.07); }, { w: 2.3, h: 9.6, name: 'utility pole' }),
  aframe: () => [P2.shape.rect(1.3, 2.0), (P) => { base(C.cream)(P); P.layer(rect(P.box.x0 + 0.08, 1.35, 1.14, 0.5), C.orange); letters(P, '정비', 0, 1.6, 0.42, '#fff4dc');
    letters(P, '타이어', 0, 0.95, 0.32, C.tealDark); letters(P, 'OK', 0, 0.5, 0.36, '#c9443a'); finish(P, C.cream); }],
};


// round upright things as drum prisms (a 10-sided prism fold reads as a cylinder): tyre stacks, oil drums, water tanks
const ring = (r, n = 10) => Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + (i + 0.5) / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
const PAINT_DRUM = {
  tyres: { wall: (P) => { const { box } = P; base('#4a433d', 0.06, 0.3)(P); P.layer((g) => { for (let y = 0.4; y < box.y1 - 0.1; y += 0.4) g.fillRect(box.x0 - 1, y - 0.05, box.w + 2, 0.1); }, '#2a2420', { lip: 0.2, depth: 0.4 });
      P.marks('tick', { color: '#6f655c', alpha: 0.6, size: 0.18, angle: 0.4 }); finish(P, '#4a433d', 0.2); },
    roof: (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, r = box.w / 2; base('#3f3833', 0.05, 0.3)(P);
      P.layer((g) => { g.beginPath(); g.arc(cx, cy, r * 0.62, 0, 7); g.fill(); }, '#6f655c', { depth: 0.4 }); P.layer((g) => { g.beginPath(); g.arc(cx, cy, r * 0.42, 0, 7); g.fill(); }, '#2a2420', { lip: 0, depth: 0.5 }); } },
  drum: (c) => ({ wall: (P) => { const { box } = P; base(c, 0.07)(P); P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 * 0.3, box.w + 2, 0.1); g.fillRect(box.x0 - 1, box.y1 * 0.66, box.w + 2, 0.1); }, P2.shade(c, -0.28), { depth: 0.4 });
      P.marks('rivet', { color: P2.shade(c, -0.3), alpha: 0.4, size: 0.12 }); finish(P, c, 0.22); },
    roof: (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2, r = box.w / 2; base(P2.shade(c, 0.08), 0.05)(P);
      P.layer((g) => { g.beginPath(); g.arc(cx, cy, r * 0.8, 0, 7); g.lineWidth = 0.08; g.stroke(); g.beginPath(); g.arc(cx + r * 0.4, cy, r * 0.14, 0, 7); g.fill(); }, P2.shade(c, -0.3), { depth: 0.3 }); } }),
};
function drumPopup(kind, x, z, { r = 0.8, h = 1.6, color = C.teal, parent = null, order = null, wx = x, wz = z } = {}) {
  const paints = kind === 'tyres' ? PAINT_DRUM.tyres : PAINT_DRUM.drum(color);
  const node = prismFold(ring(r), { h, roof: 'flat', paper: H.paper, seed: 900 + Math.floor(rnd() * 900), paints, print: { ...H.cardOpts(wx, wz, 1, parent), pxPerUnit: 48 }, center: true });
  return popup(null, null, { node, height: h, x, z, yaw: rnd() * 0.6, level: true, solid: parent ? 0 : r * 1.1, ...(parent ? { parent, order } : {}) });
}
const tyreStack = (x, z, o = {}) => drumPopup('tyres', x, z, { r: 0.62, h: 0.4 * (2 + Math.floor(rnd() * 3)), ...o });
const oilDrum = (x, z, o = {}) => drumPopup('drum', x, z, { r: 0.55, h: 1.35, color: [C.teal, C.orange, '#c9443a'][Math.floor(rnd() * 3)], ...o });

// ---- the shop row: prism folds with printed fronts -------------------------------------------------------------------
const wallPlain = (c, { windows = 1, mark = 'panel' } = {}) => (P) => {
  const { box } = P; base(c)(P); P.marks(mark, { color: P2.shade(c, -0.35), alpha: 0.35, size: mark === 'brick' ? 0.06 : 0.16 });
  for (let k = 0; k < windows; k++) { const wx = box.x0 + box.w * (k + 0.5) / windows - 0.6; P.layer(rect(wx - 0.1, box.y1 * 0.5 - 0.1, 1.4, 1.5), P2.shade(c, -0.25)); P.layer(rect(wx, box.y1 * 0.5, 1.2, 1.3), C.glass, { depth: 0.6 });
    P.glow((g) => g.fillRect(wx, box.y1 * 0.5, 1.2, 1.3)); }
  finish(P, c);
};
const roofPaint = (c) => (P) => { base(c, 0.05)(P); P.marks('panel', { color: P2.shade(c, -0.3), alpha: 0.3, size: 0.2 }); P.layer(rect(P.box.x0 + P.box.w * 0.6, P.box.y0 + P.box.h * 0.3, 1.2, 0.9), C.steel); finish(P, c, 0.2); };
// the garage front: a teal sign band, two open bays with rolled shutters, dark interiors with tools on the wall
const garageFront = (P) => {
  const { box } = P, W = box.w, Hh = box.y1;
  base(C.cream)(P); P.marks('panel', { color: P2.shade(C.cream, -0.3), alpha: 0.35, size: 0.12 });
  P.layer(rect(0, Hh * 0.79, W, Hh * 0.2), C.teal, { rim: 0.6 });
  P.layer(rect(0, Hh * 0.75, W, Hh * 0.04), C.orange);
  letters(P, 'ai.lab 모터스', W * 0.34, Hh * 0.89, Hh * 0.11, '#fbf1dc', { maxW: W * 0.58 });
  letters(P, '종합정비 · 판금 · 도장', W * 0.82, Hh * 0.89, Hh * 0.05, C.mustard, { weight: 700, maxW: W * 0.3 });
  for (const [x0, x1] of [[0.05, 0.46], [0.52, 0.93]]) {
    const bx = W * x0, bw = W * (x1 - x0), bh = Hh * 0.62;
    P.layer(rect(bx - 0.12, 0, bw + 0.24, bh + 0.12), P2.shade(C.cream, -0.2));
    P.layer(rect(bx, 0, bw, bh), C.dark, { lip: 0.3 });
    P.layer((g) => { g.fillRect(bx + bw * 0.08, 0, 0.22, bh * 0.8); g.fillRect(bx + bw * 0.88, 0, 0.22, bh * 0.8); g.fillRect(bx + bw * 0.3, bh * 0.55, bw * 0.4, 0.5); }, '#4e4038', { depth: 0.4 });
    P.layer((g) => { for (let k = 0; k < 7; k++) g.fillRect(bx + bw * 0.25 + k * 0.38, bh * 0.58, 0.14, 0.32 + (k % 3) * 0.12); }, C.steel, { depth: 0.3 });
    P.layer(rect(bx, bh - 0.55, bw, 0.55), C.tealPale, { rim: 0.4 });
    P.marks('stripe', { color: P2.shade(C.tealPale, -0.3), alpha: 0.6, size: 0.02, region: { x0: bx, x1: bx + bw, y0: bh - 0.55, y1: bh } });
    P.glow((g) => g.fillRect(bx + bw * 0.25, bh - 0.75, bw * 0.5, 0.12));
  }
  P.layer(rect(W * 0.465, Hh * 0.35, W * 0.05, Hh * 0.28), C.orange);   // the pillar between the bays: a hazard band
  P.marks('hatch', { color: C.ink, alpha: 0.5, size: 0.05, angle: 0.7, region: { x0: W * 0.465, x1: W * 0.515, y0: Hh * 0.35, y1: Hh * 0.63 } });
  finish(P, C.cream);
};
const tyreFront = (P) => {
  const { box } = P, W = box.w, Hh = box.y1;
  base(C.brick)(P); P.marks('brick', { color: P2.shade(C.brick, -0.35), alpha: 0.45, size: 0.05 });
  P.layer(rect(0, Hh * 0.74, W, Hh * 0.22), C.orange, { rim: 0.6 });
  letters(P, '타이어 · 휠', W * 0.5, Hh * 0.85, Hh * 0.13, '#fff4dc', { maxW: W * 0.85 });
  const bx = W * 0.08, bw = W * 0.6, bh = Hh * 0.6;
  P.layer(rect(bx, 0, bw, bh), C.dark, { lip: 0.3 });
  P.layer((g) => { for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 6; c++) { g.beginPath(); g.roundRect(bx + 0.3 + c * bw / 6.2, 0.3 + r2 * bh / 3.2, bw / 7.5, bh / 4.2, 0.2); g.fill(); } }, C.tyre, { depth: 0.4 });
  P.layer(rect(W * 0.74, Hh * 0.18, W * 0.2, Hh * 0.36), C.glass, { depth: 0.6 });
  P.glow((g) => g.fillRect(W * 0.74, Hh * 0.18, W * 0.2, Hh * 0.36));
  letters(P, '교체 OK', W * 0.84, Hh * 0.62, Hh * 0.06, C.cream, { weight: 700 });
  finish(P, C.brick);
};
const partsFront = (P) => {
  const { box } = P, W = box.w, Hh = box.y1;
  base(C.villa)(P); P.marks('brick', { color: P2.shade(C.villa, -0.3), alpha: 0.35, size: 0.04 });
  P.layer(rect(0, Hh * 0.44, W, Hh * 0.1), C.mustard, { rim: 0.6 });
  letters(P, '부품 · 오일', W * 0.5, Hh * 0.49, Hh * 0.065, C.ink, { maxW: W * 0.85 });
  P.layer(rect(W * 0.08, 0, W * 0.55, Hh * 0.38), C.dark, { lip: 0.3 });
  P.layer(rect(W * 0.08, Hh * 0.2, W * 0.55, Hh * 0.18), C.tealPale);
  P.marks('stripe', { color: P2.shade(C.tealPale, -0.3), alpha: 0.6, size: 0.02, region: { x0: W * 0.08, x1: W * 0.63, y0: Hh * 0.2, y1: Hh * 0.38 } });
  P.layer((g) => { for (let k = 0; k < 5; k++) g.fillRect(W * 0.12 + k * W * 0.1, 0.25, W * 0.06, Hh * 0.12); }, C.orange, { depth: 0.4 });
  P.layer(rect(W * 0.7, Hh * 0.05, W * 0.22, Hh * 0.3), C.glass); P.glow((g) => g.fillRect(W * 0.7, Hh * 0.05, W * 0.22, Hh * 0.3));
  for (const wx of [0.12, 0.58]) { P.layer(rect(W * wx - 0.1, Hh * 0.62, W * 0.3 + 0.2, Hh * 0.26), C.cream); P.layer(rect(W * wx, Hh * 0.64, W * 0.3, Hh * 0.22), C.glass, { depth: 0.6 });
    P.glow((g) => g.fillRect(W * wx, Hh * 0.64, W * 0.3, Hh * 0.22)); P.layer(rect(W * wx - 0.2, Hh * 0.6, W * 0.3 + 0.4, 0.3), C.teal); }
  finish(P, C.villa);
};
const villaFront = (c) => (P) => {
  const { box } = P, W = box.w, Hh = box.y1; base(c)(P); P.marks('brick', { color: P2.shade(c, -0.3), alpha: 0.35, size: 0.035 });
  for (let fl = 0; fl < 3; fl++) for (const wx of [0.12, 0.56]) { const y = Hh * (0.12 + fl * 0.29); P.layer(rect(W * wx, y, W * 0.32, Hh * 0.17), C.glass, { depth: 0.6 }); P.glow((g) => g.fillRect(W * wx, y, W * 0.32, Hh * 0.17));
    P.layer(rect(W * wx - 0.15, y - 0.2, W * 0.32 + 0.3, 0.25), P2.shade(c, -0.3)); }
  P.layer(rect(0, Hh * 0.96, W, Hh * 0.04), P2.shade(c, -0.35)); finish(P, c);
};
const shop = (x, z, { w, d, h, front, side, roof = '#bdb7ab', seed, tank = true }) => {
  const node = prismFold([[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]], { h, roof: 'flat', paper: H.paper, seed, paints: { wall: [front, side, side, side], roof: roofPaint(roof) }, print: H.cardOpts(x, z) });
  const hd = popup(null, null, { node, height: h, x, z, yaw: 0, solid: Math.min(w, d) * 0.45 }); H.glowing(hd.group);
  // the rooftop (a composition on the lid): a water tank (a drum prism) and an outdoor unit, as Korean roofs have
  if (tank) { const top = node.userData.top;
    drumPopup('drum', w * 0.22, -d * 0.12, { r: 0.85, h: 1.5, color: '#5d8fae', parent: top, order: hd.order + 0.6, wx: x, wz: z - d / 2 });
    popup(...K.acUnit(), { parent: top, x: -w * 0.22, z: d * 0.1, yaw: 0, order: hd.order + 0.65 }); }
  return hd;
};
const LIFE = { creatures: [], movers: [] };
// ---- 4. ?test: the material on a few cards under the final light and lens ----------------------------------------
if (flags.TEST) {
  carPopup({ kind: 'hatch', body: C.teal, trim: C.cream }, 0, -4, 0.35); carPopup({ kind: 'truck', body: C.cream, trim: C.orange }, 9, -2, -0.3); carPopup({ kind: 'van', body: C.orange, trim: C.cream }, -9, -1, 0.2);
  popup(...ginkgo(), { x: -6, z: -8, cross: true, sway: 0.6 });
  tyreStack(5, -3); oilDrum(3, -6); hedge(8, -7);
  shop(-2, -12, { w: 10, d: 5, h: 6, front: garageFront, side: wallPlain(C.cream), seed: 501 });
} else buildWorld();

// ---- 5. the world ----------------------------------------------------------------------------------------------------
function buildWorld() {
  // keep-outs: the road and its sidewalks, the buildings, the forecourt
  const keep = [], mark = (x, z, r) => keep.push([x, z, r]), LOTP = lotPoly();
  const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const free = (x, z, m = 0) => ROAD.dist(x, z) > WALK_HALF + 0.6 + m && !inPoly(x, z, FORECOURT) && !inPoly(x, z, LOTP) && keep.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);

  // the shop row behind the road (fronts face the camera), back to the far side of the sidewalk
  const rowZ = (x, w) => Math.min(roadZ(x - w / 2), roadZ(x + w / 2)) - WALK_HALF - 0.4;
  const row = [
    [-27, { w: 11, d: 6, h: 6.2, front: tyreFront, side: wallPlain(C.brick, { mark: 'brick' }), roof: '#c2bbae', seed: 511 }],
    [-6, { w: 15, d: 7, h: 7, front: garageFront, side: wallPlain(C.cream, { windows: 2 }), roof: '#bfbab0', seed: 521 }],
    [11.5, { w: 10, d: 6, h: 9, front: partsFront, side: wallPlain(C.villa, { mark: 'brick', windows: 2 }), roof: '#c4b8aa', seed: 531 }],
  ];
  for (const [x, o] of row) { const z = x === -6 ? -12.6 : rowZ(x, o.w); shop(x, z, o); mark(x, z - o.d / 2, Math.max(o.w, o.d) * 0.62); }
  // a gable house beside the parts shop (a box fold)
  { const x = 25, z = rowZ(25, 7) - 0.6, colors = C.brickB;
    const node = boxFold({ w: 7, d: 5, wallH: 4.6, roofH: 2.6, paper: H.paper, seed: 541, print: H.cardOpts(x, z), paints: {
      front: (P) => { const { box } = P; base(C.cream)(P); P.marks('panel', { color: P2.shade(C.cream, -0.3), alpha: 0.3, size: 0.14 });
        P.layer(rect(box.x0 + box.w * 0.12, 0, box.w * 0.22, box.h * 0.62), C.teal); P.layer(rect(box.x0 + box.w * 0.5, box.h * 0.35, box.w * 0.34, box.h * 0.32), C.glass, { depth: 0.6 });
        P.glow((g) => g.fillRect(box.x0 + box.w * 0.5, box.h * 0.35, box.w * 0.34, box.h * 0.32)); P.layer(rect(box.x0 + box.w * 0.46, box.h * 0.3, box.w * 0.42, 0.3), C.brick); finish(P, C.cream); },
      gable: wallPlain(C.cream), roof: (P) => { base(colors, 0.06)(P); P.marks('scallop', { color: P2.shade(colors, -0.35), alpha: 0.65, size: 0.09 }); finish(P, colors, 0.25); } } });
    const hd = popup(null, null, { node, height: 7.2, x, z, yaw: 0, solid: 3 }); H.glowing(hd.group); mark(x, z - 2.5, 5); }

  // the garage forecourt: the 2-post lift (a platform) with a car up on its deck, the tool cart, tyres, cones
  {
    const LW = 7.4, LD = 3.0, LH = 1.9, lx = -10.5, lz = -7.4;
    const posts = (w, h) => P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, 0.42, h); D.rect(g, w / 2 - 0.42, 0, 0.42, h); D.rect(g, -w / 2, h - 0.3, w, 0.3); D.rect(g, -w / 2 - 0.2, 0, 0.82, 0.18); D.rect(g, w / 2 - 0.62, 0, 0.82, 0.18); }, { w: w + 0.5, h: h + 0.05, name: 'lift posts' });
    const liftPaint = (P) => { base(C.orange, 0.1)(P); P.marks('hatch', { color: C.ink, alpha: 0.35, size: 0.06, angle: 0.7 }); finish(P, C.orange); };
    const deckPaint = (P) => { base('#8c8f8c', 0.06)(P); P.marks('panel', { color: '#5f625f', alpha: 0.5, size: 0.25 }); finish(P, '#8c8f8c', 0.2); };
    const lift = platform({ w: LW, d: LD, h: LH, paper: H.paper, seed: 551, facePts: posts(LW, LH), supportPts: posts(LW * 0.95, LH).map(([px, py]) => [px, py - LH]),
      paints: { face: liftPaint, deck: deckPaint, support: liftPaint }, print: H.cardOpts(lx, lz) });
    const lh = popup(null, null, { node: lift, height: LH, x: lx, z: lz, level: true, solid: 3 });
    carPopup({ kind: 'hatch', body: C.teal, trim: C.cream }, 0, -(LD - 2.5) / 2, 0, { parent: lift.userData.deck, order: lh.order + 0.5, wx: lx, wz: lz });
    mark(lx, lz - 1.2, 5);
    popup(...K.cart(), { x: -4.4, z: -8.8, yaw: -0.15 });
    tyreStack(-2.8, -9.2); tyreStack(-1.2, -8.4); tyreStack(-2.2, -7.4);
    popup(...K.jerry(), { x: -5.6, z: -7.6, yaw: 0.2 });
    for (const [cx, cz] of [[-14.2, -7.2], [-6.4, -5.9], [2.4, -5.2]]) popup(...K.cone(), { x: cx, z: cz, cross: true });
    popup(...K.aframe(), { x: 3.2, z: -7.6, cross: 'quarter', angle: 120, yaw: -0.4 });
    carPopup({ kind: 'van', body: C.cream, trim: C.orange }, 0.4, -10.2, 0.05);   // a van waiting at the second bay
    H.lamp(-6, 5.5, -11.8, 1.2, 12);
  }
  // along the parts shop and the tyre shop
  oilDrum(-31, rowZ(-27, 11) + 1.4); oilDrum(-29.7, rowZ(-27, 11) + 2.1);
  tyreStack(-23, rowZ(-27, 11) + 1.5); tyreStack(-21.4, rowZ(-27, 11) + 2.0); tyreStack(-22.4, rowZ(-27, 11) + 2.9);
  popup(...K.planter(), { x: 7.6, z: rowZ(11.5, 10) + 1.2, yaw: 0.05 }); popup(...K.crate(), { x: 9.6, z: rowZ(11.5, 10) + 1.4 });
  popup(...K.scooter(), { x: 15.6, z: rowZ(11.5, 10) + 1.8, yaw: -0.3 });
  popup(...K.vending(), { x: 20.6, z: rowZ(25, 7) + 0.4, yaw: 0.1 });
  { const c = popup(...K.cat(), { x: 6.2, z: -5.6, yaw: 0.2, scale: 0.9 }); LIFE.creatures.push([c, 'pet']); }

  // the near side: a parking lot with cars in its bays, hedges along it, a garden strip with a bench and planters
  { const lp = lotPoly(); rnd = P2.rng(66);
    for (const [k, kind, ci] of [[0.5, 'hatch', 2], [1.5, 'van', 3], [3.5, 'hatch', 4]]) { const t = k / 5, x = lp[0][0] + (lp[1][0] - lp[0][0]) * t, z = lp[0][1] + (lp[1][1] - lp[0][1]) * t + 3.4;
      const [body, trim] = CAR_COLORS[ci]; carPopup({ kind, body, trim }, x, z, Math.PI / 2 + (rnd() - 0.5) * 0.16); mark(x, z, 2.6); }
    for (let x = -26; x <= -9; x += 6) { const z = roadZ(x) + WALK_HALF + 8.6; hedge(x, z, { scale: 1.05 }); mark(x, z, 3); }
    popup(...K.planter(), { x: -6.2, z: roadZ(-6.2) + WALK_HALF + 2.2 }); mark(-6.2, roadZ(-6.2) + WALK_HALF + 2.2, 1.4);
    { const c = popup(...K.cat(), { x: -12.8, z: lp[0][1] + 6.2, scale: 0.85 }); LIFE.creatures.push([c, 'pet']); }
    for (const [gx, kinds] of [[2, ['hedge', 'bench', 'planter']], [10, ['hedge', 'chairs', 'crate']], [27, ['hedge', 'planter', 'bollard']]]) {
      const gz = roadZ(gx) + WALK_HALF + 2.9; clusterLayout(gx, gz, { n: kinds.length, size: 4.6, seed: gx * 7 + 3 }).forEach((c, i) => { const k = kinds[i];
        if (k === 'hedge') hedge(c.x, c.z, { scale: c.scale }); else popup(...K[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale }); }); mark(gx, gz, 4.2); } }
  // utility poles on the near sidewalk edge and bollards at the forecourt
  for (const px of [-18, 8, 30]) { const pz = roadZ(px) + ROAD_HALF + 1.6; popup(...K.pole(), { x: px, z: pz, cross: 'half' }); mark(px, pz, 1.2); }
  for (const bx of [-15.5, -14.2]) popup(...K.bollard(), { x: bx, z: -5.4 });

  // cars on the road: two parked by the near curb, two that drive (life)
  rnd = P2.rng(77);
  const parked = [[18.5, 'hatch', 3], [-24, 'truck', 4]];
  for (const [px, kind, ci] of parked) { const [body, trim] = CAR_COLORS[ci]; const pz = roadZ(px) + ROAD_HALF - 1.3; carPopup({ kind, body, trim }, px, pz, roadYaw(px)); }
  for (const [mx, ci, dir, lane] of [[-2, 1, 1, -1.4], [30, 5, -1, 1.0]]) {
    const [body, trim] = CAR_COLORS[ci]; const h = carPopup({ kind: ci === 5 ? 'hatch' : 'hatch', body, trim }, mx, roadZ(mx) + lane, roadYaw(mx) + (dir < 0 ? Math.PI : 0));
    LIFE.movers.push({ h, x0: mx, dir, lane });
  }
  // ginkgo street trees on both sidewalks (crosses), clear of the shop fronts
  rnd = P2.rng(88);
  for (const [tx, sd] of [[-38, -1], [-16, 1], [-1.5, 1], [17, -1.15], [38, -1], [24, 1], [-34, 1]]) {
    const tz = roadZ(tx) + sd * (WALK_HALF + 0.9);
    if (keep.some(([kx, kz, r]) => Math.hypot(tx - kx, tz - kz) < r * 0.7)) continue;
    popup(...ginkgo(), { x: tx, z: tz, cross: true, sway: 0.6 }); mark(tx, tz, 2.6);
  }

  // the fill: back rows (villas, ginkgos, hedges) and the near side (hedges, groups), seeded per cell
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const placed = [];
  // villas: a broken row of 3-storey prism folds far behind the shops
  for (let vx = -46; vx <= 46; vx += 12.5) {
    rnd = P2.rng(cellSeed(vx, 0, 5)); const x = vx + between(-2, 2), w = between(8, 10.5), z = rowZ(x, w) - between(11, 14);
    if (!H.inFrame(x, z, 0.15, 6) || !free(x, z, 1)) continue;
    const c = rnd() < 0.5 ? C.villa : C.villaB;
    shop(x, z, { w, d: 6, h: between(10, 12), front: villaFront(c), side: wallPlain(c, { mark: 'brick', windows: 2 }), roof: '#c9bfb2', seed: 600 + Math.round(vx) });
    mark(x, z - 3, w * 0.6); placed.push([x, z]);
  }
  const GROUP = ['hedge', 'planter', 'crate', 'bollard', 'chairs', 'drum', 'tyres', 'cone', 'jerry'];
  const group = (x, z, n, size = 1) => {
    const kinds = []; while (kinds.length < n) { const k = GROUP[Math.floor(rnd() * GROUP.length)]; if (!kinds.includes(k)) kinds.push(k); }
    clusterLayout(x, z, { n, size: size * 5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
      if (!free(c.x, c.z, 0.2)) return;
      const k = kinds[i];
      if (k === 'hedge') hedge(c.x, c.z, { scale: c.scale * size });
      else if (k === 'tyres') tyreStack(c.x, c.z); else if (k === 'drum') oilDrum(c.x, c.z);
      else popup(...K[k](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, cross: k === 'cone' });
    });
  };
  for (let gz = -46; gz <= 20; gz += 3.4) for (let gx = -50; gx <= 50; gx += 3.4) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.8, z = gz + (rnd() - 0.5) * 2.8, l = 0.5 + 0.3 * Math.sin(x * 0.13 + 1.2) * Math.sin(z * 0.17 + 0.4) + 0.2 * Math.sin(x * 0.07 - z * 0.11);
    if (!H.inFrame(x, z, 0.12, 4) || l < 0.18 || !free(x, z, 1.2) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
    placed.push([x, z]);
    if (l > 0.62 && placed.filter(([px, pz]) => Math.hypot(x - px, z - pz) < 6).length < 3) popup(...ginkgo(), { x, z, cross: true, sway: 0.6 });
    else if (rnd() < 0.55) hedge(x, z, { scale: between(0.9, 1.2) });
    else group(x, z, 3 + Math.floor(rnd() * 3), 0.9);
  }
  // big, blurred pieces across the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [[-1.0, 4.5, 1.9, 'tree'], [-0.4, 6.4, 1.6, 'hedge'], [0.95, 6.8, 2.0, 'tree'], [0.35, 7.6, 1.5, 'hedge']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    if (kind === 'hedge') hedge(p.x, p.z + dz, { scale: s }); else popup(...ginkgo(), { x: p.x, z: p.z + dz, cross: true, scale: s, sway: 0.5 });
  }
}

// ---- 6. a living world: ginkgo leaves, pigeons, cloud shadows, the cat, the cars on the road -------------------------
if (!flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 23, wind: [0.9, 0.4] });
  life.fallers({ count: 50, cut: 'leaf', colors: [C.ginkgo, C.ginkgoB, C.ginkgoC], size: [0.18, 0.28], land: 8 });
  life.flock({ size: 6, height: 3.2, colors: ['#b8b6b0', '#d9d4c8', '#8f8d88'] });
  life.cloudShadows({ count: 3 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, roam: 1.0 });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);
  life.reset(H.target);
  // the moving cars: they wait for the world to rise, then drive along the road and wrap round the sheet
  const SPAN = 100;
  H.onStep((t, dt) => {
    life.update(dt, H.target);
    for (const m of LIFE.movers) {
      const run = Math.max(0, t - 2.6) * 2.4 * m.dir;
      let x = m.x0 + run; x = ((x + SPAN / 2) % SPAN + SPAN) % SPAN - SPAN / 2;
      m.h.group.position.x = x; m.h.group.position.z = roadZ(x) + m.lane;
      m.h.group.rotation.y = roadYaw(x) + (m.dir < 0 ? Math.PI : 0);
    }
  });
  H.onRestart(() => life.reset(H.target));
}

H.start();
