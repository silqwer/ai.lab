'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../core.js');
const { createMeta, ITEMS } = require('../meta.js');

const mem = () => {
  const m = {};
  return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = v; } };
};

test('처음 상태와 저장/복원', () => {
  const st = mem();
  const a = createMeta(st, () => '2026-12-05');
  assert.equal(a.data.coins, 0);
  assert.equal(a.equipped('paddle').id, 'red');
  a.addCoins(42.9);
  const b = createMeta(st, () => '2026-12-05');
  assert.equal(b.data.coins, 42);
});

test('깨진 저장값이면 처음 상태로', () => {
  const st = mem();
  st.setItem('ringRally.save', '{oops');
  assert.equal(createMeta(st).data.coins, 0);
});

test('상점: 코인 부족·구매·장착', () => {
  const m = createMeta(mem());
  assert.equal(m.buy('paddle', 'mint'), false);
  m.addCoins(100);
  assert.equal(m.buy('paddle', 'mint'), true);
  assert.equal(m.data.coins, 100 - ITEMS.paddle[1].cost);
  assert.equal(m.equipped('paddle').id, 'mint'); // 사면 바로 장착
  assert.equal(m.buy('paddle', 'mint'), false); // 이미 가짐
  assert.equal(m.equip('paddle', 'gold'), false); // 안 가진 건 장착 불가
  assert.equal(m.equip('paddle', 'red'), true);
});

test('미션: 누적·최고값, 받기는 한 번만', () => {
  const day = '2026-12-05';
  const m = createMeta(mem(), () => day);
  const ms = R.dailyMissions(day);
  const stats = {};
  for (const x of ms) stats[x.stat] = x.goal; // 한 번에 다 채움
  m.record(stats);
  const list = m.missions();
  assert.ok(list.every((x) => x.done && !x.claimed));
  const reward = m.claim(list[0].id);
  assert.equal(reward, list[0].reward);
  assert.equal(m.claim(list[0].id), 0);
  assert.equal(m.data.coins, reward);
});

test('미션: 누적형은 판마다 더해지고, 최고값형은 최고만', () => {
  const day = '2026-12-05';
  const m = createMeta(mem(), () => day);
  const ms = R.dailyMissions(day);
  const half = {};
  for (const x of ms) half[x.stat] = Math.ceil(x.goal / 2);
  m.record(half);
  m.record(half);
  for (const x of m.missions()) {
    if (x.max) assert.equal(x.progress, Math.ceil(x.goal / 2));
    else assert.equal(x.progress, Math.min(x.goal, Math.ceil(x.goal / 2) * 2));
  }
});

test('미션: 날짜가 바뀌면 새로 시작', () => {
  let day = '2026-12-05';
  const m = createMeta(mem(), () => day);
  m.record({ smash: 99, special: 99, rally: 99, endless: 999, tourWin: 9, fever: 9, games: 9 });
  day = '2026-12-06';
  assert.ok(m.missions().every((x) => x.progress === 0 && !x.claimed));
});

test('기록과 도장 깨기 진행', () => {
  let day = '2026-12-05';
  const m = createMeta(mem(), () => day);
  assert.equal(m.setBest('endless', 50), true);
  assert.equal(m.setBest('endless', 40), false);
  assert.equal(m.setBest('daily', 30), true);
  assert.equal(m.dailyBest(), 30);
  day = '2026-12-06';
  assert.equal(m.dailyBest(), 0);
  assert.equal(m.clearTour(0), true);
  assert.equal(m.clearTour(0), false); // 다시 이겨도 첫 클리어 아님
  assert.equal(m.data.tourCleared, 1);
});
