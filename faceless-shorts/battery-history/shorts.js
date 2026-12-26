// 부품으로 보는 자동차사 EP.18 · 160년 넘게 같은 원리인 배터리 (납축전지)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const L = "영문 위키백과 Lead–acid battery", A = "영문 위키백과 Automotive battery", H = "영문 위키백과 History of the electric vehicle";
  const ROWS = [
    // 기: 자동차보다 오래된 부품이라는 물음
    ["보닛 아래 배터리는 **자동차보다 오래된** 기술입니다. 어쩌다 차에 들어왔을까요?", "뒤에 나오는 1859년과 가솔린 자동차가 나온 1880년대를 견준 것"],
    ["1859년 프랑스의 **가스통 플랑테**가 충전해서 다시 쓰는 전지를 만들어요.", `${L}, Gaston Planté`],
    // 승: 전기차의 심장
    ["힘이 더 세지자, 이 전지로 달리는 **전기차**가 나옵니다. 배터리가 주인공이었죠.", `영문 위키백과 Gaston Planté, ${H}. 1881년 포르가 고친 전지`],
    ["1899년 **시속 100km 벽**을 깬 것도 휘발유차가 아니라 전기차였어요.", `${H}. 카미유 제나치, 시속 105.88km`],
    // 전: 밀려난 배터리
    ["그런데 1912년, 전기차 값은 휘발유차의 **두 배** 가까이 됩니다. 점점 밀려나죠.", H],
    ["게다가 휘발유차엔 배터리가 없어도 됐어요. **손으로 시동**, 등불은 가스였거든요.", A],
    // 결: 뜻밖의 자리에서 돌아오다
    ["그때 휘발유차에 **전기 시동 모터**가 달려요. 모터를 돌리려면 전기가 있어야 했죠.", `${A}, ${H}. 1912년`],
    ["그래서 1920년 무렵, 밀려났던 배터리가 **휘발유차에** 널리 실립니다.", A],
    ["1950년대엔 엔진이 커지면서 **6볼트에서 12볼트**로 힘도 세져요.", A],
    ["달리는 주인공 자리는 내줬지만, 매일 아침 **차를 깨우는** 건 160년 넘은 그 원리예요.", "앞 장면의 정리. 1859년에서 2026년까지 167년"],
    ["겨울 아침 시동이 늦다면 **배터리부터** 확인해요. 크기도 단자도, 내 차에 맞게요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const batt = (c, x, y, s, col = "#2b3a45", txt = "") => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -190, -110, 380, 240, 18, col, PAPER); box(c, -200, -136, 400, 42, 10, DARK, PAPER); box(c, -150, -176, 64, 44, 6, RED, PAPER); box(c, 86, -176, 64, 44, 6, STEEL, PAPER); label(c, "+", -118, -40, 74, RED, 900); label(c, "−", 118, -40, 74, PAPER, 900); if (txt) label(c, txt, 0, 60, 80, AMBER, 900); c.restore(); };
  const jar = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; c.fillStyle = "rgba(143,176,200,.35)"; c.fillRect(-150, -90, 300, 290); box(c, -154, -190, 308, 394, 26, null, PAPER); box(c, -92, -230, 46, 380, 4, "#7d6a58", INK); box(c, 46, -230, 46, 380, 4, "#a7a7a2", INK); for (let i = 0; i < 10; i++) { const p = (u * 0.5 + i / 10) % 1; c.lineWidth = 3; circle(c, (i % 2 ? 68 : -68) + Math.sin(i * 5) * 34, 170 - p * 250, 7, null, PAPER); } c.restore(); };
  function s1(c, u) { car(c, "sedan", 540, 1020, 1.6, { col: "#4a5a66" }); ground(c, 1020); const k = seg(u, 0.5, 1); c.save(); c.globalAlpha *= k; c.setLineDash([14, 12]); c.lineWidth = 6; circle(c, 800, 850, 80, "rgba(21,18,15,.85)", AMBER); c.restore(); fade(c, k, () => { batt(c, 800, 858, 0.27); arrow(c, 800, 600, 800, 750, AMBER, 9); }); pop(c, 560, 460, seg(u, 1.4, 1.9), () => { label(c, "160살이 넘은 기술", 0, 0, 88, AMBER, 900); }); }
  function s2(c, u) { bigYear(c, "1859", 400, seg(u, 0.1, 0.6), 190); jar(c, 380, 800, 1.1, u); person(c, 800, 1040, 1.5, "#5a4636", -0.9); label(c, "플랑테", 800, 590, 54, PAPER, 900); ground(c, 1040); }
  function s4(c, u) { car(c, "old", 520, 1020, 1.5, { col: "#5a4636" }); ground(c, 1020); person(c, 970, 1020, 1.3, BLUE, 2.4 + Math.sin(u * 5) * 0.3); const f = Math.sin(u * 11) * 5; path(c, `M 886 ${770 + f} Q 910 805 886 824 Q 862 805 886 ${770 + f} Z`, AMBER); c.save(); c.globalAlpha = 0.25; circle(c, 886, 812, 78, AMBER); c.restore(); callout(c, "가스등", 830, 580, 886, 780, AMBER, seg(u, 0.8, 1.2)); fade(c, seg(u, 1.6, 2), () => { batt(c, 330, 520, 0.6); c.save(); c.strokeStyle = RED; c.lineWidth = 16; line(c, 210, 420, 450, 610); line(c, 450, 420, 210, 610); c.restore(); }); }
  function s5(c, u) { label(c, "1920년 무렵", 540, 380, 100, PAPER, 900); const n = seg(u, 0.4, 3) * 9; for (let i = 0; i < 9; i++) { const x = 220 + (i % 3) * 320, y = 620 + Math.floor(i / 3) * 190; pop(c, x, y, seg(n, i, i + 0.8), () => { car(c, "old", 0, 40, 0.5, { col: ["#2f5a5a", "#6b5a8a", "#5a4636"][i % 3] }); batt(c, 0, -90, 0.2); }); } }
  function s6(c, u) { const k = seg(u, 1.2, 1.8); batt(c, 280, 720, 0.85, "#5a4636", "6V"); arrow(c, 480, 720, 600, 720, AMBER, 14); pop(c, 810, 720, k, () => batt(c, 0, 0, 1.1, "#2b3a45", "12V")); car(c, "fifties", 540, 1090, 0.75, { col: BLUE }); label(c, "더 큰 엔진을 돌리려고", 540, 420, 68, PAPER, 900); }
  function sEV(c, u) { car(c, "old", 540, 960, 1.7, { col: "#2f5a5a", ang: u * 5 }); road(c, 965, u, 330); batt(c, 540, 560, 0.95); const f = 0.5 + 0.5 * Math.sin(u * 6); c.save(); c.globalAlpha *= 0.5 + 0.5 * f; bolt(c, 540, 745, 1.0); c.restore(); label(c, "전기로 달린다", 540, 1070, 68, AMBER, 900); }
  function sFast(c, u) { year(c, 1899); for (let i = 0; i < 8; i++) { const lx = 1080 - ((u * 1400 + i * 190) % 1500); c.strokeStyle = DIM; c.lineWidth = 6; line(c, lx, 580 + (i * 53) % 260, lx + 180, 580 + (i * 53) % 260); } c.lineWidth = 7; path(c, "M 170 800 Q 260 700 560 700 Q 840 710 930 800 Q 840 880 560 890 Q 260 890 170 800 Z", STEEL, PAPER); person(c, 520, 770, 0.75, RED, 0.2); path(c, "M 440 760 L 600 760 L 590 800 L 450 800 Z", STEEL); [300, 780].forEach((x) => spoke(c, x, 915, 72, u * 16, PAPER, 10, 12)); ground(c, 990); label(c, `시속 ${Math.round(105 * outCubic(seg(u, 0.4, 2.6)))}km`, 540, 1075, 88, AMBER, 900); }
  function sLose(c, u) { year(c, 1912, PAPER, 350); [["휘발유차", 300, 4, STEEL], ["전기차", 780, 8, BLUE]].forEach(([n, x, m, col], i) => { const k = seg(u, 0.4, 2.2) * m; for (let j = 0; j < Math.floor(k); j++) coin(c, x, 900 - j * 46, 40); car(c, "old", x, 1060, 0.55, { col }); label(c, n, x, i ? 505 : 690, 58, i ? BLUE : PAPER, 900); }); ground(c, 1062); }
  function sTurn(c, u) { batt(c, 250, 760, 0.9); c.save(); c.strokeStyle = AMBER; c.lineWidth = 12; c.setLineDash([24, 18]); c.lineDashOffset = -u * 120; line(c, 440, 760, 610, 760); c.restore(); c.lineWidth = 7; box(c, 620, 670, 300, 180, 34, STEEL, PAPER); box(c, 670, 610, 200, 62, 16, AMBER, PAPER); drawPart(c, 0, 960, 760, 74, u * 9, AMBER); label(c, "배터리", 250, 940, 62, PAPER, 900); label(c, "시동 모터", 770, 940, 62, PAPER, 900); label(c, "전기가 필요해!", 540, 430, 100, AMBER, 900); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s1, "처음 그 장면"); const on = seg(u, 1.6, 2); c.lineWidth = 6; [0, 1].forEach((i) => box(c, 120 + i * 90, 800, 60, 240, 6, i ? STEEL : "#6b4a3a", PAPER)); label(c, "1859", 195, 1090, 56, PAPER, 900); arrow(c, 320, 920, 430, 920, AMBER, 11); car(c, "sedan", 740 + on * Math.sin(u * 40) * 2, 1060, 1.1, { col: "#4a5a66" }); fade(c, on, () => bolt(c, 910, 780, 0.9)); }
  function s8(c, u) { fall(c, u, 40, "snow", 0, 1080, 260, 1000); batt(c, 540, 700, 1.45); fade(c, seg(u, 1, 1.4), () => { arrow(c, 300, 960, 262, 960, AMBER, 7); arrow(c, 780, 960, 818, 960, AMBER, 7); c.strokeStyle = AMBER; c.lineWidth = 7; line(c, 280, 960, 800, 960); label(c, "크기", 540, 1015, 56, AMBER, 900); }); callout(c, "단자 위치", 800, 370, 710, 462, AMBER, seg(u, 1.8, 2.2), 56); }
  make(18, ROWS, [s1, s2, sEV, sFast, sLose, s4, sTurn, s5, s6, sEnd, s8]);
})();
