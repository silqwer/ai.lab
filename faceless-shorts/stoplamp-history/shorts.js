// 부품으로 보는 자동차사 EP.27 · 택시에 달아 본 세 번째 불빛 (존 보에보드스키와 보조 제동등)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, lerp, seg, outCubic, bigYear, label } = window.Kit;
  const { path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, CREAM, make, memory, pop, stamp, arrow, coin, ground, rear } = window.Props;

  const L = "영문 위키백과 Automotive lighting", J = "Jalopnik이 옮긴 보에보드스키 논문 초록";
  const ROWS = [
    // 기: 매일 보는 불빛
    ["앞차 뒷유리에 보이는 **세 번째 빨간 불**. 왜 하필 저 높이에 있을까요?", `${L}. 보조 제동등(CHMSL)`],
    ["예전 브레이크등은 **아래쪽 두 개**뿐이었어요. 바로 앞차에 가리면 그 앞은 안 보였죠.", `${L}. 좌우 등이 다른 차에 가릴 때를 위한 등이다`],
    // 승: 택시로 한 실험
    ["1970년대, 심리학자 **보에보드스키**는 등을 하나 더 달면 어떨지 궁금했습니다.", `${J}, 미국심리학회(APA) 소개 글. 실험은 1974년으로 알려졌다`],
    ["그래서 샌프란시스코 택시 **343대**에 등을 달고, 160대는 그대로 뒀어요.", J],
    ["어느 차에 달지는 **제비뽑기하듯** 정했죠. 그렇게 열 달을 달렸습니다.", `${J}. "random assignment", 10개월`],
    ["결과는 놀라웠어요. 등을 단 택시는 뒤에서 받히는 사고가 **절반 넘게** 적었습니다.", `미국심리학회(APA) 소개 글은 60.6%로 적는다. ${L}는 여러 연구를 묶어 "약 50%"로 적어 "절반 넘게"로 썼다`],
    ["작은 등 하나의 힘이었죠. **1986년**부터 미국 새 승용차엔 꼭 달게 됩니다.", L],
    // 전: 모두가 달자 사라진 효과
    ["그런데 모든 차가 달고 나자 효과가 뚝 떨어져요. 길게 보니 **4.3%**였습니다.", `${L}. "long-term enduring crash-reduction benefit of 4.3%"`],
    ["**낯설어서** 잘 보였던 거예요. 모두가 달자 눈에 익어 버린 거죠.", `${L}. "Once the novelty effect wore off"`],
    // 결: 그래도 남은 이유
    ["그래도 없애지 않았어요. 워낙 싸서, **4%만 줄여도** 충분히 남는 일이었거든요.", `${L}. "remains a cost-effective collision avoidance feature"`],
    ["오늘 앞차의 저 불빛이 켜지면, 열 달을 달린 **택시들**을 떠올려 보세요.", "앞 장면의 정리"],
    ["내 차의 세 번째 불은 **잘 켜지나요?** 전구까지, 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  const TAXI = "#e0b13a", blink = (u) => u % 1.6 > 0.7;
  const lane = (c) => { path(c, "M 330 560 L 750 560 L 1080 1130 L 0 1130 Z", "#1d1915"); c.save(); c.setLineDash([50, 40]); c.strokeStyle = DIM; c.lineWidth = 6; line(c, 540, 580, 540, 1120); c.restore(); };
  function s1(c, u) { lane(c); rear(c, 540, 1040, 2.0, { col: "#4a5a66", brake: blink(u), top: blink(u) ? 2 : 1 }); pop(c, 840, 420, seg(u, 1.4, 1.9), () => { circle(c, 0, 0, 78, PAPER); label(c, "?", 0, 4, 116, RED, 900); }); fade(c, seg(u, 0.8, 1.2), () => arrow(c, 770, 490, 650, 582, AMBER, 11)); }
  function s2(c, u) { lane(c); rear(c, 620, 700, 0.8, { col: "#7a3b2c", brake: 1 }); rear(c, lerp(300, 540, outCubic(seg(u, 0.4, 1.8))), 1090, 1.9, { col: "#4a5a66" }); fade(c, seg(u, 2.2, 2.7), () => { label(c, "앞앞차가 멈췄는데", 540, 310, 68, PAPER, 900); label(c, "안 보인다", 540, 405, 80, RED, 900); }); }
  function s3(c, u) { person(c, 270, 1040, 2.2, BLUE, -0.9); ground(c, 1040); pop(c, 720, 640, seg(u, 0.6, 1.2), () => { circle(c, -210, 170, 16, PAPER); circle(c, -170, 120, 26, PAPER); c.lineWidth = 6; box(c, -200, -250, 430, 340, 60, DARK, PAPER); rear(c, 15, 50, 0.85, { col: STEEL, brake: 1, top: u > 2 ? 2 : 0 }); }); label(c, "보에보드스키", 720, 330, 68, PAPER, 900); label(c, "심리학자", 720, 800, 54, AMBER, 900); }
  const fleet = (c, u, x0, cols, n, top, y0) => { for (let i = 0; i < n; i++) fade(c, seg(u, 0.3 + i * 0.08, 0.6 + i * 0.08), () => rear(c, x0 + (i % cols) * 140, y0 + Math.floor(i / cols) * 150, 0.32, { col: TAXI, brake: 1, top })); };
  function s4(c, u) { fleet(c, u, 130, 4, 16, 2, 520); fleet(c, u, 800, 2, 8, 0, 520); c.save(); c.setLineDash([14, 14]); c.strokeStyle = DIM; c.lineWidth = 5; line(c, 678, 320, 678, 1060); c.restore(); label(c, "343대", 340, 350, 90, AMBER, 900); label(c, "160대", 870, 350, 90, PAPER, 900); label(c, "등 하나 더", 340, 1090, 52, AMBER, 900); label(c, "그대로", 870, 1090, 52, PAPER, 900); }
  function s5(c, u) { const m = Math.min(10, 1 + Math.floor(seg(u, 0.8, 4.2) * 10)); c.lineWidth = 6; box(c, 340, 310, 400, 330, 18, CREAM, INK); box(c, 340, 310, 400, 84, 18, RED, INK); label(c, "달린 지", 540, 355, 50, PAPER, 900); label(c, `${m}달`, 540, 520, 150, INK, 900); for (let i = 0; i < 4; i++) { const x = (((i * 360 + u * 260) % 1440) + 1440) % 1440 - 180; car(c, "fifties", x, 990, 0.62, { ang: u * 6, col: TAXI }); if (i % 2) { c.lineWidth = 3; box(c, x - 78, 848, 40, 16, 4, "#ff5a3c", PAPER); } } road(c, 990, u, 160); }
  function s6(c, u) { const k = outCubic(seg(u, 0.4, 2)); [["그대로", 300, 520, STEEL], ["등 하나 더", 780, 220, AMBER]].forEach(([n, x, h, col]) => { c.lineWidth = 6; box(c, x - 120, 970 - h * k, 240, h * k + 1, 10, col, PAPER); label(c, n, x, 1040, 58, PAPER, 900); }); ground(c, 970); fade(c, seg(u, 2, 2.5), () => arrow(c, 780, 560, 780, 730, RED, 16)); stamp(c, "절반 넘게 ↓", 770, 470, 74, RED, seg(u, 2.4, 2.9)); label(c, "뒤에서 받힌 사고", 540, 320, 66, PAPER, 900); }
  function s7(c, u) { bigYear(c, "1986", 430, seg(u, 0.1, 0.6)); [170, 540, 910].forEach((x, i) => { const on = u > 1.2 + i * 0.5; rear(c, x, 980, 0.86, { col: ["#4a5a66", "#7a3b2c", "#3f5a4a"][i], brake: on, top: on ? 2 : 0 }); }); ground(c, 980); fade(c, seg(u, 2.8, 3.3), () => label(c, "새 승용차엔 모두", 540, 570, 66, AMBER, 900)); }
  function s8(c, u) { c.strokeStyle = DIM; c.lineWidth = 5; line(c, 150, 420, 150, 960); line(c, 150, 960, 970, 960); c.save(); c.beginPath(); c.rect(140, 300, 820 * seg(u, 0.3, 3.4) + 10, 800); c.clip(); c.lineWidth = 14; path(c, "M 160 470 C 320 480 400 860 620 900 S 860 912 950 914", null, AMBER); c.restore(); label(c, "약 50%", 300, 400, 74, AMBER, 900); label(c, "실험 때", 230, 1020, 48, DIM, 800); label(c, "모두 단 뒤", 830, 1020, 48, DIM, 800); pop(c, 800, 780, seg(u, 3.3, 3.8), () => label(c, "4.3%", 0, 0, 130, RED, 900)); }
  function s9(c, u) { const n = Math.floor(seg(u, 1.2, 3.6) * 12); for (let i = 0; i < 12; i++) { const x = 180 + (i % 4) * 240, y = 610 + Math.floor(i / 4) * 215, on = i === 5 || (i < 5 ? i < n : i - 1 < n); rear(c, x, y, 0.55, { col: "#4a5a66", brake: 1, top: on ? 2 : 0 }); } if (n < 1) { c.lineWidth = 8; circle(c, 420, 738, 128, null, AMBER); } label(c, n < 1 ? "어? 저건 뭐지" : "다 똑같네…", 540, 330, 82, n < 1 ? AMBER : DIM, 900); }
  function s10(c, u) { const k = Math.sin(Math.min(u, 2.4) * 1.3) * 0.14; c.save(); c.translate(540, 560); c.strokeStyle = PAPER; c.lineWidth = 12; line(c, 0, 0, 0, 430); c.rotate(-k); line(c, -320, 0, 320, 0); for (const [x, up] of [[-320, 0], [320, 1]]) { c.save(); c.translate(x, 0); c.rotate(k); c.lineWidth = 5; line(c, 0, 0, -90, 170); line(c, 0, 0, 90, 170); path(c, "M -120 170 L 120 170 Q 80 230 0 230 Q -80 230 -120 170 Z", STEEL, PAPER); if (up) coin(c, 0, 132, 36); else { box(c, -76, 110, 152, 56, 10, "#ff5a3c", PAPER); } c.restore(); } c.restore(); path(c, "M 420 1000 L 660 1000 L 600 960 L 480 960 Z", STEEL, PAPER); label(c, "줄어든 사고", 225, 900, 56, AMBER, 900); label(c, "등 하나 값", 860, 900, 56, PAPER, 900); label(c, "그래도 남는다", 540, 380, 80, MINT, 900); }
  function sEnd(c, u) { memory(c, u, s4, "1974"); const on = blink(u); rear(c, 540, 1110, 1.25, { col: "#4a5a66", brake: on, top: on ? 2 : 1 }); }
  function s12(c, u) { rear(c, 540, 960, 1.8, { col: "#3f5a4a", brake: 1, top: u > 2 ? 2 : 1 }); ground(c, 965); if (u < 2) pop(c, 800, 420, seg(u, 0.6, 1), () => label(c, "꺼졌네?", -260, -90, 80, RED, 900)); else label(c, "이제 셋 다!", 540, 330, 80, MINT, 900); c.lineWidth = 9; circle(c, 540, 572, 118, null, AMBER); }
  make(27, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
