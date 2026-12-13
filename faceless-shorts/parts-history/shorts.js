// 부품으로 보는 자동차사 EP.1 · 자동차 3대를 부품 2,163개로 쪼갠 날
// 세로 1080x1920 캔버스. 화면은 시간 t 하나로 정해진다: draw(t).
(() => {
  "use strict";

  const W = 1080, H = 1920, FPS = 30;
  const INK = "#15120f", PAPER = "#efe4cc", DIM = "rgba(239,228,204,.55)", AMBER = "#f2a33a", RED = "#e0573a";
  const SANS = '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
  const SERIF = '"Noto Serif KR", "AppleMyungjo", serif';

  // ------------------------------------------------------------------ 대본
  // say: 브라우저 내레이션 문장. cap: 화면 자막 (**강조**는 주황).
  const SCENES = [
    { t0: 0, t1: 5, cap: "1908년 영국, 누군가 **자동차 3대**를 통째로 분해했습니다.", say: "1908년 영국, 누군가 자동차 세 대를 통째로 분해했습니다." },
    { t0: 5, t1: 10, cap: "한 대에 721개씩, **부품 2,163개**를 한 더미에 섞었죠.", say: "한 대에 칠백이십일 개씩, 부품 이천백육십삼 개를 한 더미에 섞었죠." },
    { t0: 10, t1: 15, cap: "그중 **89개**는 창고의 새 부품으로 바꿔 넣고요.", say: "그중 팔십구 개는 창고의 새 부품으로 바꿔 넣고요." },
    { t0: 15, t1: 21, cap: "다시 조립한 세 대는 **500마일**을 달렸습니다. 문제없이.", say: "다시 조립한 세 대는 오백 마일을 달렸습니다. 문제없이." },
    { t0: 21, t1: 26, cap: "부품은 **서로 바꿔 끼울 수 있다**는 게 증명된 날이에요.", say: "부품은 서로 바꿔 끼울 수 있다는 게 증명된 날이에요." },
    { t0: 26, t1: 32, cap: "그런데 **맞는 부품을 찾는 일**은 또 다른 문제였어요. 정비소는 수십 년간 두꺼운 카탈로그를 뒤졌죠.", say: "그런데 맞는 부품을 찾는 일은 또 다른 문제였어요. 정비소는 수십 년간 두꺼운 카탈로그를 뒤졌죠." },
    { t0: 32, t1: 37, cap: "1981년 미국에서 **17자리 차대번호**가 표준이 되면서 차를 정확히 가려낼 수 있게 됐고", say: "1981년 미국에서 열일곱 자리 차대번호가 표준이 되면서 차를 정확히 가려낼 수 있게 됐고" },
    { t0: 37, t1: 42, cap: "오늘 자동차 한 대의 부품은 흔히 **약 3만 개**라고 하죠.", say: "오늘 자동차 한 대의 부품은 흔히 약 삼만 개라고 하죠." },
    { t0: 42, t1: 49, cap: "그래서 이제는 순서가 바뀌었습니다. **차를 먼저 알려주면**, 맞는 부품이 찾아오죠.", say: "그래서 이제는 순서가 바뀌었습니다. 차를 먼저 알려주면, 맞는 부품이 찾아오죠. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];
  const DUR = SCENES[SCENES.length - 1].t1;

  // ------------------------------------------------------------------ 도구
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const outCubic = (k) => 1 - Math.pow(1 - k, 3);
  const inOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const outBack = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const fmt = (n) => Math.round(n).toLocaleString("ko-KR");
  const sceneAt = (t) => { for (let i = 0; i < SCENES.length; i++) if (t < SCENES[i].t1) return i; return SCENES.length - 1; };

  // ------------------------------------------------------------------ 1908년 자동차 (옆모습)
  const CARS = [{ x: 205, y: 820 }, { x: 540, y: 820 }, { x: 875, y: 820 }];
  const CAR_S = 0.86;

  function wheel(c, x, y, r, ang, lw) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.82, 0, Math.PI * 2); c.lineWidth = lw * 0.5; c.stroke(); c.lineWidth = lw;
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = ang + (i * Math.PI) / 5; c.moveTo(x + Math.cos(a) * r * 0.14, y + Math.sin(a) * r * 0.14); c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); }
    c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.14, 0, Math.PI * 2); c.fill();
  }

  // 원점 = 차 가운데 바닥. 차 너비 약 300.
  function drawCar(c, x, y, s, alpha, ang = 0, col = PAPER) {
    if (alpha <= 0.002) return;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= alpha;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; c.lineJoin = "round"; c.lineCap = "round";
    wheel(c, -92, -52, 52, ang, 4);
    wheel(c, 98, -48, 48, ang * 1.08, 4);
    c.beginPath(); // 흙받기
    c.arc(-92, -52, 64, Math.PI * 1.08, Math.PI * 1.92); c.moveTo(98 + 60 * Math.cos(Math.PI * 1.08), -48 + 60 * Math.sin(Math.PI * 1.08));
    c.arc(98, -48, 60, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.beginPath(); // 차대
    c.moveTo(-150, -86); c.lineTo(150, -86); c.stroke();
    c.beginPath(); // 뒷좌석 통
    c.moveTo(-150, -86); c.lineTo(-150, -150); c.quadraticCurveTo(-150, -168, -132, -168); c.lineTo(-40, -168); c.lineTo(-30, -86); c.stroke();
    c.beginPath(); // 등받이
    c.moveTo(-138, -168); c.lineTo(-146, -218); c.quadraticCurveTo(-110, -230, -76, -218); c.lineTo(-80, -168); c.stroke();
    c.beginPath(); // 앞 보닛 상자
    c.moveTo(-30, -86); c.lineTo(-22, -140); c.lineTo(120, -140); c.quadraticCurveTo(150, -140, 150, -112); c.lineTo(150, -86); c.stroke();
    c.beginPath(); // 보닛 루버
    for (let i = 0; i < 5; i++) { c.moveTo(20 + i * 20, -128); c.lineTo(20 + i * 20, -100); }
    c.lineWidth = 2.5; c.stroke(); c.lineWidth = 4;
    c.beginPath(); // 운전대
    c.moveTo(-10, -140); c.lineTo(-40, -205); c.stroke();
    c.beginPath(); c.ellipse(-44, -210, 22, 6, -0.35, 0, Math.PI * 2); c.stroke();
    c.beginPath(); // 전조등
    c.arc(158, -124, 10, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  // ------------------------------------------------------------------ 부품 입자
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

  // 차에서 부품이 나오는 자리 (차 기준 좌표)
  const ZONES = [[-92, -52, 46, 46], [98, -48, 42, 42], [-95, -128, 50, 36], [60, -112, 80, 24], [0, -88, 140, 6], [-110, -195, 26, 22]];
  const PARTS = (() => {
    const r = rng(1908), out = [];
    for (let ci = 0; ci < 3; ci++) for (let k = 0; k < 44; k++) {
      const z = ZONES[Math.floor(r() * ZONES.length)];
      const ox = CARS[ci].x + (z[0] + (r() * 2 - 1) * z[2]) * CAR_S, oy = CARS[ci].y + (z[1] + (r() * 2 - 1) * z[3]) * CAR_S;
      // 더미: 가운데 아래에 쌓인 언덕
      const u = (r() + r() + r()) / 3 * 2 - 1, px = 540 + u * 330, top = 1010 - 170 * Math.cos((u * Math.PI) / 2);
      out.push({ ci, kind: Math.floor(r() * 5), size: 9 + r() * 15, ox, oy, px, py: lerp(top, 1020, Math.pow(r(), 1.4)), r0: r() * 6.28, spin: (r() * 2 - 1) * 9, d1: 0.25 + r() * 1.9, d2: 0.15 + r() * 2.1, swap: false, arc: 120 + r() * 220 });
    }
    // 89개 바꿔 넣기 → 화면에서는 132개 중 그 비율(약 4%)보다 넉넉히 18개를 주황으로
    const pick = rng(89); let n = 0;
    while (n < 18) { const p = out[Math.floor(pick() * out.length)]; if (!p.swap) { p.swap = true; p.sd = n * 0.07; n++; } }
    return out;
  })();

  // ------------------------------------------------------------------ 배경, 질감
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

  // ------------------------------------------------------------------ 글자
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
  function counter(c, value, unit, y, k, col = PAPER) {
    if (k <= 0) return;
    c.save(); c.globalAlpha = clamp(k * 2); c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.font = `900 190px ${SANS}`; c.fillStyle = col; const vw = c.measureText(value).width;
    c.font = `700 64px ${SANS}`; const uw = c.measureText(unit).width;
    const x0 = 540 - (vw + 18 + uw) / 2;
    c.textAlign = "left"; c.font = `900 190px ${SANS}`; c.fillText(value, x0, y);
    c.font = `700 64px ${SANS}`; c.fillStyle = DIM; c.fillText(unit, x0 + vw + 18, y);
    c.restore();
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

  function chrome(c, t) {
    // 위쪽 진행 막대와 시리즈 이름
    c.fillStyle = "rgba(239,228,204,.16)"; c.fillRect(90, 118, 900, 6);
    c.fillStyle = AMBER; c.fillRect(90, 118, 900 * clamp(t / DUR), 6);
    label(c, "부품으로 보는 자동차사 · EP.1", 90, 168, 34, DIM, 700, "left");
  }

  // ------------------------------------------------------------------ 장면들
  function sceneCars(c, u, t) { // 0~5
    const k = outCubic(seg(u, 0.2, 1.6));
    bigYear(c, "1908", 470, seg(u, 0, 0.9));
    label(c, "영국 · 브룩랜즈 서킷", 540, 540, 40, DIM, 700);
    const z = lerp(1.06, 1, inOutCubic(seg(u, 0, 5)));
    c.save(); c.translate(540, 760); c.scale(z, z); c.translate(-540, -760);
    CARS.forEach((car, i) => drawCar(c, car.x, car.y + (1 - outCubic(seg(u, 0.3 + i * 0.25, 1.3 + i * 0.25))) * 60, CAR_S, seg(u, 0.3 + i * 0.25, 1.2 + i * 0.25)));
    c.restore();
    // 렌치 표시: 분해 직전
    c.save(); c.globalAlpha = seg(u, 3.4, 4.0) * (1 - seg(u, 4.6, 5)); label(c, "분해 시작", 540, 920, 44, AMBER, 800); c.restore();
    c.strokeStyle = "rgba(239,228,204,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(60, 822); c.lineTo(1020, 822); c.stroke();
    void k; void t;
  }

  function partPos(p, t) { // 장면 2~4 내내 이어지는 부품 위치
    let x = p.ox, y = p.oy, rot = p.r0, col = PAPER, a = 1;
    const e = outCubic(seg(t, 5 + p.d1, 5 + p.d1 + 1.1));
    x = lerp(p.ox, p.px, e); y = lerp(p.oy, p.py, e) - Math.sin(Math.PI * e) * p.arc; rot = p.r0 + p.spin * e;
    if (p.swap) {
      const out = inOutCubic(seg(t, 10.5 + p.sd, 10.5 + p.sd + 0.9)), inn = outCubic(seg(t, 12.2 + p.sd, 12.2 + p.sd + 1.0));
      if (inn > 0) { x = lerp(-80, p.px, inn); y = p.py - Math.sin(Math.PI * inn) * 160; col = AMBER; rot = p.r0 + 3 * (1 - inn); }
      else if (out > 0) { x = lerp(p.px, 1180, out); y = p.py - Math.sin(Math.PI * out) * 160; col = DIM; }
    }
    const back = outCubic(seg(t, 15.2 + p.d2, 15.2 + p.d2 + 0.9));
    if (back > 0) { x = lerp(p.px, p.ox, back); y = lerp(p.py, p.oy, back) - Math.sin(Math.PI * back) * p.arc * 0.7; rot = lerp(p.r0 + p.spin, p.r0, back); a = 1 - seg(t, 18.6, 19.4) * (p.swap ? 0.35 : 1); }
    return { x, y, rot, col, a };
  }
  function drawParts(c, t) {
    for (const p of PARTS) { const q = partPos(p, t); if (q.a <= 0.01) continue; c.save(); c.globalAlpha *= q.a; drawPart(c, p.kind, q.x, q.y, p.size, q.rot, q.col); c.restore(); }
  }

  function sceneExplode(c, u, t) { // 5~10
    CARS.forEach((car) => drawCar(c, car.x, car.y, CAR_S, lerp(1, 0.12, seg(u, 0.1, 1.6))));
    drawParts(c, t);
    counter(c, fmt(2163 * outCubic(seg(u, 0.3, 3.4))), "개", 520, seg(u, 0.1, 0.5));
    label(c, "721개 × 3대", 540, 590, 40, DIM, 700);
  }

  function sceneSwap(c, u, t) { // 10~15
    CARS.forEach((car) => drawCar(c, car.x, car.y, CAR_S, 0.12));
    drawParts(c, t);
    counter(c, fmt(89 * outCubic(seg(u, 0.4, 3.6))), "개 교체", 520, 1, AMBER);
    // 창고 표시
    c.save(); c.globalAlpha = seg(u, 1.8, 2.4) * (1 - seg(u, 4.4, 5));
    label(c, "← 창고의 새 부품", 220, 1110, 36, AMBER, 700); c.restore();
  }

  function sceneRun(c, u, t) { // 15~21
    const form = seg(u, 2.4, 3.8), drive = seg(u, 3.4, 6);
    // 속도선
    c.save(); c.globalAlpha = drive * 0.5; c.strokeStyle = PAPER; c.lineWidth = 3;
    const r = rng(500);
    for (let i = 0; i < 26; i++) { const y = 600 + r() * 300, len = 60 + r() * 160, sp = 900 + r() * 700, x = ((r() * W - (u - 3.4) * sp) % (W + 400) + W + 400) % (W + 400) - 200; c.globalAlpha = drive * (0.15 + r() * 0.35); c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke(); }
    c.restore();
    const ang = -Math.max(0, u - 3.4) * 14;
    CARS.forEach((car, i) => { const bob = Math.sin((u * 9 + i * 1.7)) * 3 * drive; drawCar(c, car.x, car.y + bob, CAR_S, lerp(0.12, 1, form), ang); });
    if (u < 4.6) drawParts(c, t);
    else for (const p of PARTS) if (p.swap) { const bob = Math.sin((u * 9 + p.ci * 1.7)) * 3 * drive; c.save(); c.globalAlpha = 0.75; drawPart(c, p.kind, p.ox, p.oy + bob, p.size * 0.8, p.r0, AMBER); c.restore(); }
    // 노면
    c.save(); c.strokeStyle = "rgba(239,228,204,.35)"; c.lineWidth = 2; c.setLineDash([40, 30]); c.lineDashOffset = (u - 3.4) * 900 * drive; c.beginPath(); c.moveTo(0, 822); c.lineTo(W, 822); c.stroke(); c.restore();
    counter(c, fmt(500 * inOutCubic(drive)), "마일", 520, seg(u, 3.2, 3.6));
    c.save(); c.globalAlpha = seg(u, 0, 0.4) * (1 - seg(u, 3.0, 3.3)); label(c, "다시 조립", 540, 470, 64, PAPER, 900); c.restore();
  }

  function trophy(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = PAPER; c.fillStyle = PAPER; c.lineWidth = 6; c.lineJoin = "round";
    c.beginPath(); c.moveTo(-120, -260); c.lineTo(120, -260); c.bezierCurveTo(120, -120, 60, -60, 0, -50); c.bezierCurveTo(-60, -60, -120, -120, -120, -260); c.stroke();
    c.beginPath(); c.arc(-120, -200, 46, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.beginPath(); c.arc(120, -200, 46, Math.PI * 1.5, Math.PI * 0.5); c.stroke();
    c.beginPath(); c.moveTo(0, -50); c.lineTo(0, 10); c.stroke();
    c.beginPath(); c.moveTo(-70, 10); c.lineTo(70, 10); c.lineTo(90, 60); c.lineTo(-90, 60); c.closePath(); c.stroke();
    c.font = `700 26px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("1908", 0, -170);
    c.restore();
  }
  function sceneTrophy(c, u) { // 21~26
    const k = outCubic(seg(u, 0, 1));
    c.save(); c.translate(540, 700); c.rotate(u * 0.12); c.globalAlpha = 0.16 * k; c.fillStyle = AMBER;
    for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, -720); c.lineTo(40, -720); c.closePath(); c.fill(); }
    c.restore();
    c.save(); c.globalAlpha = k; trophy(c, 540, 860 + (1 - k) * 40, 1.25); c.restore();
    label(c, "DEWAR TROPHY", 540, 340, 52, PAPER, 900, "center", SERIF);
    label(c, "영국 왕립자동차클럽(RAC) · 캐딜락 수상", 540, 405, 34, DIM, 700);
    const st = seg(u, 1.4, 1.9);
    if (st > 0) {
      c.save(); c.translate(540, 1010); c.rotate(-0.09); const s = lerp(1.9, 1, outBack(st)); c.scale(s, s); c.globalAlpha = clamp(st * 3);
      c.strokeStyle = RED; c.fillStyle = RED; c.lineWidth = 8; c.beginPath(); c.roundRect(-250, -62, 500, 124, 10); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.roundRect(-236, -48, 472, 96, 6); c.stroke();
      c.font = `900 72px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("호환 부품 증명", 0, 4); c.restore();
    }
  }

  function sceneCatalog(c, u) { // 26~32
    // 책 더미
    const books = [["PARTS LIST", 1931], ["SERVICE PARTS", 1948], ["부품 목록", 1957], ["PARTS CATALOG", 1966], ["부품 카탈로그", 1974], ["MICROFICHE", 1983]];
    books.forEach(([name, yr], i) => {
      const k = outCubic(seg(u, 0.1 + i * 0.16, 0.6 + i * 0.16)), y = 1080 - i * 74 - (1 - k) * 300, x = 540 + ((i * 37) % 5 - 2) * 12;
      if (k <= 0) return;
      c.save(); c.globalAlpha = k; c.translate(x, y); c.rotate(((i % 3) - 1) * 0.02);
      c.fillStyle = i % 2 ? "#2a231b" : "#33291f"; c.strokeStyle = PAPER; c.lineWidth = 3;
      c.beginPath(); c.roundRect(-300, -34, 600, 68, 6); c.fill(); c.stroke();
      c.strokeStyle = DIM; c.lineWidth = 2; c.beginPath(); c.moveTo(-260, -34); c.lineTo(-260, 34); c.moveTo(260, -34); c.lineTo(260, 34); c.stroke();
      c.fillStyle = PAPER; c.font = `700 28px ${i === 2 || i === 4 ? SANS : SERIF}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(name, -230, 2);
      c.textAlign = "right"; c.fillStyle = AMBER; c.fillText(String(yr), 230, 2);
      c.restore();
    });
    // 펼친 책: 넘어가는 페이지
    const open = outCubic(seg(u, 1.4, 2.2));
    if (open > 0) {
      c.save(); c.globalAlpha = open; c.translate(540, 560);
      c.fillStyle = "#e8dcc0"; c.strokeStyle = PAPER; c.lineWidth = 3;
      c.fillRect(-330, -170, 330, 340); c.fillRect(0, -170, 330, 340);
      c.fillStyle = "rgba(21,18,15,.45)";
      const r = rng(31 + Math.floor(u * 2.2));
      for (let side = -1; side <= 1; side += 2) for (let row = 0; row < 13; row++) { const w = 120 + r() * 150; c.fillRect(side < 0 ? -305 : 25, -145 + row * 24, w, 7); c.fillRect(side < 0 ? -40 : 290, -145 + row * 24, -28, 7); }
      // 넘기는 장
      const flip = (u * 2.2) % 1, ang = flip * Math.PI, wx = Math.cos(ang) * 330;
      c.fillStyle = "#f3ead6"; c.strokeStyle = "rgba(21,18,15,.35)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, -170); c.lineTo(wx, -170 - Math.sin(ang) * 22); c.lineTo(wx, 170 - Math.sin(ang) * 22); c.lineTo(0, 170); c.closePath(); c.fill(); c.stroke();
      // 돋보기
      const mx = Math.sin(u * 1.7) * 200, my = Math.cos(u * 1.3) * 90;
      c.strokeStyle = AMBER; c.lineWidth = 9; c.beginPath(); c.arc(mx, my, 62, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 14; c.beginPath(); c.moveTo(mx + 44, my + 44); c.lineTo(mx + 110, my + 110); c.stroke();
      c.restore();
    }
    // 시계
    const hrs = seg(u, 2.2, 6);
    c.save(); c.globalAlpha = seg(u, 2.2, 2.6); label(c, `한 부품 찾는 데 ${hrs < 0.5 ? "몇 분" : hrs < 0.85 ? "몇 십 분" : "몇 시간"}`, 540, 300, 46, AMBER, 800); c.restore();
  }

  const VIN = "KMXAB12CDEF345678";
  function sceneVin(c, u) { // 32~37
    bigYear(c, "1981", 440, seg(u, 0, 0.8), 200);
    label(c, "차대번호 · 미국 VIN 17자리 표준", 540, 520, 40, DIM, 700);
    const k = outCubic(seg(u, 0.3, 0.9)), x0 = 90, cw = 900 / 17, y = 700;
    c.save(); c.globalAlpha = k;
    c.fillStyle = "#211b15"; c.strokeStyle = PAPER; c.lineWidth = 4; c.beginPath(); c.roundRect(70, y - 80, 940, 160, 16); c.fill(); c.stroke();
    for (let i = 0; i < 17; i++) {
      const ch = seg(u, 0.8 + i * 0.1, 0.9 + i * 0.1), cx = x0 + cw * (i + 0.5);
      c.strokeStyle = "rgba(239,228,204,.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - cw / 2 + 5, y + 50); c.lineTo(cx + cw / 2 - 5, y + 50); c.stroke();
      if (ch > 0) { c.globalAlpha = k * ch; c.fillStyle = i < 3 ? AMBER : PAPER; c.font = `800 60px ui-monospace, Menlo, monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(VIN[i], cx, y + 4 - (1 - ch) * 14); c.globalAlpha = k; }
    }
    c.restore();
    // 묶음 설명
    const groups = [[0, 3, "제조사"], [3, 9, "차량 특성"], [9, 17, "연식 · 공장 · 일련번호"]];
    groups.forEach(([a, b, name], i) => {
      const g = outCubic(seg(u, 2.6 + i * 0.35, 3.1 + i * 0.35)); if (g <= 0) return;
      const xa = x0 + cw * a + 6, xb = x0 + cw * b - 6, yb = 820;
      c.save(); c.globalAlpha = g; c.strokeStyle = i === 0 ? AMBER : DIM; c.lineWidth = 3;
      c.beginPath(); c.moveTo(xa, yb); c.lineTo(xa, yb + 18); c.lineTo(xb, yb + 18); c.lineTo(xb, yb); c.stroke();
      label(c, name, (xa + xb) / 2, yb + 56, 32, i === 0 ? AMBER : PAPER, 700); c.restore();
    });
    c.save(); c.globalAlpha = seg(u, 3.8, 4.2); label(c, "번호는 설명용 예시", 540, 960, 28, "rgba(239,228,204,.38)", 500); c.restore();
  }

  function sceneDots(c, u) { // 37~42
    const cols = 200, rows = 150, x0 = 90, y0 = 300, dx = 900 / cols, dy = 840 / rows;
    const n = Math.floor(30000 * inOutCubic(seg(u, 0.4, 3.8)));
    c.fillStyle = "rgba(239,228,204,.07)"; c.fillRect(x0 - 4, y0 - 4, 908, 848);
    c.fillStyle = PAPER; c.globalAlpha = 0.85;
    const full = Math.floor(n / cols);
    for (let r = 0; r < full; r++) for (let q = 0; q < cols; q++) c.fillRect(x0 + q * dx, y0 + r * dy, 2.6, 2.6);
    c.fillStyle = AMBER; c.globalAlpha = 1;
    for (let q = 0; q < n % cols; q++) c.fillRect(x0 + q * dx, y0 + full * dy, 2.6, 2.6);
    c.globalAlpha = 1;
    // 숫자판
    c.save(); c.fillStyle = "rgba(11,9,7,.82)"; c.beginPath(); c.roundRect(190, 560, 700, 300, 24); c.fill(); c.restore();
    counter(c, fmt(n), "개", 770, 1);
    label(c, "점 하나 = 부품 하나", 540, 1185, 34, DIM, 700);
  }

  function sceneFit(c, u) { // 42~49
    // 내 차 카드
    const k = outCubic(seg(u, 0, 0.7));
    c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 40);
    c.fillStyle = "#211b15"; c.strokeStyle = PAPER; c.lineWidth = 3; c.beginPath(); c.roundRect(90, 260, 900, 220, 26); c.fill(); c.stroke();
    drawCar(c, 260, 420, 0.48, 1);
    label(c, "내 차", 420, 320, 34, DIM, 700, "left");
    label(c, "차량 등록 완료", 420, 380, 52, PAPER, 900, "left");
    const ck = outBack(seg(u, 0.6, 1.0));
    if (ck > 0) { c.save(); c.translate(905, 370); c.scale(ck, ck); c.fillStyle = AMBER; c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(-17, 1); c.lineTo(-5, 14); c.lineTo(19, -12); c.stroke(); c.restore(); }
    c.restore();
    // 부품 목록: 안 맞는 건 빠지고, 맞는 건 위로 모인다
    const items = [["브레이크 패드", 1], ["와이퍼 블레이드", 0], ["엔진오일 필터", 1], ["점화 플러그", 0], ["에어컨 필터", 1], ["배터리", 1]];
    const filt = inOutCubic(seg(u, 1.4, 2.4));
    let slot = 0;
    items.forEach(([name, fit], i) => {
      const a = outCubic(seg(u, 0.3 + i * 0.1, 0.7 + i * 0.1)); if (a <= 0) return;
      const yAll = 560 + i * 96, yFit = 560 + slot * 96; if (fit) slot++;
      const y = fit ? lerp(yAll, yFit, filt) : yAll, alpha = a * (fit ? 1 : 1 - filt);
      if (alpha <= 0.01) return;
      c.save(); c.globalAlpha = alpha; c.translate(fit ? 0 : -filt * 120, 0);
      c.fillStyle = "rgba(239,228,204,.08)"; c.beginPath(); c.roundRect(90, y - 40, 900, 80, 16); c.fill();
      drawPart(c, i % 5, 150, y, 18, 0.3, fit && filt > 0.5 ? AMBER : DIM);
      label(c, name, 200, y, 40, PAPER, 700, "left");
      if (fit && filt > 0.5) label(c, "내 차에 맞음", 955, y, 32, AMBER, 800, "right");
      c.restore();
    });
    // 끝 화면
    const end = seg(u, 4.0, 4.8);
    if (end > 0) {
      c.save(); c.globalAlpha = end * 0.96; c.fillStyle = INK; c.fillRect(0, 0, W, H); c.restore();
      c.save(); c.globalAlpha = end;
      label(c, "내 차에 맞는 부품,", 540, 760, 76, PAPER, 900);
      label(c, "파츠핏에서 한번에!", 540, 860, 76, AMBER, 900);
      c.strokeStyle = "rgba(239,228,204,.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(390, 950); c.lineTo(690, 950); c.stroke();
      label(c, "Partsfit", 540, 1020, 48, PAPER, 800, "center", SERIF);
      c.restore();
    }
  }

  const DRAW = [sceneCars, sceneExplode, sceneSwap, sceneRun, sceneTrophy, sceneCatalog, sceneVin, sceneDots, sceneFit];

  function draw(c, t) {
    t = clamp(t, 0, DUR - 1e-3);
    const i = sceneAt(t), sc = SCENES[i], u = t - sc.t0, dur = sc.t1 - sc.t0;
    background(c, t);
    c.save();
    // 장면 사이 짧은 페이드
    c.globalAlpha = i === 0 ? 1 : seg(u, 0, 0.25);
    DRAW[i](c, u, t);
    c.restore();
    c.globalAlpha = 1;
    // 끝 화면이 덮은 뒤에는 자막을 내린다
    if (!(i === SCENES.length - 1 && u > 4.0)) caption(c, sc.cap, u, i === SCENES.length - 1 ? 4.2 : dur);
    chrome(c, t);
    filmTexture(c, t);
  }

  window.Shorts = { W, H, FPS, DUR, SCENES, draw, sceneAt };
})();
