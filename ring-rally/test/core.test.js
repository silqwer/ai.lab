'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../core.js');

const fixed = (v) => () => v;

test('judgeTap: 정타·일찍·늦게·창 밖', () => {
  assert.equal(R.judgeTap(0), 'smash');
  assert.equal(R.judgeTap(-40), 'smash');
  assert.equal(R.judgeTap(40), 'smash');
  assert.equal(R.judgeTap(-41), 'early');
  assert.equal(R.judgeTap(-150), 'early');
  assert.equal(R.judgeTap(41), 'late');
  assert.equal(R.judgeTap(150), 'late');
  assert.equal(R.judgeTap(151), null);
  assert.equal(R.judgeTap(-151), null);
});

test('ballAt: 출발·도착·바운드', () => {
  const s = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'smash', speed: 1, now: 10, rng: fixed(0.5) });
  const a = R.ballAt(s, s.t0);
  const b = R.ballAt(s, s.t1);
  assert.ok(Math.abs(a.x - s.x0) < 1e-9 && Math.abs(a.y - s.y0) < 1e-9);
  assert.ok(Math.abs(b.x - s.x1) < 1e-9 && Math.abs(b.y - s.y1) < 1e-9);
  assert.ok(Math.abs(R.ballAt(s, s.bounceAt).h) < 1e-9);
  assert.ok(R.ballAt(s, (s.t0 + s.bounceAt) / 2).h > 0);
  assert.ok(s.t1 > s.t0);
});

test('makeShot: 친 사람 시점 왼쪽/오른쪽', () => {
  // 내가 쳐서 cpu로 가는 공: 내 시점 왼쪽 = 화면 x 작음
  const meEarly = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'early', speed: 1, now: 0, rng: fixed(0.5) });
  const meLate = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'late', speed: 1, now: 0, rng: fixed(0.5) });
  assert.ok(meEarly.x1 < 0.5 && meLate.x1 > 0.5);
  // cpu가 쳐서 나에게 오는 공: cpu 시점 왼쪽 = 화면 x 큼
  const cpuEarly = R.makeShot({ fromX: 0.5, toSide: 'me', kind: 'early', speed: 1, now: 0, rng: fixed(0.5) });
  assert.ok(cpuEarly.x1 > 0.5);
  assert.equal(meEarly.y1, R.HIT_Y.cpu);
  assert.equal(cpuEarly.y1, R.HIT_Y.me);
});

test('makeShot: 스매시가 더 빠르고, 속도가 오르면 더 빠름', () => {
  const n = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'early', speed: 1, now: 0, rng: fixed(0.5) });
  const s = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'smash', speed: 1, now: 0, rng: fixed(0.5) });
  const f = R.makeShot({ fromX: 0.5, toSide: 'cpu', kind: 'early', speed: 1.5, now: 0, rng: fixed(0.5) });
  assert.ok(s.t1 < n.t1);
  assert.ok(f.t1 < n.t1);
});

test('ringLead: 0.6~0.9초', () => {
  for (const kind of ['serve', 'smash', 'early']) {
    for (const speed of [1, 1.4, 1.8]) {
      const lead = R.ringLead(R.makeShot({ fromX: 0.5, toSide: 'me', kind, speed, now: 0, rng: fixed(0.5) }));
      assert.ok(lead >= 0.6 && lead <= 0.9, `${kind} ${speed} → ${lead}`);
    }
  }
});

test('링이 보이는 시간은 비행 시간을 넘지 않음 (최고 속도 포함)', () => {
  for (const kind of ['smash', 'early', 'late']) {
    const s = R.makeShot({ fromX: 0.5, toSide: 'me', kind, speed: R.MAX_SPEED, now: 0, rng: fixed(0.5) });
    assert.ok(s.t1 - s.t0 >= 0.6, `${kind} 비행 ${s.t1 - s.t0}`);
    assert.ok(R.ringLead(s) <= s.t1 - s.t0 + 1e-9);
  }
});

test('rallySpeed: 1부터 오르고 1.8에서 멈춤', () => {
  assert.equal(R.rallySpeed(0), 1);
  assert.ok(R.rallySpeed(5) > R.rallySpeed(1));
  assert.equal(R.rallySpeed(1000), 1.8);
});

test('cpuErrorMs: 난이도와 속도에 따라 퍼짐이 다름', () => {
  let seed = 1;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const spread = (level, speed) => {
    let s = 0;
    for (let i = 0; i < 4000; i++) s += R.cpuErrorMs(level, speed, rng) ** 2;
    return Math.sqrt(s / 4000);
  };
  const easy = spread('easy', 1);
  const hard = spread('hard', 1);
  assert.ok(Math.abs(easy - 95) < 10, `easy σ ${easy}`);
  assert.ok(Math.abs(hard - 38) < 5, `hard σ ${hard}`);
  assert.ok(spread('normal', 1.5) > spread('normal', 1));
});

test('Score: 11점 선승, 듀스 2점 차', () => {
  const s = new R.Score();
  for (let i = 0; i < 9; i++) { s.add('me'); s.add('cpu'); }
  s.add('me'); s.add('me');
  assert.equal(s.points.me, 11);
  assert.equal(s.winner, 'me');

  const d = new R.Score();
  for (let i = 0; i < 10; i++) { d.add('me'); d.add('cpu'); }
  d.add('me');
  assert.equal(d.winner, null); // 11:10
  d.add('cpu'); d.add('cpu');
  assert.equal(d.winner, null); // 11:12
  d.add('cpu');
  assert.equal(d.winner, 'cpu'); // 11:13
});

test('Score: 서브는 2점마다, 10:10부터 매 점 교대', () => {
  const s = new R.Score();
  assert.equal(s.server, 'me');
  s.add('cpu');
  assert.equal(s.server, 'me');
  s.add('cpu');
  assert.equal(s.server, 'cpu');
  s.add('me'); s.add('me');
  assert.equal(s.server, 'me');
  const d = new R.Score();
  for (let i = 0; i < 10; i++) { d.add('me'); d.add('cpu'); }
  const a = d.server;
  d.add('me');
  assert.notEqual(d.server, a);
  const b = d.server;
  d.add('cpu');
  assert.notEqual(d.server, b);
});

test('judgeTap: 필살기 공은 받을 수 있는 범위가 좁음', () => {
  assert.equal(R.judgeTap(80, R.JUDGE.SPECIAL_WINDOW), 'late');
  assert.equal(R.judgeTap(91, R.JUDGE.SPECIAL_WINDOW), null);
  assert.equal(R.judgeTap(-91, R.JUDGE.SPECIAL_WINDOW), null);
  assert.equal(R.judgeTap(30, R.JUDGE.SPECIAL_WINDOW), 'smash');
});

test('applyGauge: 판정별 충전, 가득 찬 스매시는 필살기', () => {
  assert.deepEqual(R.applyGauge(0, 'smash'), { gauge: 0.25, kind: 'smash' });
  assert.deepEqual(R.applyGauge(0, 'early'), { gauge: 0.1, kind: 'early' });
  assert.deepEqual(R.applyGauge(0.95, 'late'), { gauge: 1, kind: 'late' });
  assert.deepEqual(R.applyGauge(1, 'late'), { gauge: 1, kind: 'late' }); // 가득 차도 스매시가 아니면 그대로
  assert.deepEqual(R.applyGauge(1, 'smash'), { gauge: 0, kind: 'special' });
});

test('makeShot special: 빠르고 좁은 범위, 구석으로', () => {
  const s = R.makeShot({ fromX: 0.5, toSide: 'me', kind: 'special', speed: 1, now: 0, rng: fixed(0.2) });
  assert.ok(Math.abs(s.t1 - s.t0 - 0.45) < 1e-9);
  assert.equal(s.window, R.JUDGE.SPECIAL_WINDOW);
  assert.ok(s.x1 < 0.2 || s.x1 > 0.8);
});

test('커브·페이크 공: 출발과 도착은 그대로, 중간만 달라짐', () => {
  const base = { fromX: 0.3, toSide: 'me', kind: 'early', speed: 1, now: 0 };
  const c = R.makeShot({ ...base, rng: fixed(0.9), curve: 0.16 });
  const f = R.makeShot({ ...base, rng: fixed(0.9), fake: true });
  for (const s of [c, f]) {
    const a = R.ballAt(s, s.t0);
    const b = R.ballAt(s, s.t1);
    assert.ok(Math.abs(a.x - s.x0) < 1e-9 && Math.abs(b.x - s.x1) < 1e-9 && Math.abs(b.y - s.y1) < 1e-9);
  }
  const mid = (s) => R.ballAt(s, (s.t0 + s.t1) / 2);
  assert.ok(Math.abs(mid(c).x - (c.x0 + c.x1) / 2) > 0.1); // 휘어 있음
  let prev = -1; // 페이크도 뒤로 가지는 않음
  for (let i = 0; i <= 50; i++) {
    const y = R.ballAt(f, f.t0 + (f.t1 - f.t0) * i / 50).y;
    assert.ok(y >= prev - 1e-9);
    prev = y;
  }
});

test('Score: 5점 선승, 듀스 없음', () => {
  const s = new R.Score('me', 5, false);
  for (let i = 0; i < 4; i++) { s.add('me'); s.add('cpu'); }
  assert.equal(s.winner, null);
  s.add('cpu');
  assert.equal(s.winner, 'cpu'); // 4:5
  const t = new R.Score('me', 5, false);
  assert.equal(t.server, 'me'); t.add('me'); t.add('me');
  assert.equal(t.server, 'cpu');
});

test('applyGauge: 상대 배율', () => {
  assert.ok(Math.abs(R.applyGauge(0, 'smash', 1.6).gauge - 0.4) < 1e-9);
});

test('끝없는 랠리 점수·콤보', () => {
  assert.equal(R.rallyPoints('smash', false), 3);
  assert.equal(R.rallyPoints('early', true), 2);
  assert.equal(R.rallyPoints('special', false), 10);
  assert.equal(R.nextCombo(4, 'smash'), 5);
  assert.equal(R.nextCombo(4, 'special'), 5);
  assert.equal(R.nextCombo(4, 'late'), 0);
});

test('시드 난수와 날짜 키', () => {
  const a = R.mulberry32(R.hashStr('x'));
  const b = R.mulberry32(R.hashStr('x'));
  for (let i = 0; i < 5; i++) assert.equal(a(), b());
  assert.equal(R.dateKey(new Date(2026, 0, 5)), '2026-01-05');
});

test('일일 미션: 날짜마다 같은 3개, 서로 다름', () => {
  const m1 = R.dailyMissions('2026-12-05');
  const m2 = R.dailyMissions('2026-12-05');
  assert.equal(m1.length, 3);
  assert.deepEqual(m1.map((m) => m.id), m2.map((m) => m.id));
  assert.equal(new Set(m1.map((m) => m.id)).size, 3);
  const days = new Set();
  for (let d = 1; d <= 10; d++) days.add(R.dailyMissions(`2026-12-${String(d).padStart(2, '0')}`).map((m) => m.id).join());
  assert.ok(days.size > 3);
});

test('상대 5명: 뒤로 갈수록 강함', () => {
  assert.equal(R.OPPONENTS.length, 5);
  assert.equal(R.OPPONENTS[0].level, 'easy');
  assert.equal(R.OPPONENTS[4].level, 'hard');
});
