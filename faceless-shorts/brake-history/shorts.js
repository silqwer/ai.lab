// 부품으로 보는 자동차사 EP.3 · 남편 몰래 차를 끌고 나간 여자 (베르타 벤츠와 브레이크)
// 공용 도구는 ../lib/engine.js. 여기에는 대본과 장면 그림만 둔다.
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, outBack, rng, bigYear, label, episode } = window.Kit;
  const WOOD = "#8a6238", LEATHER = "#c98a45", TAU = Math.PI * 2;

  // ------------------------------------------------------------------ 대본
  const SCENES = [
    { t0: 0, t1: 5, cap: "1888년 독일, 한 여성이 **남편 몰래** 차를 끌고 나갔습니다.", say: "천팔백팔십팔 년 독일, 한 여성이 남편 몰래 차를 끌고 나갔습니다." },
    { t0: 5, t1: 11, cap: "**베르타 벤츠**. 두 아들을 태우고 100km 넘게 떨어진 친정으로 향했죠.", say: "베르타 벤츠. 두 아들을 태우고, 백 킬로미터 넘게 떨어진 친정으로 향했죠." },
    { t0: 11, t1: 16, cap: "주유소가 없던 때라 연료는 **약국**에서 샀습니다.", say: "주유소가 없던 때라, 연료는 약국에서 샀습니다." },
    { t0: 16, t1: 21, cap: "막힌 연료관은 **모자 핀**으로 뚫었다고 전해져요.", say: "막힌 연료관은 모자 핀으로 뚫었다고 전해져요." },
    { t0: 21, t1: 26, cap: "가파른 오르막에선 두 아들이 내려서 **차를 밀었고요**.", say: "가파른 오르막에선 두 아들이 내려서 차를 밀었고요." },
    { t0: 26, t1: 31.5, cap: "그런데 더 큰 문제. **나무 브레이크**가 닳기 시작합니다.", say: "그런데 더 큰 문제. 나무 브레이크가 닳기 시작합니다." },
    { t0: 31.5, t1: 38.5, cap: "구두 수선공을 찾아가 **가죽**을 덧댔어요. 최초의 브레이크 라이닝으로 알려져 있죠.", say: "구두 수선공을 찾아가 가죽을 덧댔어요. 최초의 브레이크 라이닝으로 알려져 있죠." },
    { t0: 38.5, t1: 43.5, cap: "해가 지고서야 도착. 남편에겐 **전보**로 알렸습니다.", say: "해가 지고서야 도착. 남편에겐 전보로 알렸습니다." },
    { t0: 43.5, t1: 52, cap: "브레이크는 지금도 **닳으면 바꾸는 부품**이에요. 물론, 내 차에 맞는 걸로요.", say: "브레이크는 지금도 닳으면 바꾸는 부품이에요. 물론, 내 차에 맞는 걸로요. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];

  // ------------------------------------------------------------------ 도구
  const path = (c, d, fill, stroke) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.stroke(p); } };
  const circle = (c, x, y, r, fill, stroke) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } };
  const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const fade = (c, k, fn) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); fn(); c.restore(); };
  const note = (c, s, k, y = 1150) => fade(c, k, () => label(c, s, 540, y, 28, DIM, 500));

  function wheel(c, x, y, r, ang, lw = 5, spokes = 12) {
    c.save(); c.translate(x, y); c.strokeStyle = PAPER; c.lineWidth = lw; circle(c, 0, 0, r, null, PAPER);
    c.lineWidth = lw * 0.5; circle(c, 0, 0, r * 0.9, null, PAPER);
    for (let i = 0; i < spokes; i++) { const a = ang + (i * TAU) / spokes; line(c, Math.cos(a) * r * 0.13, Math.sin(a) * r * 0.13, Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9); }
    circle(c, 0, 0, r * 0.13, PAPER); c.restore();
  }

  // ------------------------------------------------------------------ 사람: 얼굴 없는 실루엣. 원점 = 앉은 자리(엉덩이)
  function bertha(c, x, y, dir = 1) {
    c.save(); c.translate(x, y); c.scale(dir, 1); c.lineWidth = 3; c.lineJoin = "round";
    path(c, "M -24 4 Q -30 -44 -12 -66 L 12 -66 Q 24 -40 22 -8 L 60 4 Q 74 40 66 66 L 26 66 Q 22 30 -8 16 Z", AMBER, INK); // 드레스
    path(c, "M 8 -54 Q 34 -40 54 -44 L 56 -34 Q 30 -26 6 -36 Z", AMBER, INK); // 팔
    circle(c, 2, -84, 17, PAPER, INK);
    path(c, "M -30 -92 Q 2 -104 34 -92 Q 24 -98 20 -112 Q 0 -126 -16 -112 Q -18 -98 -30 -92 Z", AMBER, INK); // 모자
    c.restore();
  }
  function boy(c, x, y, dir = 1, s = 1) {
    c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineWidth = 3; c.lineJoin = "round";
    path(c, "M -18 6 Q -22 -40 -10 -52 L 12 -52 Q 20 -30 18 -10 L 46 -6 L 48 52 L 34 52 L 30 12 Z", "#b9ab8c", INK);
    circle(c, 2, -68, 15, PAPER, INK);
    path(c, "M -17 -72 Q -12 -90 6 -88 Q 20 -84 18 -74 L 30 -70 L -16 -70 Z", "#b9ab8c", INK);
    c.restore();
  }
  function pusher(c, x, y, step) { // 서서 미는 아들. 원점 = 발밑
    c.save(); c.translate(x, y); c.strokeStyle = "#b9ab8c"; c.lineCap = "round"; c.lineWidth = 15;
    const a = Math.sin(step) * 22; line(c, 0, -62, -24 + a, 0); line(c, 0, -62, -24 - a, 0);
    c.lineWidth = 26; line(c, 2, -66, 26, -112); c.lineWidth = 11; line(c, 26, -110, 70, -104);
    circle(c, 38, -136, 16, PAPER); path(c, "M 20 -140 Q 26 -158 44 -156 Q 58 -152 56 -142 L 68 -138 Z", "#b9ab8c"); c.restore();
  }

  // 세 바퀴 벤츠 (옆모습, 오른쪽이 앞). 원점 = 뒷바퀴와 앞바퀴 사이 바닥. 너비 약 420
  function motorwagen(c, x, y, s, { ang = 0, boys = true, driver = true } = {}) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = PAPER; c.lineWidth = 5; c.lineJoin = c.lineCap = "round";
    if (driver && boys) { boy(c, -28, -168, 1, 1.02); boy(c, 88, -150, -1, 0.92); }
    if (driver) bertha(c, -62, -166);
    path(c, "M -118 -160 L -8 -160 L -8 -128 L -118 -128 Z M -118 -160 Q -140 -200 -134 -236", "#33291f", PAPER); // 의자
    if (boys) path(c, "M 66 -146 L 116 -146 L 116 -124 L 66 -124 Z", "#33291f", PAPER); // 앞쪽 작은 자리
    path(c, "M -190 -108 L 60 -108 Q 120 -108 150 -84 M -100 -128 L -100 -108 M -20 -128 L -20 -108 M 90 -124 L 90 -102", null, PAPER); // 차대
    path(c, "M -198 -150 L -130 -150 L -130 -108 L -198 -108 Z", "#211b15", PAPER); // 엔진
    c.lineWidth = 4; c.beginPath(); c.ellipse(-170, -84, 48, 11, 0, 0, TAU); c.stroke(); // 눕힌 플라이휠
    c.lineWidth = 5; path(c, "M 40 -108 L 40 -214 M 22 -214 L 58 -214", null, PAPER); // 조향 레버
    wheel(c, -84, -86, 86, ang, 6, 14); wheel(c, 158, -58, 58, ang * 1.48, 5, 12);
    path(c, "M 158 -58 L 150 -128", null, PAPER);
    c.restore();
  }
  function road(c, y, u, sp) { c.save(); c.strokeStyle = DIM; c.lineWidth = 3; line(c, 0, y, 1080, y); c.setLineDash([46, 60]); c.lineDashOffset = u * sp; c.globalAlpha *= 0.5; line(c, 0, y + 26, 1080, y + 26); c.restore(); }

  // ------------------------------------------------------------------ 장면 1: 새벽 출발
  function sceneLeave(c, u) {
    const sun = c.createRadialGradient(860, 1010, 20, 860, 1010, 620); sun.addColorStop(0, "rgba(242,163,58,.34)"); sun.addColorStop(1, "rgba(242,163,58,0)");
    c.fillStyle = sun; c.fillRect(0, 300, 1080, 710);
    bigYear(c, "1888", 440, 0.7 + seg(u, 0, 0.4) * 0.3);
    const dx = inOutCubic(seg(u, 0.4, 5)) * 300;
    c.save(); c.translate(-dx * 0.75, 0); c.lineWidth = 5; c.lineJoin = "round"; // 불 꺼진 집
    path(c, "M 60 1010 L 60 700 L 210 570 L 360 700 L 360 1010 Z", "#1d1813", DIM);
    path(c, "M 110 740 h 70 v 80 h -70 Z M 240 740 h 70 v 80 h -70 Z M 175 1010 v -120 h 72 v 120", "#0f0c0a", DIM); c.restore();
    motorwagen(c, 590 + dx * 0.35, 1010 + Math.sin(u * 22) * 1.5, 1.35, { ang: u * 3 });
    road(c, 1010, u, 190);
    c.save(); c.fillStyle = PAPER; for (let i = 0; i < 6; i++) { const a = (u * 0.9 + i / 6) % 1; c.globalAlpha = 0.22 * (1 - a); circle(c, 330 + dx * 0.35 - a * 170, 870 - a * 60, 10 + a * 34, PAPER); } c.restore();
  }

  // ------------------------------------------------------------------ 장면 2: 지도 (실제 위도·경도 비율)
  const geo = (lon, lat) => [440 + (lon - 8.47) * 711, 370 + (49.49 - lat) * 1150];
  const TOWNS = [["만하임", 8.47, 49.49], ["하이델베르크", 8.69, 49.41], ["비슬로흐", 8.70, 49.29], ["포르츠하임", 8.70, 48.89]].map(([n, lo, la]) => [n, ...geo(lo, la)]);
  function sceneMap(c, u) {
    const k = inOutCubic(seg(u, 0.5, 4.6)), segs = TOWNS.slice(1).map((b, i) => Math.hypot(b[1] - TOWNS[i][1], b[2] - TOWNS[i][2])), total = segs.reduce((a, b) => a + b);
    c.save(); c.strokeStyle = "rgba(239,228,204,.08)"; c.lineWidth = 2; for (let y = 300; y <= 1140; y += 84) line(c, 90, y, 990, y); for (let x = 90; x <= 990; x += 90) line(c, x, 300, x, 1140); c.restore();
    c.save(); c.lineWidth = 8; c.lineCap = c.lineJoin = "round"; c.strokeStyle = DIM; c.setLineDash([4, 18]); c.beginPath(); TOWNS.forEach(([, x, y]) => c.lineTo(x, y)); c.stroke(); c.setLineDash([]);
    let left = total * k, px = TOWNS[0][1], py = TOWNS[0][2]; c.strokeStyle = AMBER; c.beginPath(); c.moveTo(px, py);
    segs.forEach((len, i) => { if (left <= 0) return; const f = Math.min(1, left / len), a = TOWNS[i], b = TOWNS[i + 1]; px = lerp(a[1], b[1], f); py = lerp(a[2], b[2], f); c.lineTo(px, py); left -= len; }); c.stroke(); c.restore();
    TOWNS.forEach(([n, x, y], i) => { const end = i === 0 || i === 3; circle(c, x, y, end ? 16 : 10, py >= y - 2 ? AMBER : PAPER); label(c, n, x + 34, y, end ? 50 : 34, end ? PAPER : DIM, end ? 900 : 700, "left"); });
    fade(c, seg(u, 3.6, 4.2), () => label(c, "베르타의 고향", TOWNS[3][1] + 34, TOWNS[3][2] + 52, 32, AMBER, 700, "left"));
    c.save(); c.lineWidth = 5; circle(c, px, py, 26 + Math.sin(u * 8) * 4, null, AMBER); c.restore();
    label(c, String(Math.round(106 * k)), 290, 790, 150, PAPER, 900); label(c, "km", 290, 895, 54, DIM, 700);
  }

  // ------------------------------------------------------------------ 장면 3: 약국
  function scenePharmacy(c, u) {
    c.save(); c.lineWidth = 5; c.lineJoin = "round";
    path(c, "M 130 1080 L 130 420 L 950 420 L 950 1080 Z", "#1d1813", PAPER); path(c, "M 100 420 L 980 420 L 930 330 L 150 330 Z", "#33291f", PAPER);
    label(c, "약국", 540, 378, 60, AMBER, 900, "center", SERIF);
    const cols = ["#5d6b4c", "#6b4c3a", "#45606b", "#6b5d3a"];
    [580, 750].forEach((y, r) => { c.strokeStyle = PAPER; line(c, 180, y, 900, y); for (let i = 0; i < 9; i++) { const x = 215 + i * 81, h = 62 + ((i * 7 + r * 3) % 4) * 12; path(c, `M ${x - 22} ${y} v ${-h} h 12 v -16 h 20 v 16 h 12 v ${h} Z`, cols[(i + r) % 4], DIM); } });
    path(c, "M 170 940 L 910 940 L 910 1080 L 170 1080 Z", "#33291f", PAPER);
    const k = outBack(seg(u, 1.0, 1.6)); // 연료 병
    c.translate(540, 940); c.scale(k, k); c.strokeStyle = PAPER;
    path(c, "M -78 0 V -140 Q -78 -176 -30 -182 V -222 H 30 V -182 Q 78 -176 78 -140 V 0 Z", "#15120f", PAPER);
    const f = inOutCubic(seg(u, 1.6, 3.4)) * 122; c.fillStyle = AMBER; c.globalAlpha *= 0.85; c.fillRect(-72, -5 - f, 144, f); c.globalAlpha = 1;
    c.fillStyle = PAPER; c.fillRect(-62, -96, 124, 54); label(c, "리그로인", 0, -68, 31, INK, 900); c.restore();
    fade(c, seg(u, 2.8, 3.3), () => label(c, "당시 약국에서 팔던 석유 용제", 540, 1125, 34, DIM, 700));
  }

  // ------------------------------------------------------------------ 장면 4: 모자 핀
  function scenePin(c, u) {
    const push = inOutCubic(seg(u, 1.2, 2.4)), flow = seg(u, 2.4, 3.6), y = 760;
    c.save(); c.lineWidth = 6;
    c.fillStyle = "#211b15"; c.fillRect(200, y - 70, 880, 140); c.strokeStyle = PAPER; line(c, 200, y - 70, 1080, y - 70); line(c, 200, y + 70, 1080, y + 70); line(c, 200, y - 90, 200, y + 90);
    c.fillStyle = AMBER; c.globalAlpha *= 0.8; c.fillRect(760, y - 64, 320, 128); if (flow > 0) c.fillRect(lerp(760, 206, flow), y - 64, lerp(0, 554, flow), 128); c.restore();
    const r = rng(12), out = seg(u, 2.1, 2.9); c.save(); c.globalAlpha *= 1 - out; // 찌꺼기
    for (let i = 0; i < 46; i++) { const bx = 700 + (r() - 0.5) * 110, by = y + (r() - 0.5) * 118; circle(c, bx + push * 26 * r() - out * 260 * r(), by + out * (r() - 0.5) * 120, 9 + r() * 13, i % 3 ? "#5a4a38" : "#77624a"); } c.restore();
    const tip = lerp(120, 800, push) - inOutCubic(seg(u, 2.6, 3.4)) * 900; // 핀
    c.save(); c.strokeStyle = PAPER; c.lineWidth = 9; c.lineCap = "round"; line(c, tip - 640, y, tip, y); circle(c, tip - 640, y, 34, RED, PAPER); c.restore();
    c.save(); c.translate(540, 470); c.scale(2.7, 2.7); c.lineWidth = 2; // 모자
    path(c, "M -76 22 Q 0 -4 76 22 Q 0 42 -76 22 Z M -42 12 Q -46 -34 0 -38 Q 46 -34 42 12 Q 0 0 -42 12 Z", AMBER, INK); c.strokeStyle = INK; c.lineWidth = 5; path(c, "M -42 6 Q 0 -8 42 6", null, INK);
    if (push === 0) { c.strokeStyle = PAPER; c.lineWidth = 3; line(c, -58, -16, 50, -4); circle(c, -58, -16, 7, RED); } c.restore();
    label(c, "연료관", 900, y + 125, 38, DIM, 700);
  }

  // ------------------------------------------------------------------ 장면 5: 오르막
  function sceneHill(c, u) {
    const a = -0.2, d = u * 34; c.save(); c.translate(540, 960); c.rotate(a);
    c.fillStyle = "#1d1813"; c.fillRect(-800, 0, 1600, 500); c.strokeStyle = PAPER; c.lineWidth = 5; line(c, -800, 0, 800, 0);
    c.strokeStyle = DIM; c.lineWidth = 4; for (let i = 0; i < 14; i++) { const x = ((i * 130 - d * 2) % 1820 + 1820) % 1820 - 910; line(c, x, 24, x - 26, 58); }
    const jolt = Math.max(0, Math.sin(u * 5)) * 7;
    motorwagen(c, 110 + jolt, 0, 1.2, { ang: d / 60, boys: false });
    pusher(c, -238 + jolt, 0, u * 5); pusher(c, -330 + jolt, 0, u * 5 + 1.5); c.restore();
    c.save(); c.strokeStyle = AMBER; c.lineWidth = 6; c.lineCap = "round"; for (let i = 0; i < 3; i++) { c.globalAlpha = Math.max(0, Math.sin(u * 5 + i)); line(c, 190 + i * 46, 790 - i * 12, 175 + i * 46, 745 - i * 12); } c.restore();
    label(c, "영차!", 235, 670, 64, AMBER, 900);
  }

  // ------------------------------------------------------------------ 장면 6: 나무 브레이크
  const WX = 380, WY = 700, WR = 300;
  function block(c, x, y, w, h) { // 나무 토막 (x = 바퀴에 닿는 면)
    c.save(); c.fillStyle = WOOD; c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y - h / 2, w, h, 8); c.fill(); c.stroke();
    c.strokeStyle = "rgba(21,18,15,.45)"; c.lineWidth = 3; for (let i = 1; i < 6; i++) line(c, x + 8, y - h / 2 + (i * h) / 6, x + w - 8, y - h / 2 + (i * h) / 6 + (i % 2 ? 6 : -5)); c.restore();
  }
  function sceneWear(c, u) {
    const k = inOutCubic(seg(u, 0.6, 4.6)), th = lerp(190, 46, k), x = WX + WR + 6;
    wheel(c, WX, WY, WR, u * 4.5, 14, 14); block(c, x, WY, th, 250);
    c.save(); c.strokeStyle = PAPER; c.lineWidth = 16; c.lineCap = "round"; line(c, x + th + 8, WY, 1010, WY); line(c, x + th + 8, WY - 60, x + th + 8, WY + 60); c.restore();
    c.save(); c.strokeStyle = RED; c.lineWidth = 4; c.setLineDash([14, 12]); c.globalAlpha *= seg(u, 0.8, 1.4); c.strokeRect(x, WY - 125, 190, 250); c.restore();
    const r = rng(3); c.save(); c.fillStyle = WOOD; for (let i = 0; i < 60; i++) { const p = (u * (0.7 + r() * 0.6) + r()) % 1, vx = (r() - 0.5) * 130; c.globalAlpha = (1 - p) * seg(u, 0.5, 1); c.fillRect(x - 6 + vx * p, WY + 60 + r() * 60 + p * p * 330, 8 + r() * 8, 5 + r() * 5); } c.restore();
    label(c, "나무 브레이크", 820, 480, 44, PAPER, 900);
    fade(c, seg(u, 2.6, 3.1), () => label(c, "닳는 중", 820, 545, 42, RED, 900)); note(c, "구조를 단순하게 그린 그림", seg(u, 1, 1.5));
  }

  // ------------------------------------------------------------------ 장면 7: 구두 수선공의 가죽
  const HITS = [2.2, 2.7, 3.2];
  function sceneLeather(c, u) {
    c.save(); c.translate(540, 440); c.scale(1.9, 1.9); c.lineWidth = 3; c.lineJoin = "round"; // 구두
    path(c, "M -86 -58 Q -58 -66 -30 -58 Q -26 -22 20 -10 Q 82 0 86 34 L -88 34 Q -96 -10 -86 -58 Z", LEATHER, PAPER); path(c, "M -90 34 L 88 34 L 88 46 L -44 46 L -48 62 L -90 62 Z", "#33291f", PAPER);
    c.strokeStyle = INK; for (let i = 0; i < 4; i++) line(c, -28 + i * 13, -44 + i * 11, -10 + i * 13, -52 + i * 11); c.restore();
    label(c, "구두 수선공", 540, 620, 40, DIM, 700);
    const y = 960, on = outCubic(seg(u, 0.9, 1.8)), last = HITS.findLastIndex((h) => u >= h), hit = last >= 0 ? Math.max(0, 1 - (u - HITS[last]) * 7) : 0;
    c.save(); c.translate(0, hit * 7);
    c.save(); c.fillStyle = WOOD; c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.roundRect(250, y, 580, 110, 10); c.fill(); c.stroke(); c.strokeStyle = "rgba(21,18,15,.45)"; c.lineWidth = 3; for (let i = 1; i < 4; i++) line(c, 262, y + i * 27, 818, y + i * 27 + (i % 2 ? 5 : -5)); c.restore();
    fade(c, on * 2, () => { const ly = lerp(y - 210, y - 50, on); c.fillStyle = LEATHER; c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.roundRect(250, ly, 580, 50, 10); c.fill(); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.setLineDash([14, 10]); line(c, 268, ly + 25, 812, ly + 25); });
    HITS.forEach((h, i) => { if (u >= h) circle(c, 340 + i * 200, y - 50, 13, PAPER, INK); }); c.restore();
    const i = Math.max(0, HITS.findIndex((h) => u < h)), idx = u >= HITS[2] ? 2 : i, prev = idx ? HITS[idx - 1] : 1.7, p = seg(u, prev, HITS[idx]); // 망치
    fade(c, seg(u, 1.6, 1.9) * (1 - seg(u, 3.5, 3.8)), () => { c.translate(lerp(idx ? 340 + (idx - 1) * 200 : 340, 340 + idx * 200, outCubic(p)) + 210, y - 80); c.rotate(u >= HITS[2] ? 0 : Math.sin(Math.PI * p) * 0.6); c.lineCap = "round"; c.strokeStyle = WOOD; c.lineWidth = 22; line(c, 0, -10, -210, -10); c.fillStyle = PAPER; c.fillRect(-236, -48, 52, 76); });
    fade(c, seg(u, 3.8, 4.3), () => { label(c, "브레이크 라이닝", 540, 770, 84, AMBER, 900); c.strokeStyle = AMBER; c.lineWidth = 4; line(c, 540, 822, 540, 895); });
    note(c, "구조를 단순하게 그린 그림", seg(u, 1, 1.5));
  }

  // ------------------------------------------------------------------ 장면 8: 밤 도착, 전보
  function sceneTelegram(c, u) {
    c.save(); const r = rng(88); for (let i = 0; i < 60; i++) { c.globalAlpha = 0.25 + r() * 0.5; circle(c, r() * 1080, 240 + r() * 420, 1.5 + r() * 2.5, PAPER); } c.restore();
    circle(c, 850, 360, 62, "#e9dcb8"); circle(c, 824, 346, 56, "#1b1611");
    c.save(); c.strokeStyle = DIM; c.lineWidth = 5; path(c, "M 0 720 Q 270 660 540 720 T 1080 720 M 200 660 L 200 1120 M 880 660 L 880 1120 M 150 690 L 250 690 M 830 690 L 930 690", null, DIM); c.restore();
    const sig = (u * 0.8) % 1; circle(c, sig * 1080, 720 + Math.sin(sig * TAU) * -30, 11, AMBER);
    const k = outBack(seg(u, 0.7, 1.3)); if (k <= 0) return;
    c.save(); c.translate(540, 930); c.rotate(-0.04); c.scale(k, k); c.fillStyle = "#e8dcc0"; c.fillRect(-340, -160, 680, 320); c.strokeStyle = "rgba(21,18,15,.5)"; c.lineWidth = 3; c.strokeRect(-322, -142, 644, 284);
    label(c, "전 보", 0, -95, 56, INK, 900, "center", SERIF); line(c, -300, -52, 300, -52);
    label(c, "보내는 곳", -290, -6, 30, "#6b5d48", 700, "left"); label(c, "포르츠하임, 베르타", 290, -6, 42, INK, 900, "right");
    label(c, "받는 곳", -290, 58, 30, "#6b5d48", 700, "left"); label(c, "만하임, 카를 벤츠", 290, 58, 42, INK, 900, "right");
    const m = seg(u, 1.6, 3.2); c.fillStyle = INK; for (let i = 0; i < 22 * m; i++) c.fillRect(-290 + i * 26, 108, [18, 6, 6, 18, 6][i % 5], 8); c.restore();
  }

  // ------------------------------------------------------------------ 장면 9: 오늘의 브레이크 패드
  function pad(c, x, y, th, col) { // 뒤판 + 마찰재
    c.save(); c.lineWidth = 5; c.fillStyle = "#4a4640"; c.strokeStyle = PAPER; c.beginPath(); c.roundRect(x - 230, y, 460, 40, 8); c.fill(); c.stroke();
    c.fillStyle = col; c.beginPath(); c.roundRect(x - 195, y - th, 390, th, 6); c.fill(); c.stroke(); c.restore();
  }
  function scenePad(c, u) {
    const cx = 540, cy = 560; c.save(); c.translate(cx, cy); c.rotate(u * 1.6); c.lineWidth = 6; circle(c, 0, 0, 250, "#211b15", PAPER); c.lineWidth = 3; circle(c, 0, 0, 120, null, PAPER); circle(c, 0, 0, 44, "#0f0c0a", PAPER);
    for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24, q = i % 2 ? 165 : 208; circle(c, Math.cos(a) * q, Math.sin(a) * q, 9, "#0f0c0a", DIM); } for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; circle(c, Math.cos(a) * 82, Math.sin(a) * 82, 13, "#0f0c0a", PAPER); } c.restore();
    const swap = inOutCubic(seg(u, 2.5, 3.3)), fresh = swap > 0.5;
    c.save(); c.translate(cx, cy); c.lineWidth = 6; c.fillStyle = fresh ? AMBER : "#5a5349"; c.strokeStyle = PAPER; c.beginPath(); c.arc(0, 0, 282, -0.55, 0.55); c.arc(0, 0, 150, 0.55, -0.55, true); c.closePath(); c.fill(); c.stroke(); c.restore();
    const wear = inOutCubic(seg(u, 0.4, 2.2)), y = 1010;
    pad(c, 540 - swap * 900, y, lerp(92, 18, wear), "#7a6a56"); pad(c, 1440 - swap * 900, y, 92, AMBER);
    label(c, "브레이크 패드", 540, 870, 38, DIM, 700);
    fade(c, seg(u, 1.6, 2.0) * (1 - seg(u, 2.5, 2.8)), () => label(c, "닳음", 540, 1108, 50, RED, 900));
    fade(c, seg(u, 3.3, 3.7), () => label(c, "내 차에 맞는 새 패드", 540, 1108, 50, AMBER, 900));
  }

  episode({ series: "부품으로 보는 자동차사 · EP.3", scenes: SCENES, endAt: 5.4, draws: [sceneLeave, sceneMap, scenePharmacy, scenePin, sceneHill, sceneWear, sceneLeather, sceneTelegram, scenePad] });
})();
