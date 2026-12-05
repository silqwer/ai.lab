// Ring Rally 저장 데이터: 코인, 해금·장착, 기록, 일일 미션. 기기 안(localStorage)에만 저장한다.
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.RingRally;

  // 상점 물건. cost 0 = 처음부터 가진 것
  const ITEMS = {
    paddle: [
      { id: 'red', name: '빨강', color: '#ff5d6c', cost: 0 },
      { id: 'mint', name: '민트', color: '#4fe0b6', cost: 60 },
      { id: 'violet', name: '보라', color: '#a77bff', cost: 60 },
      { id: 'gold', name: '황금', color: '#ffc93d', cost: 200 },
    ],
    trail: [
      { id: 'none', name: '없음', color: null, cost: 0 },
      { id: 'comet', name: '혜성', color: '#bfe8ff', cost: 80 },
      { id: 'sakura', name: '벚꽃', color: '#ffb3d1', cost: 120 },
      { id: 'flame', name: '불꽃', color: '#ff8a3d', cost: 250 },
    ],
    table: [
      { id: 'classic', name: '클래식', color: '#16506e', cost: 0 },
      { id: 'forest', name: '숲', color: '#1f5a3d', cost: 100 },
      { id: 'night', name: '밤하늘', color: '#251c4a', cost: 150 },
      { id: 'sunset', name: '노을', color: '#6e2c3a', cost: 150 },
    ],
  };

  const KEY = 'ringRally.save';
  const fresh = () => ({
    coins: 0,
    owned: { paddle: ['red'], trail: ['none'], table: ['classic'] },
    equip: { paddle: 'red', trail: 'none', table: 'classic' },
    best: { endless: 0, daily: {} }, // daily: { 'YYYY-MM-DD': 점수 }
    tourCleared: 0, // 깬 상대 수 (0~5)
    tutorialDone: false,
    missions: { date: '', progress: {}, claimed: {} },
  });

  // storage: { getItem, setItem } (테스트에서는 가짜 저장소)
  function createMeta(storage, today = () => R.dateKey()) {
    let data;
    try { data = { ...fresh(), ...JSON.parse(storage.getItem(KEY) || '{}') }; } catch { data = fresh(); }
    const save = () => { try { storage.setItem(KEY, JSON.stringify(data)); } catch { /* 저장 불가 환경 */ } };

    function missionDay() {
      const key = today();
      if (data.missions.date !== key) data.missions = { date: key, progress: {}, claimed: {} };
      return key;
    }

    const api = {
      get data() { return data; },
      item(kind, id) { return ITEMS[kind].find((i) => i.id === id); },
      equipped(kind) { return api.item(kind, data.equip[kind]); },
      owns(kind, id) { return data.owned[kind].includes(id); },
      addCoins(n) { data.coins += Math.max(0, Math.floor(n)); save(); },
      buy(kind, id) {
        const it = api.item(kind, id);
        if (!it || api.owns(kind, id) || data.coins < it.cost) return false;
        data.coins -= it.cost;
        data.owned[kind].push(id);
        data.equip[kind] = id;
        save();
        return true;
      },
      equip(kind, id) {
        if (!api.owns(kind, id)) return false;
        data.equip[kind] = id;
        save();
        return true;
      },
      // 한 판이 끝나면 통계를 넘긴다: { smash, special, rally, endless, tourWin, fever, games }
      record(stats) {
        missionDay();
        for (const m of R.dailyMissions(data.missions.date)) {
          const v = stats[m.stat] || 0;
          const cur = data.missions.progress[m.id] || 0;
          data.missions.progress[m.id] = m.max ? Math.max(cur, v) : cur + v;
        }
        save();
      },
      missions() {
        const key = missionDay();
        return R.dailyMissions(key).map((m) => {
          const progress = Math.min(m.goal, data.missions.progress[m.id] || 0);
          return { ...m, progress, done: progress >= m.goal, claimed: !!data.missions.claimed[m.id] };
        });
      },
      claim(id) {
        const m = api.missions().find((x) => x.id === id);
        if (!m || !m.done || m.claimed) return 0;
        data.missions.claimed[id] = true;
        data.coins += m.reward;
        save();
        return m.reward;
      },
      // 기록 갱신이면 true
      setBest(mode, score) {
        if (mode === 'endless') {
          if (score <= data.best.endless) return false;
          data.best.endless = score;
        } else if (mode === 'daily') {
          const key = today();
          if (score <= (data.best.daily[key] || 0)) return false;
          data.best.daily[key] = score;
        }
        save();
        return true;
      },
      dailyBest() { return data.best.daily[today()] || 0; },
      clearTour(index) { // index번째 상대를 이김. 처음 깬 거면 true
        if (index < data.tourCleared) return false;
        data.tourCleared = index + 1;
        save();
        return true;
      },
      finishTutorial() { data.tutorialDone = true; save(); },
    };
    return api;
  }

  const api = { ITEMS, createMeta };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RingRallyMeta = api;
})(typeof window !== 'undefined' ? window : globalThis);
