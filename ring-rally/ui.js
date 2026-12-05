// Ring Rally 메뉴: 홈, 도장 깨기, 미션, 상점, 설정, 결과, 공유 카드.
'use strict';
(function () {
  const R = window.RingRally;
  const { ITEMS, createMeta } = window.RingRallyMeta;
  const Game = window.RingRallyGame;
  const $ = (id) => document.getElementById(id);

  let storage;
  try { storage = window.localStorage; storage.getItem('x'); } catch { const m = {}; storage = { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; }
  const meta = createMeta(storage);
  const pref = {
    get(k, d) { try { const v = storage.getItem(`ringRally.${k}`); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { storage.setItem(`ringRally.${k}`, JSON.stringify(v)); } catch { /* 저장 불가 */ } },
  };
  let level = pref.get('level', 'normal');
  let offset = pref.get('offset', 0);
  Game.setOffset(offset);

  const LEVEL_NAME = { easy: '쉬움', normal: '보통', hard: '어려움' };
  const MODE_NAME = { endless: '끝없는 랠리', daily: '오늘의 도전', tour: '도장 깨기', free: '자유 대결', tutorial: '연습' };

  // ---------- 화면 전환 ----------
  const OVERLAYS = ['home', 'tour', 'missions', 'shop', 'settings', 'paused', 'result'];
  function show(id) {
    for (const o of OVERLAYS) $(o).hidden = o !== id;
    if (id === 'home') renderHome();
    if (id === 'tour') renderTour();
    if (id === 'missions') renderMissions();
    if (id === 'shop') renderShop();
    if (id === 'settings') renderSettings();
  }
  function toast(msg) {
    $('toast').textContent = msg;
    $('toast').hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { $('toast').hidden = true; }, 1800);
  }
  function applyLooks() {
    Game.setLooks({ paddle: meta.equipped('paddle').color, trail: meta.equipped('trail').color, table: meta.equipped('table').color });
  }

  // ---------- 홈 ----------
  function renderHome() {
    const d = meta.data;
    $('coins').textContent = `🪙 ${d.coins}`;
    $('bestEndless').textContent = d.best.endless ? `최고 ${d.best.endless}점 · 목숨 3개` : '목숨 3개로 얼마나 오래 버틸까';
    $('bestDaily').textContent = meta.dailyBest() ? `오늘 최고 ${meta.dailyBest()}점` : '하루 한 판 같은 공 · 목숨 1';
    $('tourInfo').textContent = d.tourCleared >= 5 ? '모두 깼어요! 👑' : `${d.tourCleared} / 5 · 다음: ${R.OPPONENTS[d.tourCleared].name}`;
    $('freeInfo').textContent = `11점 경기 · 상대 실력 ${LEVEL_NAME[level]}`;
    const ready = meta.missions().filter((m) => m.done && !m.claimed).length;
    $('missionBadge').hidden = !ready;
    $('missionBadge').textContent = ready;
  }

  // ---------- 시작 ----------
  let lastCfg = null;
  function play(cfg) {
    lastCfg = cfg;
    show(null);
    applyLooks();
    Game.start({ ...cfg, onEnd: onEnd });
  }
  function startMode(mode, tourIndex) {
    if (!meta.data.tutorialDone && mode !== 'tutorial') { play({ mode: 'tutorial', next: mode }); return; }
    if (mode === 'endless') play({ mode, lives: 3 });
    else if (mode === 'daily') play({ mode, lives: 1, seed: R.hashStr(`daily|${R.dateKey()}`) });
    else if (mode === 'free') play({ mode, level });
    else if (mode === 'tour') play({ mode, tourIndex, opponent: R.OPPONENTS[tourIndex] });
    else play({ mode: 'tutorial' });
  }
  for (const b of document.querySelectorAll('[data-mode]')) {
    b.addEventListener('click', () => {
      Game.unlockAudio();
      if (b.dataset.mode === 'tour' && meta.data.tutorialDone) show('tour');
      else startMode(b.dataset.mode, Math.min(meta.data.tourCleared, 4));
    });
  }
  for (const b of document.querySelectorAll('[data-open]')) b.addEventListener('click', () => show(b.dataset.open));
  for (const b of document.querySelectorAll('[data-close]')) b.addEventListener('click', () => show('home'));

  // ---------- 도장 깨기 ----------
  function renderTour() {
    const list = $('tourList');
    list.innerHTML = '';
    R.OPPONENTS.forEach((o, i) => {
      const cleared = i < meta.data.tourCleared;
      const open = i <= meta.data.tourCleared;
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `<span class="opp"></span><div class="grow"><b></b><br><small></small></div><button></button>`;
      el.querySelector('.opp').style.background = open ? o.color : '#333';
      el.querySelector('b').textContent = open ? `${i + 1}. ${o.name}` : `${i + 1}. ???`;
      el.querySelector('small').textContent = open ? `${o.desc} · ${LEVEL_NAME[o.level]}` : '앞 상대를 이기면 열려요';
      const btn = el.querySelector('button');
      btn.textContent = cleared ? '다시' : open ? '도전' : '잠김';
      btn.disabled = !open;
      if (cleared) btn.className = 'ghost';
      btn.addEventListener('click', () => startMode('tour', i));
      list.appendChild(el);
    });
  }

  // ---------- 미션 ----------
  function renderMissions() {
    const list = $('missionList');
    list.innerHTML = '';
    for (const m of meta.missions()) {
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `<div class="grow"><b></b><br><small></small><div class="bar"><i></i></div></div><button></button>`;
      el.querySelector('b').textContent = m.text;
      el.querySelector('small').textContent = `${m.progress} / ${m.goal} · 보상 🪙${m.reward}`;
      el.querySelector('i').style.width = `${(m.progress / m.goal) * 100}%`;
      const btn = el.querySelector('button');
      btn.textContent = m.claimed ? '받음' : m.done ? '받기' : '진행 중';
      btn.disabled = m.claimed || !m.done;
      btn.addEventListener('click', () => {
        const got = meta.claim(m.id);
        if (got) toast(`🪙 ${got} 받았어요`);
        renderMissions();
      });
      list.appendChild(el);
    }
  }

  // ---------- 상점 ----------
  let shopKind = 'paddle';
  function renderShop() {
    $('shopCoins').textContent = `🪙 ${meta.data.coins}`;
    for (const b of $('shopTabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.kind === shopKind);
    const grid = $('shopGrid');
    grid.innerHTML = '';
    for (const it of ITEMS[shopKind]) {
      const owned = meta.owns(shopKind, it.id);
      const on = meta.data.equip[shopKind] === it.id;
      const el = document.createElement('div');
      el.className = `cell${on ? ' on' : ''}`;
      el.innerHTML = '<div class="swatch"></div><b></b><button></button>';
      el.querySelector('.swatch').style.background = it.color
        ? (shopKind === 'trail' ? `linear-gradient(90deg, transparent, ${it.color})` : it.color)
        : 'repeating-linear-gradient(45deg,#222,#222 6px,#2a2a2a 6px,#2a2a2a 12px)';
      el.querySelector('b').textContent = it.name;
      const btn = el.querySelector('button');
      if (on) { btn.textContent = '사용 중'; btn.disabled = true; btn.className = 'ghost'; }
      else if (owned) { btn.textContent = '사용'; btn.className = 'alt'; }
      else { btn.textContent = `🪙 ${it.cost}`; btn.disabled = meta.data.coins < it.cost; }
      btn.addEventListener('click', () => {
        if (owned) meta.equip(shopKind, it.id);
        else if (meta.buy(shopKind, it.id)) toast(`${it.name} 해금!`);
        renderShop();
      });
      grid.appendChild(el);
    }
  }
  $('shopTabs').addEventListener('click', (e) => {
    if (!e.target.dataset.kind) return;
    shopKind = e.target.dataset.kind;
    renderShop();
  });

  // ---------- 설정 ----------
  function renderSettings() {
    for (const b of $('level').querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === level);
    $('offset').value = offset;
    $('offsetVal').textContent = `${offset > 0 ? '+' : ''}${offset}ms`;
  }
  $('level').addEventListener('click', (e) => {
    if (!e.target.dataset.v) return;
    level = e.target.dataset.v;
    pref.set('level', level);
    renderSettings();
  });
  $('offset').addEventListener('input', () => {
    offset = Number($('offset').value);
    pref.set('offset', offset);
    Game.setOffset(offset);
    renderSettings();
  });
  $('replayTutorial').addEventListener('click', () => startMode('tutorial'));

  // ---------- 일시정지 ----------
  Game.hooks.onPause = () => show('paused');
  Game.hooks.onResume = () => { $('paused').hidden = true; };
  $('resumeBtn').addEventListener('click', () => Game.resume());
  $('quitBtn').addEventListener('click', () => { Game.quit(); show('home'); });

  // ---------- 결과 ----------
  let lastRes = null;
  function onEnd(res) {
    lastRes = res;
    const cfg = lastCfg;
    if (res.mode === 'tutorial') {
      meta.finishTutorial();
      toast('준비 완료! 이제 진짜 시작');
      if (cfg.next) startMode(cfg.next, Math.min(meta.data.tourCleared, 4));
      else show('home');
      return;
    }

    let coins = 0;
    let isNew = false;
    let title;
    let info;
    if (res.mode === 'endless' || res.mode === 'daily') {
      coins = Math.floor(res.points / (res.mode === 'daily' ? 5 : 10));
      isNew = meta.setBest(res.mode, res.points);
      title = `${res.points}점`;
      info = `${MODE_NAME[res.mode]} · 받아친 공 ${res.returns}개 · 최장 랠리 ${res.rallyBest} · 스매시 ${res.stats.smash}`;
    } else {
      title = res.win ? '승리!' : '패배';
      info = `${res.me} : ${res.cpu} · ${res.opponent ? res.opponent.name : `상대 ${LEVEL_NAME[res.level]}`} · 최장 랠리 ${res.rallyBest}`;
      if (res.win && res.mode === 'tour') {
        coins = 30;
        if (meta.clearTour(cfg.tourIndex)) { coins += 50; isNew = true; }
      } else if (res.win) coins = 15;
    }
    if (res.stats.special) info += ` · 필살기 ${res.stats.special}`;
    if (res.stats.fever) info += ` · 피버 ${res.stats.fever}`;

    // 미션: 이번 판 전에 안 끝났던 미션 중 이번에 끝난 것
    const before = new Set(meta.missions().filter((m) => m.done).map((m) => m.id));
    meta.record({
      smash: res.stats.smash,
      special: res.stats.special,
      fever: res.stats.fever,
      rally: res.rallyBest,
      endless: res.mode === 'endless' ? res.points : 0,
      tourWin: res.mode === 'tour' && res.win ? 1 : 0,
      games: 1,
    });
    const finished = meta.missions().filter((m) => m.done && !before.has(m.id));
    meta.addCoins(coins);

    $('resTitle').textContent = title;
    $('resTitle').style.color = res.win === false ? '#ff5d6c' : '#ffd25e';
    $('resInfo').textContent = info;
    $('resNew').hidden = !isNew;
    $('resNew').textContent = res.mode === 'tour' ? '🏆 첫 승리! +50' : '🏆 최고 기록!';
    $('resGain').textContent = coins ? `🪙 +${coins}` : '';
    $('resMissions').textContent = finished.length ? `미션 완료: ${finished.map((m) => m.text).join(', ')} (메뉴 > 미션에서 받기)` : '';
    const hasNext = res.mode === 'tour' && res.win && cfg.tourIndex < 4;
    $('resNext').hidden = !hasNext;
    $('resRetry').textContent = res.mode === 'daily' ? '한 번 더 (기록은 최고만)' : '다시 하기';
    show('result');
  }
  $('resRetry').addEventListener('click', () => play(lastCfg));
  $('resNext').addEventListener('click', () => startMode('tour', lastCfg.tourIndex + 1));
  $('resHome').addEventListener('click', () => { Game.quit(); show('home'); });
  $('resShare').addEventListener('click', () => share(lastRes));

  // ---------- 공유 카드 ----------
  function drawCard(res) {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 960;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 960);
    g.addColorStop(0, '#2a1838');
    g.addColorStop(1, '#0b0a12');
    x.fillStyle = g;
    x.fillRect(0, 0, 720, 960);
    // 탁구대 실루엣
    x.fillStyle = meta.equipped('table').color;
    x.globalAlpha = 0.5;
    x.fillRect(210, 330, 300, 420);
    x.globalAlpha = 1;
    x.strokeStyle = 'rgba(255,255,255,0.5)';
    x.lineWidth = 4;
    x.strokeRect(210, 330, 300, 420);
    x.fillStyle = '#f4efe6';
    x.fillRect(190, 538, 340, 5);
    x.fillStyle = meta.equipped('paddle').color;
    x.beginPath(); x.arc(360, 720, 34, 0, Math.PI * 2); x.fill();
    x.textAlign = 'center';
    x.fillStyle = '#f4efe6';
    x.font = '900 64px system-ui, sans-serif';
    x.fillText('Ring Rally', 360, 120);
    x.fillStyle = '#a39cb3';
    x.font = '600 30px system-ui, sans-serif';
    x.fillText(`${MODE_NAME[res.mode]} · ${R.dateKey()}`, 360, 175);
    x.fillStyle = '#ffd25e';
    x.font = '900 120px system-ui, sans-serif';
    const main = res.points !== undefined ? `${res.points}점` : res.win ? '승리!' : `${res.me}:${res.cpu}`;
    x.fillText(main, 360, 300);
    x.fillStyle = '#f4efe6';
    x.font = '700 30px system-ui, sans-serif';
    const sub = res.points !== undefined
      ? `최장 랠리 ${res.rallyBest} · 스매시 ${res.stats.smash}`
      : `${res.me} : ${res.cpu} vs ${res.opponent ? res.opponent.name : 'CPU'}`;
    x.fillText(sub, 360, 830);
    x.fillStyle = '#a39cb3';
    x.font = '500 24px system-ui, sans-serif';
    x.fillText('링이 원에 닿을 때 탭! 너도 해봐', 360, 890);
    return c;
  }
  async function share(res) {
    const c = drawCard(res);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const file = new File([blob], 'ring-rally.png', { type: 'image/png' });
    const text = res.points !== undefined ? `Ring Rally ${MODE_NAME[res.mode]} ${res.points}점!` : `Ring Rally ${res.win ? '승리' : '패배'} ${res.me}:${res.cpu}`;
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text, url: location.href });
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return; // 사용자가 취소
    }
    const a = document.createElement('a'); // 공유를 못 하면 이미지로 저장
    a.href = URL.createObjectURL(blob);
    a.download = 'ring-rally.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('결과 이미지를 저장했어요');
  }

  // ---------- 시작 ----------
  applyLooks();
  show('home');
  window.RingRallyUI = { meta, show }; // 콘솔 확인용
})();
