// Ring Rally 플레이 화면: 모드 설정을 받아 한 판을 진행하고, 끝나면 결과를 콜백으로 넘긴다.
// 규칙과 계산은 core.js(RingRally), 메뉴·저장은 ui.js / meta.js.
'use strict';
(function () {
  const R = window.RingRally;
  const { JUDGE, HIT_Y, NET_Y, FEVER, other, judgeTap, makeShot, ballAt, ringLead, rallySpeed, cpuErrorMs, applyGauge, rallyPoints, nextCombo, Score } = R;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  const KIND_LABEL = { smash: '스매시!', early: '← 왼쪽', late: '오른쪽 →', serve: '서브', special: '필살 스매시!!' };
  const KIND_COLOR = { smash: '#ffd25e', early: '#5fd4ff', late: '#5fd4ff', serve: '#f4efe6', special: '#ff7a3d' };
  const SPECIAL = '#ff7a3d';
  const FEVER_COLOR = '#ffd25e';
  const SOLO = { endless: true, daily: true, tutorial: true }; // 목숨으로 하는 혼자 모드
  const TUTORIAL_GOAL = 5;

  // ---------- 선수 ----------
  // 2단계에서 원격 선수를 같은 모양으로 끼운다: side, 그리고 공이 올 때 언제 칠지 정하는 방식.
  class HumanPlayer {
    constructor(side) { this.side = side; this.human = true; }
  }
  // 대결 상대: 실력(level)만큼 실수한다
  class CpuPlayer {
    constructor(side, level, rng) { this.side = side; this.level = level; this.rng = rng; this.human = false; }
    plan(shot, speed) {
      const err = cpuErrorMs(this.level, speed * (shot.kind === 'special' ? 1.3 : 1), this.rng);
      const kind = judgeTap(err, shot.window);
      return kind ? { hitAt: shot.t1 + err / 1000, kind, err } : null;
    }
  }
  // 끝없는 랠리의 코치: 늘 받아치지만 필살기는 못 받는다
  class CoachPlayer {
    constructor(side, rng) { this.side = side; this.rng = rng; this.human = false; }
    plan(shot) {
      if (shot.kind === 'special') return null;
      const err = Math.max(-140, Math.min(140, cpuErrorMs('normal', 1, this.rng)));
      return { hitAt: shot.t1 + err / 1000, kind: judgeTap(err), err };
    }
  }

  // ---------- 상태 ----------
  const G = {
    state: 'idle', // idle | serve | rally | point | over
    cfg: null,
    clock: 0,
    paused: false,
    offsetMs: 0,
    rng: Math.random,
    players: null,
    score: null, // 대결 모드
    solo: null, // 혼자 모드: { points, lives, returns }
    shot: null,
    hits: 0,
    cpuPlan: null,
    stateAt: 0,
    paddle: { me: 0.5, cpu: 0.5 },
    labels: [],
    sparks: [],
    rallyBest: 0,
    stats: null,
    gauge: { me: 0, cpu: 0 },
    shown: { me: 0, cpu: 0 }, // 화면에 보이는 게이지 (알갱이가 도착할 때 차오름)
    orbs: [],
    gainTexts: [],
    gaugeFlash: { me: -1, cpu: -1 },
    shakeAt: -1,
    freezeUntil: 0, // 히트스톱 (performance.now 기준)
    combo: 0,
    comboAt: -1,
    feverUntil: -1,
    looks: { paddle: '#ff5d6c', trail: null, table: '#16506e' },
  };
  const isFever = () => G.clock < G.feverUntil;

  // ---------- 소리·진동 ----------
  let audio = null;
  function beep(freq, dur = 0.07, vol = 0.18, type = 'triangle') {
    if (!audio) return;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + dur + 0.02);
  }
  function unlockAudio() {
    if (!audio) { try { audio = new AudioContext(); } catch { audio = null; } }
    if (audio && audio.state === 'suspended') audio.resume();
  }
  function buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch { /* 진동 미지원 */ }
  }

  // ---------- 진행 ----------
  // cfg: { mode, level, opponent, seed, lives, onEnd }
  function start(cfg) {
    G.cfg = cfg;
    G.rng = cfg.seed !== undefined ? R.mulberry32(cfg.seed) : Math.random;
    const opp = cfg.opponent;
    let cpu;
    if (SOLO[cfg.mode]) {
      cpu = new CoachPlayer('cpu', G.rng);
      G.solo = { points: 0, lives: cfg.mode === 'tutorial' ? Infinity : cfg.lives || 3, returns: 0 };
      G.score = null;
    } else {
      cpu = new CpuPlayer('cpu', opp ? opp.level : cfg.level, G.rng);
      G.score = cfg.mode === 'tour' ? new Score('me', 5, false) : new Score('me', 11, true);
      G.solo = null;
    }
    G.players = { me: new HumanPlayer('me'), cpu };
    G.rallyBest = 0;
    G.stats = { smash: 0, early: 0, late: 0, special: 0, fever: 0 };
    G.gauge = { me: 0, cpu: 0 };
    G.shown = { me: 0, cpu: 0 };
    G.orbs = [];
    G.gainTexts = [];
    G.labels = [];
    G.combo = 0;
    G.feverUntil = -1;
    G.paused = false;
    toServe();
  }

  const server = () => (G.score ? G.score.server : 'me');

  function toServe() {
    G.state = 'serve';
    G.stateAt = G.clock;
    G.shot = null;
    G.hits = 0;
    G.cpuPlan = null;
  }

  function shotSpeed(hitter, kind) {
    if (kind === 'serve') return G.cfg.mode === 'tutorial' ? 0.75 : 1;
    if (G.cfg.mode === 'tutorial') return 0.75;
    const extra = G.solo ? Math.floor(G.solo.returns / 5) : 0; // 혼자 모드는 받아친 총수만큼 점점 빨라짐
    let speed = rallySpeed(G.hits + extra);
    const opp = G.cfg.opponent;
    if (hitter === 'cpu' && opp) speed *= opp.speedMul;
    return speed;
  }

  function hit(hitter, judged, errMs) {
    const opp = G.cfg.opponent;
    const before = G.gauge[hitter];
    const g = applyGauge(before, judged, hitter === 'cpu' && opp ? opp.gaugeMul : 1);
    G.gauge[hitter] = g.gauge;
    const gain = g.gauge - before;
    const kind = g.kind; // 게이지가 가득 찬 스매시는 필살기
    if (kind !== 'serve') G.hits++;
    G.rallyBest = Math.max(G.rallyBest, G.hits);
    const speed = shotSpeed(hitter, kind);
    const fromX = G.shot ? ballAt(G.shot, G.clock).x : G.paddle[hitter];
    const quirks = hitter === 'cpu' && opp && kind !== 'serve' ? { curve: opp.curve, fake: opp.fake } : {};
    G.shot = makeShot({ fromX, toSide: other(hitter), kind, speed, now: G.clock, rng: G.rng, ...quirks });
    G.shot.speed = speed;
    G.state = 'rally';
    const receiver = G.players[other(hitter)];
    G.cpuPlan = receiver.human ? null : receiver.plan(G.shot, speed);
    const at = { x: fromX, y: HIT_Y[hitter] };

    if (hitter === 'me' && kind !== 'serve') onMyReturn(kind);

    if (gain > 0) {
      G.gainTexts.push({ side: hitter, text: `+${Math.round(gain * 100)}%`, at: G.clock + 0.55, color: KIND_COLOR[judged] });
      // 친 자리에서 게이지로 빛 알갱이가 날아가 모인다
      const n = judged === 'smash' ? 14 : 7;
      for (let i = 0; i < n; i++) {
        G.orbs.push({ side: hitter, x: at.x, y: at.y, at: G.clock + i * 0.03, amount: gain / n, spread: (G.rng() - 0.5) * 1.4, rise: 0.12 + G.rng() * 0.14, color: KIND_COLOR[judged] });
      }
    } else if (kind === 'special') {
      G.orbs = G.orbs.filter((o) => o.side !== hitter);
      G.shown[hitter] = 0; // 게이지를 한 번에 쏟아낸다
    }
    addLabel(hitter, KIND_LABEL[kind], KIND_COLOR[kind], errMs);
    burst(at, KIND_COLOR[kind], kind === 'special' ? 30 : kind === 'smash' ? 16 : 9);
    if (kind === 'special') {
      G.shakeAt = G.clock;
      G.freezeUntil = performance.now() + 120;
      beep(1320, 0.25, 0.22); beep(440, 0.3, 0.18, 'sawtooth');
      if (hitter === 'me') buzz([30, 40, 60]);
    } else if (kind === 'smash') {
      G.freezeUntil = performance.now() + 60;
      beep(880 + Math.min(G.combo, 8) * 40); // 콤보가 이어질수록 음이 올라간다
      if (hitter === 'me') buzz(25);
    } else {
      beep(kind === 'serve' ? 520 : 660);
      if (hitter === 'me') buzz(12);
    }
    if (hitter === 'me' && G.stats[kind] !== undefined) G.stats[kind]++;
  }

  // 내가 받아쳤을 때: 콤보·피버·혼자 모드 점수
  function onMyReturn(kind) {
    G.combo = nextCombo(G.combo, kind);
    if (G.combo >= 2) G.comboAt = G.clock;
    if (G.combo > 0 && G.combo % FEVER.AT === 0) {
      if (!isFever()) G.stats.fever++;
      G.feverUntil = G.clock + FEVER.TIME;
      addLabel('me', 'FEVER ×2', FEVER_COLOR);
      beep(1046, 0.12, 0.2); beep(1318, 0.18, 0.18);
    }
    if (G.solo) {
      G.solo.returns++;
      G.solo.points += rallyPoints(kind, isFever());
      if (G.cfg.mode === 'tutorial' && G.solo.returns >= TUTORIAL_GOAL) {
        G.state = 'point';
        G.stateAt = G.clock;
        addLabel('me', '좋아요! 준비 완료', '#4fe0b6');
      }
    }
  }

  // 공이 죽었을 때. winner: 점수를 가져간 쪽
  function dead(winner, reason) {
    G.state = 'point';
    G.stateAt = G.clock;
    addLabel(other(winner), reason, '#ff5d6c');
    if (winner === 'cpu') { G.combo = 0; buzz([60, 40, 60]); }
    beep(winner === 'me' ? 990 : 220, 0.18, 0.2);
    if (G.score) G.score.add(winner);
    else if (winner === 'cpu' && G.cfg.mode !== 'tutorial') G.solo.lives--;
  }

  function addLabel(side, text, color, errMs) {
    G.labels.push({ side, text, color, at: G.clock, errMs });
    if (G.labels.length > 6) G.labels.shift();
  }

  function burst(p, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 0.15 + Math.random() * 0.35;
      G.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, at: G.clock, color });
    }
  }

  function matchOver() {
    if (G.score) return !!G.score.winner;
    if (G.cfg.mode === 'tutorial') return G.solo.returns >= TUTORIAL_GOAL;
    return G.solo.lives <= 0;
  }

  function finish() {
    G.state = 'over';
    const res = {
      mode: G.cfg.mode,
      opponent: G.cfg.opponent,
      level: G.cfg.level,
      rallyBest: G.rallyBest,
      stats: { ...G.stats },
    };
    if (G.score) {
      res.win = G.score.winner === 'me';
      res.me = G.score.points.me;
      res.cpu = G.score.points.cpu;
    } else {
      res.points = G.solo.points;
      res.returns = G.solo.returns;
    }
    if (G.cfg.onEnd) G.cfg.onEnd(res);
  }

  function update(dt) {
    G.clock += dt;
    const t = G.clock;
    const s = G.shot;

    // 라켓은 자동으로 공이 올 자리로 움직인다 (조작은 타이밍 하나)
    for (const side of ['me', 'cpu']) {
      const target = s && s.toSide === side && G.state === 'rally' ? s.x1 : 0.5;
      G.paddle[side] += (target - G.paddle[side]) * Math.min(1, dt * 7);
    }

    if (G.state === 'serve' && server() === 'cpu' && t - G.stateAt > 0.9) {
      hit('cpu', 'serve');
    } else if (G.state === 'rally') {
      if (s.toSide === 'cpu') {
        if (G.cpuPlan && t >= G.cpuPlan.hitAt) hit('cpu', G.cpuPlan.kind, G.cpuPlan.err);
        else if (!G.cpuPlan && t > s.t1 + s.window / 1000) dead('me', s.kind === 'special' ? '필살기 득점!' : '놓침');
      } else if (t > s.t1 + (s.window + G.offsetMs) / 1000) {
        dead('cpu', 'MISS');
      }
    } else if (G.state === 'point' && t - G.stateAt > 1.1) {
      if (matchOver()) finish();
      else toServe();
    }
  }

  // 탭 한 번
  function press() {
    unlockAudio();
    if (G.paused) { resume(); return; }
    if (G.state === 'serve' && server() === 'me') { hit('me', 'serve'); return; }
    if (G.state !== 'rally' || G.shot.toSide !== 'me') return;
    // 프레임 사이에 눌린 만큼 보정해 실제 탭 시각으로 판정
    const tapAt = G.clock + Math.min(0.05, (performance.now() - last) / 1000);
    const errMs = (tapAt - G.offsetMs / 1000 - G.shot.t1) * 1000;
    const kind = judgeTap(errMs, G.shot.window);
    if (kind) hit('me', kind, errMs); // 창 밖 탭은 무시하고 창 안의 탭을 기다린다
  }

  // ---------- 화면 ----------
  let W = 0;
  let H = 0;
  let dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }

  function layout() {
    const th = Math.min(H * 0.74, W * 0.84 * 1.75);
    const tw = th / 1.75;
    return { tw, th, left: (W - tw) / 2, top: (H - th) / 2 + H * 0.03, unit: tw / 320 };
  }

  // 게이지 막대 위치 (화면 좌표)
  function gaugeRect(side, L) {
    const bw = L.tw * 0.6;
    const bh = 8 * L.unit;
    const bx = L.left + L.tw * 0.2;
    const by = side === 'me' ? L.top + L.th + 22 * L.unit : L.top - 22 * L.unit - bh;
    return { bx, by, bw, bh };
  }

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const L = layout();
    const { tw, th, left, top, unit } = L;
    const sx = (x) => left + x * tw;
    const sy = (y) => top + y * th;
    const lift = (h) => h * th * 0.32;
    const t = G.clock;
    const playing = G.state !== 'idle';
    const shakeAge = t - G.shakeAt;
    if (shakeAge < 0.35) {
      const a = (1 - shakeAge / 0.35) * 7 * unit;
      ctx.translate((Math.random() - 0.5) * a * 2, (Math.random() - 0.5) * a * 2);
    }
    const fever = playing && isFever();

    // 바닥 (피버 중엔 금빛으로 맥동)
    const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.7);
    const pulse = fever ? 0.5 + 0.5 * Math.sin(t * 8) : 0;
    bg.addColorStop(0, fever ? `rgb(${70 + pulse * 40}, ${50 + pulse * 25}, 30)` : '#1d1830');
    bg.addColorStop(1, '#07060c');
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // 탁구대
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(left + 8 * unit, top + 10 * unit, tw, th);
    ctx.fillStyle = G.looks.table;
    ctx.fillRect(left, top, tw, th);
    ctx.strokeStyle = fever ? FEVER_COLOR : 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3 * unit;
    ctx.strokeRect(left, top, tw, th);
    ctx.lineWidth = 1.5 * unit;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.moveTo(sx(0.5), top); ctx.lineTo(sx(0.5), top + th);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(left - 10 * unit, sy(NET_Y) - 5 * unit, tw + 20 * unit, 10 * unit);
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(left - 10 * unit, sy(NET_Y) - 1.5 * unit, tw + 20 * unit, 3 * unit);

    // 라켓
    const paddleR = 22 * unit;
    const oppColor = G.cfg && G.cfg.opponent ? G.cfg.opponent.color : '#3a3550';
    for (const side of ['cpu', 'me']) {
      const x = sx(G.paddle[side]);
      const y = sy(HIT_Y[side]) + (side === 'me' ? 26 : -26) * unit;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(x, y + 6 * unit, paddleR, paddleR * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a26b';
      ctx.fillRect(x - 4 * unit, y + (side === 'me' ? paddleR - 4 * unit : -paddleR - 18 * unit), 8 * unit, 22 * unit);
      ctx.fillStyle = side === 'me' ? G.looks.paddle : oppColor;
      ctx.beginPath(); ctx.arc(x, y, paddleR, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2 * unit;
      ctx.stroke();
    }

    // 링: 내 쪽은 진하게, 상대 쪽은 흐리게
    const s = G.shot;
    if (G.state === 'rally' && s) {
      const lead = ringLead(s);
      const rem = s.t1 - t;
      if (rem <= lead && rem > -s.window / 1000) {
        const p = ballAt(s, s.t1);
        const cx = sx(p.x);
        const cy = sy(p.y) - lift(p.h);
        const r0 = 18 * unit;
        const mine = s.toSide === 'me';
        const k = Math.max(0, rem) / lead;
        ctx.globalAlpha = mine ? 1 : 0.3;
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2 * unit;
        ctx.beginPath(); ctx.arc(cx, cy, r0, 0, Math.PI * 2); ctx.stroke();
        const near = Math.abs(rem) < JUDGE.SMASH / 1000;
        ctx.strokeStyle = near ? '#ffd25e' : s.kind === 'special' ? SPECIAL : mine ? '#5fd4ff' : '#a39cb3';
        ctx.lineWidth = (near ? 5 : 3) * unit;
        ctx.beginPath(); ctx.arc(cx, cy, r0 * (1 + 3 * k), 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
        if (mine && G.cfg.mode === 'tutorial') {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.font = `800 ${15 * unit}px system-ui, sans-serif`;
          ctx.fillStyle = near ? '#ffd25e' : '#ffffff';
          ctx.fillText(near ? '지금!' : '링이 원에 닿을 때 탭', cx, cy - r0 * 4.2);
        }
      }
    }

    // 공
    let ball = null;
    if (s && G.state !== 'serve' && playing) ball = ballAt(s, t);
    else if (G.state === 'serve') {
      const side = server();
      const bob = Math.abs(Math.sin((t - G.stateAt) * 5)) * 0.12;
      ball = { x: G.paddle[side], y: HIT_Y[side] + (side === 'me' ? -0.02 : 0.02), h: 0.15 + bob };
    }
    const trail = s && s.kind === 'special' ? SPECIAL : G.looks.trail;
    if (ball && s && trail && G.state !== 'serve') {
      for (let j = 8; j >= 1; j--) { // 공 꼬리
        const p = ballAt(s, t - j * 0.018);
        ctx.globalAlpha = 0.5 * (1 - j / 9);
        ctx.fillStyle = s.kind === 'special' && j < 3 ? '#ffd25e' : trail;
        ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y) - lift(p.h), 9 * unit * (1 - j / 12), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (ball) {
      const bx = sx(ball.x);
      const by = sy(ball.y);
      const r = 7 * unit * (1 + ball.h * 0.6);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(bx, by, 7 * unit, 3.5 * unit, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath(); ctx.arc(bx, by - lift(ball.h), r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 불꽃
    G.sparks = G.sparks.filter((p) => t - p.at < 0.5);
    for (const p of G.sparks) {
      const age = t - p.at;
      ctx.globalAlpha = 1 - age / 0.5;
      ctx.fillStyle = p.color;
      ctx.fillRect(sx(p.x + p.vx * age) - 2 * unit, sy(p.y + p.vy * age) - 2 * unit, 4 * unit, 4 * unit);
    }
    ctx.globalAlpha = 1;

    if (playing) drawHud(L, sx, sy, t, fever);
  }

  function drawHud(L, sx, sy, t, fever) {
    const { tw, th, top, unit } = L;
    ctx.textBaseline = 'middle';

    if (G.score) {
      // 대결 점수
      ctx.textAlign = 'right';
      for (const side of ['cpu', 'me']) {
        const y = side === 'me' ? sy(0.62) : sy(0.38);
        ctx.font = `800 ${44 * unit}px system-ui, sans-serif`;
        ctx.fillStyle = side === 'me' ? 'rgba(255,93,108,0.55)' : 'rgba(255,255,255,0.3)';
        ctx.fillText(String(G.score.points[side]), sx(0.94), y);
        if (G.score.server === side) {
          ctx.fillStyle = '#ffd25e';
          ctx.beginPath(); ctx.arc(sx(0.94) - 40 * unit, y, 4 * unit, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.textAlign = 'left';
      ctx.font = `600 ${12 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      const opp = G.cfg.opponent;
      ctx.fillText(opp ? opp.name : 'CPU', sx(0.06), sy(0.38));
      ctx.fillText('나', sx(0.06), sy(0.62));
    } else {
      // 혼자 모드: 점수·목숨
      ctx.textAlign = 'center';
      ctx.font = `800 ${34 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = fever ? FEVER_COLOR : 'rgba(255,255,255,0.85)';
      ctx.fillText(String(G.solo.points), sx(0.5), sy(0.36));
      ctx.font = `600 ${11 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillText(G.cfg.mode === 'tutorial' ? `연습 ${Math.min(G.solo.returns, TUTORIAL_GOAL)} / ${TUTORIAL_GOAL}` : G.cfg.mode === 'daily' ? '오늘의 도전' : '끝없는 랠리', sx(0.5), sy(0.36) - 28 * unit);
      if (Number.isFinite(G.solo.lives)) {
        const n = G.cfg.lives || 3;
        for (let i = 0; i < n; i++) {
          heart(sx(0.5) + (i - (n - 1) / 2) * 22 * unit, sy(0.62), 7 * unit, i < G.solo.lives);
        }
      }
    }

    if (G.hits >= 3 && G.state === 'rally') {
      ctx.textAlign = 'center';
      ctx.font = `700 ${14 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = 'rgba(255,210,94,0.8)';
      ctx.fillText(`랠리 ${G.hits}`, sx(0.2), sy(NET_Y) - 18 * unit);
    }

    // 피버 남은 시간
    if (fever) {
      const left = (G.feverUntil - t) / FEVER.TIME;
      ctx.fillStyle = 'rgba(255,210,94,0.25)';
      ctx.fillRect(sx(0.2), sy(NET_Y) + 14 * unit, tw * 0.6, 5 * unit);
      ctx.fillStyle = FEVER_COLOR;
      ctx.fillRect(sx(0.2), sy(NET_Y) + 14 * unit, tw * 0.6 * left, 5 * unit);
      ctx.textAlign = 'center';
      ctx.font = `900 ${13 * unit}px system-ui, sans-serif`;
      ctx.fillText('FEVER ×2', sx(0.5), sy(NET_Y) + 30 * unit);
    }

    drawGauge(L, sx, t);

    // 판정 문구
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const l of G.labels) {
      const age = t - l.at;
      if (age > 0.8) continue;
      const mine = l.side === 'me';
      const y = (mine ? sy(0.78) : sy(0.22)) - age * 30 * unit;
      ctx.globalAlpha = 1 - age / 0.8;
      ctx.font = `800 ${(mine ? 26 : 18) * unit}px system-ui, sans-serif`;
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, sx(0.5), y);
      if (mine && l.errMs !== undefined) {
        ctx.font = `600 ${11 * unit}px system-ui, sans-serif`;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillText(`${l.errMs > 0 ? '+' : ''}${Math.round(l.errMs)}ms`, sx(0.5), y + 20 * unit);
      }
    }
    ctx.globalAlpha = 1;

    // 콤보
    const cAge = t - G.comboAt;
    if (G.combo >= 2 && cAge < 1.2) {
      const pop = 1 + Math.max(0, 0.3 - cAge) * 1.5;
      ctx.globalAlpha = Math.min(1, (1.2 - cAge) * 3);
      ctx.font = `900 ${18 * unit * pop}px system-ui, sans-serif`;
      ctx.fillStyle = '#ffd25e';
      ctx.fillText(`PERFECT ×${G.combo}`, sx(0.5), sy(0.7));
      ctx.globalAlpha = 1;
    }

    if (G.state === 'serve' && server() === 'me') {
      ctx.font = `700 ${16 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * Math.abs(Math.sin(t * 3))})`;
      ctx.fillText('탭해서 서브', sx(0.5), sy(0.75));
    }
  }

  function heart(x, y, r, full) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
    ctx.fillStyle = full ? '#ff5d6c' : 'rgba(255,255,255,0.12)';
    ctx.fill();
  }

  function drawGauge(L, sx, t) {
    const { tw, th, unit } = L;
    const sy = (y) => L.top + y * th;
    // 게이지로 날아가는 빛 알갱이
    const ORB_DUR = 0.65;
    G.orbs = G.orbs.filter((o) => {
      const age = t - o.at;
      if (age < 0) return true;
      const { bx, by, bw, bh } = gaugeRect(o.side, L);
      const tx = bx + bw * Math.min(1, G.shown[o.side] + o.amount);
      const ty = by + bh / 2;
      if (age >= ORB_DUR) {
        G.shown[o.side] = Math.min(G.gauge[o.side], G.shown[o.side] + o.amount);
        if (G.gauge[o.side] - G.shown[o.side] < 0.002) G.shown[o.side] = G.gauge[o.side];
        G.gaugeFlash[o.side] = t;
        return false;
      }
      const k = age / ORB_DUR;
      const e = k * k * (3 - 2 * k); // 처음엔 퍼졌다가 빨려 들어감
      const fx = sx(o.x);
      const fy = sy(o.y);
      const mx = fx + o.spread * tw;
      const my = Math.min(fy, ty) - o.rise * th; // 위로 솟았다가 게이지로 떨어진다
      const x = (1 - e) * (1 - e) * fx + 2 * (1 - e) * e * mx + e * e * tx;
      const y = (1 - e) * (1 - e) * fy + 2 * (1 - e) * e * my + e * e * ty;
      ctx.globalAlpha = 0.95;
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = o.color;
      ctx.beginPath(); ctx.arc(x, y, 5.5 * unit * (1 - k * 0.35), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, 2.2 * unit, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      return true;
    });

    for (const side of ['cpu', 'me']) {
      const v = G.shown[side];
      const full = G.gauge[side] >= 1 && G.shown[side] >= 0.999;
      const { bx, by, bw, bh } = gaugeRect(side, L);
      const flash = Math.max(0, 1 - (t - G.gaugeFlash[side]) / 0.25);
      if (flash > 0) { // 알갱이가 닿을 때 막대가 번쩍
        ctx.fillStyle = `rgba(255,230,160,${0.35 * flash})`;
        ctx.fillRect(bx - 4 * unit, by - 4 * unit, bw + 8 * unit, bh + 8 * unit);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = full ? (Math.floor(t * 8) % 2 ? '#ffd25e' : SPECIAL) : side === 'me' ? '#ff9a5f' : '#6a6388';
      ctx.fillRect(bx, by, bw * v, bh);
      if (side === 'me') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = `700 ${12 * unit}px system-ui, sans-serif`;
        ctx.fillStyle = full ? '#ffd25e' : 'rgba(255,255,255,0.45)';
        ctx.fillText(full ? '필살기 준비! 스매시로 발동' : '필살기 게이지', L.left + tw / 2, by + bh + 6 * unit);
      }
    }

    // 게이지 증가량 표시
    G.gainTexts = G.gainTexts.filter((g) => t - g.at < 0.7);
    for (const g of G.gainTexts) {
      const age = t - g.at;
      if (age < 0) continue;
      const { bx, by, bw } = gaugeRect(g.side, L);
      ctx.globalAlpha = 1 - age / 0.7;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${13 * unit}px system-ui, sans-serif`;
      ctx.fillStyle = g.color;
      ctx.fillText(g.text, bx + bw + 8 * unit, by + 4 * unit - age * 16 * unit);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- 일시정지 ----------
  const hooks = { onPause: null, onResume: null };
  function pause() {
    if (G.paused || G.state === 'idle' || G.state === 'over') return;
    G.paused = true;
    if (hooks.onPause) hooks.onPause();
  }
  function resume() {
    G.paused = false;
    last = performance.now();
    if (hooks.onResume) hooks.onResume();
  }

  // ---------- 입력 ----------
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' && e.code !== 'Enter') return;
    if (G.state === 'idle' || G.state === 'over') return; // 메뉴에서는 버튼 기본 동작
    e.preventDefault();
    if (!e.repeat) press();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('blur', pause);
  window.addEventListener('resize', resize);

  // ---------- 루프 ----------
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const frozen = now < G.freezeUntil;
    if (!G.paused && !frozen && G.state !== 'idle' && G.state !== 'over') update(dt);
    render();
    requestAnimationFrame(frame);
  }
  resize();
  requestAnimationFrame(frame);

  window.RingRallyGame = {
    start(cfg) { unlockAudio(); start(cfg); },
    quit() { G.state = 'idle'; G.paused = false; G.shot = null; },
    resume,
    pause,
    hooks,
    setOffset(ms) { G.offsetMs = ms; },
    setLooks(looks) { G.looks = { ...G.looks, ...looks }; },
    unlockAudio,
    get state() { return G.state; },
    debug: G, // 콘솔 확인용
  };
})();
