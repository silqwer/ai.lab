// @ts-check
// A game: plan.json as a level that plays. `new-project --kind game` copies this file as main.js.
//
// ONE plan gives the picture and the collision. blockoutScene paints the plan's shapes, sky in bands, and returns the
// palette of the first frame (the lit ramps of every material: B.colors). planGrid turns the play plane's
// `cast: 'slab'` shapes (ground and ledges seen in section) into the 8 px collision grid, and the `ground` stage
// below paints exactly those tiles, so what looks solid is solid.
//   the level   a step one tile high becomes a slope (`slopes`): a walker holding one direction climbs it instead of
//               stopping dead. The world's two side walls stand INSIDE the grid (createTilemap `inset`): the grid's
//               own end stops the 8 px body, not the figure drawn round it, which the frame would cut. A taller step
//               is a wall the player jumps: make it one on purpose.
//   the ground  its cut face is painted as strata. Keep it to 12 % of the frame or less, or give it more than one
//               kind of layer: a tall face in one tone is the dead slab at the foot of the frame.
//   the hero    createPlatformer on that grid, drawn by createHero, starts at the plan's `start`; the camera
//               follows, so the FIRST VIEW is the frame round `start`: stage it like a still (the hero and the
//               subjects the brief names are in it).
//   the lamps   each lamp of the plan is a kit under ONE life manager (round.mjs reads __px.life). A lamp's body is
//               a plan shape with role 'light' at emissive 90–130; no bloom halo. A lamp set on a pane or an opening
//               that lies on a wall is SOFT at .3: its pool is the wall's glow, hard rings as a plain point light.
//   ?demo=1     an autopilot walks from start to the far end (every recorded game needs one). REPLACE its route.
//
//   node $S/scripts/node-run.mjs main.js --hold right --ticks 1800 --trace 60 --fields x,vx,state   # holding one way: account for every stop
//   node $S/scripts/shot.mjs index.html --out shots/first.png --view final,prelut,albedo,normal,light,occluder --step 60 --scale 2
//
// From here the plan stays the map and this file becomes the game: replace ART.stages entry by entry with bake
// stages of your own, and add every new ramp to the palette beside B.colors with its lit ramps (mixRamps).
import plan from './plan.json' with { type: 'json' };
import {
  createApp, STEP, setFrame, withUrlEnv, bakeScene, blockoutScene, planGrid, planShapeBox, Z, FACE_MIN_H,
  rampFrom, buildPalette, registerPalette, hexToLinear,
  shapeMask, shapeFn, formRelief, formPlane, patternOf, paintSurface,
  createTilemap, createMoverWorld, createPlatformer, createPilot, createVirtualInput, createCamera, createHero,
  createWind, createLife, createLamp, createCollider,
} from './engine/pixelcore.js';

const [W, H] = plan.size, S = setFrame(W, H), px = S.px;      // every default length follows the plan's frame

// ---- 1. The plan: its picture, its palette, its collision -----------------------------------------------------
const PLAY = (plan.planes.find((/** @type {any} */ p) => p.depth === 0 && p.name !== 'sky') ?? {}).name;
/** ground and ledges seen in section: the collision grid, painted by the `ground` stage @param {any} s */
const isSlab = (s) => s.plane === PLAY && s.material?.cast === 'slab' && s.figure !== true;
const B = blockoutScene(plan, { view: [W, H], figures: false });      // light, lamps, regions, start, the palette
const ART = blockoutScene({ ...plan, shapes: plan.shapes.filter((/** @type {any} */ s) => !isSlab(s)) }, { view: [W, H], figures: false });
const GRID = planGrid(plan, [W, H], { slopes: true });
const slab = plan.shapes.filter(isSlab).sort((/** @type {any} */ a, /** @type {any} */ b) => b.shape.box?.[2] * b.shape.box?.[3] - a.shape.box?.[2] * a.shape.box?.[3])[0];
/** the ground's ramp and body step: those of the plan's largest slab */
const GROUND = (slab && plan.palette.ramps[slab.material.ramp]) || [0x2b313c, 0x454d5a, 0x5f6878, 0x848e9d, 0xa9b3c2];
const GBODY = Math.min(GROUND.length - 2, Math.max(1, slab?.material.body ?? GROUND.length >> 1));

// PLACEHOLDER hero ramps, dark → light: REPLACE. A value plan even for a stand-in: dark legs, a light top, light skin,
// the darkest outline, one accent the scene behind does not hold, and hair darker than the skin in a hue of its own:
// a head in greys is lost against a grey sky, dark or light.
const SKIN = rampFrom([0x2c1810, 0x6e4030, 0xb07858, 0xdcaa84, 0xf6dcc0], 6);
const TOP = rampFrom([0x3a4250, 0x6c7684, 0xa4aeba, 0xdfe4ea], 6);
const LEGS = rampFrom([0x0e1016, 0x232832, 0x3c4452], 5);
const ACCENT = rampFrom([0x0e3a40, 0x1c8a8c, 0x6fe0c8], 5);
const HAIR = rampFrom([0x3a100a, 0x9a3418, 0xe0702c], 5);
// 등불 몸통(꺼짐 → 켜짐) 램프. fx 로 그리는 색도 팔레트에 있어야 스냅에서 엉뚱한 색이 되지 않는다.
const LANTERN = rampFrom([0x1c1418, 0x4a3030, 0x8a5a40, 0xffa040, 0xffd890], 6);
registerPalette('plan', buildPalette({ colors: B.colors, ramps: [SKIN, TOP, LEGS, ACCENT, HAIR, LANTERN] }));

// The plan's key, fill and sky, one haze step per plane. areas: where life.areas writes the lamps' spill.
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'plan', areas: [], bloom: { halo: 0 }, lights: { dither: 0.02 } }));

/** the plan's lamps as the checks read them (a light takes LINEAR rgb); soft at .3 on a pane or an opening on a wall */
const LIGHTS = B.lamps.map((l, i) => {
  const [w, h] = B.layerBox[l.layer], on = [0, 0];
  for (const s of /** @type {any[]} */ (plan.shapes)) {
    const b = B.layerOf[s.plane] === l.layer && !s.figure && planShapeBox(s.shape), u = b && l.x / w - b[0], v = b && l.y / h - b[1];
    if (b && u >= 0 && u <= b[2] && v >= 0 && v <= b[3]) on[/light|opening/.test(s.role) ? 0 : 1]++;
  }
  return { name: `lamp${i + 1}`, ...l, color: hexToLinear(l.color), kind: 'point', intensity: 1, ...(on[0] && on[1] ? { soft: true, intensity: 0.3 } : {}) };
});

/** The ground, from the grid's own tiles. @type {import('./engine/world/bake.js').StageDef} */
const ground = {
  name: 'ground', paint(ctx) {
    const P = ctx.layers.surface, s = /** @type {NonNullable<typeof ctx.surface>} */ (ctx.surface), seed = ctx.seed;
    const body = shapeMask(s.solid, s.w, s.h), crust = shapeFn(0, 0, s.w, s.h, (x, y) => (s.solid[y * s.w + x] && s.up[y * s.w + x] <= 2 ? 1 : 0));
    // STRATA: long courses laid along the ground on a relief body, so the cut face shows layers and takes the key on
    // its bumps. occ 255: the ground is what lamps must not shine through. Bumps under about 0.02 leave the form flat.
    paintSurface(P, body, formRelief({ surface: s, round: px(8), bumps: [[0.02 / S.k, S.len(9)], [0.06 / S.k, S.len(4)]], seed }),
      { ramp: GROUND, body: GBODY, pattern: patternOf('courses', { cell: [px(46), px(7)], seed: seed + 1 }), wear: 0.35, occ: 255, seed: seed + 1 }, { z: Z.SURFACE });
    // the top two px face UP: the lit edge the hero walks on
    paintSurface(P, crust, formPlane({ pitch: 60 }), { ramp: GROUND, body: GBODY + 1, occ: 255 }, { z: Z.SURFACE, ztest: false });
  },
};

// ---- 1b. 「등불지기 달리기」 규칙 (이 실습에서 손으로 쓴 부분) ------------------------------------------------
// 등불은 plan 의 arm 끝에 매달린다. 몸통은 fx 사각형(꺼짐: 어두운 종이, 켜짐: 주황)이고, 켜진 등불만 실제 빛
// (r.addLight)을 낸다. 빛은 엔진이 계산한다: 켜는 순간 부두·노점·주인공이 그 빛을 받는다.
const [SW, SH] = plan.scene;   // plan.json 의 scene 은 px (brief 의 [6, 1] 이 [1920, 180] 이 된다)
const LANTERNS = plan.shapes.filter((/** @type {any} */ s) => /^arm\d+$/.test(s.id)).map((/** @type {any} */ s) => {
  const [bx, by, bw, bh] = s.shape.box, x = Math.round((bx + bw) * SW) - 3, y = Math.round((by + bh) * SH) + 1;
  return { x, y, w: 7, h: 10 };
}).sort((a, b) => a.x - b.x);
const WARM = hexToLinear(0xffb060);
const RUN_JUMP = 26;   // 데모 자동 점프: 등불 x 보다 이만큼 앞에서 뛴다 (node-run 으로 맞춘 값)

// ---- 2. The hero ------------------------------------------------------------------------------------------------
// A face is judged from FACE_MIN_H px up and needs 8 px of skin round its eye: this rig has them 2 px above that
// height. A hero that would come out just under it is drawn AT it.
const AH = px(40),   // 손으로 고침: px(26) 은 320×180 에서 13 px 라 너무 작다
      HERO_H = AH >= 20 && AH < FACE_MIN_H + 2 ? FACE_MIN_H + 2 : AH;
/** the side walls stand half the hero's height inside the world: the figure (a stride wider than its body) stays whole in the frame */
const END = Math.ceil(HERO_H / 2);
const MAP = createTilemap(GRID, { inset: END });
const HERO = createHero({ H: HERO_H, skin: SKIN, top: TOP, legs: LEGS, hair: HAIR, brow: LEGS[0], outline: 0x0a0c11, head: 0.32, z: Z.HERO,
  name: 'hero', face: true, cloth: { joint: 'neck', ramp: ACCENT, n: 6 },
  ground: (x, y) => MAP.groundBelow(x, y - 2, H) });
const IDLE = createVirtualInput(['left', 'right', 'up', 'down', 'jump']);   // what a replay with nobody at the keys reads
/** 원버튼: 오른쪽은 늘 누른 채, 점프만 플레이어(키보드·포인터)나 데모가 정한다 */
const PAD = createVirtualInput(['left', 'right', 'up', 'down', 'jump']);
/** 페이지가 켜고 끄는 버튼 상태 (스페이스·위·엔터·W, 화면 누르기) */
export const BUTTON = { down: false };
/** @param {string} type @param {any} detail */
const tell = (type, detail) => globalThis.dispatchEvent?.(new CustomEvent(type, { detail }));

/** the first standing place at or after column x: [x, y of the ground's top] @param {number} x */
function standAt(x) {
  for (let e = (END >> 3) + 1, tx = Math.max(e, Math.min(GRID.w - 1 - e, x >> 3)); tx < GRID.w - e; tx++)
    for (let ty = 1; ty < GRID.h; ty++) if (GRID.kinds[ty * GRID.w + tx] === 1 && GRID.kinds[(ty - 1) * GRID.w + tx] === 0) return [tx * 8 + 4, ty * 8];
  return [x, GRID.pxH - 8];
}

/** 데모(?demo=1) 자동 점프: 앞에 구멍이 있거나, 아직 안 켠 등불이 RUN_JUMP px 앞에 있으면 뛴다 @param {any} sim */
function demoJump(sim) {
  const A = sim.ctl.anim;
  if (!A.grounded) return A.vy < 0;   // 오르는 동안은 누르고 있어 끝까지 뛴다
  const ahead = Math.round(A.x) + 10, tx = ahead >> 3, ty = (Math.round(A.y) >> 3);
  const hole = tx < GRID.w && GRID.kinds[ty * GRID.w + tx] !== 1;
  const lamp = LANTERNS.some((L, i) => !sim.lit[i] && L.x - A.x <= RUN_JUMP && L.x - A.x > RUN_JUMP - 6);
  return hole || lamp;
}

/**
 * The running game, built fresh on every reset (same seed = the same run again).
 * @param {any} app
 */
function createSim(app) {
  const seed = app.seed, demo = !!app.param('demo', false), [sx, sy] = standAt(B.start[0]), goal = GRID.pxW - px(40);
  const cam = createCamera({ viewW: W, viewH: H, seed });
  const sim = {
    cam, goal, done: false, stuck: 0,
    mode: demo ? 'run' : 'ready', lit: LANTERNS.map(() => false), falls: 0, ticks: 0, check: sx, flash: LANTERNS.map(() => 0),
    world: /** @type {any} */ (null), ctl: /** @type {any} */ (null), pilot: /** @type {any} */ (null),
    life: /** @type {any} */ (null), wind: /** @type {any} */ (null),
    reset() {
      sim.world = createMoverWorld(MAP);
      sim.ctl = createPlatformer(sim.world, sx - 4, sy - 16, { onEvent: (/** @type {string} */ type, /** @type {any} */ e) => app.events.emit(type, e) });
      // the route: walk to the far end (gaps and low walls are jumped). REPLACE with the level's own steps
      sim.pilot = createPilot(sim.ctl, [{ to: goal }], { onEvent: (/** @type {string} */ type) => { if (type === 'stuck') sim.stuck++; } });
      sim.done = false; sim.stuck = 0;
      sim.mode = demo ? 'run' : 'ready'; sim.lit = LANTERNS.map(() => false); sim.falls = 0; sim.ticks = 0; sim.check = sx; sim.flash = LANTERNS.map(() => 0);
      PAD.releaseAll(); PAD.update();
      HERO.reset(sim.ctl.anim.x, sim.ctl.anim.y, 1);
      // ONE wind and ONE manager for everything alive: add blades, hangers, critters, weather here (life.add)
      sim.wind = createWind({ x: S.len(10), gust: S.len(16), seed });
      ENV.areas.length = 0;
      sim.life = createLife({ wind: sim.wind, events: app.events, collider: createCollider({ tilemap: MAP }), view: [W, H], seed, layers: B.stack });
      for (const [i, l] of B.lamps.entries()) {   // (이 레벨엔 plan 램프가 없다: 빛은 켜진 등불이 낸다)
        const plane = B.stack.planes.find((p) => p.name === l.layer);   // a lamp behind the play plane lives in that layer's px
        const { name, color, intensity, soft } = LIGHTS[i];
        sim.life.add(createLamp({ x: l.x, y: l.y, color, intensity, soft, radius: l.radius, model: 'steady', important: i === 0, name, ...(plane ? { plane } : {}) }));
      }
      cam.setScene({ pxW: GRID.pxW, pxH: GRID.pxH });
      cam.snap(sim.ctl.body);                                  // the first view: the frame round the start
    },
    /** One fixed tick. @param {number} dt @param {any} input the keys, or the autopilot's */
    step(dt, input) {
      const { world, ctl, life, wind } = sim;
      world.update(dt);
      // 원버튼 입력: 준비 화면에선 누르면 출발, 달리는 중엔 점프, 끝나면 멈춤
      const press = demo ? demoJump(sim) : BUTTON.down || input.down('jump');
      // 준비 화면: 버튼(또는 오른쪽 키: 스킬의 walks-through 검사가 오른쪽을 누른 채 걷는다)으로 출발
      if (sim.mode === 'ready' && (press || input.down('right')) && !demo) { sim.mode = 'run'; tell('lamp:start', {}); }
      PAD.set('right', sim.mode === 'run').set('jump', sim.mode === 'run' && press).update();
      ctl.update(dt, PAD);
      if (sim.mode === 'run') sim.ticks++;
      if (ctl.body.y > GRID.pxH + px(20)) {   // 운하에 빠짐: 마지막으로 켠 등불(없으면 출발점)로
        const [cx, cy] = standAt(sim.check);
        ctl.body.x = cx - 4; ctl.body.y = cy - 16; ctl.body.vx = 0; ctl.body.vy = 0;
        sim.falls++; tell('lamp:fall', { falls: sim.falls });
      }
      // 등불에 머리(그려진 피겨의 높이)가 닿으면 켜진다
      const A = ctl.anim, hx0 = A.x - 4, hx1 = A.x + 4, hy0 = A.y - HERO_H, hy1 = A.y;
      LANTERNS.forEach((L, i) => {
        if (sim.flash[i] > 0) sim.flash[i]--;
        if (sim.lit[i] || hx1 < L.x - 2 || hx0 > L.x + L.w + 2 || hy0 > L.y + L.h || hy1 < L.y) return;
        sim.lit[i] = true; sim.flash[i] = 24; sim.check = L.x;
        tell('lamp:lit', { lit: sim.lit.filter(Boolean).length, total: LANTERNS.length });
      });
      if (sim.mode === 'run' && ctl.anim.x >= goal) {
        sim.mode = 'end'; sim.done = true;
        tell('lamp:end', { lit: sim.lit.filter(Boolean).length, total: LANTERNS.length, falls: sim.falls, seconds: +(sim.ticks * dt).toFixed(1) });
      }
      HERO.update(dt, ctl.anim, wind.sample);                  // the figure reads the controller; it never moves it
      life.actor(ctl.body, ctl.anim.vx, ctl.anim.vy);          // the hero parts and bumps things this tick
      life.update(dt, cam);
      cam.update(dt, ctl.body);
    },
  };
  sim.reset();
  return sim;
}

// ---- 3. The scene and the app -----------------------------------------------------------------------------------
/** the life counts of the running scene (round.mjs reads __px.life) */
let lifeStats = () => /** @type {any} */ (null);

/** @param {any} app */
function level(app) {
  const baked = bakeScene({ grid: GRID, layers: B.stack.layers, stages: [ground, ...ART.stages], view: [W, H], size: B.size, seed: B.seed });
  const sim = createSim(app);
  lifeStats = () => sim.life.stats;
  // 페이지의 '다시 하기' 버튼: 같은 시드로 처음부터 (BUTTON 은 페이지가 누름 상태를 넣는다)
  /** @type {any} */ (globalThis).__lamp = { button: BUTTON, restart() { sim.reset(); BUTTON.down = false; tell('lamp:reset', {}); }, state: () => ({ mode: sim.mode, lit: sim.lit.filter(Boolean).length, total: LANTERNS.length, falls: sim.falls, seconds: +(sim.ticks * STEP).toFixed(1) }) };
  return {
    camera: sim.cam,
    enter() {
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('plan');
      app.setLayers(baked);                                    // the whole result: per-stage bake times in node-run.mjs
    },
    update(/** @type {number} */ dt) { sim.step(dt, app.input); },
    time(/** @type {number} */ t) {                             // a still or a clip: the state at scene time t, replayed
      sim.reset();
      for (let i = 0, n = Math.round(t / STEP); i < n; i++) sim.step(STEP, IDLE);
    },
    render(/** @type {any} */ r) {
      sim.life.draw(r.batch, 0, r.camera);                     // kits behind the hero
      HERO.draw(r);
      sim.life.draw(r.batch, 1);                               // kits in front
      sim.life.drawFx(r.fx);
      sim.life.lights(r);                                      // the lamps (the nearest ten lit a frame)
      // 등불: 줄·몸통·뚜껑을 fx 로, 켜진 것만 진짜 빛을 낸다 (켜는 순간 잠깐 더 밝게)
      r.fx.style({ lit: false });
      LANTERNS.forEach((L, i) => {
        const on = sim.lit[i], f = sim.flash[i];
        r.fx.rect(L.x + 3, L.y - 2, 1, 2, LANTERN[0], 1);
        r.fx.rect(L.x, L.y, L.w, L.h, on ? LANTERN[3] : LANTERN[1], 1);
        r.fx.rect(L.x + 1, L.y + 1, L.w - 2, 2, on ? LANTERN[4] : LANTERN[2], 1);
        r.fx.rect(L.x + 1, L.y - 1, L.w - 2, 1, LANTERN[0], 1);
        r.fx.rect(L.x + 1, L.y + L.h, L.w - 2, 1, LANTERN[0], 1);
        if (on) r.addLight({ name: `lantern${i + 1}`, x: L.x + 3, y: L.y + 5, color: WARM, kind: 'point', radius: px(150), intensity: 1.6 + (f > 0 ? 0.05 * f : 0) });
        if (f > 0) r.fx.star(L.x + 3, L.y + 5, 3 + (f >> 3), LANTERN[4], f / 24, 1);
      });
      sim.life.areas(ENV);                                     // their spill on the planes behind
    },
    // __px.state() merges inspect(): what node-run.mjs --trace prints and what a test asserts
    inspect() {
      const A = sim.ctl.anim;
      return { x: Math.round(A.x), y: Math.round(A.y), vx: Math.round(A.vx), vy: Math.round(A.vy), grounded: !!A.grounded, state: A.state, pose: HERO.states.state,
        camX: Math.round(sim.cam.x), goal: sim.goal, mode: sim.mode, lit: sim.lit.filter(Boolean).length, falls: sim.falls, inset: END, done: sim.done, stuck: sim.stuck, warnings: [...B.warnings, ...sim.life.warnings], lamps: B.lamps.length, regions: B.regions.length, life: { ...sim.life.stats } };
    },
    // role 'hero' turns the face test of the lit-frame check on; state: the checks over a clip are per state
    boxes() { const A = sim.ctl.anim; return [{ name: 'hero', role: 'hero', state: HERO.states.state, x: A.x - px(8), y: A.y - HERO_H - 2, w: px(16), h: HERO_H + 2 }]; },
  };
}

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({ canvas, width: W, height: H, seed: B.seed, scenes: { level }, initial: 'level',
  input: { preset: 'platformer' }, rendererOptions: { depth: B.stack.depth }, audio: { manifest: {}, storageKey: 'game.audio' } });
const page = /** @type {any} */ (globalThis).__px;
if (page) { page.life = () => lifeStats(); page.lights = () => LIGHTS; }   // the kits and the lights, for the checks
app.start();
canvas.focus();
