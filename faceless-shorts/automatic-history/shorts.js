// 부품으로 보는 자동차사 EP.31 · 왼발을 쉬게 한 57달러 (올즈모빌 하이드라매틱)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, drawPart, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, CREAM, make, year, memory, stamp, spoke, ground } = window.Props;

  const H = "영문 위키백과 Hydramatic", A = "영문 위키백과 Automatic transmission";
  const ROWS = [
    // 기: 바쁜 왼발
    ["한때 운전은 **두 발과 두 손**이 다 바빴어요. 왼발은 클러치, 오른손은 기어였죠.", "일반 상식"],
    ["박자가 어긋나면 드르륵. 그래서 사람들은 오래전부터 **알아서 바꾸는 기계**를 꿈꿨습니다.", `${A}. 1900년대 초부터 여러 시도가 있었다`],
    // 승: 거듭된 실패와 새 답
    ["1904년에도 나왔지만 **갑자기 부서졌고**, 1920년대 공기로 움직이는 것은 힘이 약했어요.", `${A}. 스터트번트 형제, 앨프리드 먼로`],
    ["1930년대, GM의 **얼 톰프슨** 팀이 기름의 힘으로 다시 도전합니다.", `${H}. 1932년부터 캐딜락에서 시작한 연구`],
    ["기름을 사이에 두고 도는 **두 날개**. 한쪽이 돌면 다른 쪽도 따라 돌죠.", `${H}. 유체 커플링`],
    // 전: 자신 없는 첫 출시, 전쟁
    ["그런데 GM도 겁이 났나 봐요. 간판인 캐딜락이 아니라 **올즈모빌**에 먼저 답니다.", `${H}. 실패할 경우 캐딜락과 뷰익의 이름을 지키려는 까닭도 있었다`],
    ["1940년형, 값은 **57달러**. 클러치 페달이 아예 사라진 차였습니다.", `${H}. 많이 만들어 판 첫 완전 자동변속기`],
    ["걱정과 달리 불티나게 팔려요. 그러다 전쟁이 나자 이번엔 **탱크**에 들어갑니다.", `${H}. 1942년 2월까지 약 20만 개, M5 스튜어트`],
    ["전쟁이 끝나자 광고가 자랑했죠. **싸움터에서 검증됐다**. 못 믿겠다는 말은 쏙 들어갔어요.", `${H}. 전후 광고 문구 "battle-tested". 뒤 문장은 비유`],
    // 결: 백만 개, 그리고 지금
    ["1949년엔 **100만 개**째가 나옵니다. 겁내며 내놓은 지 10년 만이었어요.", H],
    ["지금 우리 차의 **D**도 그 뒤를 이은 거예요. 왼발은 그때부터 쉬고 있고요.", "앞 장면의 정리"],
    ["변속기는 지금도 **기름**으로 일해요. 변속기 오일도 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const pedal = (c, x, y, k, col = STEEL, s = 1) => { c.save(); c.translate(x, y + k * 40); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 22; line(c, 0, -190, 0, 0); c.lineWidth = 6; box(c, -56, -10, 112, 130, 16, col, PAPER); for (let i = 0; i < 3; i++) { c.strokeStyle = INK; line(c, -36, 24 + i * 32, 36, 24 + i * 32); } c.restore(); };
  const foot = (c, x, y, col) => { c.save(); c.translate(x, y); path(c, "M -40 -20 Q -48 -110 0 -116 Q 48 -110 44 -10 Q 40 90 0 96 Q -40 90 -40 -20 Z", col, PAPER); c.restore(); };
  const shift = (c, x, y, gx, gy) => { c.save(); c.translate(x, y); c.lineWidth = 7; box(c, -130, -130, 260, 260, 30, DARK, PAPER); c.lineWidth = 12; for (const i of [-70, 0, 70]) path(c, `M ${i} -80 L ${i} 80`, null, STEEL); path(c, "M -70 0 L 70 0", null, STEEL); circle(c, gx * 70, gy * 80, 40, AMBER, INK); c.restore(); };
  const fan = (c, x, y, r, ang, col) => { c.save(); c.translate(x, y); c.rotate(ang); c.lineWidth = 6; circle(c, 0, 0, r, DARK, PAPER); for (let i = 0; i < 9; i++) { c.save(); c.rotate((i * TAU) / 9); path(c, `M 0 ${-r * 0.24} Q ${r * 0.34} ${-r * 0.5} ${r * 0.1} ${-r * 0.92}`, null, col); c.restore(); } circle(c, 0, 0, r * 0.2, col, INK); c.restore(); };
  const tank = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; path(c, "M -260 -150 L -220 -240 L 200 -240 L 270 -150 Z", "#5d6a48", PAPER); box(c, -90, -336, 200, 100, 24, "#5d6a48", PAPER); box(c, 106, -306, 190, 22, 6, "#5d6a48", PAPER); box(c, -300, -156, 600, 156, 78, "#2a2620", PAPER); [-210, -70, 70, 210].forEach((w) => spoke(c, w, -78, 56, u * 3, STEEL, 6, 7)); for (let i = 0; i < 12; i++) { const d = ((i * 50 + u * 90) % 600) - 300; box(c, -d - 12, -8, 24, 12, 2, PAPER); } c.restore(); };
  function s1(c, u) { const b = Math.floor(u * 1.6) % 2; pedal(c, 260, 560, b, STEEL); pedal(c, 540, 560, 0, STEEL); pedal(c, 780, 560, 1 - b, STEEL); foot(c, 260, 630 + b * 40, BLUE); foot(c, 780, 630 + (1 - b) * 40, BLUE); label(c, "클러치", 260, 830, 52, AMBER, 900); label(c, "브레이크", 540, 830, 52, DIM, 900); label(c, "가속", 780, 830, 52, DIM, 900); shift(c, 540, 1035, b ? -1 : 0, b ? -1 : 1); }
  function s2(c, u) { const j = Math.sin(u * 50) * 6 * (u % 2.6 < 1.3 ? 1 : 0); drawPart(c, 0, 380 + j, 640, 190, u * 0.6, STEEL); drawPart(c, 0, 690 - j, 640, 160, -u * 0.7, RED); if (u % 2.6 < 1.3) for (let i = 0; i < 6; i++) { c.save(); c.translate(548, 640); c.rotate(i * 1.05 + u); c.strokeStyle = AMBER; c.lineWidth = 9; line(c, 30, 0, 74, 0); c.restore(); } label(c, "드르륵!", 540, 350, 110, RED, 900); fade(c, seg(u, 2.8, 3.3), () => label(c, "알아서 바꿔 주면 좋겠다", 540, 970, 66, PAPER, 900)); }
  function s3(c, u) { [["1904", 280, "부서짐"], ["1920년대", 800, "힘이 약함"]].forEach(([y, x, s], i) => { label(c, y, x, 380, 84, PAPER, 900, "center", SERIF); c.lineWidth = 7; box(c, x - 180, 490, 360, 300, 24, i ? "#3f5a4a" : "#4a5a66", PAPER); if (i) for (let k = 0; k < 4; k++) { const p = (u * 0.6 + k / 4) % 1; c.save(); c.globalAlpha *= 1 - p; circle(c, x - 60 + p * 180, 640 - p * 40, 18 + p * 26, null, PAPER); c.restore(); } else { drawPart(c, 0, x, 640, 100, u, STEEL); c.lineWidth = 9; if (u > 1.2) path(c, `M ${x - 20} 490 L ${x + 20} 560 L ${x - 24} 630 L ${x + 26} 700 L ${x - 6} 790`, null, INK); } stamp(c, s, x, 900, 66, RED, seg(u, 1.2 + i * 1.4, 1.6 + i * 1.4)); }); }
  function s4(c, u) { [180, 330, 760, 910].forEach((x, i) => person(c, x, 1050, 1.5, [BLUE, MINT, STEEL, "#b07a5a"][i], i < 2 ? -0.5 : -2.6)); ground(c, 1050); fan(c, 545, 730, 130, u * 2, AMBER); year(c, "1930년대", PAPER, 380); label(c, "얼 톰프슨 팀", 545, 510, 60, AMBER, 900); }
  function s5(c, u) { const v = seg(u, 1.6, 4); fan(c, 290, 660, 200, u * 3, AMBER); let a = 0; a = v * (u - 1.6) * 2.4; fan(c, 790, 660, 200, a, BLUE); for (let i = 0; i < 9; i++) { const p = (u * 0.7 + i / 9) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI) * 0.9; circle(c, lerp(450, 640, p), 660 + Math.sin(p * 7 + i * 1.7) * 120, 13, "#e8a94a"); c.restore(); } label(c, "엔진 쪽", 290, 930, 58, AMBER, 900); label(c, "바퀴 쪽", 790, 930, 58, BLUE, 900); label(c, "기름이 밀어 준다", 540, 370, 78, PAPER, 900); }
  function s6(c, u) { car(c, "fifties", 290, 760, 0.85, { col: "#2a2a30" }); label(c, "캐딜락", 290, 830, 56, DIM, 900); car(c, "old", 790, 760, 0.85, { col: "#6b2f3a" }); label(c, "올즈모빌", 790, 830, 56, AMBER, 900); ground(c, 760); const k = inOutCubic(seg(u, 1.2, 2.6)), x = lerp(290, 790, k); c.save(); c.translate(x, 420 - Math.sin(k * Math.PI) * 60); fan(c, 0, 0, 80, u * 2, AMBER); c.restore(); person(c, 540, 1110, 1.2, BLUE, 1.2); fade(c, seg(u, 2.6, 3), () => label(c, "혹시 모르니까…", 370, 380, 62, PAPER, 900)); }
  function s7(c, u) { label(c, "$57", 540, 390, 190, AMBER, 900, "center", SERIF); const gone = seg(u, 2, 2.8); c.save(); c.globalAlpha *= 1 - gone; pedal(c, 270, 780 + gone * 120, 0, STEEL, 1.2); c.restore(); if (gone > 0) { c.save(); c.globalAlpha *= gone; c.setLineDash([14, 12]); c.lineWidth = 6; box(c, 196, 760, 148, 180, 18, null, RED); c.restore(); } pedal(c, 560, 780, 0, STEEL, 1.2); pedal(c, 830, 780, 0, STEEL, 1.2); label(c, gone > 0.5 ? "없어짐" : "클러치", 270, 1040, 58, gone > 0.5 ? RED : DIM, 900); label(c, "브레이크", 560, 1040, 52, DIM, 900); label(c, "가속", 830, 1040, 52, DIM, 900); }
  function s8(c, u) { tank(c, 500, 1030, 1.5, u); road(c, 1030, u, 130); const n = Math.round(outCubic(seg(u, 0.3, 2.6)) * 20); label(c, `약 ${n}만 개`, 540, 360, 120, AMBER, 900); }
  function s9(c, u) { c.save(); c.translate(540, 680); c.rotate(-0.02); c.fillStyle = CREAM; c.fillRect(-380, -360, 760, 720); label(c, "하이드라매틱", 0, -270, 92, INK, 900, "center", SERIF); c.lineWidth = 6; tank(c, 0, 130, 0.85, 0); label(c, "싸움터에서 검증", 0, 240, 76, "#8a3524", 900); c.restore(); stamp(c, "합격", 850, 1010, 92, RED, seg(u, 1.8, 2.2)); }
  function s10(c, u) { year(c, 1949); const k = outCubic(seg(u, 0.4, 3)); label(c, `${Math.round(k * 100)}만 개`, 540, 590, 150, AMBER, 900); for (let i = 0; i < 24; i++) fade(c, seg(k * 24, i, i + 1), () => { c.lineWidth = 5; const x = 130 + (i % 8) * 117, y = 750 + Math.floor(i / 8) * 120; box(c, x - 48, y - 40, 96, 80, 12, "#4a5a66", PAPER); circle(c, x, y, 22, AMBER, INK); }); }
  function sEnd(c, u) { memory(c, u, s1, "그때"); c.lineWidth = 7; box(c, 180, 720, 220, 370, 30, DARK, PAPER); ["P", "R", "N", "D"].forEach((g, i) => { const on = i === 3; if (on) box(c, 214, 994, 152, 78, 14, AMBER, INK); label(c, g, 290, 768 + i * 88, 64, on ? INK : DIM, 900); }); foot(c, 640, 960, BLUE); label(c, "왼발", 640, 1090, 54, PAPER, 900); for (let i = 0; i < 3; i++) { const p = (u * 0.4 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); label(c, "z", 720 + p * 120, 860 - p * 130, 50 + p * 50, AMBER, 900); c.restore(); } }
  function s12(c, u) { c.lineWidth = 8; path(c, "M 330 500 L 330 440 L 430 440 L 430 500 L 680 500 Q 740 500 740 560 L 740 980 Q 740 1010 700 1010 L 370 1010 Q 330 1010 330 980 Z", "#6b2f3a", PAPER); box(c, 390, 640, 300, 220, 12, CREAM, INK); label(c, "변속기", 540, 710, 66, INK, 900); label(c, "오일", 540, 795, 66, INK, 900); label(c, "색 · 양 · 규격", 540, 360, 76, AMBER, 900); for (let i = 0; i < 3; i++) { const p = (u * 0.6 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - p; path(c, `M 860 ${620 + p * 330} q -30 46 0 62 q 30 -16 0 -62 Z`, "#d8553f", PAPER); c.restore(); } }
  make(31, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
