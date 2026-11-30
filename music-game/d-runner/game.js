// D · 박자 러너: 캐릭터는 제자리에서 달리고 장애물이 박자에 맞춰 다가온다.
// 낮은 장애물 = 짧게 눌러 점프, 파란 천장 = 끝날 때까지 눌러서 슬라이드.
'use strict';
(function () {
  const { StepGame, mountBpmPage, mulberry32, roundRect, MISS } = TubeStep;

  const HURDLE = '#ff6fae';
  const CEILING = '#5fd4ff';
  const HERO = '#ffd25e';

  class RunnerGame extends StepGame {
    constructor(canvas) {
      super(canvas);
      this.jumpAt = -1e9;
      this.missAt = -1e9;
    }

    press(lane, songTime) {
      this.jumpAt = performance.now();
      super.press(lane, songTime);
    }

    applyJudge(judge, errMs) {
      if (judge === MISS) this.missAt = performance.now();
      super.applyJudge(judge, errMs);
    }

    render() {
      const { ctx, dpr, w, h } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const perf = performance.now();
      const t = this.now - this.offsetMs / 1000;
      const gy = h * 0.7; // 땅
      const px = Math.max(56, w * 0.2); // 캐릭터 위치
      const pps = Math.max(w, 360) * 0.38 * this.speed;
      const xAt = (time) => px + (time - t) * pps;
      const unit = Math.max(0.8, Math.min(1.4, h / 520));

      // 하늘
      const sky = ctx.createLinearGradient(0, 0, 0, gy);
      sky.addColorStop(0, '#0d0b1c');
      sky.addColorStop(1, '#2a1838');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, gy);

      // 먼 건물 (느리게 흐름)
      const far = (t * pps * 0.2) % 90;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      for (let i = -1; i < w / 90 + 2; i++) {
        const x = i * 90 - far;
        const bh = 40 + ((i * 37 + Math.floor((t * pps * 0.2) / 90) * 37) % 5 + 5) % 5 * 22;
        ctx.fillRect(x, gy - bh * unit, 60, bh * unit);
      }

      // 땅
      ctx.fillStyle = '#120f1c';
      ctx.fillRect(0, gy, w, h - gy);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(0, gy, w, 2);

      // 박자 눈금
      if (this.beatGrid && this.mode === 'play') {
        const beat = 60 / this.beatGrid.bpm;
        const kStart = Math.floor((t - (px / pps) - this.beatGrid.phase) / beat);
        for (let k = kStart; ; k++) {
          const x = xAt(this.beatGrid.phase + k * beat);
          if (x > w) break;
          if (x < 0) continue;
          ctx.fillStyle = k % 4 === 0 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.12)';
          ctx.fillRect(x, gy + 2, 2, k % 4 === 0 ? 14 : 7);
        }
      }

      // 판정 위치 표시
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(px - 1, 0, 2, gy);

      // 장애물
      const heroH = 40 * unit;
      const slideH = 18 * unit;
      const ceilBottom = gy - slideH - 12 * unit;
      const ceilTop = Math.max(40, ceilBottom - 90 * unit);
      if (this.mode === 'play') {
        for (let i = Math.max(0, this.cursor - 12); i < this.notes.length; i++) {
          const n = this.notes[i];
          const x0 = xAt(n.t);
          if (x0 > w + 40) break;
          const hit = n.judge && n.judge !== MISS;
          if (n.dur) {
            const x1 = xAt(n.t + n.dur);
            if (x1 < -20) continue;
            const active = this.holding && this.holding.note === n;
            const broken = n.broken || (n.judge === MISS);
            ctx.globalAlpha = broken ? 0.35 : 1;
            ctx.fillStyle = broken ? '#ff5d6c' : CEILING;
            roundRect(ctx, x0, ceilTop, x1 - x0, ceilBottom - ceilTop, 6);
            ctx.fill();
            // 줄무늬
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            for (let sx = x0 + 6; sx < x1 - 6; sx += 18) ctx.fillRect(sx, ceilTop + 4, 8, ceilBottom - ceilTop - 8);
            ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.8)';
            ctx.fillRect(x0, ceilBottom - 4, x1 - x0, 4);
            ctx.globalAlpha = 1;
            // 시작 표시: 아래로 꺾인 화살표
            if (!hit && !broken) {
              ctx.strokeStyle = CEILING;
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(x0 - 8, gy + 22); ctx.lineTo(x0, gy + 30); ctx.lineTo(x0 + 8, gy + 22);
              ctx.stroke();
            }
          } else {
            if (hit || x0 < -30) continue;
            const hw = 12 * unit;
            const hh = 28 * unit;
            ctx.fillStyle = n.judge === MISS ? 'rgba(255,93,108,0.4)' : HURDLE;
            roundRect(ctx, x0 - hw, gy - hh, hw * 2, hh, 4);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillRect(x0 - hw + 3, gy - hh + 3, hw * 2 - 6, 3);
          }
        }
      }

      // 캐릭터
      const sliding = !!this.holding;
      const jp = (perf - this.jumpAt) / 380;
      const lift = !sliding && jp < 1 ? 4 * 70 * unit * jp * (1 - jp) : 0;
      const missed = perf - this.missAt < 450 && Math.floor((perf - this.missAt) / 75) % 2 === 0;
      const bw = sliding ? 46 * unit : 30 * unit;
      const bh = sliding ? slideH : heroH;
      const step = !sliding && lift === 0 ? Math.abs(Math.sin(perf / 90)) * 3 : 0; // 달리는 흔들림
      const hx = px - bw / 2;
      const hy = gy - bh - lift - step;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(px, gy + 3, bw * 0.55 * (1 - Math.min(0.5, lift / 300)), 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = missed ? '#ff5d6c' : HERO;
      roundRect(ctx, hx, hy, bw, bh, 8);
      ctx.fill();
      ctx.fillStyle = '#0b0a12';
      ctx.beginPath();
      ctx.arc(hx + bw * 0.72, hy + Math.min(12 * unit, bh * 0.4), 3.5 * unit, 0, Math.PI * 2);
      ctx.fill();

      // 히트 이펙트: 캐릭터 주변으로 튀는 조각
      for (const e of this.effects) {
        const age = (perf - e.at) / 380;
        if (age >= 1) continue;
        ctx.globalAlpha = 1 - age;
        ctx.fillStyle = e.color;
        for (let j = 0; j < 6; j++) {
          const a = -Math.PI / 2 + (j - 2.5) * 0.45;
          const d = 14 + age * 50;
          ctx.fillRect(px + 12 + Math.cos(a) * d, gy - heroH / 2 + Math.sin(a) * d, 5, 5);
        }
      }
      ctx.globalAlpha = 1;

      this.drawCommon({ judgeY: Math.max(60, gy - 170 * unit), comboY: gy + (h - gy) * 0.45 });
    }
  }

  // ---------- 장애물 생성 ----------
  const LEVELS = {
    easy:   { every: 2, beat: 0.85, off: 0,    hold: 0.15, holdBeats: [1, 2],    rest: 0.1 },
    normal: { every: 1, beat: 0.7,  off: 0.12, hold: 0.22, holdBeats: [1, 2],    rest: 0.08 },
    hard:   { every: 1, beat: 0.85, off: 0.35, hold: 0.25, holdBeats: [1, 2, 3], rest: 0.04 },
  };

  function generateChart({ bpm, phase, duration, level, seed }) {
    const P = LEVELS[level];
    const rng = mulberry32(seed);
    const beat = 60 / bpm;
    const half = beat / 2;
    const end = duration - 1.5;
    const notes = [];
    let restBar = false;
    let skipUntil = -Infinity;

    for (let k = Math.ceil((2.5 - phase) / half); ; k++) {
      const t = phase + k * half;
      if (t > end) break;
      const onBeat = k % 2 === 0;
      const beatNo = Math.floor(k / 2);
      const barStart = onBeat && beatNo % 4 === 0;
      if (t < skipUntil) continue;

      if (barStart) {
        restBar = rng() < P.rest;
        if (!restBar && rng() < P.hold) {
          const beats = P.holdBeats[Math.floor(rng() * P.holdBeats.length)];
          const dur = beats * beat;
          if (t + dur <= end) {
            notes.push({ t, lane: 0, dur });
            skipUntil = t + dur + beat - 1e-6; // 떼고 나서 한 박 쉬기
            continue;
          }
        }
      }
      if (restBar) continue;

      if (onBeat) {
        if (beatNo % P.every !== 0 || rng() > P.beat) continue;
      } else if (rng() > P.off) {
        continue;
      }
      notes.push({ t, lane: 0 });
    }
    return notes;
  }

  mountBpmPage({ game: new RunnerGame(document.getElementById('game')), generateChart, oneButton: true });
})();
