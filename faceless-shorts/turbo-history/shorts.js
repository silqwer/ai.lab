// 부품으로 보는 자동차사 EP.38 · 버리는 바람으로 달리는 차 (알프레트 뷔히와 터보)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, bigYear, label } = window.Kit;
  const { TAU, path, circle, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, make, year, memory, pop, stamp, arrow, patent, plane, ground } = window.Props;

  const T = "영문 위키백과 Turbocharger", M = "영문 위키백과 Sanford Moss", J = "영문 위키백과 Oldsmobile Jetfire";
  const ROWS = [
    // 기: 버려지는 힘
    ["배기관으로 나가는 연기. 그냥 버리기엔 **힘이 아깝다고** 생각한 사람이 있었습니다.", `${T}. 엔진은 연료 힘의 많은 부분을 배기가스로 내보낸다`],
    ["1905년 스위스 기술자 **뷔히**가 버리는 가스로 바람개비를 돌리는 특허를 냅니다.", `${T}. 알프레트 뷔히`],
    ["그 바람개비가 **반대쪽 날개**도 돌려 공기를 밀어 넣죠. 공기가 많으면 더 세게 타거든요.", T],
    // 승: 시제품 실패, 하늘에서 증명
    ["생각은 좋았는데, 10년 뒤 만든 시제품은 **자꾸 말썽**이었어요.", `${T}. 1915년 시제품은 믿을 만하지 못해 생산하지 못했다`],
    ["쓸모는 하늘에서 드러납니다. 높은 곳은 **공기가 옅어** 비행기 엔진이 힘을 잃거든요.", T],
    ["1918년 샌퍼드 모스가 높은 산에서 시험해요. 터보를 단 엔진은 **힘이 덜 빠졌습니다**.", `${M}. 파이크스 피크, 리버티 엔진`],
    // 전: 승용차의 첫 시도와 실패
    ["그 힘을 1962년 승용차에 답니다. 올즈모빌 **제트파이어**. 이름부터 제트기였죠.", `${J}. 같은 해 쉐보레 코베어도 터보를 달았다`],
    ["그런데 탈이 안 나려면 **특별한 물**을 따로 채워야 했어요. 물과 알코올을 섞은 거였죠.", `${J}. 물과 메탄올을 반씩 섞은 액체`],
    ["비싸고 고장도 잦아서 팔린 건 **3,765대**뿐. 너무 앞서갔던 겁니다.", `${J}. 판매량과 고장 문제`],
    // 결: 작은 엔진의 친구
    ["지금은 거꾸로예요. 엔진은 **작게**, 모자란 힘은 터보로. 기름을 아끼려고 답니다.", `${T}. 작은 엔진에 달아 연비를 높이는 데 쓴다`],
    ["백 년 전 아까워하던 그 연기가, 오늘 언덕길에서 **내 차를 밀어** 주고 있어요.", "앞 장면의 정리"],
    ["터보는 뜨겁고 빨라서 **엔진오일**이 생명이에요. 오일도 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const wheel = (c, x, y, r, a, col) => { c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = 5; for (let i = 0; i < 10; i++) { c.save(); c.rotate((i * TAU) / 10); path(c, `M 0 ${-r * 0.2} Q ${r * 0.5} ${-r * 0.45} ${r * 0.24} ${-r * 0.96} Q ${r * 0.02} ${-r * 0.6} ${-r * 0.1} ${-r * 0.2} Z`, col, INK); c.restore(); } circle(c, 0, 0, r * 0.24, STEEL, INK); c.restore(); };
  const flow = (c, u, x1, y1, x2, y2, col, n = 7, wob = 20, r = 15) => { for (let i = 0; i < n; i++) { const p = (u * 0.7 + i / n) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); circle(c, lerp(x1, x2, p), lerp(y1, y2, p) + Math.sin(p * 9 + i) * wob, r, col); c.restore(); } };
  const turbo = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 8; box(c, -120, -26, 240, 52, 8, STEEL, PAPER); path(c, "M -190 -150 L -330 -150 L -330 -270 L -190 -270 Z", "#8a3524", PAPER); path(c, "M 190 -150 L 330 -150 L 330 -270 L 190 -270 Z", "#3f6a80", PAPER); circle(c, -190, 0, 170, "#8a3524", PAPER); circle(c, 190, 0, 170, "#3f6a80", PAPER); circle(c, -190, 0, 124, INK, PAPER); circle(c, 190, 0, 124, INK, PAPER); wheel(c, -190, 0, 112, u * 9, "#ff8a60"); wheel(c, 190, 0, 112, u * 9, BLUE); c.restore(); };
  function s1(c, u) { car(c, "sedan", 640, 980, 1.35, { ang: u * 6, col: "#4a5a66" }); road(c, 980, u, 420); flow(c, u, 270, 930, 40, 830, DIM, 7, 24, 26); pop(c, 380, 480, seg(u, 1.2, 1.7), () => label(c, "아깝다…", 0, 0, 110, AMBER, 900)); fade(c, seg(u, 1.6, 2), () => arrow(c, 300, 560, 180, 780, AMBER, 12)); }
  function s2(c, u) { patent(c, 330, 690, seg(u, 0.2, 0.7), "1905년", "뷔히", () => wheel(c, 0, 0, 100, u * 2, "#8a7a5c")); person(c, 800, 1060, 1.9, BLUE, 2.8); ground(c, 1060); label(c, "스위스 기술자", 800, 420, 60, AMBER, 900); }
  function s3(c, u) { turbo(c, 540, 760, 1.15, u); flow(c, u, 60, 520, 330, 720, "#ff8a60", 6, 14); flow(c, u + 0.3, 760, 720, 1030, 520, BLUE, 6, 14); label(c, "버리는 가스", 260, 370, 58, "#ff8a60", 900); label(c, "밀어 넣는 공기", 800, 370, 58, BLUE, 900); label(c, "같이 돈다", 540, 1060, 70, AMBER, 900); }
  function s4(c, u) { c.save(); c.translate(Math.sin(u * 40) * 5, 0); turbo(c, 540, 760, 1.0, Math.sin(u * 3) * 0.2); c.restore(); flow(c, u, 540, 660, 580, 530, DIM, 6, 24, 30); year(c, 1915, PAPER, 350); stamp(c, "고장", 540, 780, 130, RED, seg(u, 1.4, 1.8)); }
  function s5(c, u) { for (let i = 0; i < 60; i++) { const y = 280 + ((i * i * 0.23) % 780), x = (i * 197) % 1040 + 20; if ((i * 7) % 10 < (y - 200) / 85) circle(c, x, y, 7, "rgba(143,176,196,.55)"); } plane(c, 540 + Math.sin(u) * 30, lerp(960, 430, inOutCubic(seg(u, 0.3, 3.6))), 1.0, -0.12); label(c, "공기 많음", 880, 1080, 56, BLUE, 900); label(c, "공기 적음", 200, 330, 56, DIM, 900); if (u > 3.6) label(c, "헉… 헉…", 800, 600, 84, RED, 900); }
  function s6(c, u) { path(c, "M 0 1080 L 330 520 L 430 640 L 600 380 L 860 760 L 960 680 L 1080 860 L 1080 1080 Z", "#4a4238", PAPER); path(c, "M 600 380 L 520 505 L 580 480 L 620 520 L 680 497 Z", PAPER); const k = outCubic(seg(u, 1, 2.6)); [["그냥", 330, 0.45, STEEL], ["터보", 740, 0.9, AMBER]].forEach(([n, x, v, col]) => { c.lineWidth = 6; box(c, x - 80, 1020 - 330 * v * k, 160, 330 * v * k + 1, 8, col, PAPER); label(c, n, x, 1052, 54, PAPER, 900); }); label(c, "1918", 230, 380, 120, PAPER, 900, "center", SERIF); }
  function s7(c, u) { bigYear(c, "1962", 420, seg(u, 0.1, 0.6)); const x = 560; car(c, "scoupe", x, 1020, 1.65, { ang: u * 8, col: "#8a3524" }); flow(c, u * 1.6, x - 420, 960, 0, 960, "#ff8a60", 7, 12, 20); road(c, 1020, u, 700); label(c, "JETFIRE", 540, 560, 100, AMBER, 900, "center", SERIF); }
  function s8(c, u) { c.lineWidth = 8; box(c, 330, 520, 420, 470, 40, "rgba(159,196,217,.18)", PAPER); box(c, 450, 446, 180, 80, 16, STEEL, PAPER); const h = 330 - seg(u, 1.4, 5) * 260; c.save(); c.beginPath(); c.roundRect(336, 526, 408, 458, 34); c.clip(); c.fillStyle = "rgba(143,176,196,.75)"; c.fillRect(330, 990 - h, 420, h); c.restore(); label(c, "물", 415, 700, 84, PAPER, 900); label(c, "+", 510, 700, 70, PAPER, 900); label(c, "알코올", 640, 700, 58, PAPER, 900); label(c, "이것도 채우세요", 540, 370, 84, AMBER, 900); if (h < 150) label(c, "또 떨어졌네", 540, 1070, 74, RED, 900); }
  function s9(c, u) { car(c, "scoupe", 540, 830, 1.3, { col: "#8a3524" }); ground(c, 830); flow(c, u, 760, 700, 800, 580, DIM, 6, 30, 32); label(c, `${Math.round(outCubic(seg(u, 0.4, 2)) * 3765).toLocaleString("ko-KR")}대`, 540, 400, 170, RED, 900, "center", SERIF); label(c, "너무 앞서간 차", 540, 980, 76, PAPER, 900); }
  function s10(c, u) { const k = inOutCubic(seg(u, 0.8, 2.4)); const eng = (x, y, s, n, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; box(c, -n * 45, -130, n * 90, 260, 18, col, PAPER); for (let i = 0; i < n; i++) circle(c, -n * 45 + 45 + i * 90, 0, 32, INK, PAPER); c.restore(); }; eng(300, 640, 0.95, 4, "#4a5a66"); eng(300, 830, 0.95, 4, "#4a5a66"); label(c, "큰 엔진", 300, 1030, 62, DIM, 900); fade(c, k, () => { eng(790, 700, 0.8, 3, "#3f5a4a"); turbo(c, 790, 890, 0.34, u); label(c, "작은 엔진 + 터보", 790, 1030, 54, AMBER, 900); label(c, "=", 545, 740, 110, PAPER, 900); }); label(c, "힘은 비슷, 기름은 덜", 540, 370, 76, MINT, 900); }
  function sEnd(c, u) { memory(c, u, s1, "그때"); path(c, "M 0 1110 L 0 1090 L 1080 780 L 1080 1110 Z", "#3a332a", PAPER); c.save(); c.translate(560 + Math.sin(u) * 14, 930); c.rotate(-0.28); car(c, "sedan", 0, 0, 0.95, { ang: u * 8, col: "#6b2f3a" }); flow(c, u * 1.4, -260, -40, -420, -40, "#ff8a60", 5, 10, 15); c.restore(); }
  function s12(c, u) { turbo(c, 540, 830, 0.95, u * 1.3); for (let i = 0; i < 4; i++) { const p = (u * 0.7 + i / 4) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); const y = lerp(470, 790, p); path(c, `M 540 ${y - 40} q -34 50 0 72 q 34 -22 0 -72 Z`, AMBER, INK); c.restore(); } label(c, "엔진오일", 540, 370, 96, AMBER, 900); label(c, "제때 갈기", 540, 1080, 66, PAPER, 900); }
  make(38, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
