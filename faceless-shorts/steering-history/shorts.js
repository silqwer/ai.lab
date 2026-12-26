// 부품으로 보는 자동차사 EP.29 · 팔심으로 돌리던 핸들 (프랜시스 데이비스와 파워 스티어링)
(() => {
  "use strict";
  const { INK, PAPER, AMBER, RED, lerp, seg, outCubic, bigYear, label } = window.Kit;
  const { path, circle, line, box, fade, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, CREAM, make, year, shop, memory, pop, stamp, arrow, bubble, patent, ground, steer, topcar } = window.Props;

  const P = "영문 위키백과 Power steering";
  const ROWS = [
    // 기: 무거운 핸들
    ["옛날 운전사는 **팔심**이 좋아야 했어요. 서 있는 차의 핸들은 돌덩이 같았거든요.", `${P}. 멈춰 있거나 느릴 때 가장 힘이 많이 든다`],
    ["무거운 트럭은 더했죠. 트럭 회사 기술자 **프랜시스 데이비스**가 답을 찾아 나섭니다.", `${P}. 피어스 애로의 트럭 부문`],
    // 승: 기름의 힘, 그리고 기대
    ["그의 답은 **기름의 힘**이었어요. 핸들을 돌리면 기름이 바퀴를 같이 밀어 주는 거죠.", `${P}. 유압식`],
    ["1926년, 핸들이 **가볍게** 돌아가는 차를 만들어 사람들 앞에 보여 줍니다.", `${P}. "invented and demonstrated the first practical power steering system". 1876년과 1903년 앞선 시도가 있다`],
    ["큰 자동차 회사 **GM**으로 옮겨 장치를 더 다듬어요. 이제 다 된 것 같았죠.", P],
    // 전: 비싸다는 답, 전쟁
    ["그런데 계산기를 두드려 본 GM의 답은 이랬어요. **만들기엔 너무 비싸다**.", `${P}. "the automaker calculated it would be too expensive to produce"`],
    ["묻힐 뻔한 기술을 살린 건 **전쟁**이었습니다. 무거운 장갑차를 돌려야 했거든요.", `${P}. 데이비스는 부품 회사 벤딕스와 손잡았다`],
    ["1951년, 마침내 승용차에 실려요. 그런데 GM이 아니라 경쟁사 **크라이슬러**였죠.", `${P}. 크라이슬러 임페리얼`],
    ["그것도 데이비스의 **기한이 끝난 특허**를 바탕으로요. 보여 준 지 25년 만이었습니다.", `${P}. "based on some of Davis' expired patents"`],
    // 결: 뒤늦은 인정
    ["그제야 GM도 이듬해 캐딜락에 답니다. 거의 **20년 전**에 그가 해 둔 일로요.", P],
    ["이제 무거운 차도 **한 손으로** 주차하죠. 너무 비싸다던 기술이 당연해진 거예요.", "앞 장면의 정리"],
    ["핸들이 갑자기 무거워졌다면 **점검할 때**예요. 부품은 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const truck = (c, x, y, s, u = 0, col = "#7a3b2c") => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -330, -330, 380, 260, 8, "#6b4a2c", PAPER); for (let i = 1; i < 5; i++) { c.strokeStyle = INK; c.lineWidth = 4; line(c, -330 + i * 76, -322, -330 + i * 76, -78); } c.lineWidth = 6; path(c, "M 60 -70 L 60 -300 L 190 -300 L 210 -190 L 320 -180 L 326 -70 Z", col, PAPER); path(c, "M 86 -200 L 86 -276 L 174 -276 L 186 -200 Z", INK, PAPER); circle(c, 318, -140, 18, PAPER, INK); [-230, -110, 220].forEach((w) => tire(c, w, -58, 58, u)); c.restore(); };
  const strain = (c, x, y, s, u) => { person(c, x + Math.sin(u * 30) * 3, y, s, BLUE, -0.2); for (let i = 0; i < 3; i++) { const p = (u * 0.9 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - p; circle(c, x + (i - 1) * 50 * s, y - 250 * s - p * 60, 9, BLUE); c.restore(); } };
  function s1(c, u) { steer(c, 660, 700, 250, Math.sin(u * 2) * 0.05); strain(c, 260, 1040, 2.2, u); ground(c, 1040); label(c, "끄응…", 260, 380, 84, RED, 900); }
  function s2(c, u) { truck(c, 560, 1030, 1.15, 0); ground(c, 1030); fade(c, seg(u, 1.2, 1.7), () => { label(c, "프랜시스 데이비스", 540, 360, 76, PAPER, 900); label(c, "트럭 회사 기술자", 540, 455, 54, AMBER, 900); }); person(c, 960, 1030, 1.25, MINT, 2.7); }
  function s3(c, u) { const a = Math.sin(u * 1.8), dx = a * 110; steer(c, 540, 460, 140, a * 0.9); c.strokeStyle = STEEL; c.lineWidth = 18; line(c, 540, 600, 540, 700); c.lineWidth = 7; box(c, 260, 720, 560, 130, 20, DARK, PAPER); c.save(); c.beginPath(); c.roundRect(264, 724, 552, 122, 18); c.clip(); c.fillStyle = "rgba(242,163,58,.75)"; if (a > 0) c.fillRect(260, 720, 280 + dx, 130); else c.fillRect(540 + dx, 720, 300, 130); c.restore(); box(c, 522 + dx, 724, 36, 122, 6, STEEL, PAPER); c.lineWidth = 16; c.strokeStyle = STEEL; line(c, 100 + dx, 785, 260, 785); line(c, 820, 785, 980 + dx, 785); [170, 910].forEach((x) => { c.save(); c.translate(x, 1000); c.rotate(a * 0.4); c.lineWidth = 6; box(c, -44, -96, 88, 192, 20, "#0f0c0a", PAPER); c.restore(); }); arrow(c, 540, 930, 540 + Math.sign(a) * 190, 930, AMBER, 16); label(c, "기름이 민다", 540, 1040, 66, AMBER, 900); }
  function s4(c, u) { year(c, 1926); const a = Math.sin(u * 2.6) * 0.7 - 0.5; steer(c, 540, 740, 200, a); c.save(); c.translate(540 + Math.cos(a - 0.4) * 200, 740 + Math.sin(a - 0.4) * 200); c.lineCap = "round"; c.strokeStyle = "#d9b48a"; c.lineWidth = 34; line(c, 0, 0, 110, 60); circle(c, 130, 74, 46, "#d9b48a"); c.restore(); [120, 235, 845, 960].forEach((x, i) => person(c, x, 1090, 1.1, [STEEL, MINT, "#b07a5a", STEEL][i], x < 540 ? -1 : -2.1)); fade(c, seg(u, 1.2, 1.6), () => label(c, "슥 슥", 220, 600, 70, AMBER, 900)); }
  function s5(c, u) { shop(c, 720, 1040, 1.5, "GM", "#4a5a66"); person(c, lerp(60, 280, outCubic(seg(u, 0, 1.6))), 1040, 1.7, BLUE, -0.3); ground(c, 1040); bubble(c, "이제 됐다!", 300, 470, 64, seg(u, 1.6, 2)); }
  function s6(c, u) { c.lineWidth = 7; box(c, 300, 330, 480, 680, 34, "#4a5a66", PAPER); box(c, 340, 370, 400, 130, 12, "#cfd8c0", INK); const n = Math.min(5, Math.floor(u * 3)); label(c, "$ " + "98765".slice(0, n), 540, 438, 90, INK, 900); for (let i = 0; i < 12; i++) box(c, 350 + (i % 3) * 132, 540 + Math.floor(i / 3) * 112, 110, 88, 12, i === Math.floor(u * 6) % 12 && u < 2 ? AMBER : CREAM, INK); stamp(c, "너무 비싸다", 540, 720, 104, RED, seg(u, 2.2, 2.7)); }
  function s7(c, u) { const x = 540 + Math.sin(u * 0.8) * 30; c.save(); c.translate(x, 1010); c.lineWidth = 7; path(c, "M -330 -120 L -290 -250 L 250 -250 L 340 -130 L 340 -90 L -330 -90 Z", "#5d6a48", PAPER); box(c, -110, -350, 230, 104, 20, "#5d6a48", PAPER); box(c, 110, -320, 250, 28, 8, "#5d6a48", PAPER); box(c, 160, -224, 90, 34, 6, INK, PAPER); [-230, -80, 80, 230].forEach((w) => tire(c, w, -66, 66, u * 2)); c.restore(); for (let i = 0; i < 7; i++) { const p = (u * 0.7 + i / 7) % 1; c.save(); c.globalAlpha *= (1 - p) * 0.5; circle(c, x - 350 - p * 120, 1000 - p * 60 - (i % 3) * 14, 18 + p * 34, "#9a8a6a"); c.restore(); } road(c, 1010, u, 160); label(c, "제2차 세계대전", 540, 400, 84, PAPER, 900); label(c, "장갑차에 먼저", 540, 510, 62, AMBER, 900); }
  function s8(c, u) { bigYear(c, "1951", 430, seg(u, 0.1, 0.6)); car(c, "fifties", 540, 1020, 1.8, { ang: u * 5, col: "#2f3f5a" }); road(c, 1020, u, 380); fade(c, seg(u, 1.4, 1.9), () => label(c, "크라이슬러가 먼저", 540, 570, 70, AMBER, 900)); }
  function s9(c, u) { patent(c, 330, 690, 1, "1920년대", "데이비스", () => steer(c, 0, 0, 100, 0.2, INK)); stamp(c, "기한 끝", 330, 690, 84, RED, seg(u, 0.8, 1.2)); person(c, 810, 1060, 1.8, BLUE, 1.3); ground(c, 1060); fade(c, seg(u, 1.8, 2.3), () => { label(c, "25년", 810, 390, 130, AMBER, 900); label(c, "걸렸다", 810, 500, 60, PAPER, 900); }); }
  function s10(c, u) { year(c, 1952); car(c, "fifties", 540, 1030, 1.6, { col: "#6b2f3a" }); ground(c, 1030); c.lineWidth = 5; const k = outCubic(seg(u, 1.2, 2)); c.save(); c.translate(lerp(-300, 540, k), 590); c.rotate(-0.04); c.fillStyle = CREAM; c.fillRect(-300, -72, 600, 144); label(c, "20년 전 연구 노트", 0, 2, 64, INK, 900); c.restore(); }
  function sEnd(c, u) { memory(c, u, s1, "그때"); const a = Math.sin(u * 1.6) * 1.2; steer(c, 330, 930, 150, a); topcar(c, 780, 930, 1.15, a * 0.35, "#4a5a66"); c.save(); c.setLineDash([18, 14]); c.lineWidth = 6; box(c, 680, 790, 200, 290, 8, null, MINT); c.restore(); }
  function s12(c, u) { steer(c, 540, 660, 230, Math.sin(u * 2) * 0.12); c.lineWidth = 9; c.save(); c.translate(540, 660); path(c, "M 0 -70 L 66 48 L -66 48 Z", AMBER, INK); label(c, "!", 0, 10, 84, INK, 900); c.restore(); [["오일", 220], ["펌프", 540], ["모터", 860]].forEach(([s, x], i) => pop(c, x, 1030, seg(u, 0.8 + i * 0.4, 1.2 + i * 0.4), () => { c.lineWidth = 6; box(c, -120, -56, 240, 112, 20, DARK, AMBER); label(c, s, 0, 2, 62, AMBER, 900); })); label(c, "어? 무거워졌네", 540, 340, 74, RED, 900); }
  make(29, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
