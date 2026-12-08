// @ts-check
// 「반딧불 파수꾼」: 탑다운 서바이버류(뱀서라이크) 시안. Pixelcore 게임 페이지(assets/pages/game.js)에서 출발했다.
//
// 그림은 plan.json(풀밭·흙길·연못·바위·그루터기·숲 가장자리, 가운데 석등) 하나에서 굽는다. 그 위에서 도는 것은
// 전부 이 파일의 규칙이다.
//   주인공    createHero(측면 바이패드)를 탑다운 바닥 위에서 걷게 한다. 이동만 하고, 공격은 자동이다.
//   등불      주인공이 든 등불이 이 밤의 주된 빛이다(r.addLight 'point'). 바위·그루터기는 그 빛을 가려 그림자를
//             드리운다. 빛 반경도 업그레이드 항목이다.
//   그림자들  적은 r.batch(조명을 받는 G-buffer)로 그린다. 어둠 속에선 몸이 거의 안 보이고 눈(fx, lit:false)만 빛나다가
//             등불 빛에 들어와야 몸이 드러난다.
//   무기      불씨 화살(가장 가까운 적), 반딧불(주위를 돈다), 빛 파동(주기적 링). 레벨업마다 셋 중 하나를 고른다.
//   승리      3분을 버티면 새벽. HP 가 0 이면 끝.
//   ?demo=1   자동 조종: 적을 피하고 불씨를 주우며, 레벨업은 우선순위 목록에서 고른다.
import plan from './plan.json' with { type: 'json' };
import {
  createApp, STEP, setFrame, withUrlEnv, bakeScene, blockoutScene, planShapeBox, Z, FACE_MIN_H,
  rampFrom, buildPalette, registerPalette, hexToLinear,
  createCamera, createHero, createWind, createLife, createLamp,
} from './engine/pixelcore.js';

const [W, H] = plan.size, S = setFrame(W, H), px = S.px;
const [SW, SH] = plan.scene;   // 960×540 px: 3×3 화면

// ---- 1. 그림: plan 을 굽고, 팔레트에 게임이 그리는 색을 더한다 ---------------------------------------------
const B = blockoutScene(plan, { view: [W, H], figures: false });
const SKIN = rampFrom([0x2c1810, 0x6e4030, 0xb07858, 0xdcaa84, 0xf6dcc0], 6);
const COAT = rampFrom([0x14203a, 0x24406a, 0x3c6aa0, 0x74a0d0], 6);   // 남색 외투: 풀밭의 초록과 갈린다
const LEGS = rampFrom([0x0e1016, 0x232832, 0x3c4452], 5);
const SCARF = rampFrom([0x4a1410, 0x9a2c1c, 0xe06030], 5);
const HAIR = rampFrom([0x1a0e0a, 0x3a2216, 0x6a4028], 5);
const SHADE = rampFrom([0x08060e, 0x1a1428, 0x342848, 0x56446e, 0x86709c], 6);   // 그림자 적의 몸
const EYE = rampFrom([0x2a5a6a, 0x6ad0e0, 0xd8fcff], 4);
const FIRE = rampFrom([0x5a1a08, 0xb84a14, 0xff8a2a, 0xffc860, 0xfff0c0], 6);
const FLY = rampFrom([0x2a4a10, 0x7ab828, 0xd0f060, 0xf8ffc8], 5);
const HURT = rampFrom([0x400810, 0xc02030, 0xff6a6a], 4);
registerPalette('plan', buildPalette({ colors: B.colors, ramps: [SKIN, COAT, LEGS, SCARF, HAIR, SHADE, EYE, FIRE, FLY, HURT] }));
const ENV = withUrlEnv(B.stack.apply({ ...B.env, palette: 'plan', areas: [], bloom: { halo: 0 }, lights: { dither: 0.02 } }));
const LIGHTS = B.lamps.map((l, i) => ({ name: `stonelamp${i + 1}`, ...l, color: hexToLinear(l.color), kind: 'point', intensity: 1 }));
const WARM = hexToLinear(0xffb060), FIRE_LIN = hexToLinear(0xff9a40);

// 움직일 수 있는 땅: 숲 가장자리 안쪽. 바위·그루터기·석등은 주인공이 비켜 가는 원이다(그림자 적은 그냥 넘는다).
const ARENA = { x0: Math.round(0.05 * SW), y0: Math.round(0.07 * SH), x1: Math.round(0.95 * SW), y1: Math.round(0.94 * SH) };
const ROCKS = plan.shapes.filter((/** @type {any} */ s) => /^(rock|stump|stonelamp)/.test(s.id)).map((/** @type {any} */ s) => {
  const [bx, by, bw, bh] = planShapeBox(s.shape);
  return { x: (bx + bw / 2) * SW, y: (by + bh / 2) * SH, r: Math.max(bw * SW, bh * SH) / 2 };
});

// ---- 2. 규칙의 숫자 ------------------------------------------------------------------------------------------
const WIN_AT = 180;          // 초: 새벽
const BOSS_AT = 150;
const MAX_FOES = 140;
const WAVES = [60, 95, 125, 165];   // 초: 포위 웨이브
/** 적 종류: r 충돌 반경, hp, 속도(px/s), 접촉 피해, 떨군 불씨 */
const KINDS = {
  moth: { r: 4, hp: 3, speed: 34, dmg: 6, xp: 1 },
  blob: { r: 6, hp: 11, speed: 19, dmg: 10, xp: 3 },
  boss: { r: 14, hp: 320, speed: 23, dmg: 22, xp: 25 },
};
/** 업그레이드: id, 이름, 최대 레벨, 레벨별 설명 */
export const UPGRADES = [
  { id: 'boltCount', name: '불씨 화살 +1', max: 4, desc: '화살을 한 발 더 쏜다' },
  { id: 'boltDmg', name: '뜨거운 불씨', max: 5, desc: '화살 피해 +40%' },
  { id: 'boltRate', name: '빠른 손', max: 5, desc: '화살 재장전 -15%' },
  { id: 'fly', name: '반딧불', max: 5, desc: '주위를 도는 반딧불 +1' },
  { id: 'pulse', name: '빛 파동', max: 4, desc: '주기적으로 빛의 고리가 퍼진다' },
  { id: 'light', name: '등불 키우기', max: 4, desc: '빛 반경 +15%, 불씨 끌어오기 +30%' },
  { id: 'speed', name: '가벼운 발', max: 3, desc: '이동 속도 +12%' },
  { id: 'heart', name: '따뜻한 차', max: 3, desc: '최대 HP +20, 모두 회복' },
];
const DEMO_PICK = ['fly', 'boltCount', 'pulse', 'boltDmg', 'boltRate', 'heart', 'speed', 'light'];

/** 시드 고정 난수 (Math.random 금지) @param {number} seed */
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** @param {string} type @param {any} [detail] */
const tell = (type, detail = {}) => globalThis.dispatchEvent?.(new CustomEvent(type, { detail }));

// ---- 3. 주인공 ---------------------------------------------------------------------------------------------------
const AH = px(40), HERO_H = AH >= 20 && AH < FACE_MIN_H + 2 ? FACE_MIN_H + 2 : AH;
const HERO = createHero({ H: HERO_H, skin: SKIN, top: COAT, legs: LEGS, hair: HAIR, brow: LEGS[0], outline: 0x0a0c11, head: 0.32, z: Z.HERO,
  name: 'hero', face: true, cloth: { joint: 'neck', ramp: SCARF, n: 6 } });

/** 페이지(터치 조이스틱)가 쓰는 이동 벡터, 레벨업 선택 */
export const PAD = { x: 0, y: 0, start: false };

/** @param {any} app */
function createSim(app) {
  const demo = !!app.param('demo', false), cam = createCamera({ viewW: W, viewH: H, seed: app.seed });
  const [sx, sy] = [B.start[0], B.start[1] + 18];
  /** @type {any} */
  const sim = {
    cam, demo, mode: 'ready', ticks: 0, rand: rng(app.seed),
    P: { x: sx, y: sy, vx: 0, vy: 0, facing: 1, hp: 100, maxHp: 100, inv: 0, hurt: 0 },
    anim: { x: sx, y: sy, vx: 0, vy: 0, grounded: true, facing: 1, state: 'idle' },
    lv: { level: 1, xp: 0, next: 5 }, up: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])),
    foes: /** @type {any[]} */ ([]), bolts: /** @type {any[]} */ ([]), embers: /** @type {any[]} */ ([]), puffs: /** @type {any[]} */ ([]),
    rings: /** @type {any[]} */ ([]), choices: /** @type {any[]} */ ([]), kills: 0, spawnAcc: 0, boltCd: 0.5, pulseCd: 2, bossOut: false, flyAng: 0, lastWave: 0,
    life: /** @type {any} */ (null), wind: /** @type {any} */ (null),
    reset() {
      sim.mode = demo ? 'play' : 'ready'; sim.ticks = 0; sim.rand = rng(app.seed);
      Object.assign(sim.P, { x: sx, y: sy, vx: 0, vy: 0, facing: 1, hp: 100, maxHp: 100, inv: 0, hurt: 0 });
      Object.assign(sim.anim, { x: sx, y: sy, vx: 0, vy: 0, facing: 1, state: 'idle' });
      sim.lv = { level: 1, xp: 0, next: 5 }; sim.up = Object.fromEntries(UPGRADES.map((u) => [u.id, 0]));
      sim.foes = []; sim.bolts = []; sim.embers = []; sim.puffs = []; sim.rings = []; sim.choices = [];
      sim.kills = 0; sim.spawnAcc = 0; sim.boltCd = 0.5; sim.pulseCd = 2; sim.bossOut = false; sim.flyAng = 0; sim.lastWave = 0;
      PAD.x = 0; PAD.y = 0; PAD.start = false;
      HERO.reset(sx, sy, 1);
      sim.wind = createWind({ x: S.len(6), gust: S.len(10), seed: app.seed });
      ENV.areas.length = 0;
      sim.life = createLife({ wind: sim.wind, events: app.events, view: [W, H], seed: app.seed, layers: B.stack });
      for (const [i, l] of B.lamps.entries()) {
        const { name, color, intensity } = LIGHTS[i];
        sim.life.add(createLamp({ x: l.x, y: l.y, color, intensity, radius: l.radius, model: 'steady', name }));
      }
      cam.setScene({ pxW: SW, pxH: SH });
      cam.snap(sim.body());
    },
    body() { return { x: sim.P.x - 4, y: sim.P.y - 16, w: 8, h: 16 }; },
    // ---- 수치 (업그레이드 반영) ----
    lightR() { return 92 * (1 + 0.15 * sim.up.light); },
    magnet() { return 36 * (1 + 0.3 * sim.up.light); },
    speed() { return 56 * (1 + 0.12 * sim.up.speed); },
    /** @param {number} dt @param {any} input */
    step(dt, input) {
      const { P } = sim;
      sim.life.update(dt, cam);
      if (sim.mode === 'ready') {
        if (PAD.start || input.axisX() || input.axisY() || PAD.x || PAD.y) { sim.mode = 'play'; tell('warden:start'); }
        sim.anim.vx = 0; HERO.update(dt, sim.anim, sim.wind.sample); cam.update(dt, sim.body());
        return;
      }
      if (sim.mode !== 'play') { sim.anim.vx = 0; HERO.update(dt, sim.anim, sim.wind.sample); return; }   // 레벨업 선택·끝: 세상이 멈춘다
      sim.ticks++;
      const t = sim.ticks * dt, R = sim.rand;
      // -- 이동 --
      let mx = 0, my = 0;
      if (demo) [mx, my] = demoSteer(sim);
      else { mx = input.axisX() + PAD.x; my = input.axisY() + PAD.y; }
      const len = Math.hypot(mx, my);
      if (len > 1) { mx /= len; my /= len; }
      const sp = sim.speed();
      P.x += mx * sp * dt; P.y += my * sp * dt;
      for (const k of ROCKS) {   // 바위·그루터기·석등은 비켜 간다
        const dx = P.x - k.x, dy = P.y - k.y, d = Math.hypot(dx, dy), m = k.r + 4;
        if (d < m && d > 0.01) { P.x = k.x + dx / d * m; P.y = k.y + dy / d * m; }
      }
      P.x = Math.max(ARENA.x0, Math.min(ARENA.x1, P.x)); P.y = Math.max(ARENA.y0 + HERO_H, Math.min(ARENA.y1, P.y));
      if (Math.abs(mx) > 0.15) P.facing = Math.sign(mx);
      const moving = Math.hypot(mx, my) > 0.1;
      Object.assign(sim.anim, { x: P.x, y: P.y, vx: moving ? P.facing * sp * Math.min(1, Math.hypot(mx, my)) : 0, facing: P.facing, state: moving ? 'run' : 'idle' });
      // -- 적 등장: 시간이 갈수록 촘촘하게, 40초부터 먹물 덩이, 150초에 큰 그림자 --
      sim.spawnAcc += dt * (0.7 + t / 45 + (t / 100) ** 2);
      while (sim.spawnAcc >= 1 && sim.foes.length < MAX_FOES) {
        sim.spawnAcc -= 1;
        spawn(sim, t >= 40 && R() < Math.min(0.35, (t - 40) / 300) ? 'blob' : 'moth', t);
      }
      if (sim.spawnAcc > 1) sim.spawnAcc = 1;
      const wave = WAVES.find((w) => w > sim.lastWave && t >= w);   // 포위 웨이브: 나방이 둥글게 에워싼다
      if (wave) { sim.lastWave = wave; for (let i = 0; i < 16; i++) ring(sim, i / 16 * Math.PI * 2, t); tell('warden:wave'); }
      if (t >= BOSS_AT && !sim.bossOut) { sim.bossOut = true; spawn(sim, 'boss', t); tell('warden:boss'); }
      // -- 적: 주인공 쪽으로, 서로 살짝 밀어낸다 --
      for (const f of sim.foes) {
        const dx = P.x - f.x, dy = (P.y - 8) - f.y, d = Math.hypot(dx, dy) || 1, K = KINDS[f.kind];
        const sp = K.speed * (1 + sim.ticks * STEP / 360); f.vx = dx / d * sp; f.vy = dy / d * sp;
        if (f.kb > 0) { f.vx += f.kx * f.kb; f.vy += f.ky * f.kb; f.kb = Math.max(0, f.kb - 600 * dt); }
        f.x += f.vx * dt; f.y += f.vy * dt; f.age++;
        if (f.flash > 0) f.flash--;
        if (f.hitCd > 0) f.hitCd--;
      }
      separate(sim.foes);
      // -- 접촉 피해 --
      if (P.inv > 0) P.inv--;
      if (P.hurt > 0) P.hurt--;
      for (const f of sim.foes) {
        const K = KINDS[f.kind];
        if (P.inv === 0 && Math.abs(f.x - P.x) < K.r + 4 && Math.abs(f.y - (P.y - 8)) < K.r + 9) {
          P.hp -= K.dmg; P.inv = 30; P.hurt = 12; tell('warden:hurt', { hp: P.hp });
          if (P.hp <= 0) { P.hp = 0; sim.mode = 'dead'; tell('warden:end', sim.result(false)); return; }
        }
      }
      // -- 무기 1: 불씨 화살 (가장 가까운 적부터) --
      sim.boltCd -= dt;
      if (sim.boltCd <= 0) {
        const n = 1 + sim.up.boltCount, near = nearest(sim, 170, n);
        if (near.length) {
          sim.boltCd = 0.62 * Math.pow(0.85, sim.up.boltRate);
          near.forEach((f, i) => {
            const ox = P.x + P.facing * 4, oy = P.y - HERO_H * 0.55, dx = f.x - ox, dy = f.y - oy, d = Math.hypot(dx, dy) || 1, s = 170;
            sim.bolts.push({ x: ox, y: oy, vx: dx / d * s, vy: dy / d * s, life: 70, dmg: 3 * (1 + 0.4 * sim.up.boltDmg), id: i });
          });
        } else sim.boltCd = 0.1;
      }
      for (const b of sim.bolts) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life--;
        for (const f of sim.foes) {
          if (f.hp <= 0 || Math.abs(f.x - b.x) > KINDS[f.kind].r + 2 || Math.abs(f.y - b.y) > KINDS[f.kind].r + 2) continue;
          hit(sim, f, b.dmg, b.vx, b.vy, 90); b.life = 0; break;
        }
      }
      sim.bolts = sim.bolts.filter((b) => b.life > 0);
      // -- 무기 2: 반딧불 (주위를 돈다) --
      const nFly = sim.up.fly ? sim.up.fly + 1 : 0;
      sim.flyAng += dt * 2.6;
      for (let i = 0; i < nFly; i++) {
        const a = sim.flyAng + i * Math.PI * 2 / nFly, fx = P.x + Math.cos(a) * 26, fy = P.y - 10 + Math.sin(a) * 18;
        for (const f of sim.foes) {
          if (f.hp <= 0 || f.hitCd > 0 || Math.abs(f.x - fx) > KINDS[f.kind].r + 4 || Math.abs(f.y - fy) > KINDS[f.kind].r + 4) continue;
          f.hitCd = 20; hit(sim, f, 2.2 + 0.5 * sim.up.fly, f.x - P.x, f.y - P.y, 70);
        }
      }
      // -- 무기 3: 빛 파동 --
      if (sim.up.pulse) {
        sim.pulseCd -= dt;
        if (sim.pulseCd <= 0) { sim.pulseCd = 3.4 - 0.4 * sim.up.pulse; sim.rings.push({ x: P.x, y: P.y - 8, r: 6, max: 46 + 10 * sim.up.pulse, hitIds: new Set() }); }
      }
      for (const g of sim.rings) {
        g.r += 120 * dt;
        for (const f of sim.foes) {
          if (f.hp <= 0 || g.hitIds.has(f)) continue;
          const d = Math.hypot(f.x - g.x, f.y - g.y);
          if (Math.abs(d - g.r) < 6) { g.hitIds.add(f); hit(sim, f, 4 + 2 * sim.up.pulse, f.x - g.x, f.y - g.y, 220); }
        }
      }
      sim.rings = sim.rings.filter((g) => g.r < g.max);
      // -- 쓰러진 적: 불씨를 떨군다 --
      for (const f of sim.foes) if (f.hp <= 0) {
        sim.kills++;
        const K = KINDS[f.kind];
        for (let i = 0; i < (f.kind === 'boss' ? 8 : 1); i++) sim.embers.push({ x: f.x + (R() - 0.5) * (f.kind === 'boss' ? 30 : 0), y: f.y + (R() - 0.5) * (f.kind === 'boss' ? 30 : 0), v: f.kind === 'boss' ? K.xp / 8 : K.xp, pull: false, age: 0 });
        sim.puffs.push({ x: f.x, y: f.y, r: K.r, life: 18 });
      }
      sim.foes = sim.foes.filter((f) => f.hp > 0);
      for (const p of sim.puffs) p.life--;
      sim.puffs = sim.puffs.filter((p) => p.life > 0);
      // -- 불씨 줍기 --
      const mg = sim.magnet();
      for (const e of sim.embers) {
        e.age++;
        const dx = P.x - e.x, dy = (P.y - 8) - e.y, d = Math.hypot(dx, dy);
        if (d < mg) e.pull = true;
        if (e.pull) { const s = 140 * dt; e.x += dx / (d || 1) * Math.min(d, s); e.y += dy / (d || 1) * Math.min(d, s); }
        if (d < 6) { sim.lv.xp += e.v; e.v = -1; }
      }
      sim.embers = sim.embers.filter((e) => e.v >= 0);
      if (sim.lv.xp >= sim.lv.next) levelUp(sim);
      // -- 새벽 --
      if (t >= WIN_AT && sim.mode === 'play') { sim.mode = 'win'; tell('warden:end', sim.result(true)); }
      HERO.update(dt, sim.anim, sim.wind.sample);
      cam.update(dt, sim.body());
    },
    /** @param {boolean} win */
    result(win) { return { win, seconds: +(sim.ticks * STEP).toFixed(1), level: sim.lv.level, kills: sim.kills }; },
    /** @param {number} i */
    choose(i) {
      const c = sim.choices[i];
      if (sim.mode !== 'levelup' || !c) return;
      sim.up[c.id]++;
      if (c.id === 'heart') { sim.P.maxHp += 20; sim.P.hp = sim.P.maxHp; }
      sim.choices = []; sim.mode = 'play'; tell('warden:chosen', { id: c.id });
      if (sim.lv.xp >= sim.lv.next) levelUp(sim);
    },
  };
  sim.reset();
  return sim;
}

/** @param {any} sim @param {'moth' | 'blob' | 'boss'} kind @param {number} t */
function spawn(sim, kind, t) {
  const R = sim.rand, a = R() * Math.PI * 2, d = kind === 'boss' ? 200 : 190 + R() * 30;
  const x = Math.max(ARENA.x0, Math.min(ARENA.x1, sim.P.x + Math.cos(a) * d)), y = Math.max(ARENA.y0, Math.min(ARENA.y1, sim.P.y - 8 + Math.sin(a) * d * 0.75));
  const K = KINDS[kind], hp = K.hp * (kind === 'boss' ? 1 : 1 + t / 75);
  sim.foes.push({ kind, x, y, vx: 0, vy: 0, hp, maxHp: hp, flash: 0, hitCd: 0, kb: 0, kx: 0, ky: 0, age: Math.floor(R() * 60), seed: Math.floor(R() * 1000) });
}

/** 포위 웨이브의 나방 한 마리 @param {any} sim @param {number} a @param {number} t */
function ring(sim, a, t) {
  const x = Math.max(ARENA.x0, Math.min(ARENA.x1, sim.P.x + Math.cos(a) * 165)), y = Math.max(ARENA.y0, Math.min(ARENA.y1, sim.P.y - 8 + Math.sin(a) * 110));
  const hp = KINDS.moth.hp * (1 + t / 75);
  sim.foes.push({ kind: 'moth', x, y, vx: 0, vy: 0, hp, maxHp: hp, flash: 0, hitCd: 0, kb: 0, kx: 0, ky: 0, age: Math.floor(sim.rand() * 60), seed: Math.floor(sim.rand() * 1000) });
}

/** @param {any} sim @param {number} range @param {number} n */
function nearest(sim, range, n) {
  const { P } = sim;
  return sim.foes.map((f) => ({ f, d: Math.hypot(f.x - P.x, f.y - (P.y - 8)) })).filter((o) => o.d < range).sort((a, b) => a.d - b.d).slice(0, n).map((o) => o.f);
}

/** @param {any} sim @param {any} f @param {number} dmg @param {number} dx @param {number} dy @param {number} kb */
function hit(sim, f, dmg, dx, dy, kb) {
  f.hp -= dmg; f.flash = 5;
  const d = Math.hypot(dx, dy) || 1;
  if (f.kind !== 'boss') { f.kx = dx / d; f.ky = dy / d; f.kb = kb; }
}

/** 적끼리 겹치지 않게 (격자 없이도 150 마리면 가볍다) @param {any[]} foes */
function separate(foes) {
  for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) {
    const a = foes[i], b = foes[j], m = KINDS[a.kind].r + KINDS[b.kind].r, dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) >= m || Math.abs(dy) >= m) continue;
    const d = Math.hypot(dx, dy) || 0.01, push = (m - d) / 2;
    if (push <= 0) continue;
    const ux = dx / d, uy = dy / d, wa = a.kind === 'boss' ? 0 : 1, wb = b.kind === 'boss' ? 0 : 1;
    a.x -= ux * push * wa; a.y -= uy * push * wa; b.x += ux * push * wb; b.y += uy * push * wb;
  }
}

/** @param {any} sim */
function levelUp(sim) {
  sim.lv.xp -= sim.lv.next; sim.lv.level++; sim.lv.next = Math.round(4 + sim.lv.level * 3.6);
  const open = UPGRADES.filter((u) => sim.up[u.id] < u.max), R = sim.rand, pick = [];
  while (open.length && pick.length < 3) pick.push(open.splice(Math.floor(R() * open.length), 1)[0]);
  sim.choices = pick.map((u) => ({ id: u.id, name: u.name, desc: u.desc, level: sim.up[u.id] + 1, max: u.max }));
  if (!sim.choices.length) return;
  sim.mode = 'levelup';
  if (sim.demo) { const best = DEMO_PICK.find((id) => sim.choices.some((c) => c.id === id)); sim.choose(sim.choices.findIndex((c) => c.id === best)); return; }
  tell('warden:levelup', { level: sim.lv.level, choices: sim.choices });
}

/** 데모 자동 조종: 가까운 적에게서 멀어지고, 불씨 쪽으로, 벽과 바위에서 떨어진다 @param {any} sim @returns {[number, number]} */
function demoSteer(sim) {
  const { P } = sim;
  let x = 0, y = 0;
  for (const f of sim.foes) {
    const dx = P.x - f.x, dy = (P.y - 8) - f.y, d2 = dx * dx + dy * dy;
    if (d2 < 80 * 80) { const w = (f.kind === 'boss' ? 4000 : 900) / Math.max(60, d2); x += dx / Math.sqrt(d2 || 1) * w; y += dy / Math.sqrt(d2 || 1) * w; }
  }
  let best = null, bd = 140;
  for (const e of sim.embers) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; best = e; } }
  if (best) { const calm = Math.hypot(x, y) < 1 ? 1.4 : 0.7; x += (best.x - P.x) / bd * calm; y += (best.y - P.y) / bd * calm; }
  const cx = (ARENA.x0 + ARENA.x1) / 2, cy = (ARENA.y0 + ARENA.y1) / 2;   // 가장자리에 몰리지 않게
  x += (cx - P.x) / 600; y += (cy - P.y) / 400;
  for (const k of ROCKS) { const dx = P.x - k.x, dy = P.y - k.y, d = Math.hypot(dx, dy); if (d < k.r + 16) { x += dx / d * 0.6; y += dy / d * 0.6; } }
  if (Math.hypot(x, y) < 0.15) { const a = sim.ticks / 90; x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; }   // 한가할 땐 천천히 맴돈다
  return [x, y];
}

// ---- 4. 장면과 앱 ------------------------------------------------------------------------------------------------
let lifeStats = () => /** @type {any} */ (null);

/** @param {any} app */
function level(app) {
  const baked = bakeScene({ layers: B.stack.layers, stages: [...B.stages], view: [W, H], size: B.size, seed: B.seed });
  const sim = createSim(app);
  lifeStats = () => sim.life.stats;
  /** @type {any} */ (globalThis).__warden = {
    pad: PAD, upgrades: UPGRADES,
    restart() { sim.reset(); tell('warden:reset'); },
    choose(/** @type {number} */ i) { sim.choose(i); },
    state: () => ({ mode: sim.mode, hp: Math.ceil(sim.P.hp), maxHp: sim.P.maxHp, xp: sim.lv.xp, next: sim.lv.next, level: sim.lv.level, kills: sim.kills, seconds: +(sim.ticks * STEP).toFixed(1), left: Math.max(0, WIN_AT - sim.ticks * STEP), foes: sim.foes.length, up: { ...sim.up } }),
  };
  const IDLE = { axisX: () => 0, axisY: () => 0 };
  return {
    camera: sim.cam,
    enter() {
      app.renderer.setEnvironment(ENV);
      app.renderer.preloadPalette('plan');
      app.setLayers(baked);
    },
    update(/** @type {number} */ dt) { sim.step(dt, app.input); },
    time(/** @type {number} */ t) { sim.reset(); for (let i = 0, n = Math.round(t / STEP); i < n; i++) sim.step(STEP, IDLE); },
    render(/** @type {any} */ r) {
      const { P } = sim, tk = sim.ticks;
      sim.life.draw(r.batch, 0, r.camera);
      // 그림자 적: 조명을 받는 몸(batch). 어둠에선 거의 안 보이고 등불 안에서 드러난다.
      r.batch.style({ z: Z.ACTOR, occ: 0, emis: 0, outline: null, shade: 'round' });
      for (const f of sim.foes) {
        const x = Math.round(f.x), y = Math.round(f.y), hurt = f.flash > 0;
        if (f.kind === 'moth') {
          const up = ((f.age >> 2) & 1) === 0;   // 날갯짓: 4틱마다 두 자세
          const wc = hurt ? SHADE[5] : SHADE[3];
          if (up) { r.batch.tri(x, y, x - 6, y - 5, x - 2, y + 1, wc); r.batch.tri(x, y, x + 6, y - 5, x + 2, y + 1, wc); }
          else { r.batch.tri(x, y, x - 6, y + 2, x - 1, y - 2, wc); r.batch.tri(x, y, x + 6, y + 2, x + 1, y - 2, wc); }
          r.batch.ellipse(x, y, 2, 3, 0, hurt ? SHADE[5] : SHADE[2]);
        } else {
          const K = KINDS[f.kind], wob = ((f.age >> 3) & 1) ? 1 : 0, rx = K.r + wob, ry = K.r - wob;
          r.batch.ellipse(x, y, rx, ry, 0, hurt ? SHADE[5] : SHADE[2]);
          r.batch.ellipse(x, y - Math.round(ry / 2), Math.max(1, rx - 2), Math.max(1, Math.round(ry / 2)), 0, hurt ? SHADE[5] : SHADE[3]);
        }
      }
      if (P.inv === 0 || ((P.inv >> 2) & 1) === 0) HERO.draw(r);   // 맞은 직후엔 깜빡인다
      sim.life.draw(r.batch, 1);
      sim.life.drawFx(r.fx);
      sim.life.lights(r);
      // 눈: 어둠 속에서도 보인다
      r.fx.style({ lit: false, blend: 'alpha', gain: 1.4 });
      for (const f of sim.foes) {
        const x = Math.round(f.x), y = Math.round(f.y), K = KINDS[f.kind], gap = f.kind === 'boss' ? 4 : f.kind === 'blob' ? 2 : 1, ey = f.kind === 'moth' ? y - 1 : y - Math.round(K.r / 2);
        const blink = ((f.age + f.seed) % 150) < 5;
        if (blink) continue;
        const c = f.kind === 'boss' ? HURT[2] : EYE[2], s = f.kind === 'boss' ? 2 : 1;
        r.fx.rect(x - gap - s + 1, ey, s, s, c, 1); r.fx.rect(x + gap, ey, s, s, c, 1);
      }
      // 등불: 이 밤의 빛. 손에 든 작은 몸통 + 실제 빛(바위·그루터기가 그림자를 드리운다)
      const lx = Math.round(P.x + P.facing * 6), ly = Math.round(P.y - HERO_H * 0.45);
      const flick = 1 + 0.04 * Math.sin(tk * 0.21) + 0.03 * Math.sin(tk * 0.53 + 1);
      r.fx.style({ lit: false, blend: 'alpha', gain: 1 });
      r.fx.rect(lx - 1, ly - 4, 3, 1, FIRE[0], 1);
      r.fx.rect(lx - 2, ly - 3, 5, 5, FIRE[3], 1);
      r.fx.rect(lx - 1, ly - 2, 3, 3, FIRE[4], 1);
      r.addLight({ name: 'lantern', x: lx, y: ly, color: WARM, kind: 'point', radius: sim.lightR(), intensity: 1.25 * flick, important: true });
      // 불씨 화살
      r.fx.style({ lit: false, blend: 'add', gain: 2 });
      sim.bolts.forEach((b, i) => {
        const d = Math.hypot(b.vx, b.vy) || 1, tx = b.x - b.vx / d * 6, ty = b.y - b.vy / d * 6;
        r.fx.line(tx, ty, b.x, b.y, 1, FIRE[2], 0.8);
        r.fx.rect(Math.round(b.x) - 1, Math.round(b.y) - 1, 2, 2, FIRE[4], 1);
        if (i < 4) r.addLight({ name: `bolt${i}`, x: b.x, y: b.y, color: FIRE_LIN, kind: 'point', radius: 34, intensity: 0.6, gi: 0, soft: true });
      });
      // 반딧불
      const nFly = sim.up.fly ? sim.up.fly + 1 : 0;
      for (let i = 0; i < nFly; i++) {
        const a = sim.flyAng + i * Math.PI * 2 / nFly, fx = Math.round(P.x + Math.cos(a) * 26), fy = Math.round(P.y - 10 + Math.sin(a) * 18);
        r.fx.star(fx, fy, 3, FLY[2], 0.9, 1);
      }
      // 빛 파동
      for (const g of sim.rings) {
        const a = 1 - g.r / g.max;
        r.fx.ring(g.x, g.y, g.r, 2, FIRE[3], 0.8 * a, 0.75);
        r.addLight({ name: 'pulse', x: g.x, y: g.y, color: WARM, kind: 'point', radius: g.r + 20, intensity: 0.8 * a, gi: 0 });
      }
      // 불씨(경험치)와 쓰러질 때의 연기
      r.fx.style({ lit: false, blend: 'alpha', gain: 1.6 });
      for (const e of sim.embers) {
        const on = ((e.age >> 4) & 1) === 0;
        r.fx.rect(Math.round(e.x) - 1, Math.round(e.y) - 1, 2, 2, on ? FIRE[3] : FIRE[2], 1);
        if (e.v >= 3) r.fx.star(Math.round(e.x), Math.round(e.y), 3, FIRE[4], 0.7, 1);
      }
      r.fx.style({ lit: false, blend: 'alpha', gain: 1 });
      for (const p of sim.puffs) r.fx.circle(Math.round(p.x), Math.round(p.y), p.r + (18 - p.life) / 3, SHADE[1], p.life / 30);
      if (P.hurt > 0) r.fx.circle(Math.round(P.x), Math.round(P.y - 10), 10, HURT[1], P.hurt / 30);
      sim.life.areas(ENV);
    },
    inspect() {
      return { x: Math.round(sim.P.x), y: Math.round(sim.P.y), mode: sim.mode, hp: sim.P.hp, level: sim.lv.level, kills: sim.kills, foes: sim.foes.length, t: +(sim.ticks * STEP).toFixed(1),
        warnings: [...B.warnings, ...sim.life.warnings], lamps: B.lamps.length, life: { ...sim.life.stats } };
    },
    boxes() {
      const { P } = sim;
      return [{ name: 'hero', role: 'hero', state: HERO.states.state, x: P.x - px(8), y: P.y - HERO_H - 2, w: px(16), h: HERO_H + 2 }];
    },
  };
}

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('view'));
const app = await createApp({ canvas, width: W, height: H, seed: B.seed, scenes: { level }, initial: 'level',
  input: { preset: 'topdown' }, rendererOptions: { depth: B.stack.depth }, audio: { manifest: {}, storageKey: 'warden.audio' } });
const page = /** @type {any} */ (globalThis).__px;
if (page) { page.life = () => lifeStats(); page.lights = () => LIGHTS; }
app.start();
canvas.focus();
