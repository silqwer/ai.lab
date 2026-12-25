// 부품으로 보는 자동차사 EP.5 · 택시로 150만 km를 달린 조랑말 (현대 포니)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, outBack, fmt, drawPart, bigYear, label, episode } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const BLUE = "#6f9cb8";

  const SCENES = [
    { t0: 0, t1: 5, cap: "1974년 이탈리아 토리노, 낯선 **한국 차**가 무대에 섭니다.", say: "천구백칠십사 년 이탈리아 토리노, 낯선 한국 차가 무대에 섭니다." },
    { t0: 5, t1: 10.5, cap: "그린 사람은 이탈리아 디자이너 **조르제토 주지아로**.", say: "그린 사람은 이탈리아 디자이너, 조르제토 주지아로." },
    { t0: 10.5, t1: 16, cap: "엔진과 변속기는 일본 **미쓰비시** 것이었어요.", say: "엔진과 변속기는 일본 미쓰비시 것이었어요." },
    { t0: 16, t1: 21, cap: "이름은 공모로 정했죠. **포니**, 조랑말이라는 뜻입니다.", say: "이름은 공모로 정했죠. 포니, 조랑말이라는 뜻입니다." },
    { t0: 21, t1: 26.5, cap: "해치백처럼 생겼지만 **뒷유리는 안 열려요**. 아래 문만 열리죠.", say: "해치백처럼 생겼지만 뒷유리는 안 열려요. 아래 문만 열리죠." },
    { t0: 26.5, t1: 32, cap: "1976년에만 **10,726대**. 팔린 승용차 열 대 중 네 대꼴이었어요.", say: "천구백칠십육 년에만 만 칠백스물여섯 대. 팔린 승용차 열 대 중 네 대꼴이었어요." },
    { t0: 32, t1: 37, cap: "수출도 시작합니다. **에콰도르**로 다섯 대가 건너갔죠.", say: "수출도 시작합니다. 에콰도르로 다섯 대가 건너갔죠." },
    { t0: 37, t1: 43.5, cap: "그중 한 대는 택시로 **150만 km**를 달린 뒤 고국에 돌아왔다고 전해져요.", say: "그중 한 대는 택시로 백오십만 킬로미터를 달린 뒤, 고국에 돌아왔다고 전해져요." },
    { t0: 43.5, t1: 52, cap: "오래 달리는 차 뒤에는 **제때 바꾼 부품**이 있어요. 물론, 내 차에 맞는 걸로요.", say: "오래 달리는 차 뒤에는 제때 바꾼 부품이 있어요. 물론, 내 차에 맞는 걸로요. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];

  function sceneTurin(c, u) {
    bigYear(c, "1974", 440, 0.7 + seg(u, 0, 0.4) * 0.3);
    [[200, 0.25], [540, 0], [880, -0.25]].forEach(([x, a], i) => { const g = c.createLinearGradient(0, 500, 0, 1000); g.addColorStop(0, "rgba(242,163,58,.32)"); g.addColorStop(1, "rgba(242,163,58,0)"); c.save(); c.translate(x, 500); c.rotate(-a + Math.sin(u * 0.9 + i) * 0.06); path(c, "M -14 0 L 14 0 L 150 520 L -150 520 Z", g); c.restore(); });
    c.save(); c.lineWidth = 5; c.beginPath(); c.ellipse(540, 960, 440, 70, 0, 0, TAU); c.fillStyle = "#33291f"; c.fill(); c.strokeStyle = PAPER; c.stroke(); c.restore();
    car(c, "pony", 540, 965, lerp(1.2, 1.32, outCubic(seg(u, 0, 5))), { col: BLUE });
    for (let i = 0; i < 9; i++) { c.save(); circle(c, 70 + i * 118, 1120, 30, "#0b0907"); box(c, 28 + i * 118, 1142, 84, 50, 20, "#0b0907"); c.restore(); }
    [[1.4, 190], [2.3, 660], [3.4, 900]].forEach(([t, x]) => fade(c, seg(u, t, t + 0.05) * (1 - seg(u, t + 0.05, t + 0.35)), () => circle(c, x, 1090, 46, PAPER)));
  }
  function sceneSketch(c, u) {
    c.save(); c.translate(540, 660); c.rotate(-0.03); c.fillStyle = "#e8dcc0"; c.fillRect(-430, -260, 860, 520); c.strokeStyle = "rgba(21,18,15,.12)"; c.lineWidth = 2; for (let i = 1; i < 14; i++) line(c, -430 + i * 61, -260, -430 + i * 61, 260); for (let i = 1; i < 9; i++) line(c, -430, -260 + i * 58, 430, -260 + i * 58);
    c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = c.lineCap = "round"; const k = inOutCubic(seg(u, 0.4, 3.6)); c.scale(1.36, 1.36); c.translate(0, 90);
    ["M -272 -46 L -280 -100 L -262 -128 L -138 -188 Q -130 -192 -118 -192 L 6 -192 Q 18 -192 28 -184 L 96 -131 L 252 -114 Q 278 -108 278 -88 L 274 -46 Z", "M -196 -136 L -124 -176 L 6 -176 L 62 -136 Z", "M -124 -44 A 44 44 0 1 1 -212 -44 A 44 44 0 1 1 -124 -44", "M 218 -44 A 44 44 0 1 1 130 -44 A 44 44 0 1 1 218 -44"].forEach((d) => { c.save(); c.setLineDash([1500 * k, 1500]); path(c, d, null, INK); c.restore(); }); c.restore();
    const a = k * 5.4, px = 540 + Math.cos(a + 2.6) * 330, py = 640 + Math.sin(a + 2.6) * 110; fade(c, 1 - seg(u, 3.6, 4), () => { c.translate(px, py); c.rotate(-0.7); path(c, "M 0 0 L 34 -13 L 230 -13 L 230 13 L 34 13 Z", AMBER, INK); });
    label(c, "1973년, 디자인을 맡기다", 540, 1040, 46, PAPER, 900); note(c, "실제 도면이 아닌 재현 그림", 1);
  }
  function sceneParts(c, u) {
    car(c, "pony", 540, 960, 1.45, { col: BLUE, bare: true });
    const k = inOutCubic(seg(u, 0.6, 1.8)), y = lerp(450, 835, k); c.save(); c.lineWidth = 5;
    box(c, 720, y - 62, 118, 110, 8, AMBER, INK); for (let i = 0; i < 4; i++) box(c, 730 + i * 26, y - 84, 18, 24, 3, PAPER, INK); // 엔진
    path(c, `M 716 ${y - 34} L 650 ${y - 20} L 590 ${y - 14} L 590 ${y + 22} L 650 ${y + 30} L 716 ${y + 40} Z`, RED, INK); c.restore();
    fade(c, seg(u, 1.9, 2.3), () => { c.strokeStyle = PAPER; c.lineWidth = 4; line(c, 780, 740, 800, 560); line(c, 640, 805, 440, 560); label(c, "엔진", 810, 510, 60, AMBER, 900); label(c, "변속기", 420, 510, 60, RED, 900); label(c, "미쓰비시", 610, 380, 78, PAPER, 900); });
    note(c, "구조를 단순하게 그린 그림", seg(u, 1, 1.5), 1080);
  }
  function sceneName(c, u) {
    c.save(); c.lineWidth = 6; box(c, 340, 640, 400, 380, 16, "#33291f", PAPER); box(c, 440, 672, 200, 20, 10, INK); label(c, "이름 공모", 540, 850, 68, PAPER, 900); c.restore();
    for (let i = 0; i < 7; i++) { const p = seg(u, 0.1 + i * 0.22, 0.7 + i * 0.22); if (p <= 0 || p >= 1) continue; c.save(); c.translate(lerp(180 + ((i * 263) % 720), 540, p), lerp(300, 670, p * p)); c.rotate((1 - p) * (i % 2 ? 0.6 : -0.6)); c.scale(1 - p * 0.5, 1 - p * 0.5); c.fillStyle = "#e8dcc0"; c.fillRect(-70, -45, 140, 90); c.restore(); }
    const k = outBack(seg(u, 2.1, 2.6)); if (k > 0) { c.save(); c.translate(540, 440); c.scale(k, k); c.fillStyle = "#e8dcc0"; c.fillRect(-330, -150, 660, 300); label(c, "PONY", 0, -30, 160, INK, 900, "center", SERIF); label(c, "포니 = 조랑말", 0, 92, 52, "#6b5d48", 900); c.restore(); }
  }
  function sceneHatch(c, u) {
    const open = inOutCubic(seg(u, 1.4, 2.4)), S = 1.6, X = 560, Y = 960; car(c, "pony", X, Y, S, { col: BLUE });
    c.save(); c.translate(X, Y); c.scale(S, S); c.lineWidth = 4; c.lineJoin = c.lineCap = "round";
    path(c, "M -262 -128 L -138 -188", null, RED); if (open > 0) path(c, "M -262 -128 L -280 -100 L -274 -62 L -246 -62 L -236 -128 Z", INK);
    c.translate(-250, -128); c.rotate(open * 1.75); path(c, "M -12 0 L -30 28 L -25 66 L -13 66 L -14 28 L 4 0 Z", AMBER, PAPER); c.restore();
    label(c, "뒷유리는 고정", 330, 470, 56, RED, 900); c.save(); c.strokeStyle = RED; c.lineWidth = 4; line(c, 300, 510, 236, 690); c.restore();
    fade(c, open, () => label(c, "여기만 열려요", 300, 1050, 50, AMBER, 900)); note(c, "단순하게 그린 옆모습", 1, 1130);
  }
  function sceneSales(c, u) {
    label(c, fmt(10726 * outCubic(seg(u, 0.2, 1.8))), 540, 400, 180, PAPER, 900); label(c, "1976년 판매 대수", 540, 535, 46, DIM, 700);
    for (let i = 0; i < 10; i++) { const x = 190 + (i % 5) * 175, y = 780 + Math.floor(i / 5) * 170, on = i < 4 ? seg(u, 1.9 + i * 0.2, 2.2 + i * 0.2) : 0; fade(c, 0.35 + on * 0.65, () => car(c, "pony", x, y, 0.28, { col: on > 0 ? AMBER : "#4a4740" })); }
    fade(c, seg(u, 2.8, 3.2), () => label(c, "승용차 시장의 43.5%", 540, 1070, 56, AMBER, 900));
  }
  function sceneExport(c, u) {
    const k = inOutCubic(seg(u, 0.4, 4.0)), P = (t) => [lerp(890, 190, t), 540 - Math.sin(t * Math.PI) * 190];
    c.save(); c.lineWidth = 5; c.setLineDash([6, 18]); c.strokeStyle = DIM; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...P(i / 40)); c.stroke(); c.setLineDash([]); c.strokeStyle = AMBER; c.beginPath(); for (let i = 0; i <= 40 * k; i++) c.lineTo(...P(i / 40)); c.stroke(); c.restore();
    circle(c, 890, 540, 16, AMBER); circle(c, 190, 540, 16, k > 0.98 ? AMBER : PAPER); label(c, "한국", 890, 605, 50, PAPER, 900); label(c, "에콰도르", 210, 605, 50, PAPER, 900);
    const sx = lerp(660, 420, k), sy = 950 + Math.sin(u * 2) * 8; c.save(); c.translate(sx, sy); c.lineWidth = 5; c.lineJoin = "round"; for (let i = 0; i < 5; i++) car(c, "pony", -230 + i * 118, -62, 0.2, { col: BLUE });
    path(c, "M -350 -60 L 360 -60 L 310 70 L -290 70 Z", "#33291f", PAPER); box(c, 262, -190, 74, 130, 6, "#211b15", PAPER); c.restore();
    c.save(); c.strokeStyle = BLUE; c.lineWidth = 6; for (let j = 0; j < 3; j++) { c.globalAlpha = 0.8 - j * 0.22; c.beginPath(); for (let x = 0; x <= 1080; x += 20) c.lineTo(x, 1022 + j * 34 + Math.sin(x / 60 + u * 3 + j) * 9); c.stroke(); } c.restore();
    note(c, "항로는 상상으로 그린 그림", 1);
  }
  function sceneTaxi(c, u) {
    const k = inOutCubic(seg(u, 0.5, 4.2)), n = Math.round(1500000 * k); c.save(); c.lineWidth = 6; box(c, 130, 320, 820, 190, 20, "#0f0c0a", PAPER);
    String(n).padStart(7, "0").split("").forEach((d, i) => { box(c, 158 + i * 100, 345, 88, 140, 8, i % 2 ? "#211b15" : "#2a231b"); label(c, d, 202 + i * 100, 418, 104, PAPER, 900); }); label(c, "km", 902, 440, 48, AMBER, 900); c.restore();
    c.save(); c.lineWidth = 5; for (let i = 0; i < 4; i++) { const x = ((i * 420 - u * 130) % 1680 + 1680) % 1680 - 300; path(c, `M ${x} 1000 L ${x + 170} ${720 - (i % 2) * 60} L ${x + 340} 1000`, "#1d1813", DIM); } c.restore();
    car(c, "pony", 540, 1000 + Math.sin(u * 20) * 1.5, 1.3, { col: AMBER, ang: u * 9 }); c.lineWidth = 4; box(c, 410, 700, 140, 48, 8, PAPER, INK); label(c, "TAXI", 480, 725, 34, INK, 900); road(c, 1000, u, 420);
    fade(c, seg(u, 4.2, 4.7), () => label(c, "1996년, 다시 한국으로", 540, 600, 54, AMBER, 900));
  }
  function sceneCare(c, u) {
    car(c, "pony", 540, 960, 1.5, { col: BLUE, ang: u * 3 }); road(c, 960, u, 200);
    [["타이어", 3, 200, 480], ["볼트", 1, 425, 400], ["스프링", 4, 655, 400], ["기어", 0, 880, 480]].forEach(([n, kind, x, y], i) => { const k = outBack(seg(u, 0.5 + i * 0.35, 1 + i * 0.35)), done = seg(u, 2.8 + i * 0.3, 3.0 + i * 0.3); if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 5; circle(c, 0, 0, 92, "#1d1813", done ? AMBER : DIM); if (kind === 3) tire(c, 0, 0, 58, u); else drawPart(c, kind, 0, 0, 54, u * 0.5, done ? AMBER : PAPER); label(c, n, 0, 130, 36, done ? AMBER : DIM, 700); c.restore(); });
    fade(c, seg(u, 4.0, 4.4), () => label(c, "제때, 맞는 부품으로", 540, 1080, 54, AMBER, 900));
  }
  episode({ series: "부품으로 보는 자동차사 · EP.5", scenes: SCENES, endAt: 5.4, draws: [sceneTurin, sceneSketch, sceneParts, sceneName, sceneHatch, sceneSales, sceneExport, sceneTaxi, sceneCare] });
})();
