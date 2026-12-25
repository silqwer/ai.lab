// 쇼츠 시리즈 공용: 색, 도구, 배경 질감, 글자, 자막, 장면 전환. EP.2부터 쓴다.
// 편마다 Kit.episode({ series, scenes, draws, endAt }) 를 불러 window.Shorts 를 만든다.
(() => {
  "use strict";

  const W = 1080, H = 1920, FPS = 30;
  const INK = "#15120f", PAPER = "#efe4cc", DIM = "rgba(239,228,204,.55)", AMBER = "#f2a33a", RED = "#e0573a";
  const SANS = '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
  const SERIF = '"Noto Serif KR", "AppleMyungjo", serif';

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const outCubic = (k) => 1 - Math.pow(1 - k, 3);
  const inOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const outBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const fmt = (n) => Math.round(n).toLocaleString("ko-KR");

  function drawPart(c, kind, x, y, r, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(2, r * 0.18);
    if (kind === 0) { // 톱니
      c.beginPath(); c.arc(0, 0, r * 0.72, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * Math.PI) / 4); c.fillRect(-r * 0.14, -r, r * 0.28, r * 0.3); c.restore(); }
      c.beginPath(); c.arc(0, 0, r * 0.22, 0, Math.PI * 2); c.fill();
    } else if (kind === 1) { // 볼트
      c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.lineTo(Math.cos(a) * r * 0.5, -r * 0.55 + Math.sin(a) * r * 0.3); } c.closePath(); c.fill();
      c.fillRect(-r * 0.16, -r * 0.4, r * 0.32, r * 1.3);
    } else if (kind === 2) { // 판
      c.strokeRect(-r, -r * 0.45, r * 2, r * 0.9);
      c.beginPath(); c.arc(-r * 0.6, 0, r * 0.12, 0, Math.PI * 2); c.arc(r * 0.6, 0, r * 0.12, 0, Math.PI * 2); c.fill();
    } else if (kind === 3) { // 링
      c.beginPath(); c.arc(0, 0, r * 0.75, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(0, 0, r * 0.4, 0, Math.PI * 2); c.stroke();
    } else { // 스프링
      c.beginPath(); c.moveTo(-r, 0); for (let i = 0; i < 6; i++) c.lineTo(-r + ((i + 0.5) * 2 * r) / 6, i % 2 ? r * 0.45 : -r * 0.45); c.lineTo(r, 0); c.stroke();
    }
    c.restore();
  }

  const grain = (() => {
    const g = document.createElement("canvas"); g.width = g.height = 256; const gc = g.getContext("2d"), img = gc.createImageData(256, 256), r = rng(7);
    for (let i = 0; i < img.data.length; i += 4) { const v = r() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    gc.putImageData(img, 0, 0); return g;
  })();

  function background(c, t) {
    c.fillStyle = INK; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(540, 820, 80, 540, 900, 1150);
    g.addColorStop(0, "rgba(120,92,58,.38)"); g.addColorStop(0.55, "rgba(60,45,30,.18)"); g.addColorStop(1, "rgba(0,0,0,.65)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  function filmTexture(c, t) {
    const f = Math.floor(t * FPS), r = rng(f * 31 + 5);
    c.save(); c.globalAlpha = 0.07; c.globalCompositeOperation = "overlay";
    const ox = -Math.floor(r() * 256), oy = -Math.floor(r() * 256);
    for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) c.drawImage(grain, x, y);
    c.restore();
    // 필름 긁힘: 가끔 세로 실선
    if (r() < 0.35) { c.save(); c.strokeStyle = "rgba(239,228,204,.10)"; c.lineWidth = 1.5; c.beginPath(); const x = r() * W; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * 30, H); c.stroke(); c.restore(); }
  }

  function bigYear(c, text, y, k, size = 230) {
    if (k <= 0) return;
    c.save(); c.globalAlpha = clamp(k * 1.6); c.fillStyle = PAPER; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = `900 ${size}px ${SERIF}`;
    const s = lerp(1.18, 1, outCubic(k)); c.translate(540, y); c.scale(s, s);
    c.fillText(text, 0, 0); c.restore();
  }
  function label(c, text, x, y, size, col = DIM, weight = 700, align = "center", font = SANS) {
    c.save(); c.fillStyle = col; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(text, x, y); c.restore();
  }

  // 자막: **강조** 파싱 → 단어 단위로 줄바꿈 → 한 단어씩 떠오름
  const CAP = { x: 90, w: 860, y: 1250, size: 62, lh: 92 };
  const capCache = new Map();
  function layoutCaption(c, cap) {
    if (capCache.has(cap)) return capCache.get(cap);
    // 단어 = 띄어쓰기 사이 덩어리. 한 단어 안에서 색이 바뀔 수 있다 ("**차대번호**가" → 주황 + 흰색 조각)
    const words = []; let cur = null;
    cap.split("**").forEach((chunk, i) => chunk.split(/( )/).forEach((piece) => {
      if (piece === " ") { cur = null; return; }
      if (!piece) return;
      if (!cur) { cur = { segs: [] }; words.push(cur); }
      cur.segs.push({ s: piece, hl: i % 2 === 1 });
    }));
    c.font = `800 ${CAP.size}px ${SANS}`;
    const space = c.measureText(" ").width, lines = [[]]; let lw = 0;
    for (const word of words) {
      let x = 0; for (const sg of word.segs) { sg.dx = x; x += c.measureText(sg.s).width; } word.width = x;
      if (lw > 0 && lw + space + word.width > CAP.w) { lines.push([]); lw = 0; }
      word.x = lw === 0 ? 0 : lw + space; lw = word.x + word.width; lines[lines.length - 1].push(word);
    }
    const out = { lines, n: words.length }; capCache.set(cap, out); return out;
  }
  function caption(c, cap, u, dur) {
    const L = layoutCaption(c, cap), out = seg(u, dur - 0.25, dur);
    c.save(); c.font = `800 ${CAP.size}px ${SANS}`; c.textBaseline = "middle";
    let idx = 0;
    L.lines.forEach((line, li) => {
      const y = CAP.y + li * CAP.lh, wEnd = line[line.length - 1].x + line[line.length - 1].width;
      // 줄 뒤 반투명 띠
      const first = seg(u, 0.05 + idx * 0.085, 0.05 + idx * 0.085 + 0.2);
      c.globalAlpha = first * (1 - out) * 0.72; c.fillStyle = "#0b0907";
      c.beginPath(); c.roundRect(CAP.x - 22, y - CAP.lh / 2 + 6, wEnd + 44, CAP.lh - 12, 14); c.fill();
      for (const word of line) {
        const k = outCubic(seg(u, 0.05 + idx * 0.085, 0.05 + idx * 0.085 + 0.22));
        c.globalAlpha = k * (1 - out);
        for (const sg of word.segs) { c.fillStyle = sg.hl ? AMBER : PAPER; c.fillText(sg.s, CAP.x + word.x + sg.dx, y + (1 - k) * 18); }
        idx++;
      }
    });
    c.restore();
  }

  // 마지막 장면을 덮는 파츠핏 끝 화면 (k: 0~1)
  function endCard(c, k) {
    if (k <= 0) return;
    c.save(); c.globalAlpha = k; c.fillStyle = INK; c.fillRect(0, 0, W, H);
    label(c, "내 차에 맞는 부품,", 540, 760, 76, PAPER, 900);
    label(c, "파츠핏에서 한번에!", 540, 860, 76, AMBER, 900);
    c.strokeStyle = "rgba(239,228,204,.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(390, 950); c.lineTo(690, 950); c.stroke();
    label(c, "Partsfit", 540, 1020, 48, PAPER, 800, "center", SERIF);
    c.restore();
  }

  // endAt: 마지막 장면에서 끝 화면이 뜨기 시작하는 초 (자막은 그때 내린다)
  function episode({ series, scenes, draws, endAt }) {
    const DUR = scenes[scenes.length - 1].t1, last = scenes.length - 1;
    const sceneAt = (t) => { const i = scenes.findIndex((s) => t < s.t1); return i < 0 ? last : i; };
    function draw(c, t) {
      t = clamp(t, 0, DUR - 1e-3);
      const i = sceneAt(t), sc = scenes[i], u = t - sc.t0;
      background(c, t);
      c.save(); c.globalAlpha = i === 0 ? 1 : seg(u, 0, 0.25); draws[i](c, u, t); c.restore();
      if (i !== last || u < endAt) caption(c, sc.cap, u, i === last ? endAt : sc.t1 - sc.t0);
      if (i === last) endCard(c, seg(u, endAt, endAt + 0.7));
      c.fillStyle = "rgba(239,228,204,.16)"; c.fillRect(90, 118, 900, 6);
      c.fillStyle = AMBER; c.fillRect(90, 118, 900 * (t / DUR), 6);
      label(c, series, 90, 168, 34, DIM, 700, "left");
      filmTexture(c, t);
    }
    window.Shorts = { W, H, FPS, DUR, SCENES: scenes, draw, sceneAt, resetText: () => capCache.clear() };
  }

  window.Kit = { W, H, INK, PAPER, DIM, AMBER, RED, SANS, SERIF, clamp, lerp, seg, outCubic, inOutCubic, outBack, rng, fmt, drawPart, bigYear, label, episode };
})();
