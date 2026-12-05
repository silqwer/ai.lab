// Ring Rally 순수 로직: 판정, 공 궤적, 컴퓨터 오차, 점수. 브라우저와 node 양쪽에서 쓴다.
(function (root) {
  'use strict';

  const JUDGE = { SMASH: 40, WINDOW: 150, SPECIAL_WINDOW: 90 };
  // 판정별 게이지 증가량 (1 = 가득)
  const GAUGE_GAIN = { smash: 0.25, early: 0.1, late: 0.1, serve: 0, special: 0 };
  // 화면 좌표는 0~1로 정규화. 위쪽이 컴퓨터, 아래쪽이 나.
  const HIT_Y = { cpu: 0.08, me: 0.92 };
  const NET_Y = 0.5;
  const HIT_H = 0.22; // 라켓에 맞는 순간의 공 높이
  const MAX_SPEED = 1.8;

  const other = (side) => (side === 'me' ? 'cpu' : 'me');
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // 정타와의 차이(ms) → 판정. 창 밖이면 null.
  // window: 받을 수 있는 범위. 필살기 공은 JUDGE.SPECIAL_WINDOW로 좁아진다.
  function judgeTap(errMs, window = JUDGE.WINDOW) {
    const a = Math.abs(errMs);
    if (a > window) return null;
    if (a <= JUDGE.SMASH) return 'smash';
    return errMs < 0 ? 'early' : 'late';
  }

  // 공 하나의 궤적. kind: serve | smash | early(친 사람 기준 왼쪽) | late(오른쪽)
  // curve: 공이 옆으로 휘는 정도, fake: 공이 느려졌다 빨라짐 (도착 시각은 그대로)
  function makeShot({ fromX, toSide, kind, speed, now, rng, curve = 0, fake = false }) {
    const jitter = (rng() - 0.5) * 0.12;
    let tx; // 친 사람 시점의 목표 x (0 = 친 사람의 왼쪽)
    let dur;
    if (kind === 'serve') { tx = 0.25 + rng() * 0.5; dur = 1.15; }
    // 사람이 반응할 수 있도록 비행 시간에 하한을 둔다 (링이 최소 0.6초는 보이게)
    else if (kind === 'special') { tx = rng() < 0.5 ? 0.15 : 0.85; dur = 0.45; }
    else if (kind === 'smash') { tx = 0.5 + jitter * 2; dur = Math.max(0.6, 0.75 / speed); }
    else { tx = (kind === 'early' ? 0.2 : 0.8) + jitter; dur = Math.max(0.7, 1.05 / speed); }
    // 나는 아래에서 위를 보고, 컴퓨터는 위에서 아래를 본다 → 컴퓨터 시점은 좌우 반전
    const x1 = clamp(toSide === 'cpu' ? tx : 1 - tx, 0.08, 0.92);
    const t0 = now;
    const t1 = now + dur;
    return {
      kind, toSide,
      x0: fromX, y0: HIT_Y[other(toSide)],
      x1, y1: HIT_Y[toSide],
      t0, t1,
      bounceAt: t0 + dur * 0.62, // 받는 쪽 코트에 튄다
      peak: kind === 'special' ? 0.1 : kind === 'smash' ? 0.18 : 0.45,
      window: kind === 'special' ? JUDGE.SPECIAL_WINDOW : JUDGE.WINDOW,
      curve: curve ? curve * (rng() < 0.5 ? -1 : 1) : 0,
      fake,
    };
  }

  function ballAt(s, t) {
    const p = clamp((t - s.t0) / (s.t1 - s.t0), 0, 1.4);
    // 페이크: 진행률을 비틀어 중간에 느려졌다가 따라잡는다 (0과 1에서는 그대로)
    const q = s.fake && p <= 1 ? p + 0.11 * Math.sin(2 * Math.PI * p) : p;
    const x = s.x0 + (s.x1 - s.x0) * q + (s.curve || 0) * Math.sin(Math.PI * Math.min(p, 1));
    const y = s.y0 + (s.y1 - s.y0) * q;
    let h;
    if (t <= s.bounceAt) {
      const u = clamp((t - s.t0) / (s.bounceAt - s.t0), 0, 1);
      h = HIT_H * (1 - u) + s.peak * 4 * u * (1 - u);
    } else {
      const u = (t - s.bounceAt) / (s.t1 - s.bounceAt);
      h = Math.max(0, HIT_H * u + 0.3 * 4 * u * (1 - u));
    }
    return { x, y, h };
  }

  // 링이 몇 초 전에 나타나는지
  function ringLead(s) {
    return clamp(s.t1 - s.t0, 0.6, 0.9);
  }

  function rallySpeed(hits) {
    return Math.min(MAX_SPEED, 1 + hits * 0.06);
  }

  const CPU_SIGMA = { easy: 95, normal: 60, hard: 38 };
  // 친 판정으로 게이지를 채우고, 가득 찬 상태의 스매시는 필살기로 바꾼다
  function applyGauge(gauge, kind, mul = 1) {
    if (kind === 'smash' && gauge >= 1) return { gauge: 0, kind: 'special' };
    return { gauge: Math.min(1, gauge + (GAUGE_GAIN[kind] || 0) * mul), kind };
  }

  // ---------- 끝없는 랠리 점수·피버 ----------
  const POINTS = { smash: 3, early: 1, late: 1, special: 10, serve: 0 };
  const FEVER = { AT: 5, TIME: 8, MUL: 2 };
  const rallyPoints = (kind, fever) => (POINTS[kind] || 0) * (fever ? FEVER.MUL : 1);
  // 딱 맞춤(스매시·필살기)이 이어지면 콤보가 쌓인다
  const nextCombo = (combo, kind) => (kind === 'smash' || kind === 'special' ? combo + 1 : 0);

  // ---------- 도장 깨기 상대 ----------
  const OPPONENTS = [
    { id: 'rookie', name: '새내기 토비', desc: '느긋한 공', level: 'easy', speedMul: 1, curve: 0, fake: false, gaugeMul: 1, color: '#8fd18f' },
    { id: 'bolt', name: '번개 미나', desc: '빠른 공', level: 'normal', speedMul: 1.25, curve: 0, fake: false, gaugeMul: 1, color: '#ffd25e' },
    { id: 'curve', name: '커브 레오', desc: '휘어 들어오는 공', level: 'normal', speedMul: 1.05, curve: 0.16, fake: false, gaugeMul: 1, color: '#5fd4ff' },
    { id: 'fake', name: '페이크 주노', desc: '느려졌다 빨라지는 공', level: 'normal', speedMul: 1.1, curve: 0, fake: true, gaugeMul: 1, color: '#c59cff' },
    { id: 'champ', name: '챔피언 카이', desc: '빠르고 휘고 필살기도 자주', level: 'hard', speedMul: 1.15, curve: 0.12, fake: false, gaugeMul: 1.6, color: '#ff6fae' },
  ];

  // ---------- 시드 난수 (오늘의 도전·미션) ----------
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dateKey(d = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  // ---------- 일일 미션 ----------
  // stat: 판이 끝날 때 쌓는 값. max: 그날 최고값으로 판정(아니면 누적)
  const MISSION_POOL = [
    { id: 'smash10', text: '스매시 10번 치기', stat: 'smash', goal: 10, reward: 20 },
    { id: 'smash30', text: '스매시 30번 치기', stat: 'smash', goal: 30, reward: 40 },
    { id: 'special2', text: '필살기 2번 쓰기', stat: 'special', goal: 2, reward: 30 },
    { id: 'rally15', text: '한 랠리에 15번 주고받기', stat: 'rally', goal: 15, reward: 30, max: true },
    { id: 'endless60', text: '끝없는 랠리 60점', stat: 'endless', goal: 60, reward: 30, max: true },
    { id: 'endless150', text: '끝없는 랠리 150점', stat: 'endless', goal: 150, reward: 50, max: true },
    { id: 'tour1', text: '도장 깨기에서 1번 이기기', stat: 'tourWin', goal: 1, reward: 30 },
    { id: 'fever1', text: '피버 1번 발동', stat: 'fever', goal: 1, reward: 25 },
    { id: 'games3', text: '아무 모드나 3판 하기', stat: 'games', goal: 3, reward: 20 },
  ];
  function dailyMissions(key) {
    const rng = mulberry32(hashStr(`missions|${key}`));
    const pool = MISSION_POOL.slice();
    const out = [];
    while (out.length < 3) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
  }

  function cpuErrorMs(level, speed, rng) {
    const u1 = 1 - rng();
    const u2 = rng();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return z * CPU_SIGMA[level] * speed;
  }

  class Score {
    // target: 이기는 점수, deuce: 동점 근처에서 2점 차가 필요한지
    constructor(first = 'me', target = 11, deuce = true) {
      this.first = first;
      this.target = target;
      this.deuce = deuce;
      this.points = { me: 0, cpu: 0 };
    }
    add(side) { this.points[side]++; }
    get server() {
      const { me, cpu } = this.points;
      const total = me + cpu;
      const d = this.target - 1;
      const idx = this.deuce && Math.min(me, cpu) >= d ? (d + total - 2 * d) % 2 : Math.floor(total / 2) % 2;
      return idx === 0 ? this.first : other(this.first);
    }
    get winner() {
      const { me, cpu } = this.points;
      if (Math.max(me, cpu) < this.target) return null;
      if (this.deuce && Math.abs(me - cpu) < 2) return null;
      return me > cpu ? 'me' : 'cpu';
    }
  }

  const api = { JUDGE, GAUGE_GAIN, applyGauge, POINTS, FEVER, rallyPoints, nextCombo, OPPONENTS, hashStr, mulberry32, dateKey, MISSION_POOL, dailyMissions, HIT_Y, NET_Y, MAX_SPEED, other, judgeTap, makeShot, ballAt, ringLead, rallySpeed, cpuErrorMs, Score };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RingRally = api;
})(typeof window !== 'undefined' ? window : globalThis);
