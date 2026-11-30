// Tube Step 공통 엔진: 유튜브 플레이어 싱크, 스텝 판정, 캔버스 렌더, 입력(키보드·게임패드·터치)
(function (global) {
  'use strict';

  // ---------- 상수 ----------
  const LANE_COLORS = ['#ff6fae', '#5fd4ff', '#8cff8a', '#ffd25e'];
  const LANE_KEYS = ['D', 'F', 'J', 'K'];
  const IS_TOUCH = global.matchMedia && global.matchMedia('(pointer: coarse)').matches;
  const KEY_MAP = {
    ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3,
    KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3,
  };
  // [버튼 번호, 레인] — 표준 게임패드 D-pad + 페이스 버튼(댄스매트 대부분이 D-pad로 잡힘)
  const PAD_MAP = [[14, 0], [13, 1], [12, 2], [15, 3], [2, 0], [0, 1], [3, 2], [1, 3]];
  const JUDGES = [
    { name: 'PERFECT', ms: 45, score: 1000, acc: 1, color: '#8cff8a' },
    { name: 'GREAT', ms: 90, score: 600, acc: 0.7, color: '#5fd4ff' },
    { name: 'GOOD', ms: 135, score: 250, acc: 0.4, color: '#ffd25e' },
  ];
  const MISS = { name: 'MISS', score: 0, acc: 0, color: '#ff5d6c' };
  const MISS_S = 0.135;
  const OFFSET_KEY = 'music-game.offsetMs';
  const SPEED_KEY = 'music-game.speed';

  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장 불가 환경 */ }
    },
  };

  // ---------- 유틸 ----------
  function parseVideoId(input) {
    const s = (input || '').trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    try {
      const u = new URL(s);
      if (u.hostname.includes('youtu.be')) return u.pathname.slice(1, 12) || null;
      const v = u.searchParams.get('v');
      if (v) return v.slice(0, 11);
      const m = u.pathname.match(/\/(embed|shorts|live)\/([\w-]{11})/);
      if (m) return m[2];
    } catch { /* URL 아님 */ }
    return null;
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function errorText(code) {
    if (code === 2) return '영상 ID가 올바르지 않아요.';
    if (code === 100) return '영상을 찾을 수 없거나 비공개예요.';
    if (code === 101 || code === 150 || code === 153) return '이 영상은 소유자가 외부 재생(임베드)을 막아뒀어요. 다른 영상을 써주세요.';
    return `유튜브 플레이어 오류 (${code})`;
  }

  // ---------- 유튜브 플레이어 ----------
  let apiPromise = null;
  function loadYouTubeAPI() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve) => {
      if (global.YT && global.YT.Player) { resolve(global.YT); return; }
      global.onYouTubeIframeAPIReady = () => resolve(global.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
    return apiPromise;
  }

  class TubePlayer {
    constructor(wrap) {
      this.wrap = wrap;
      this.player = null;
      this.ready = false;
      this.state = -1;
      this.videoId = null;
      this.raw = 0;
      this.rawAt = 0;
      this.display = 0;
      this.rate = 1;
      this.seekTarget = null;
      this.seekAt = 0;
      this.lastNow = performance.now();
      this.handlers = {};
    }

    on(name, fn) { (this.handlers[name] ||= []).push(fn); }
    emit(name, ...args) { (this.handlers[name] || []).forEach((fn) => fn(...args)); }

    async load(videoId) {
      const YT = await loadYouTubeAPI();
      if (this.player) { try { this.player.destroy(); } catch { /* 이미 제거됨 */ } }
      this.wrap.innerHTML = '';
      const el = document.createElement('div');
      this.wrap.appendChild(el);
      this.ready = false;
      this.state = -1;
      this.videoId = videoId;
      this.raw = 0;
      this.display = 0;

      return new Promise((resolve, reject) => {
        let settled = false;
        this.player = new YT.Player(el, {
          width: '100%',
          height: '100%',
          videoId,
          playerVars: { playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
          events: {
            onReady: () => { this.ready = true; settled = true; resolve(this); },
            onStateChange: (e) => {
              this.state = e.data;
              this.raw = this.reportedTime();
              this.rawAt = performance.now();
              if (e.data !== 1) this.display = this.raw;
              if (e.data === 1 || e.data === 0) this.wantPlayAt = null;
              this.emit('state', e.data);
            },
            onError: (e) => {
              const msg = errorText(e.data);
              this.emit('error', msg);
              if (!settled) { settled = true; reject(new Error(msg)); }
            },
          },
        });
      });
    }

    safeTime() {
      try { return this.player.getCurrentTime() || 0; } catch { return 0; }
    }

    // 되감기 직후 플레이어가 잠깐 이전 위치를 보고하므로, 목표 근처 값이 올 때까지(최대 1.5초) 무시한다.
    reportedTime() {
      const raw = this.safeTime();
      if (this.seekTarget === null) return raw;
      if (Math.abs(raw - this.seekTarget) < 1 || performance.now() - this.seekAt > 1500) {
        this.seekTarget = null;
        return raw;
      }
      return this.seekTarget;
    }

    get playing() { return this.state === 1; }
    play() { if (this.ready) { this.wantPlayAt = performance.now(); this.player.playVideo(); } }
    pause() { this.wantPlayAt = null; if (this.ready) this.player.pauseVideo(); }

    // 재생을 요청했는데 2초가 지나도 시작되지 않음 → 모바일 자동재생 차단 가능성
    get blocked() {
      return this.wantPlayAt != null && this.state !== 1 && this.state !== 3 && performance.now() - this.wantPlayAt > 2000;
    }
    seek(t) {
      if (!this.ready) return;
      this.player.seekTo(t, true);
      this.seekTarget = t;
      this.seekAt = performance.now();
      this.raw = t;
      this.rawAt = performance.now();
      this.display = t;
    }
    duration() {
      try { return this.player.getDuration() || 0; } catch { return 0; }
    }

    // 프레임마다 1회 호출. 플레이어가 띄엄띄엄 알려주는 재생 시간을 부드러운 시계로 보간한다.
    tick() {
      const now = performance.now();
      const dt = (now - this.lastNow) / 1000;
      this.lastNow = now;
      if (!this.ready) return 0;
      const raw = this.reportedTime();
      if (raw !== this.raw) { this.raw = raw; this.rawAt = now; }
      if (!this.playing) { this.display = this.raw; return this.display; }
      try { this.rate = this.player.getPlaybackRate() || 1; } catch { this.rate = 1; }
      const target = this.raw + ((now - this.rawAt) / 1000) * this.rate;
      this.display += dt * this.rate;
      const err = target - this.display;
      if (Math.abs(err) > 0.15) this.display = target;
      else this.display += err * 0.1;
      return this.display;
    }

    // 입력 이벤트 시점의 재생 시간 (프레임 사이 보간)
    precise() {
      if (!this.playing) return this.display;
      return this.display + ((performance.now() - this.lastNow) / 1000) * this.rate;
    }
  }

  // ---------- 노트 그리기 ----------
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawNote(ctx, cx, y, laneW, color, alpha) {
    const w = laneW - 12;
    const h = Math.max(12, laneW * 0.18);
    ctx.globalAlpha = alpha;
    roundRect(ctx, cx - w / 2, y - h / 2, w, h, 4);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(cx - w / 2 + 4, y - h / 2 + 2, w - 8, 2);
    ctx.globalAlpha = 1;
  }

  // ---------- 게임 ----------
  class StepGame {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.mode = 'idle'; // idle | play | record
      this.notes = [];
      this.recorded = [];
      this.cursor = 0;
      this.beatGrid = null; // { bpm, phase }
      this.offsetMs = store.get(OFFSET_KEY, 0);
      this.speed = store.get(SPEED_KEY, 1.6);
      this.held = [false, false, false, false];
      this.flashAt = [0, 0, 0, 0];
      this.effects = [];
      this.message = '';
      this.now = 0;
      this.resetStats();
      this.resize();
      new ResizeObserver(() => this.resize()).observe(canvas);
    }

    resize() {
      const r = this.canvas.getBoundingClientRect();
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(r.width * dpr));
      this.canvas.height = Math.max(1, Math.round(r.height * dpr));
      this.dpr = dpr;
      this.w = r.width;
      this.h = r.height;
    }

    layout() {
      const laneW = Math.min(96, (this.w - 24) / 4);
      const x0 = (this.w - laneW * 4) / 2;
      const ry = this.h - Math.max(70, laneW * 0.9); // 판정선 (아래쪽)
      const pps = Math.max(this.h, 400) * 0.42 * this.speed;
      return { laneW, x0, ry, pps };
    }

    laneAt(clientX) {
      const r = this.canvas.getBoundingClientRect();
      const { laneW, x0 } = this.layout();
      const lane = Math.floor((clientX - r.left - x0) / laneW);
      return Math.max(0, Math.min(3, lane));
    }

    setOffset(ms) { this.offsetMs = ms; store.set(OFFSET_KEY, ms); }
    setSpeed(v) { this.speed = v; store.set(SPEED_KEY, v); }

    resetStats() {
      this.stats = {
        score: 0, combo: 0, maxCombo: 0, judged: 0, accSum: 0, errors: [],
        counts: { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 },
      };
      this.lastJudge = null;
    }

    setChart(notes) {
      this.notes = notes.map((n) => ({ t: n.t, lane: n.lane, dur: n.dur || 0, done: false, judge: null }))
        .sort((a, b) => a.t - b.t);
      this.cursor = 0;
      this.holding = null;
      this.resetStats();
    }

    startPlay() {
      this.notes.forEach((n) => { n.done = false; n.judge = null; });
      this.cursor = 0;
      this.holding = null;
      this.resetStats();
      this.mode = 'play';
    }

    startRecord() { this.recorded = []; this.mode = 'record'; }
    stop() { this.mode = 'idle'; this.holding = null; }

    press(lane, songTime) {
      this.held[lane] = true;
      this.flashAt[lane] = performance.now();
      const t = songTime - this.offsetMs / 1000;

      if (this.mode === 'record') {
        for (let i = this.recorded.length - 1; i >= 0 && t - this.recorded[i].t < 0.06; i--) {
          if (this.recorded[i].lane === lane) return; // 채터링 방지
        }
        this.recorded.push({ t, lane });
        this.addEffect(lane, '#ffffff');
        return;
      }
      if (this.mode !== 'play') return;

      let best = null;
      let bestD = Infinity;
      for (let i = this.cursor; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.t - t > MISS_S) break;
        if (n.done || n.lane !== lane) continue;
        const d = Math.abs(n.t - t);
        if (d <= MISS_S && d < bestD) { best = n; bestD = d; }
      }
      if (!best) return;
      best.done = true;
      const ms = bestD * 1000;
      const judge = JUDGES.find((j) => ms <= j.ms) || JUDGES[JUDGES.length - 1];
      best.judge = judge;
      if (best.dur) this.holding = { note: best, lane };
      this.applyJudge(judge, (t - best.t) * 1000);
      this.addEffect(lane, judge.color, best);
    }

    // 롱노트: 끝나기 전에 떼면 꼬리 MISS
    release(lane) {
      this.held[lane] = false;
      const h = this.holding;
      if (!h || h.lane !== lane || this.mode !== 'play') return;
      const t = this.now - this.offsetMs / 1000;
      if (t < h.note.t + h.note.dur - 0.12) {
        this.holding = null;
        h.note.broken = true;
        this.applyJudge(MISS, null);
      }
    }

    applyJudge(judge, errMs) {
      const s = this.stats;
      s.counts[judge.name]++;
      s.judged++;
      s.accSum += judge.acc;
      if (judge === MISS) {
        s.combo = 0;
      } else {
        s.combo++;
        s.maxCombo = Math.max(s.maxCombo, s.combo);
        s.score += Math.round(judge.score * (1 + Math.min(s.combo, 100) / 200));
        if (errMs !== null) s.errors.push(errMs);
      }
      this.lastJudge = { judge, errMs, at: performance.now() };
    }

    addEffect(lane, color, note = null) {
      this.effects.push({ lane, color, note, at: performance.now() });
      if (this.effects.length > 24) this.effects.shift();
    }

    update(songTime) {
      this.now = songTime;
      if (this.mode !== 'play') return;
      const t = songTime - this.offsetMs / 1000;
      for (let i = this.cursor; i < this.notes.length; i++) {
        const n = this.notes[i];
        if (n.t > t - MISS_S) break;
        if (!n.done) { n.done = true; n.judge = MISS; this.applyJudge(MISS, null); }
      }
      const h = this.holding;
      if (h && t >= h.note.t + h.note.dur) {
        this.holding = null;
        this.applyJudge(JUDGES[0], null);
        this.addEffect(h.lane, JUDGES[0].color, h.note);
      }
      while (this.cursor < this.notes.length && this.notes[this.cursor].done) this.cursor++;
    }

    results() {
      const s = this.stats;
      const accuracy = s.judged ? (s.accSum / s.judged) * 100 : 0;
      const meanErr = s.errors.length ? s.errors.reduce((a, b) => a + b, 0) / s.errors.length : 0;
      const rank = accuracy >= 95 ? 'S' : accuracy >= 90 ? 'A' : accuracy >= 80 ? 'B' : accuracy >= 70 ? 'C' : 'D';
      return { score: s.score, maxCombo: s.maxCombo, counts: { ...s.counts }, accuracy, meanErr, rank, total: this.notes.length };
    }

    render() {
      const { ctx, dpr, w, h } = this;
      const { laneW, x0, ry, pps } = this.layout();
      const t = this.now - this.offsetMs / 1000;
      const perf = performance.now();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // 배경
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#07060c');
      bg.addColorStop(1, '#151122');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 레인
      for (let l = 0; l < 4; l++) {
        const x = x0 + l * laneW;
        ctx.fillStyle = l % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(255,255,255,0.045)';
        ctx.fillRect(x + 2, 0, laneW - 4, ry);
        if (this.held[l]) {
          const g = ctx.createLinearGradient(0, ry, 0, ry - h * 0.45);
          g.addColorStop(0, `${LANE_COLORS[l]}40`);
          g.addColorStop(1, `${LANE_COLORS[l]}00`);
          ctx.fillStyle = g;
          ctx.fillRect(x + 2, ry - h * 0.45, laneW - 4, h * 0.45);
        }
      }

      // 박자선 (BPM을 아는 경우)
      if (this.beatGrid && this.mode === 'play') {
        const beat = 60 / this.beatGrid.bpm;
        const kStart = Math.ceil((t - this.beatGrid.phase) / beat);
        for (let k = kStart; ; k++) {
          const y = ry - (this.beatGrid.phase + k * beat - t) * pps;
          if (y < 0) break;
          ctx.fillStyle = k % 4 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)';
          ctx.fillRect(x0, y, laneW * 4, k % 4 === 0 ? 2 : 1);
        }
      }

      // 노트
      const showNotes = this.mode === 'play';
      if (showNotes) {
        const horizon = ry / pps + 0.2;
        for (let i = this.cursor; i < this.notes.length; i++) {
          const n = this.notes[i];
          if (n.t - t > horizon) break;
          if (n.done) continue;
          drawNote(ctx, x0 + n.lane * laneW + laneW / 2, ry - (n.t - t) * pps, laneW, LANE_COLORS[n.lane], 1);
        }
      }

      // 녹화 중: 찍은 노트가 판정선에서 위로 떠오르는 꼬리
      if (this.mode === 'record') {
        for (let i = this.recorded.length - 1; i >= 0; i--) {
          const n = this.recorded[i];
          const y = ry - (t - n.t) * pps;
          if (y < -20) break;
          drawNote(ctx, x0 + n.lane * laneW + laneW / 2, y, laneW, LANE_COLORS[n.lane], 0.5);
        }
      }

      // 판정선과 키 박스
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(x0, ry - 1, laneW * 4, 3);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let l = 0; l < 4; l++) {
        const x = x0 + l * laneW;
        const flash = Math.max(0, 1 - (perf - this.flashAt[l]) / 160);
        ctx.fillStyle = this.held[l] || flash > 0 ? `${LANE_COLORS[l]}` : 'rgba(255,255,255,0.06)';
        ctx.globalAlpha = this.held[l] ? 0.9 : 0.25 + flash * 0.6;
        roundRect(ctx, x + 4, ry + 8, laneW - 8, h - ry - 16, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = this.held[l] ? '#0b0a12' : 'rgba(255,255,255,0.7)';
        ctx.font = '800 16px system-ui, sans-serif';
        if (!IS_TOUCH) ctx.fillText(LANE_KEYS[l], x + laneW / 2, ry + (h - ry) / 2);
      }

      // 히트 이펙트
      for (const e of this.effects) {
        const age = (perf - e.at) / 260;
        if (age >= 1) continue;
        const cx = x0 + e.lane * laneW + laneW / 2;
        ctx.globalAlpha = (1 - age) * 0.9;
        ctx.fillStyle = e.color;
        const ew = (laneW - 8) * (1 + age * 0.3);
        const eh = 10 + age * 40;
        ctx.fillRect(cx - ew / 2, ry - eh, ew, eh);
        ctx.globalAlpha = 1;
      }

      this.drawCommon({ judgeY: ry - Math.min(150, h * 0.22), comboY: h * 0.3 });
    }

    // 콤보·판정·점수·안내 메시지 (모든 스타일 공통)
    drawCommon({ judgeY, comboY }) {
      const { ctx, w, h } = this;
      const perf = performance.now();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 콤보
      if (this.mode === 'play' && this.stats.combo >= 3) {
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        ctx.font = `800 ${Math.round(Math.min(110, w * 0.2))}px system-ui, sans-serif`;
        ctx.fillText(String(this.stats.combo), w / 2, comboY);
        ctx.font = '700 14px system-ui, sans-serif';
        ctx.fillText('COMBO', w / 2, comboY + Math.min(64, w * 0.12));
      }

      // 판정
      if (this.lastJudge) {
        const age = (perf - this.lastJudge.at) / 600;
        if (age < 1) {
          const { judge, errMs } = this.lastJudge;
          const jy = judgeY;
          const pop = 1 + Math.max(0, 0.25 - age) * 0.8;
          ctx.globalAlpha = 1 - age * age;
          ctx.fillStyle = judge.color;
          ctx.font = `900 ${Math.round(30 * pop)}px system-ui, sans-serif`;
          ctx.fillText(judge.name, w / 2, jy);
          if (errMs !== null && judge !== JUDGES[0]) {
            ctx.font = '700 13px system-ui, sans-serif';
            ctx.fillStyle = errMs < 0 ? '#5fd4ff' : '#ff9a5f';
            ctx.fillText(`${errMs < 0 ? 'FAST' : 'SLOW'} ${Math.abs(Math.round(errMs))}ms`, w / 2, jy + 28);
          }
          ctx.globalAlpha = 1;
        }
      }

      // 상단 HUD
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textBaseline = 'top';
      if (this.mode === 'play' || this.stats.judged) {
        const acc = this.stats.judged ? (this.stats.accSum / this.stats.judged) * 100 : 100;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f4efe6';
        ctx.fillText(this.stats.score.toLocaleString(), 16, 14);
        ctx.textAlign = 'right';
        ctx.fillText(`${acc.toFixed(1)}%`, w - 16, 14);
      }
      if (this.mode === 'record') {
        ctx.textAlign = 'left';
        ctx.fillStyle = Math.floor(perf / 500) % 2 ? '#ff5d6c' : '#ff5d6c88';
        ctx.fillText(`● REC  ${this.recorded.length}노트`, 16, 14);
      }

      // 안내 메시지
      if (this.message) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 15px system-ui, sans-serif';
        const tw = ctx.measureText(this.message).width + 32;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect((w - tw) / 2, h * 0.45 - 20, tw, 40);
        ctx.fillStyle = '#f4efe6';
        ctx.fillText(this.message, w / 2, h * 0.45);
      }
    }
  }

  // ---------- 입력 ----------
  function bindInput(game, player, { onKey, onPointer } = {}) {
    global.addEventListener('keydown', (e) => {
      if (e.target instanceof Element && e.target.matches('input, textarea, select')) return;
      const lane = KEY_MAP[e.code];
      if (lane === undefined) { if (onKey) onKey(e); return; }
      e.preventDefault();
      if (e.repeat) return;
      game.press(lane, player.precise());
    });
    global.addEventListener('keyup', (e) => {
      const lane = KEY_MAP[e.code];
      if (lane !== undefined) game.release(lane);
    });

    const pointerLane = new Map();
    game.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (onPointer && onPointer(e)) return;
      const lane = game.laneAt(e.clientX);
      pointerLane.set(e.pointerId, lane);
      game.press(lane, player.precise());
    });
    const up = (e) => {
      const lane = pointerLane.get(e.pointerId);
      if (lane !== undefined) { game.release(lane); pointerLane.delete(e.pointerId); }
    };
    game.canvas.addEventListener('pointerup', up);
    game.canvas.addEventListener('pointercancel', up);

    watchFocus(game);

    const prevPad = {};
    return function pollGamepads() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of pads) {
        if (!p) continue;
        const state = [false, false, false, false];
        for (const [b, l] of PAD_MAP) if (p.buttons[b] && p.buttons[b].pressed) state[l] = true;
        if (p.axes[0] < -0.5) state[0] = true;
        if (p.axes[0] > 0.5) state[3] = true;
        if (p.axes[1] > 0.5) state[1] = true;
        if (p.axes[1] < -0.5) state[2] = true;
        const prev = prevPad[p.index] || [false, false, false, false];
        for (let l = 0; l < 4; l++) {
          if (state[l] && !prev[l]) game.press(l, player.precise());
          if (!state[l] && prev[l]) game.release(l);
        }
        prevPad[p.index] = state;
      }
    };
  }

  // 유튜브 영상(iframe)을 클릭하면 키 입력이 그쪽으로 가므로 안내
  function watchFocus(game) {
    global.addEventListener('blur', () => { game.message = '게임 화면을 클릭해야 키 입력이 들어가요'; });
    global.addEventListener('focus', () => { if (game.message.startsWith('게임 화면을')) game.message = ''; });
  }

  // 원버튼: 아무 키·화면 아무 곳·게임패드 아무 버튼이 모두 같은 버튼(레인 0)
  const ONE_KEYS = new Set(['Space', 'Enter', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyZ', 'KeyX',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
  function bindOneButton(game, player, { onKey, onPointer } = {}) {
    const down = new Set();
    const press = (id) => { down.add(id); game.press(0, player.precise()); };
    const release = (id) => { if (down.delete(id) && down.size === 0) game.release(0); };

    global.addEventListener('keydown', (e) => {
      if (e.target instanceof Element && e.target.matches('input, textarea, select')) return;
      if (onKey && onKey(e)) return;
      if (!ONE_KEYS.has(e.code)) return;
      e.preventDefault();
      if (!e.repeat) press(e.code);
    });
    global.addEventListener('keyup', (e) => release(e.code));
    game.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (onPointer && onPointer(e)) return;
      press(`p${e.pointerId}`);
    });
    const up = (e) => release(`p${e.pointerId}`);
    game.canvas.addEventListener('pointerup', up);
    game.canvas.addEventListener('pointercancel', up);
    watchFocus(game);

    const prevPad = {};
    return function pollGamepads() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const p of pads) {
        if (!p) continue;
        const on = p.buttons.some((b) => b.pressed);
        if (on && !prevPad[p.index]) press(`g${p.index}`);
        if (!on && prevPad[p.index]) release(`g${p.index}`);
        prevPad[p.index] = on;
      }
    };
  }

  const BLOCKED_MSG = '재생이 막혔어요. 영상의 ▶ 버튼을 한 번 눌러주세요';

  // 모바일에서 플레이 중엔 컨트롤을 숨기고 게임 화면을 키운다
  function setPlaying(on) {
    document.body.classList.toggle('playing', on);
    if (on) global.scrollTo(0, 0);
  }

  function runLoop(player, game, pollGamepads, extra) {
    function frame() {
      const t = player.tick();
      pollGamepads();
      if (extra) extra(t);
      if (player.blocked) game.message = BLOCKED_MSG;
      else if (game.message === BLOCKED_MSG) game.message = '';
      game.update(t);
      game.render();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ---------- 공통 UI ----------
  function mountSettings(el, game) {
    el.innerHTML = `
      <label class="field">판정 싱크 <output id="offsetOut"></output>
        <input id="offsetIn" type="range" min="-250" max="250" step="5">
      </label>
      <p class="small">계속 SLOW가 뜨면 오른쪽(+), FAST가 뜨면 왼쪽(−)으로 옮기세요.</p>
      <label class="field">스크롤 속도
        <select id="speedIn">
          <option value="1">1.0x</option><option value="1.3">1.3x</option><option value="1.6">1.6x</option>
          <option value="2">2.0x</option><option value="2.5">2.5x</option><option value="3">3.0x</option>
        </select>
      </label>`;
    const offsetIn = el.querySelector('#offsetIn');
    const offsetOut = el.querySelector('#offsetOut');
    const speedIn = el.querySelector('#speedIn');
    const showOffset = () => { offsetOut.textContent = `${game.offsetMs > 0 ? '+' : ''}${game.offsetMs}ms`; };
    offsetIn.value = game.offsetMs;
    showOffset();
    offsetIn.addEventListener('input', () => { game.setOffset(Number(offsetIn.value)); showOffset(); });
    speedIn.value = String(game.speed);
    if (!speedIn.value) speedIn.value = '1.6';
    speedIn.addEventListener('change', () => { game.setSpeed(Number(speedIn.value)); speedIn.blur(); });
    return { syncOffset() { offsetIn.value = game.offsetMs; showOffset(); } };
  }

  function showResults(overlay, res, { onRetry, onClose } = {}) {
    const c = res.counts;
    const errHint = Math.abs(res.meanErr) < 12 ? '싱크가 잘 맞아요'
      : res.meanErr > 0 ? `평균 ${Math.round(res.meanErr)}ms 늦게 눌렀어요 → 판정 싱크를 +쪽으로`
        : `평균 ${Math.round(-res.meanErr)}ms 빨리 눌렀어요 → 판정 싱크를 −쪽으로`;
    overlay.innerHTML = `
      <div class="result">
        <div class="rank rank-${res.rank}">${res.rank}</div>
        <div class="score">${res.score.toLocaleString()}</div>
        <div class="acc">정확도 ${res.accuracy.toFixed(1)}% · 최대 콤보 ${res.maxCombo}</div>
        <ul class="counts">
          <li><b style="color:#8cff8a">PERFECT</b>${c.PERFECT}</li>
          <li><b style="color:#5fd4ff">GREAT</b>${c.GREAT}</li>
          <li><b style="color:#ffd25e">GOOD</b>${c.GOOD}</li>
          <li><b style="color:#ff5d6c">MISS</b>${c.MISS}</li>
        </ul>
        <p class="small">${errHint}</p>
        <div class="row">
          <button data-act="retry">다시 하기</button>
          <button data-act="close" class="ghost">닫기</button>
        </div>
      </div>`;
    overlay.hidden = false;
    overlay.querySelector('[data-act="retry"]').onclick = () => { overlay.hidden = true; if (onRetry) onRetry(); };
    overlay.querySelector('[data-act="close"]').onclick = () => { overlay.hidden = true; if (onClose) onClose(); };
  }

  global.TubeStep = {
    TubePlayer, StepGame, bindInput, bindOneButton, runLoop, roundRect, JUDGES, MISS, IS_TOUCH, mountSettings, showResults, setPlaying,
    parseVideoId, hashStr, mulberry32, store,
  };
})(window);
