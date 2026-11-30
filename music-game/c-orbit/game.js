// C · 회전 궤도: 공 하나가 다른 공을 축으로 박자당 반 바퀴씩 돈다.
// 다음 칸에 닿는 순간 누르면 축이 넘어간다. 칸 사이 각도가 곧 박자 간격이다.
'use strict';
(function () {
  const { StepGame, mountBpmPage, mulberry32, roundRect } = TubeStep;

  const COLOR_FAST = '#ff6fae'; // 반 박 (왼쪽으로 꺾임)
  const COLOR_BEAT = '#5fd4ff'; // 한 박 (직진)
  const COLOR_SLOW = '#ffd25e'; // 한 박 반 (오른쪽으로 꺾임)
  const BALLS = ['#ff9a5f', '#5fd4ff'];

  class OrbitGame extends StepGame {
    constructor(canvas) {
      super(canvas);
      this.cam = { x: 0, y: 0 };
      this.tc = 0; // 지금 축이 되는 칸 번호
      this.lastFrame = performance.now();
      this.buildPath();
    }

    get beat() { return 60 / ((this.beatGrid && this.beatGrid.bpm) || 120); }

    setChart(notes) {
      super.setChart(notes);
      this.buildPath();
    }

    startPlay() {
      super.startPlay();
      this.tc = 0;
    }

    // 노트 시각으로 칸 위치를 만든다. 공은 박자당 π만큼 돌고, 다음 노트 시각에 공이 있는 자리가 다음 칸.
    buildPath() {
      const beat = this.beat;
      const omega = Math.PI / beat;
      const start = { t: this.notes.length ? this.notes[0].t - beat : 0, x: 0, y: 0, th: Math.PI, heading: 0, gap: beat, start: true };
      this.tiles = [start];
      let prev = start;
      for (const n of this.notes) {
        const a = prev.th + omega * (n.t - prev.t);
        n.x = prev.x + Math.cos(a);
        n.y = prev.y + Math.sin(a);
        n.heading = a;
        n.th = a + Math.PI; // 축이 바뀌면 공은 방금 떠난 칸 쪽에 있다
        n.gap = n.t - prev.t;
        this.tiles.push(n);
        prev = n;
      }
      this.tc = 0;
      this.cam = { x: 0.5, y: 0 };
    }

    tileColor(n) {
      const g = n.gap / this.beat;
      return g < 0.75 ? COLOR_FAST : g > 1.25 ? COLOR_SLOW : COLOR_BEAT;
    }

    render() {
      const { ctx, dpr, w, h } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const perf = performance.now();
      const dt = Math.min(0.1, (perf - this.lastFrame) / 1000);
      this.lastFrame = perf;
      const idle = !this.notes.length;
      const t = idle ? perf / 1000 : this.now - this.offsetMs / 1000;
      const T = this.tiles;

      // 현재 축 찾기 (되감기 대비)
      if (this.tc >= T.length || (this.tc > 0 && T[this.tc].t > t)) this.tc = 0;
      while (this.tc + 1 < T.length && T[this.tc + 1].t <= t) this.tc++;
      const piv = T[this.tc];
      const ang = piv.th + (Math.PI / this.beat) * (t - piv.t);
      const bx = piv.x + Math.cos(ang);
      const by = piv.y + Math.sin(ang);

      // 카메라: 축과 다음 칸 사이를 부드럽게 따라감
      const next = T[this.tc + 1] || piv;
      const tx = piv.x * 0.55 + next.x * 0.45;
      const ty = piv.y * 0.55 + next.y * 0.45;
      if (Math.hypot(tx - this.cam.x, ty - this.cam.y) > 6) { this.cam.x = tx; this.cam.y = ty; }
      const k = Math.min(1, dt * 4);
      this.cam.x += (tx - this.cam.x) * k;
      this.cam.y += (ty - this.cam.y) * k;

      const S = Math.max(46, Math.min(120, Math.min(w, h) * 0.17 * (this.speed / 1.6)));
      const ox = w / 2;
      const oy = h * 0.52;
      const sx = (x) => ox + (x - this.cam.x) * S;
      const sy = (y) => oy + (y - this.cam.y) * S;

      // 배경 (박자마다 살짝 밝아짐)
      let pulse = 0;
      if (this.beatGrid && !idle) {
        const ph = ((t - this.beatGrid.phase) / this.beat) % 1;
        pulse = Math.max(0, 1 - (ph < 0 ? ph + 1 : ph) * 4) * 0.5;
      }
      const bg = ctx.createRadialGradient(w / 2, h * 0.5, 10, w / 2, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, `rgba(${40 + pulse * 30}, ${30 + pulse * 20}, ${70 + pulse * 40}, 1)`);
      bg.addColorStop(1, '#07060c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 길
      const from = Math.max(0, this.tc - 3);
      const to = Math.min(T.length - 1, this.tc + 24);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = S * 0.5;
      ctx.beginPath();
      for (let i = from; i <= to; i++) {
        if (i === from) ctx.moveTo(sx(T[i].x), sy(T[i].y));
        else ctx.lineTo(sx(T[i].x), sy(T[i].y));
      }
      ctx.stroke();

      // 칸 (먼 칸부터 그려서 가까운 칸이 위로)
      const size = S * 0.6;
      for (let i = to; i >= from; i--) {
        const n = T[i];
        const x = sx(n.x);
        const y = sy(n.y);
        if (x < -size || x > w + size || y < -size || y > h + size) continue;
        let color;
        let alpha;
        if (n.start) { color = '#ffffff'; alpha = 0.2; }
        else if (i <= this.tc || n.judge) {
          const age = Math.max(0, t - n.t) / 0.5;
          if (age >= 1 && i < this.tc) continue;
          color = n.judge ? n.judge.color : '#ff5d6c';
          alpha = Math.max(0.15, 0.9 - age * 0.75);
        } else {
          color = this.tileColor(n);
          alpha = Math.max(0.12, 1 - (i - this.tc - 1) / 20);
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(n.heading);
        ctx.globalAlpha = alpha;
        roundRect(ctx, -size / 2, -size / 2, size, size, size * 0.22);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        roundRect(ctx, -size / 2 + 4, -size / 2 + 4, size - 8, size - 8, size * 0.18);
        ctx.fill();
        if (n.judge && n.judge.name === 'MISS') {
          ctx.strokeStyle = '#ff5d6c';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-size * 0.2, -size * 0.2); ctx.lineTo(size * 0.2, size * 0.2);
          ctx.moveTo(size * 0.2, -size * 0.2); ctx.lineTo(-size * 0.2, size * 0.2);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // 다음 칸으로 좁혀오는 링 (누를 타이밍)
      if (!idle && this.tc + 1 < T.length) {
        const r = (next.t - t) / this.beat;
        if (r < 1.5) {
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = 0.25 + 0.6 * (1 - r / 1.5);
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(sx(next.x), sy(next.y), size * 0.45 * (1 + r * 1.4), 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // 궤도
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx(piv.x), sy(piv.y), S, 0, Math.PI * 2);
      ctx.stroke();

      // 공 두 개 (축이 넘어갈 때마다 색이 바뀜)
      const ballR = S * 0.2;
      const pivColor = BALLS[this.tc % 2];
      const orbColor = BALLS[(this.tc + 1) % 2];
      for (let j = 8; j >= 1; j--) { // 꼬리
        const a = ang - j * 0.09;
        ctx.globalAlpha = 0.28 * (1 - j / 9);
        ctx.fillStyle = orbColor;
        ctx.beginPath();
        ctx.arc(sx(piv.x + Math.cos(a)), sy(piv.y + Math.sin(a)), ballR * (1 - j / 14), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const [x, y, c] of [[piv.x, piv.y, pivColor], [bx, by, orbColor]]) {
        ctx.shadowColor = c;
        ctx.shadowBlur = 18;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(sx(x), sy(y), ballR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // 히트 이펙트: 칸에서 퍼지는 링
      for (const e of this.effects) {
        const age = (perf - e.at) / 420;
        if (age >= 1 || !e.note) continue;
        ctx.globalAlpha = (1 - age) * 0.9;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx(e.note.x), sy(e.note.y), size * (0.5 + age * 1.2), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      this.drawCommon({ judgeY: h * 0.17, comboY: h * 0.84 });
    }
  }

  // ---------- 길 생성 ----------
  // 8분음표 칸 수: 1칸(반 박)=왼쪽 90°, 2칸(한 박)=직진, 3칸(한 박 반)=오른쪽 90°.
  // 진행 방향을 위·오른쪽·아래로만 제한해 길이 자기 자신과 겹치지 않게 한다.
  const LEVELS = {
    easy:   { fast: 0.0,  slow: 0.22, fastToReturn: 0.6 },
    normal: { fast: 0.22, slow: 0.22, fastToReturn: 0 },
    hard:   { fast: 0.42, slow: 0.2,  fastToReturn: 0 },
  };

  function generateChart({ bpm, phase, duration, level, seed }) {
    const P = LEVELS[level];
    const rng = mulberry32(seed);
    const half = 30 / bpm;
    const end = duration - 1.5;
    let k = Math.ceil((2.5 - phase) / half);
    if (k % 2) k++; // 정박에서 시작
    let heading = 0; // -1 위, 0 오른쪽, 1 아래
    const notes = [];
    while (phase + k * half <= end) {
      notes.push({ t: phase + k * half, lane: 0 });
      let step = 2;
      const r = rng();
      if (heading === 1 && P.fastToReturn && rng() < P.fastToReturn) step = 1;
      else if (r < P.fast && heading > -1) step = 1;
      else if (r < P.fast + P.slow && heading < 1) step = 3;
      heading += step - 2;
      k += step;
    }
    return notes;
  }

  mountBpmPage({ game: new OrbitGame(document.getElementById('game')), generateChart, oneButton: true });
})();
