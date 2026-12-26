// 부품으로 보는 자동차사 EP.30 · 위성 없이 길을 찾은 1981년 (혼다 일렉트로 자이로케이터)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, inOutCubic, drawPart, bigYear, label } = window.Kit;
  const { path, circle, line, box, fade, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, CREAM, make, memory, pop, stamp, ground, topcar } = window.Props;

  const E = "영문 위키백과 Electro Gyrocator", N = "영문 위키백과 Automotive navigation system";
  const ROWS = [
    // 기: 위성 없는 시절의 질문
    ["하늘의 위성이 없으면 내비게이션도 없을까요? **1981년** 일본에 그런 물건이 있었습니다.", `${E}. 위성 신호를 쓰지 않았다`],
    // 승: 혼다의 답
    ["그때 길 찾기는 **종이 지도** 몫이었죠. 달리면서 펼쳐 보기는 어려웠고요.", "일반 상식"],
    ["혼다는 생각했어요. 얼마나 **달렸는지**, 어디로 **꺾었는지** 알면 지금 자리도 알 수 있다.", `${E}. 추측 항법`],
    ["꺾는 건 **가스 바람**으로 쟀습니다. 차가 돌면 헬륨 줄기가 살짝 휘는 걸 읽었죠.", `${E}. 헬륨 가스 자이로스코프`],
    ["달린 거리는 **변속기**에 단 톱니로 셌어요. 이제 화면만 있으면 됩니다.", E],
    // 전: 놀랍지만 불편한 물건
    ["그 화면이 재밌어요. 손바닥만 한 브라운관 앞에 **투명한 지도**를 끼웠거든요.", `${E}. 6인치 화면`],
    ["불빛 점이 지도 위를 움직이고, 지도 끝에 닿으면 **다음 장**으로 갈아 끼웠죠.", `${E}, ${N}. 지도를 넘겨 가며 썼다`],
    ["문제는 값. **30만 엔**, 차값의 4분의 1에 가까웠어요. 무게도 9kg이었고요.", E],
    ["결국 만든 건 **그해뿐**이었어요. 너무 비싸고, 너무 일렀던 거죠.", `${E}. 1981년에만 만들었다. 몇 대 팔렸는지는 분명하지 않다`],
    // 결: 이어진 생각
    ["9년 뒤, 이번엔 **위성**이 자리를 알려 주는 차가 나옵니다. 마쓰다 유노스 코스모였어요.", `${N}. 1990년, GPS 내비게이션을 처음부터 단 양산차`],
    ["터널에선 위성이 안 보여요. 그때 요즘 차가 쓰는 방법이 **바로 그 생각**입니다.", `${N}. 추측 항법(dead reckoning)`],
    ["길 찾는 차에 꼭 필요한 건 **잘 구르는 바퀴**죠. 타이어도 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  const bird = (c, x, y, s) => { c.save(); c.translate(x, y); c.rotate(-0.3); c.scale(s, s); c.lineWidth = 5; box(c, -200, -34, 130, 68, 4, BLUE, PAPER); box(c, 70, -34, 130, 68, 4, BLUE, PAPER); for (const x0 of [-200, 70]) for (let i = 1; i < 3; i++) { c.strokeStyle = PAPER; line(c, x0 + i * 43, -34, x0 + i * 43, 34); } box(c, -46, -44, 92, 88, 12, STEEL, PAPER); path(c, "M -30 60 Q 0 92 30 60 Z", PAPER); line(c, -70, 0, -46, 0); line(c, 46, 0, 70, 0); c.restore(); };
  const RD = "M -240 150 L -110 150 L -110 20 L 60 20 L 60 -110 L 230 -110";
  const roads = (c, col) => { c.lineWidth = 7; for (const d of ["M -280 90 L 280 60", "M -180 -190 L -160 190", "M -20 -190 L 0 190", "M 150 -190 L 130 190", "M -280 -70 L 280 -50"]) path(c, d, null, col); };
  const pos = (k) => { const P = [[-240, 150], [-110, 150], [-110, 20], [60, 20], [60, -110], [230, -110]]; const L = P.slice(1).map((p, i) => Math.abs(p[0] - P[i][0]) + Math.abs(p[1] - P[i][1])); let d = k * L.reduce((a, b) => a + b); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const t = Math.min(1, d / L[i]); return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t)]; } d -= L[i]; } };
  const crt = (c, x, y, s, k, shift = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 8; box(c, -350, -260, 700, 520, 40, "#3a332a", PAPER); box(c, -290, -204, 580, 408, 40, "#10201a", PAPER); c.save(); c.beginPath(); c.roundRect(-286, -200, 572, 400, 36); c.clip(); c.save(); c.translate(shift, 0); roads(c, "rgba(143,191,159,.55)"); c.lineWidth = 12; path(c, RD, null, "rgba(143,191,159,.9)"); c.restore(); if (k >= 0) { const [px, py] = pos(k); c.save(); c.globalAlpha *= 0.35; circle(c, px, py, 34, AMBER); c.restore(); circle(c, px, py, 16, AMBER); } c.restore(); c.restore(); };
  function s1(c, u) { for (let i = 0; i < 26; i++) circle(c, (i * 211) % 1040 + 20, 270 + ((i * 131) % 360), 3 + (i % 3), DIM); bird(c, 700 + Math.sin(u) * 14, 430, 0.95); car(c, "sedan", 420, 1030, 1.25, { ang: u * 6, col: "#6b2f3a" }); road(c, 1030, u, 400); fade(c, seg(u, 1.6, 2), () => { c.strokeStyle = RED; c.lineWidth = 18; line(c, 560, 310, 850, 550); line(c, 850, 310, 560, 550); }); fade(c, seg(u, 2.4, 2.9), () => label(c, "1981", 250, 470, 130, AMBER, 900, "center", SERIF)); }
  function s2(c, u) { const w = Math.sin(u * 7) * 0.025; c.save(); c.translate(540, 660); c.rotate(w); for (let i = 0; i < 4; i++) path(c, `M ${-400 + i * 200} ${i % 2 ? -260 : -230} L ${-200 + i * 200} ${i % 2 ? -230 : -260} L ${-200 + i * 200} ${i % 2 ? 260 : 230} L ${-400 + i * 200} ${i % 2 ? 230 : 260} Z`, i % 2 ? "#d8c9a4" : CREAM, INK); c.save(); c.scale(1.35, 1.1); roads(c, "rgba(107,93,72,.6)"); c.lineWidth = 10; path(c, RD, null, RED); c.restore(); c.restore(); person(c, 110, 1090, 1.3, BLUE, -1); person(c, 970, 1090, 1.3, MINT, -2.1); label(c, "여기가 어디지?", 540, 1030, 70, AMBER, 900); }
  function s3(c, u) { c.save(); c.translate(540, 700); c.scale(1.6, 1.6); c.lineWidth = 34; c.lineCap = "round"; c.lineJoin = "round"; path(c, RD, null, "#3a332a"); c.restore(); const k = inOutCubic(seg(u, 0.3, 5)), a = pos(k), b = pos(Math.min(1, k + 0.01)), z = pos(Math.max(0, k - 0.01)); topcar(c, 540 + a[0] * 1.6, 700 + a[1] * 1.6, 0.62, Math.atan2(b[1] - z[1], b[0] - z[0]) + Math.PI / 2); pop(c, 250, 400, seg(u, 0.8, 1.2), () => label(c, "얼마나?", 0, 0, 84, MINT, 900)); pop(c, 800, 960, seg(u, 2.2, 2.6), () => label(c, "어디로?", 0, 0, 84, AMBER, 900)); }
  function s4(c, u) { const a = Math.sin(u * 1.6), bend = a * 90; c.lineWidth = 7; box(c, 130, 480, 820, 330, 34, DARK, PAPER); box(c, 130, 600, 90, 90, 10, STEEL, PAPER); for (let i = 0; i < 9; i++) { const p = (u * 0.9 + i / 9) % 1; c.save(); c.globalAlpha *= 0.85; circle(c, lerp(225, 850, p), 645 + bend * p * p, 15, BLUE); c.restore(); } const hit = 645 + bend * 0.92; [570, 720].forEach((y) => box(c, 850, y - 42, 44, 84, 8, Math.abs(y - hit) < 50 ? AMBER : STEEL, PAPER)); label(c, "헬륨 가스", 430, 540, 54, BLUE, 900); topcar(c, 540, 980, 0.95, a * 0.7, "#6b2f3a"); label(c, a > 0.25 ? "오른쪽으로 꺾음" : a < -0.25 ? "왼쪽으로 꺾음" : "똑바로", 540, 380, 78, AMBER, 900); }
  function s5(c, u) { drawPart(c, 0, 380, 650, 210, u * 1.4, STEEL); drawPart(c, 0, 690, 650, 130, -u * 2.26 + 0.2, AMBER); label(c, "변속기", 380, 920, 60, PAPER, 900); label(c, "톱니", 690, 840, 60, AMBER, 900); c.lineWidth = 7; box(c, 330, 990, 420, 110, 18, DARK, PAPER); label(c, `${(u * 0.37).toFixed(2)} km`, 540, 1047, 70, MINT, 900); label(c, "몇 바퀴 돌았나", 540, 360, 78, PAPER, 900); }
  function s6(c, u) { crt(c, 540, 700, 1.15, -1, -2000); const k = inOutCubic(seg(u, 0.8, 2.4)), x = lerp(1500, 540, k); c.save(); c.translate(x, 700); c.scale(1.15, 1.15); c.lineWidth = 6; box(c, -296, -210, 592, 420, 14, "rgba(159,196,217,.2)", BLUE); roads(c, "rgba(143,191,159,.7)"); c.lineWidth = 12; path(c, RD, null, MINT); c.restore(); label(c, "투명한 지도", 540, 1070, 70, BLUE, 900); fade(c, seg(u, 2.6, 3), () => label(c, "딱!", 880, 335, 76, AMBER, 900)); }
  function s7(c, u) { const k = seg(u, 0.4, 3.2), sw = seg(u, 3.4, 4.2); crt(c, 540, 670, 1.2, u < 3.4 ? k : u < 4.2 ? -1 : seg(u, 4.2, 6.5) * 0.7, sw < 0.5 ? -sw * 1300 : (1 - sw) * 1300); label(c, u < 3.4 ? "점이 움직인다" : u < 4.2 ? "갈아 끼우고" : "다시 출발", 540, 1060, 74, AMBER, 900); }
  function s8(c, u) { car(c, "sedan", 540, 700, 1.35, { col: "#4a5a66" }); ground(c, 700); const n = Math.floor(seg(u, 0.6, 2) * 4); for (let i = 0; i < 4; i++) { c.lineWidth = 6; box(c, 182 + i * 180, 800, 168, 90, 10, i === 0 && n > 3 ? RED : i < n ? "#6b5d48" : DARK, PAPER); } label(c, "차값", 540, 950, 54, DIM, 900); label(c, "300,000엔", 540, 340, 112, AMBER, 900); fade(c, seg(u, 3.4, 3.9), () => { path(c, "M 420 1100 L 450 1010 L 630 1010 L 660 1100 Z", STEEL, PAPER); label(c, "9kg", 540, 1058, 66, INK, 900); }); }
  function s9(c, u) { c.lineWidth = 6; ["1981", "1982", "1983"].forEach((y, i) => { const x = 200 + i * 340; box(c, x - 140, 420, 280, 330, 16, i ? DARK : CREAM, i ? DIM : INK); label(c, y, x, 480, 66, i ? DIM : INK, 900); if (!i) crt(c, x, 625, 0.32, 0.5); else fade(c, seg(u, 0.8 + i * 0.6, 1.2 + i * 0.6), () => label(c, "없음", x, 625, 72, DIM, 900)); }); stamp(c, "너무 일렀다", 540, 950, 96, RED, seg(u, 2.4, 2.9)); }
  function s10(c, u) { bigYear(c, "1990", 400, seg(u, 0.1, 0.6), 190); bird(c, 820, 540, 0.62); c.save(); c.setLineDash([16, 16]); c.lineDashOffset = -u * 60; c.strokeStyle = AMBER; c.lineWidth = 7; line(c, 780, 590, 560, 800); c.restore(); car(c, "scoupe", 480, 1040, 1.6, { ang: u * 5, col: "#6b2f3a" }); road(c, 1040, u, 380); }
  function sEnd(c, u) { memory(c, u, (c) => s7(c, 2.4), "1981"); path(c, "M 60 1100 L 60 920 Q 60 740 300 740 L 1020 740 L 1020 1100 Z", "#2a241c", PAPER); path(c, "M 420 1100 L 420 990 Q 420 850 700 850 Q 980 850 980 990 L 980 1100 Z", INK, PAPER); car(c, "sedan", 690 + Math.sin(u * 0.7) * 80, 1100, 0.72, { ang: u * 5, col: "#4a5a66" }); label(c, "위성 신호 없음", 540, 795, 52, RED, 900); label(c, "그래도 안다", 240, 960, 52, AMBER, 900); }
  function s12(c, u) { tire(c, 540, 680, 280, u * 2.4); road(c, 966, u, 500); label(c, "크기 · 방향 · 만든 날", 540, 1060, 64, AMBER, 900); label(c, "타이어", 540, 330, 84, PAPER, 900); }
  make(30, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
