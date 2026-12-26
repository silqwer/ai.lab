// 부품으로 보는 자동차사 EP.35 · 멈춰야 쓸 수 있던 컵 자리 (컵홀더)
(() => {
  "use strict";
  const { INK, PAPER, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, shop, memory, pop, ground } = window.Props;

  const C = "영문 위키백과 Cup holder", D = "영문 위키백과 Drive-in";
  const ROWS = [
    // 기: 너무 당연한 구멍
    ["컵홀더 없는 차, 상상되세요? 예전엔 **무릎 사이**가 컵 자리였습니다.", "일반 상식"],
    // 승: 차에서 먹기 시작하다
    ["시작은 음식점이었어요. **1921년** 미국 댈러스, 차에 앉아서 먹는 가게가 문을 엽니다.", `${D}. 커비스 피그 스탠드`],
    ["종업원이 창문에 **쟁반**을 걸어 줬죠. 차 안에 처음 생긴 식탁이었어요.", `${C}. 창문에 거는 쟁반. "처음"은 이 이야기 안에서의 순서`],
    ["차도 따라갑니다. 1950년대엔 앞 서랍 뚜껑에 **동그란 홈**을 팠어요.", `${C}. 1957년 쉐보레 벨에어 등. 붙박이 컵 자리는 그 전에도 있었다`],
    // 전: 달리면 쏟아진다
    ["그런데 함정이 있었죠. **차가 멈춰야** 쓸 수 있었어요. 출발하면 다 쏟아졌거든요.", C],
    ["하필 그때 **받아서 바로 떠나는** 가게가 늘어요. 출근길 커피도 차에서 마시게 됐고요.", `${C}. 드라이브스루와 길어진 출퇴근`],
    ["사람들은 버텼습니다. **바닥 넓은 컵**을 사고, 창문에 거는 컵걸이를 달고요.", `${C}. 1960년대의 넓은 고무 바닥 컵, 그 뒤의 걸이`],
    // 결: 자동차가 답하다
    ["마침내 **1984년**, 가족용 승합차가 컵홀더를 처음부터 달고 나와요. 플리머스 보이저였죠.", `${C}. 기본으로 단 가장 이른 차 가운데 하나`],
    ["그 뒤로는 컵이 커지면 **구멍도 커졌어요**. 이제 자동차 회사가 컵 크기를 재고 다닙니다.", `${C}. 점점 커진 컵에 맞춰 컵홀더도 커졌다. 뒤 문장은 비유`],
    ["창문에 걸던 쟁반이 **손 닿는 구멍**이 되기까지 60년. 커피 한 잔 참 멀리 왔네요.", `${D}, ${C}. 1921년에서 1984년까지`],
    ["쏟은 커피는 **실내 매트**가 받아 주죠. 매트도 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  const cup = (c, x, y, s, rot = 0, u = 0, steam = 1, wide = 0) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineWidth = 6; if (wide) path(c, "M -130 0 L -60 -50 L 60 -50 L 130 0 Z", DARK, PAPER); path(c, "M -66 -190 L 66 -190 L 48 0 L -48 0 Z", CREAM, INK); path(c, "M -60 -130 L 60 -130 L 53 -60 L -53 -60 Z", BROWN); box(c, -76, -214, 152, 30, 8, "#8a3524", INK); c.restore(); if (steam) for (let i = 0; i < 3; i++) { const p = (u * 0.5 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI) * 0.7; c.lineWidth = 8; c.lineCap = "round"; path(c, `M ${x + (i - 1) * 32} ${y - 230 * s - p * 60} q 14 -16 0 -32 q -14 -16 0 -32`, null, PAPER); c.restore(); } };
  const spill = (c, x, y, k) => { for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.24; circle(c, x + Math.cos(a) * k * 230, y + Math.sin(a) * k * 150 + k * k * 210, 15 - (i % 3) * 3, "#7a4a2a"); } };
  function s1(c, u) { c.save(); c.translate(540, 900); for (const d of [-1, 1]) { c.lineCap = "round"; c.strokeStyle = BLUE; c.lineWidth = 120; line(c, d * 240, -260, d * 105, 60); line(c, d * 105, 60, d * 160, 200); } c.restore(); cup(c, 540 + Math.sin(u * 9) * 5, 960, 1.35, Math.sin(u * 9) * 0.05, u); label(c, "조심… 조심…", 540, 390, 84, AMBER, 900); }
  function s2(c, u) { shop(c, 300, 1000, 1.2, "피그 스탠드", "#7a3b2c"); car(c, "old", 790, 1000, 0.95, { col: "#2f3f5a" }); ground(c, 1000); year(c, 1921); const x = lerp(430, 640, inOutCubic(seg(u, 1, 3))); person(c, x, 1000, 1.05, MINT, 0); c.lineWidth = 5; box(c, x + 20, 818, 110, 14, 4, STEEL, PAPER); cup(c, x + 74, 818, 0.32, 0, u, 0); }
  function s3(c, u) { c.lineWidth = 9; path(c, "M 100 1100 L 100 420 Q 110 340 220 340 L 700 340 L 980 640 L 980 1100 Z", "#2f3f5a", PAPER); path(c, "M 170 680 L 170 460 Q 176 400 240 400 L 670 400 L 890 640 L 890 680 Z", INK, PAPER); circle(c, 420, 560, 66, PAPER); path(c, "M 310 680 Q 420 590 530 680 Z", BLUE); const k = outCubic(seg(u, 0.4, 1.3)); c.save(); c.translate(0, lerp(-300, 0, k)); c.strokeStyle = STEEL; c.lineWidth = 14; line(c, 560, 676, 560, 760); line(c, 860, 676, 860, 760); c.lineWidth = 7; box(c, 500, 756, 430, 30, 8, STEEL, PAPER); cup(c, 620, 756, 0.75, 0, u); path(c, "M 720 756 Q 800 650 880 756 Z", "#c98a4a", INK); box(c, 716, 716, 168, 18, 8, "#6a8a4a"); c.restore(); }
  const dash = (c, u, k) => { c.lineWidth = 8; box(c, 60, 480, 960, 260, 40, "#3a332a", PAPER); box(c, 300, 560, 480, 160, 14, INK, PAPER); path(c, `M 300 730 L 780 730 L ${780 + 60 * k} ${730 + 170 * k} L ${300 - 60 * k} ${730 + 170 * k} Z`, "#5a4a38", PAPER); if (k > 0.8) [420, 660].forEach((x) => { c.beginPath(); c.ellipse(x, 822, 84, 34, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.strokeStyle = AMBER; c.lineWidth = 7; c.stroke(); }); };
  function s4(c, u) { dash(c, u, outCubic(seg(u, 0.4, 1.4))); if (u > 1.8) { cup(c, 420, 826, 0.85, 0, u); cup(c, 660, 826, 0.85, 0, u + 1); } label(c, "1950년대", 540, 380, 120, PAPER, 900, "center", SERIF); label(c, "앞 서랍 뚜껑", 540, 1010, 66, AMBER, 900); }
  function s5(c, u) { const go = seg(u, 1.6, 2.4); c.save(); c.translate(go * Math.sin(u * 30) * 6, 0); dash(c, u, 1); cup(c, 420 - go * 60, 826 + go * 30, 0.85, -go * 1.3, u, go < 0.1); cup(c, 660 - go * 60, 826 + go * 30, 0.85, -go * 1.4, u, go < 0.1); c.restore(); if (go > 0) { spill(c, 330, 800, seg(u, 1.9, 2.9)); spill(c, 540, 800, seg(u, 2, 3)); } label(c, go > 0 ? "출발!" : "멈췄을 땐 좋았는데", 540, 380, go > 0 ? 120 : 80, go > 0 ? RED : MINT, 900); }
  function s6(c, u) { shop(c, 780, 1000, 1.3, "COFFEE", "#3f5a4a"); for (let i = 0; i < 3; i++) { const x = ((i * 480 + u * 170) % 1440) - 220; car(c, i % 2 ? "sedan" : "fifties", x, 1080, 0.78, { ang: u * 5, col: ["#6b2f3a", "#4a5a66", "#7a5a2c"][i] }); cup(c, x + 30, 870, 0.3, 0, u, 0); } road(c, 1080, u, 0); label(c, "받아서 바로 출발", 540, 400, 90, AMBER, 900); }
  function s7(c, u) { cup(c, 300, 930, 1.15, 0, u, 1, 1); label(c, "바닥 넓은 컵", 300, 1010, 58, AMBER, 900); fade(c, seg(u, 1.4, 1.9), () => { c.lineWidth = 8; box(c, 600, 480, 380, 30, 8, BLUE, PAPER); c.strokeStyle = STEEL; c.lineWidth = 14; path(c, "M 720 470 L 720 540 L 720 700", null, STEEL); c.lineWidth = 12; cup(c, 800, 900, 1.0, Math.sin(u * 3) * 0.06, u); c.strokeStyle = STEEL; c.lineWidth = 16; c.beginPath(); c.ellipse(800, 800, 84, 24, 0, 0, TAU); c.stroke(); path(c, "M 720 690 L 716 800", null, STEEL); label(c, "창문 컵걸이", 800, 1010, 58, AMBER, 900); }); label(c, "각자 알아서", 540, 360, 84, PAPER, 900); }
  const van = (c, x, y, s, u, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; path(c, "M -270 -50 L -270 -230 Q -266 -256 -236 -256 L 60 -256 Q 90 -256 110 -232 L 190 -140 L 262 -122 Q 280 -116 280 -90 L 280 -50 Z", col, PAPER); path(c, "M -240 -150 L -240 -224 L -130 -224 L -130 -150 Z", INK, PAPER); path(c, "M -110 -150 L -110 -224 L 0 -224 L 0 -150 Z", INK, PAPER); path(c, "M 20 -150 L 20 -224 L 66 -224 L 140 -150 Z", INK, PAPER); box(c, -270, -112, 440, 22, 2, WOOD, PAPER); tire(c, -170, -46, 46, u); tire(c, 180, -46, 46, u); c.restore(); };
  function s8(c, u) { bigYear(c, "1984", 400, seg(u, 0.1, 0.6), 190); van(c, 540, 1040, 1.6, u * 5, "#6b2f3a"); road(c, 1040, u, 320); pop(c, 830, 540, seg(u, 1.6, 2.1), () => { c.lineWidth = 7; box(c, -150, -60, 300, 130, 24, DARK, AMBER); [-70, 70].forEach((x) => { c.beginPath(); c.ellipse(x, 0, 54, 28, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.strokeStyle = AMBER; c.stroke(); }); }); }
  function s9(c, u) { [0.6, 0.85, 1.15].forEach((s, i) => fade(c, seg(u, 0.2 + i * 0.9, 0.6 + i * 0.9), () => { const x = [190, 480, 840][i]; cup(c, x, 870, s * 1.2, 0, u, 0); c.beginPath(); c.ellipse(x, 960, s * 130, s * 44, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.strokeStyle = AMBER; c.lineWidth = 9; c.stroke(); })); label(c, "컵이 크면 구멍도", 540, 380, 88, AMBER, 900); }
  function sEnd(c, u) { memory(c, u, s3, "1921"); c.lineWidth = 8; box(c, 160, 900, 760, 190, 40, "#3a332a", PAPER); [360, 720].forEach((x, i) => { c.beginPath(); c.ellipse(x, 960, 110, 38, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.strokeStyle = AMBER; c.stroke(); if (!i) cup(c, x, 975, 0.95, 0, u); }); }
  function s11(c, u) { c.lineWidth = 9; path(c, "M 260 460 L 760 460 Q 800 460 806 500 L 850 960 Q 850 1010 800 1010 L 300 1010 Q 240 1010 236 960 Z", "#2f2a24", PAPER); for (let i = 0; i < 6; i++) { c.strokeStyle = STEEL; c.lineWidth = 6; line(c, 300, 540 + i * 78, 770 + i * 6, 540 + i * 78); } const t = u % 3.2; if (t < 1) circle(c, 560, lerp(330, 760, t * t), 22, "#7a4a2a"); else { c.save(); c.globalAlpha *= 1 - seg(t, 2.2, 3); c.beginPath(); c.ellipse(560, 765, 40 + seg(t, 1, 1.4) * 80, 20 + seg(t, 1, 1.4) * 34, 0, 0, TAU); c.fillStyle = "#7a4a2a"; c.fill(); c.restore(); } label(c, "닦으면 끝", 540, 1090, 66, AMBER, 900); label(c, "실내 매트", 540, 370, 84, PAPER, 900); }
  make(35, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, sEnd, s11]);
})();
