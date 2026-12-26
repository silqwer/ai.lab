// 부품으로 보는 자동차사 EP.10 · 특허를 모두에게 열어 준 안전벨트 (닐스 볼린)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, paper, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const N = "영문 위키백과 Nils Bohlin", B = "영문 위키백과 Seat belt";
  const ROWS = [
    // 기: 불편한 장면과 주인공
    ["1950년대 차의 안전벨트는 **배만 묶는** 게 많았어요. 부딪히면 상체가 앞으로 꺾였죠.", `${B}, 일반 상식`],
    ["1958년 볼보에 온 **닐스 볼린**. 전투기 비상 탈출 좌석을 만들던 기술자였어요.", N],
    // 승: 답을 찾고 나눠 준다
    ["1년쯤 매달려 찾은 답은 **세 점**. 띠 하나로 어깨와 골반을 함께 붙잡습니다.", `${N}, Seat belt. 1955년에 나온 다른 3점식 특허도 있어 "최초"라고 하지 않는다`],
    ["볼보는 이 **돈이 될 특허**를 다른 회사도 공짜로 쓰게 열어 줘요.", `${B}. 특허 출원은 1959년, 미국 등록은 1962년. 연 때는 자료마다 달라 연도를 뺐다`],
    // 전: 있어도 매지 않는 사람들, 그래서 모은 증거
    ["그런데 벨트를 달아 줘도 **매지 않는 사람**이 많았습니다.", `${B}, Airbag. 미국에서는 1970년대까지 착용률이 낮았다`],
    ["볼린에게 필요한 건 증거였죠. 스웨덴 교통사고 **2만 8천 건**을 조사합니다.", `${N}, Seat belt`],
    ["결과는 놀라웠어요. 시속 97km 아래에선 벨트 맨 사람이 **한 명도 숨지지 않았거든요**.", `${N}, Seat belt. 시속 60마일. 볼보가 조사한 스웨덴 사고 기준`],
    // 결: 법이 되고, 살린 사람들
    ["1970년 호주 빅토리아주를 시작으로, 벨트를 **꼭 매게 하는 법**이 퍼집니다.", `${B}. "The first compulsory seat belt law"`],
    ["지금은 미국에서만 한 해 **약 1만 5천 명**을 살린다고 봐요.", `${N}이 인용한 미국 도로교통안전국 추정`],
    ["특허를 열어 준 덕분에, 이제 **어느 차를 타도** 세 점이 몸을 붙잡아 줍니다.", "앞 장면의 정리"],
    ["큰 사고를 겪은 벨트는 **점검하고 바꿔야** 해요. 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  function s1(c, u) { bigYear(c, "1959", 420, 0.7 + seg(u, 0, 0.4) * 0.3, 190); const k = outCubic(seg(u, 0.6, 3)); c.save(); c.translate(540, 800); c.scale(0.8, 0.8); patent(c, 0, 0, 1, "안전벨트", "3,043,625호", () => { c.strokeStyle = INK; c.lineWidth = 20; line(c, -110, -110, 90, 120); line(c, -110, 120, 90, 120); circle(c, 90, 120, 26, INK); }, 0); c.restore(); for (let i = 0; i < 6; i++) { const a = -2.75 + i * 0.47 + (i > 2 ? 0.35 : -0.35) + (i > 2 ? 0 : 0), dx = (i < 3 ? -1 : 1) * 400 * k, y = 640 + (i % 3) * 170; fade(c, k, () => arrow(c, 540 + dx * 0.62, y, 540 + dx, y, AMBER, 10)); } stamp(c, "누구나 무료", 540, 850, 84, AMBER, seg(u, 2.4, 2.8)); }
  function s2(c, u) { const k = outCubic(seg(u, 0.8, 2.6)); c.save(); c.lineWidth = 6; path(c, "M -40 980 L 760 940 Q 1000 970 1060 1020 L 760 1070 L -40 1060 Z", STEEL, PAPER); path(c, "M 420 958 Q 520 850 660 944", "#2b3a45", PAPER); c.restore(); const y = lerp(960, 600, k); fade(c, seg(u, 0.8, 1), () => { for (let i = 0; i < 5; i++) { c.save(); c.globalAlpha *= 0.6 - i * 0.1; circle(c, 500 + Math.sin(i * 9 + u * 9) * 16, y + 90 + i * 60, 30 + i * 10, i < 2 ? AMBER : STEEL); c.restore(); } }); seated(c, 520, y, 0.95, BLUE, 3); label(c, "닐스 볼린", 820, 420, 60, PAPER, 900); label(c, "전투기에서 자동차로", 780, 500, 42, DIM, 700); }
  function s3(c, u) { const m = u % 2.4, l = m < 0.8 ? 0 : outCubic(seg(m, 0.8, 1.05)) * 0.95 * (1 - seg(m, 1.9, 2.3)); seated(c, 440, 900, 1.8, BLUE, 2, l); c.lineWidth = 8; c.save(); c.translate(800, 640); c.rotate(-0.35); c.strokeStyle = STEEL; c.lineWidth = 18; line(c, 0, -130, 0, 130); c.restore(); if (l > 0.6) label(c, "쿵", 850, 470, 110, RED, 900); callout(c, "배만 고정", 250, 1080, 420, 850, AMBER, 1, 50); }
  function s4(c, u) { seated(c, 500, 900, 1.85, BLUE, seg(u, 0.8, 1) > 0.5 ? 3 : 0); [[392, 556, "어깨", 200, 400], [418, 852, "골반", 170, 860], [548, 845, "골반", 860, 800]].forEach(([x, y, n, lx, ly], i) => { const k = seg(u, 1.1 + i * 0.45, 1.4 + i * 0.45); pop(c, x, y, k, () => { c.lineWidth = 5; circle(c, 0, 0, 36, RED, PAPER); label(c, String(i + 1), 0, 2, 46, PAPER, 900); }); fade(c, k, () => label(c, n, lx, ly, 54, AMBER, 900)); }); }
  function s5(c, u) { label(c, `${count(u, 0.2, 2.4, 28000)}건`, 540, 420, 170, PAPER, 900); label(c, "스웨덴 교통사고 조사", 540, 545, 48, DIM, 700); const n = Math.floor(70 * seg(u, 0.2, 3)); for (let i = 0; i < n; i++) { const x = 150 + (i % 14) * 60, y = 660 + Math.floor(i / 14) * 84; c.lineWidth = 3; c.fillStyle = CREAM; c.fillRect(x - 20, y - 28, 42, 58); c.strokeStyle = INK; for (let j = 0; j < 3; j++) line(c, x - 12, y - 14 + j * 14, x + 12, y - 14 + j * 14); } }
  function s6(c, u) { const k = inOutCubic(seg(u, 0.4, 2.2)), a = Math.PI * (1 + 0.62 * k); c.save(); c.translate(540, 780); c.lineWidth = 26; c.beginPath(); c.arc(0, 0, 330, Math.PI, TAU); c.strokeStyle = BROWN; c.stroke(); c.beginPath(); c.arc(0, 0, 330, Math.PI, Math.PI * 1.62); c.strokeStyle = MINT; c.stroke(); for (let i = 0; i <= 8; i++) { const t = Math.PI + (i * Math.PI) / 8; c.strokeStyle = PAPER; c.lineWidth = 6; line(c, Math.cos(t) * 270, Math.sin(t) * 270, Math.cos(t) * 300, Math.sin(t) * 300); } c.lineCap = "round"; c.lineWidth = 14; c.strokeStyle = RED; line(c, 0, 0, Math.cos(a) * 250, Math.sin(a) * 250); circle(c, 0, 0, 26, PAPER); c.restore(); label(c, `시속 ${Math.round(97 * k)}km`, 540, 880, 80, PAPER, 900); fade(c, seg(u, 2.4, 2.8), () => label(c, "벨트 착용 사망자 0명", 540, 1020, 70, MINT, 900)); }
  function s7(c, u) { label(c, `약 ${count(u, 0.2, 2.4, 15000)}명`, 540, 420, 150, AMBER, 900); label(c, "미국, 한 해 추정치", 540, 540, 46, DIM, 700); const n = seg(u, 0.4, 3.2) * 60; for (let i = 0; i < 60; i++) { const x = 135 + (i % 15) * 58, y = 760 + Math.floor(i / 15) * 100; fade(c, i < n ? 1 : 0.18, () => person(c, x, y, 0.34, i < n ? MINT : STEEL, 1.3)); } }
  function sNo(c, u) { [[200, BLUE], [540, RED], [880, MINT]].forEach(([x, col], i) => { seated(c, x, 960, 1.0, col, 0); fade(c, seg(u, 0.6 + i * 0.5, 0.9 + i * 0.5), () => { c.save(); c.lineCap = "round"; c.strokeStyle = AMBER; c.lineWidth = 16; line(c, x - 116, 690, x - 124, 990); c.restore(); box(c, x - 146, 985, 44, 34, 6, RED, INK); label(c, "안 맴", x + 10, 590, 60, RED, 900); }); }); label(c, "벨트는 있는데…", 540, 400, 92, PAPER, 900); }
  function sLaw(c, u) { year(c, 1970); paper(c, 290, 780, 0.95, "법", "호주 빅토리아주", seg(u, 0.3, 0.8)); arrow(c, 510, 780, 610, 780, AMBER, 12); const k = seg(u, 1.6, 1.9); seated(c, 800, 960, 1.35, BLUE, k > 0.5 ? 3 : 0); fade(c, k, () => label(c, "딸깍!", 930, 520, 72, AMBER, 900)); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s3, "그때"); [[BLUE, 200], [RED, 540], [MINT, 880]].forEach(([col, x], i) => fade(c, seg(u, 0.6 + i * 0.4, 1 + i * 0.4), () => seated(c, x, 1030, 0.95, col, 3))); }
  function s8(c, u) { seated(c, 380, 850, 1.5, BLUE, 3); fade(c, seg(u, 0.8, 1.2), () => { c.lineWidth = 6; box(c, 650, 420, 330, 520, 24, DARK, PAPER); c.strokeStyle = AMBER; c.lineWidth = 34; line(c, 815, 440, 815, 640); box(c, 745, 640, 140, 90, 14, STEEL, INK); box(c, 735, 760, 160, 140, 16, RED, INK); label(c, "PRESS", 815, 830, 36, PAPER, 900); }); [["되감김", 1.6], ["버클", 2.1], ["끈 상처", 2.6]].forEach(([n, t], i) => fade(c, seg(u, t, t + 0.3), () => { label(c, "✓ " + n, 230 + i * 310, 1090, 50, AMBER, 900); })); label(c, "점검할 곳", 815, 350, 48, PAPER, 900); }
  make(10, ROWS, [s3, s2, s4, s1, sNo, s5, s6, sLaw, s7, sEnd, s8]);
})();
