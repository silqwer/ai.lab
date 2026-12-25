// 부품으로 보는 자동차사 EP.18 · 160년 넘게 같은 원리인 배터리 (납축전지)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const L = "영문 위키백과 Lead–acid battery", A = "영문 위키백과 Automotive battery";
  const ROWS = [
    ["보닛 아래 배터리는 **자동차보다 오래된** 기술입니다.", "뒤에 나오는 1859년과 가솔린 자동차가 나온 1880년대를 견준 것"],
    ["1859년 프랑스의 **가스통 플랑테**가 충전해서 다시 쓰는 전지를 만들어요.", `${L}, Gaston Planté`],
    ["납판 두 장과 묽은 황산. **지금 시동 배터리**도 같은 원리예요.", `${L}, Automotive battery`],
    ["초기 자동차는 배터리 없이도 달렸어요. **손으로 시동**, 등불은 가스였죠.", A],
    ["전기 시동 모터가 퍼지면서 1920년 무렵 배터리가 **흔해집니다**.", A],
    ["1950년대엔 엔진이 커져서 **6볼트에서 12볼트**로 올라가요.", A],
    ["12볼트는 **2볼트짜리 여섯 칸**을 이은 거예요. 추우면 힘이 떨어지죠.", `${A}, Lead–acid battery. 한 칸 약 2.1볼트`],
    ["겨울 아침 시동이 늦다면 **배터리부터** 확인해요. 크기도 단자도, 내 차에 맞게요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const batt = (c, x, y, s, col = "#2b3a45", txt = "") => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -190, -110, 380, 240, 18, col, PAPER); box(c, -200, -136, 400, 42, 10, DARK, PAPER); box(c, -150, -176, 64, 44, 6, RED, PAPER); box(c, 86, -176, 64, 44, 6, STEEL, PAPER); label(c, "+", -118, -40, 74, RED, 900); label(c, "−", 118, -40, 74, PAPER, 900); if (txt) label(c, txt, 0, 60, 80, AMBER, 900); c.restore(); };
  const jar = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; c.fillStyle = "rgba(143,176,200,.35)"; c.fillRect(-150, -90, 300, 290); box(c, -154, -190, 308, 394, 26, null, PAPER); box(c, -92, -230, 46, 380, 4, "#7d6a58", INK); box(c, 46, -230, 46, 380, 4, "#a7a7a2", INK); for (let i = 0; i < 10; i++) { const p = (u * 0.5 + i / 10) % 1; c.lineWidth = 3; circle(c, (i % 2 ? 68 : -68) + Math.sin(i * 5) * 34, 170 - p * 250, 7, null, PAPER); } c.restore(); };
  function s1(c, u) { car(c, "sedan", 540, 1020, 1.6, { col: "#4a5a66" }); ground(c, 1020); const k = seg(u, 0.5, 1); c.save(); c.globalAlpha *= k; c.setLineDash([14, 12]); c.lineWidth = 6; circle(c, 800, 850, 80, "rgba(21,18,15,.85)", AMBER); c.restore(); fade(c, k, () => { batt(c, 800, 858, 0.27); arrow(c, 800, 600, 800, 750, AMBER, 9); }); pop(c, 560, 460, seg(u, 1.4, 1.9), () => { label(c, "160살이 넘은 기술", 0, 0, 88, AMBER, 900); }); }
  function s2(c, u) { bigYear(c, "1859", 400, seg(u, 0.1, 0.6), 190); jar(c, 380, 800, 1.1, u); person(c, 800, 1040, 1.5, "#5a4636", -0.9); label(c, "플랑테", 800, 590, 54, PAPER, 900); ground(c, 1040); }
  function s3(c, u) { jar(c, 270, 720, 0.95, u); batt(c, 790, 740, 1.05); label(c, "=", 520, 730, 150, AMBER, 900); label(c, "1859년", 270, 1020, 58, PAPER, 900); label(c, "지금", 790, 1020, 58, PAPER, 900); label(c, "납 + 이산화납 + 묽은 황산", 540, 390, 62, AMBER, 900); }
  function s4(c, u) { car(c, "old", 520, 1020, 1.5, { col: "#5a4636" }); ground(c, 1020); person(c, 970, 1020, 1.3, BLUE, 2.4 + Math.sin(u * 5) * 0.3); const f = Math.sin(u * 11) * 5; path(c, `M 886 ${770 + f} Q 910 805 886 824 Q 862 805 886 ${770 + f} Z`, AMBER); c.save(); c.globalAlpha = 0.25; circle(c, 886, 812, 78, AMBER); c.restore(); callout(c, "가스등", 830, 580, 886, 780, AMBER, seg(u, 0.8, 1.2)); fade(c, seg(u, 1.6, 2), () => { batt(c, 330, 520, 0.6); c.save(); c.strokeStyle = RED; c.lineWidth = 16; line(c, 210, 420, 450, 610); line(c, 450, 420, 210, 610); c.restore(); }); }
  function s5(c, u) { label(c, "1920년 무렵", 540, 380, 100, PAPER, 900); const n = seg(u, 0.4, 3) * 9; for (let i = 0; i < 9; i++) { const x = 220 + (i % 3) * 320, y = 620 + Math.floor(i / 3) * 190; pop(c, x, y, seg(n, i, i + 0.8), () => { car(c, "old", 0, 40, 0.5, { col: ["#2f5a5a", "#6b5a8a", "#5a4636"][i % 3] }); batt(c, 0, -90, 0.2); }); } }
  function s6(c, u) { const k = seg(u, 1.2, 1.8); batt(c, 280, 720, 0.85, "#5a4636", "6V"); arrow(c, 480, 720, 600, 720, AMBER, 14); pop(c, 810, 720, k, () => batt(c, 0, 0, 1.1, "#2b3a45", "12V")); car(c, "fifties", 540, 1090, 0.75, { col: BLUE }); label(c, "더 큰 엔진을 돌리려고", 540, 420, 68, PAPER, 900); }
  function s7(c, u) { c.lineWidth = 7; const cold = seg(u, 3, 4); box(c, 120, 560, 840, 330, 20, "#2b3a45", PAPER); for (let i = 0; i < 6; i++) { const k = seg(u, 0.3 + i * 0.25, 0.6 + i * 0.25), x = 144 + i * 134; box(c, x, 586, 122, 278, 10, INK, DIM); c.fillStyle = cold > 0.5 ? BLUE : AMBER; const h = 250 * k * (1 - cold * 0.45); c.fillRect(x + 10, 854 - h, 102, h); label(c, "2V", x + 61, 720, 54, PAPER, 900); } label(c, cold > 0.5 ? "추우면 힘이 준다" : "2V × 6칸 = 12V", 540, 420, 96, cold > 0.5 ? BLUE : AMBER, 900); if (cold > 0) fade(c, cold, () => fall(c, u, 40, "snow", 60, 1020, 480, 1080)); label(c, "정확히는 한 칸에 약 2.1V", 540, 980, 46, DIM, 700); }
  function s8(c, u) { fall(c, u, 40, "snow", 0, 1080, 260, 1000); batt(c, 540, 700, 1.45); fade(c, seg(u, 1, 1.4), () => { arrow(c, 300, 960, 262, 960, AMBER, 7); arrow(c, 780, 960, 818, 960, AMBER, 7); c.strokeStyle = AMBER; c.lineWidth = 7; line(c, 280, 960, 800, 960); label(c, "크기", 540, 1015, 56, AMBER, 900); }); callout(c, "단자 위치", 800, 370, 710, 462, AMBER, seg(u, 1.8, 2.2), 56); }
  make(18, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8]);
})();
