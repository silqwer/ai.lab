// 부품으로 보는 자동차사 EP.6 · 설계만 288번 고친 엔진 (현대 알파엔진)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, outBack, rng, drawPart, bigYear, label, episode } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, car, person } = window.Shapes;
  const BLUE = "#6f9cb8", STEEL = "#8b867b";

  const SCENES = [
    { t0: 0, t1: 5, cap: "설계만 **288번** 고친 엔진이 있습니다.", say: "설계만 이백여든여덟 번 고친 엔진이 있습니다." },
    { t0: 5, t1: 10.5, cap: "포니도 스쿠프도, 처음엔 일본 **미쓰비시** 엔진을 달고 나왔어요.", say: "포니도 스쿠프도, 처음엔 일본 미쓰비시 엔진을 달고 나왔어요." },
    { t0: 10.5, t1: 16, cap: "1984년, 현대차는 마북리 연구소에서 **자체 엔진**에 도전합니다.", say: "천구백팔십사 년, 현대차는 마북리 연구소에서 자체 엔진에 도전합니다." },
    { t0: 16, t1: 21, cap: "이끈 사람은 미국 GM 연구소에서 온 **이현순** 박사.", say: "이끈 사람은 미국 지엠 연구소에서 온 이현순 박사." },
    { t0: 21, t1: 26, cap: "영국의 엔진 회사 **리카르도**도 힘을 보탰고요.", say: "영국의 엔진 회사 리카르도도 힘을 보탰고요." },
    { t0: 26, t1: 32, cap: "실린더마다 밸브 **세 개**. 연비보다 힘을 택한 설계였죠.", say: "실린더마다 밸브 세 개. 연비보다 힘을 택한 설계였죠." },
    { t0: 32, t1: 37.5, cap: "1991년 5월, 스쿠프에 실려 나옵니다. 이름은 **알파**.", say: "천구백구십일 년 오월, 스쿠프에 실려 나옵니다. 이름은 알파." },
    { t0: 37.5, t1: 43.5, cap: "그해 10월엔 배기가스로 공기를 밀어 넣는 **터보**까지 달았어요.", say: "그해 시월엔, 배기가스로 공기를 밀어 넣는 터보까지 달았어요." },
    { t0: 43.5, t1: 52, cap: "엔진은 **서로 맞는 부품**끼리만 돌아가요. 하나를 바꿔도, 내 차에 맞는 걸로요.", say: "엔진은 서로 맞는 부품끼리만 돌아가요. 하나를 바꿔도, 내 차에 맞는 걸로요. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];

  // 직렬 4기통 단면. 원점 = 블록 가운데
  function engine(c, x, y, s, u, { col = AMBER, line: ln = PAPER, body = "#211b15" } = {}) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.lineJoin = c.lineCap = "round";
    box(c, -270, -250, 540, 70, 14, col, ln); box(c, -250, -180, 500, 270, 10, body, ln); path(c, "M -250 90 L 250 90 L 200 220 L -200 220 Z", body, ln);
    for (let i = 0; i < 4; i++) { const px = -186 + i * 124, a = u * 6 + (i === 1 || i === 2 ? Math.PI : 0), cy = 120 + Math.sin(a) * 38, cx = px + Math.cos(a) * 26, py = -70 + Math.sin(a) * 38; c.lineWidth = 3; box(c, px - 48, -172, 96, 190, 4, INK, ln); c.lineWidth = 11; c.strokeStyle = STEEL; line(c, px, py + 20, cx, cy); c.lineWidth = 4; box(c, px - 44, py - 30, 88, 56, 6, STEEL, INK); circle(c, cx, cy, 14, col, INK); }
    c.lineWidth = 8; c.strokeStyle = ln; line(c, -270, 120, 270, 120); c.lineWidth = 5; circle(c, 310, 120, 66, body, ln); c.save(); c.translate(310, 120); c.rotate(u * 6); c.strokeStyle = ln; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); line(c, 0, 0, 0, -58); } c.restore(); c.restore();
  }

  function sceneCount(c, u) {
    const k = outCubic(seg(u, 0.1, 3.0)), n = Math.max(1, Math.round(288 * k)), r = rng(28);
    for (let i = 0; i < 24; i++) { const a = (r() - 0.5) * 0.5, dx = (r() - 0.5) * 120, dy = (r() - 0.5) * 50; if (i > n / 12) continue; c.save(); c.translate(540 + dx, 880 + dy - i * 3); c.rotate(a); c.fillStyle = "#24435a"; c.fillRect(-330, -190, 660, 380); c.strokeStyle = "rgba(239,228,204,.45)"; c.lineWidth = 3; c.strokeRect(-312, -172, 624, 344); c.restore(); }
    c.save(); c.translate(540, 800); c.rotate(Math.floor(u * 9) % 2 && k < 1 ? 0.03 : -0.02); c.fillStyle = "#2c5270"; c.fillRect(-340, -200, 680, 400); c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(-322, -182, 644, 364); engine(c, -30, 20, 0.64, 0.4, { col: "#2c5270", body: "#2c5270" }); c.restore();
    label(c, String(n), 540, 390, 240, k >= 1 ? AMBER : PAPER, 900, "center", SERIF); label(c, "번째 설계", 540, 545, 48, DIM, 700);
  }
  function sceneBefore(c, u) {
    [["포니", "1975", "pony", 560, 0.3], ["스쿠프", "1990", "scoupe", 930, 0.9]].forEach(([n, y0, kind, y, t]) => { const k = outCubic(seg(u, t, t + 0.6)); fade(c, k, () => { c.translate((1 - k) * -120, 0); car(c, kind, 400, y, 1.08, { col: "#4a4740", bare: true }); c.lineWidth = 4; box(c, 520, y - 122, 80, 66, 6, RED, INK); label(c, n, 860, y - 130, 66, PAPER, 900); label(c, y0, 860, y - 64, 44, DIM, 700); }); });
    fade(c, seg(u, 2.0, 2.5), () => { c.save(); c.lineWidth = 5; c.strokeStyle = RED; line(c, 560, 510, 560, 640); line(c, 560, 800, 560, 730); c.restore(); label(c, "미쓰비시 엔진", 560, 688, 60, RED, 900); });
    note(c, "출시 때 엔진 기준", seg(u, 2.0, 2.5), 1080);
  }
  function sceneLab(c, u) {
    bigYear(c, "1984", 440, seg(u, 0.1, 0.6));
    c.save(); c.lineWidth = 5; c.lineJoin = "round"; path(c, "M 0 1060 L 0 830 Q 240 640 460 800 Q 720 600 1080 830 L 1080 1060 Z", "#1b1712", DIM); box(c, 210, 740, 660, 320, 8, "#241e17", PAPER); box(c, 190, 714, 700, 32, 6, "#33291f", PAPER);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const on = u > 0.8 + ((i * 5 + j * 3) % 7) * 0.3; box(c, 246 + i * 100, 780 + j * 100, 66, 62, 4, on ? AMBER : "#0f0c0a", DIM); } box(c, 490, 976, 100, 84, 4, "#0f0c0a", PAPER); c.strokeStyle = DIM; line(c, 0, 1060, 1080, 1060); c.restore();
    label(c, "마북리 연구소", 540, 620, 60, PAPER, 900); note(c, "건물은 상상으로 그린 그림", 1, 1110);
  }
  function sceneLead(c, u) {
    const k = inOutCubic(seg(u, 0.3, 2.2)); c.save(); c.lineWidth = 5; c.strokeStyle = DIM; c.setLineDash([8, 16]); c.beginPath(); c.arc(540, 760, 380, Math.PI * 1.17, Math.PI * 1.83); c.stroke(); c.restore();
    const a = lerp(1.83, 1.17, k) * Math.PI, px = 540 + Math.cos(a) * 380, py = 760 + Math.sin(a) * 380; c.save(); c.translate(px, py); c.rotate(a - Math.PI / 2 ); path(c, "M -48 0 L 20 -10 L 48 0 L 20 10 Z M -6 -6 L 20 -46 L 30 -46 L 16 -4 Z M -6 6 L 20 46 L 30 46 L 16 4 Z", PAPER); c.restore();
    label(c, "미국 GM 연구소", 800, 660, 42, DIM, 700); label(c, "현대차", 235, 660, 48, AMBER, 900);
    person(c, 300, 1080, 1.35, AMBER, -0.35 + Math.sin(u * 2) * 0.1); fade(c, seg(u, 1.8, 2.3), () => { c.lineWidth = 5; box(c, 470, 750, 480, 310, 10, "#24435a", PAPER); engine(c, 690, 910, 0.56, u * 0.5, { col: "#2c5270", body: "#24435a" }); });
  }
  function sceneHelp(c, u) {
    engine(c, 510, 780, 1.12, u * 0.6);
    [["현대차", 250, AMBER, 0.3], ["리카르도", 800, BLUE, 1.2]].forEach(([n, x, col, t]) => { const k = outBack(seg(u, t, t + 0.5)); if (k <= 0) return; c.save(); c.translate(x, 370); c.scale(k, k); c.lineWidth = 5; box(c, -190, -70, 380, 140, 18, "#1d1813", col); label(c, n, 0, 2, 66, col, 900); c.restore(); fade(c, k, () => { c.strokeStyle = col; c.lineWidth = 5; c.setLineDash([12, 12]); line(c, x, 445, lerp(x, 520, 0.4), 495); }); });
    fade(c, seg(u, 1.8, 2.2), () => label(c, "+", 525, 372, 90, PAPER, 900)); note(c, "구조를 단순하게 그린 그림", 1, 1100);
  }
  function sceneValve(c, u) {
    c.save(); c.lineWidth = 7; circle(c, 540, 660, 310, "#211b15", PAPER); circle(c, 540, 660, 284, null, DIM); c.restore();
    const V = [[415, 560, 100, BLUE, "흡기", 0.5], [665, 560, 100, BLUE, "흡기", 0.9], [540, 800, 118, RED, "배기", 1.3]];
    V.forEach(([x, y, r, col, n, t], i) => { const k = outBack(seg(u, t, t + 0.4)); if (k <= 0) return; const beat = 0.5 + 0.5 * Math.sin(u * 5 + (i === 2 ? Math.PI : 0)); c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 6; circle(c, 0, 0, r, col, PAPER); c.globalAlpha *= 0.5; circle(c, 0, 0, r * (0.64 + beat * 0.24), null, INK); c.globalAlpha *= 2; label(c, n, 0, 2, 48, INK, 900); c.restore(); });
    circle(c, 540, 655, 20, AMBER, INK); label(c, "실린더를 위에서 본 모습", 540, 1025, 42, DIM, 700);
    fade(c, seg(u, 1.8, 2.2), () => label(c, "들이는 문 2 + 내보내는 문 1", 540, 1100, 50, AMBER, 900));
  }
  function sceneAlpha(c, u) {
    const k = outBack(seg(u, 0.4, 1.0)); fade(c, k, () => { c.translate(540, 440); c.scale(k, k); label(c, "α", 0, 0, 330, AMBER, 900, "center", SERIF); });
    fade(c, seg(u, 1.2, 1.6), () => label(c, "현대차가 처음 고유 설계한 엔진", 540, 660, 50, PAPER, 900));
    const x = lerp(-420, 540, outCubic(seg(u, 0.6, 2.4))); car(c, "scoupe", x, 1000, 1.45, { col: RED, ang: x / 60 }); road(c, 1000, 0, 0); fade(c, seg(u, 2.5, 3), () => label(c, "1991년 5월, 스쿠프", 540, 1095, 46, DIM, 700));
  }
  function sceneTurbo(c, u) {
    const L = 340, R = 740, y = 680; c.save(); c.lineWidth = 6; c.strokeStyle = PAPER; c.lineCap = "round"; line(c, L, y, R, y);
    [[L, RED, "배기가스"], [R, BLUE, "새 공기"]].forEach(([x, col, n], j) => { path(c, `M ${x - 150} ${y} A 150 150 0 1 1 ${x} ${y + 150} L ${x + (j ? 210 : -210)} ${y + 150} L ${x + (j ? 210 : -210)} ${y + 90} L ${x + (j ? 90 : -90)} ${y + 90} Z`, "#211b15", col); circle(c, x, y, 112, INK, PAPER); c.save(); c.translate(x, y); c.rotate(u * u * 1.6 + u * 3); for (let i = 0; i < 9; i++) { c.rotate(TAU / 9); path(c, "M 0 -18 Q 40 -40 34 -98 Q 8 -70 0 -18 Z", col, INK); } circle(c, 0, 0, 22, PAPER, INK); c.restore(); label(c, n, x, 460, 50, col, 900); }); c.restore();
    c.save(); for (let i = 0; i < 12; i++) { const p = (u * 0.9 + i / 12) % 1; c.globalAlpha = Math.sin(p * Math.PI) * 0.9; circle(c, lerp(110, L - 60, p), y + 120, 10, RED); circle(c, lerp(R + 60, 970, p), y + 120, 10, BLUE); } c.restore();
    label(c, "엔진에서", 160, 900, 36, DIM, 700); label(c, "엔진으로", 920, 900, 36, DIM, 700);
    fade(c, seg(u, 1.6, 2.0), () => label(c, "버리던 배기가스가 바람개비를 돌린다", 540, 1020, 50, AMBER, 900)); note(c, "구조를 단순하게 그린 그림", 1, 1100);
  }
  function sceneFit(c, u) {
    const fit = inOutCubic(seg(u, 2.6, 3.4)), run = Math.max(0, u - 3.4); engine(c, 500, 800, 1.15, run * 1.4, { col: fit > 0.98 ? AMBER : "#33291f" });
    const miss = seg(u, 0.6, 1.3) * (1 - seg(u, 1.7, 2.2)); if (u < 2.3) fade(c, seg(u, 0.3, 0.6) * (1 - seg(u, 1.9, 2.3)), () => { c.save(); c.translate(500, lerp(380, 470, miss)); c.rotate(0.1 * miss); c.lineWidth = 6; box(c, -390, -40, 780, 80, 16, "#5a5349", RED); c.restore(); label(c, "안 맞음", 500, 330, 60, RED, 900); });
    if (fit < 0.98) fade(c, seg(u, 2.2, 2.6), () => { c.lineWidth = 6; box(c, 190, lerp(360, 512, fit), 621, 80, 16, AMBER, PAPER); });
    fade(c, seg(u, 3.4, 3.8), () => label(c, "딱 맞음", 500, 400, 84, AMBER, 900)); c.save(); [[130, 950, 0], [950, 640, 1], [120, 640, 4]].forEach(([x, y, k]) => drawPart(c, k, x, y, 44, run * 1.4, DIM)); c.restore();
  }
  episode({ series: "부품으로 보는 자동차사 · EP.6", scenes: SCENES, endAt: 5.4, draws: [sceneCount, sceneBefore, sceneLab, sceneLead, sceneHelp, sceneValve, sceneAlpha, sceneTurbo, sceneFit] });
})();
