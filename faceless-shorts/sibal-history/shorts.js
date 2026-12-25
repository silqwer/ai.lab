// 부품으로 보는 자동차사 EP.4 · 지프 부품으로 만든 첫 국산차 (시발)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, outBack, rng, fmt, drawPart, bigYear, label, episode } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const MINT = "#8fb8a0", STEEL = "#6d6a62";

  const SCENES = [
    { t0: 0, t1: 5, cap: "1955년 서울, 세 형제가 **국산차**를 만들어 냅니다.", say: "천구백오십오 년 서울, 세 형제가 국산차를 만들어 냅니다." },
    { t0: 5, t1: 10.5, cap: "이름은 **시발**. 한자로 始發, 첫 출발이라는 뜻이에요.", say: "이름은 시발. 처음 시, 필 발. 첫 출발이라는 뜻이에요." },
    { t0: 10.5, t1: 16, cap: "변속기와 차축은 **미군 지프** 부품을 되살려 썼고요.", say: "변속기와 차축은 미군 지프 부품을 되살려 썼고요." },
    { t0: 16, t1: 21, cap: "차체는 **드럼통**을 펴서 만들었다고 전해져요.", say: "차체는 드럼통을 펴서 만들었다고 전해져요." },
    { t0: 21, t1: 27, cap: "엔진도 지프 것을 본떠, **실린더 헤드**부터 국산으로 바꿔 갔죠.", say: "엔진도 지프 것을 본떠, 실린더 헤드부터 국산으로 바꿔 갔죠." },
    { t0: 27, t1: 32, cap: "그해 10월, 산업박람회에서 **대통령상**을 받습니다.", say: "그해 시월, 산업박람회에서 대통령상을 받습니다." },
    { t0: 32, t1: 38, cap: "택시 회사들이 찾자 8만 환이던 값이 **30만 환**까지 뛰었다고 해요.", say: "택시 회사들이 찾자, 팔만 환이던 값이 삼십만 환까지 뛰었다고 해요." },
    { t0: 38, t1: 43.5, cap: "1963년까지 2,235대. 지금 국내에 **남은 진품은 없습니다**.", say: "천구백육십삼 년까지 이천이백서른다섯 대. 지금 국내에 남은 진품은 없습니다." },
    { t0: 43.5, t1: 52, cap: "첫 국산차도 **맞는 부품을 구하는 일**에서 시작됐어요. 지금은 훨씬 쉽죠.", say: "첫 국산차도 맞는 부품을 구하는 일에서 시작됐어요. 지금은 훨씬 쉽죠. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];

  function sceneShop(c, u) {
    bigYear(c, "1955", 440, 0.7 + seg(u, 0, 0.4) * 0.3);
    c.save(); c.lineWidth = 5; c.lineJoin = "round"; path(c, "M 70 1060 L 70 640 L 540 520 L 1010 640 L 1010 1060", "#1d1813", DIM); c.restore();
    c.save(); c.strokeStyle = DIM; c.lineWidth = 4; line(c, 540, 520, 540, 610); c.restore(); path(c, "M 490 640 L 590 640 L 566 606 L 514 606 Z", PAPER);
    const g = c.createLinearGradient(0, 640, 0, 1060); g.addColorStop(0, "rgba(242,163,58,.28)"); g.addColorStop(1, "rgba(242,163,58,0)"); path(c, "M 490 640 L 590 640 L 880 1060 L 200 1060 Z", g);
    car(c, "sibal", 540, 1060, 1.02, { col: MINT });
    const h = (p) => -0.5 + Math.sin(u * 7 + p) * 0.45; person(c, 170, 1060, 0.95, "#b9ab8c", h(0)); c.save(); c.translate(925, 1060); c.scale(-1, 1); person(c, 0, 0, 0.95, AMBER, h(2)); c.restore(); person(c, 300, 1100, 1, "#8d7f66", h(4));
    c.save(); c.strokeStyle = DIM; c.lineWidth = 3; line(c, 0, 1062, 1080, 1062); c.restore();
  }
  function sceneName(c, u) {
    const a = outBack(seg(u, 0.3, 0.8)), b = outBack(seg(u, 0.8, 1.3));
    [["始", 330, a, "처음 시"], ["發", 750, b, "필 발"]].forEach(([ch, x, k, m]) => { if (k <= 0) return; c.save(); c.translate(x, 520); c.scale(k, k); c.lineWidth = 5; box(c, -170, -190, 340, 380, 18, "#1d1813", PAPER); label(c, ch, 0, 0, 250, PAPER, 900, "center", SERIF); c.restore(); fade(c, k, () => label(c, m, x, 765, 42, DIM, 700)); });
    fade(c, seg(u, 1.9, 2.4), () => { c.lineWidth = 5; box(c, 220, 860, 640, 190, 16, MINT, PAPER); label(c, "시 - 바 ㄹ", 540, 960, 104, INK, 900); });
    fade(c, seg(u, 2.6, 3.1), () => label(c, "차에는 한글을 풀어 써서 달았어요", 540, 1110, 36, DIM, 700));
  }
  function sceneJeep(c, u) {
    const k = inOutCubic(seg(u, 0.8, 3.2)); c.save(); c.translate(540, 560); c.lineWidth = 5; c.lineJoin = "round";
    fade(c, 1 - k * 0.72, () => { path(c, "M -300 60 L -300 -60 L -60 -60 L -40 -20 L 40 -20 L 60 -70 L 290 -60 L 300 60 Z", "#5d6b4c", PAPER); c.strokeStyle = PAPER; path(c, "M 60 -70 L 30 -190 M -180 -60 L -180 -110 L -100 -110 L -90 -60", null, PAPER); label(c, "★", -190, 6, 74, PAPER, 900); });
    tire(c, -190, 70, 74, 0); tire(c, 195, 70, 74, 0); c.restore();
    const y = lerp(630, 960, k); c.save(); c.lineWidth = 6; c.lineJoin = "round";
    box(c, 150, y - 15, 340, 30, 14, AMBER, INK); circle(c, 320, y, 52, AMBER, INK); circle(c, 320, y, 22, INK); // 차축
    box(c, 620, y - 60, 190, 120, 16, AMBER, INK); box(c, 810, y - 26, 110, 52, 10, AMBER, INK); c.strokeStyle = AMBER; c.lineWidth = 14; line(c, 700, y - 60, 720, y - 130); circle(c, 722, y - 136, 17, PAPER); c.restore(); // 변속기
    fade(c, seg(u, 3, 3.5), () => { label(c, "차축", 320, 1075, 46, PAPER, 900); label(c, "변속기", 750, 1075, 46, PAPER, 900); });
    note(c, "구조를 단순하게 그린 그림", seg(u, 3, 3.5));
  }
  function sceneDrum(c, u) {
    const k = inOutCubic(seg(u, 1.0, 2.6)), y = 700;
    fade(c, 1 - seg(u, 1.0, 1.4), () => { c.lineWidth = 6; path(c, "M 390 430 L 390 930 Q 540 990 690 930 L 690 430", STEEL, PAPER); c.beginPath(); c.ellipse(540, 430, 150, 46, 0, 0, TAU); c.fillStyle = "#4a4740"; c.fill(); c.strokeStyle = PAPER; c.stroke(); path(c, "M 390 600 Q 540 660 690 600 M 390 770 Q 540 830 690 770", null, PAPER); });
    fade(c, seg(u, 1.0, 1.4), () => { const w = lerp(300, 820, k), bend = (1 - k) * 90; c.lineWidth = 6; path(c, `M ${540 - w / 2} ${y - 190} Q 540 ${y - 190 - bend} ${540 + w / 2} ${y - 190} L ${540 + w / 2} ${y + 190} Q 540 ${y + 190 - bend} ${540 - w / 2} ${y + 190} Z`, STEEL, PAPER);
      const r = rng(5); c.save(); c.strokeStyle = "rgba(239,228,204,.35)"; c.lineWidth = 3; for (let i = 0; i < 26; i++) { const dx = (r() - 0.5) * (w - 90), dy = (r() - 0.5) * 300; if (r() < seg(u, 1.4, 4)) { c.beginPath(); c.arc(540 + dx, y + dy, 15, 0.4, 2.7); c.stroke(); } } c.restore(); });
    fade(c, seg(u, 1.4, 1.7), () => { const sw = Math.abs(Math.sin(u * 6)); c.translate(300 + ((Math.floor((u * 6) / Math.PI) * 170) % 510), y - 20); c.rotate(-sw * 0.7); c.lineCap = "round"; c.strokeStyle = "#8a6238"; c.lineWidth = 24; line(c, 0, 0, 250, 0); box(c, -34, -56, 68, 112, 8, PAPER, INK); });
    fade(c, seg(u, 3.0, 3.4), () => { c.save(); c.setLineDash([16, 12]); c.lineWidth = 5; c.strokeStyle = AMBER; c.strokeRect(190, 560, 300, 280); c.restore(); label(c, "문짝", 340, 700, 60, AMBER, 900); });
    label(c, k < 0.3 ? "기름을 담던 드럼통" : "두드려 편 철판", 540, 1060, 44, PAPER, 900);
  }
  function engine(c, x, y, headK) { // 직렬 4기통 단순화
    c.save(); c.translate(x, y); c.lineWidth = 6; c.lineJoin = "round"; box(c, -250, -40, 500, 230, 12, "#33291f", PAPER); path(c, "M -220 190 L 220 190 L 180 260 L -180 260 Z", "#211b15", PAPER);
    for (let i = 0; i < 4; i++) box(c, -210 + i * 110, -10, 86, 140, 8, INK, DIM); circle(c, 290, 130, 62, "#211b15", PAPER); circle(c, 290, 130, 20, PAPER);
    const hy = lerp(-330, -140, headK); box(c, -250, hy, 500, 94, 12, AMBER, PAPER); for (let i = 0; i < 4; i++) { box(c, -182 + i * 110, hy - 46, 30, 46, 4, PAPER, INK); } c.restore(); return hy;
  }
  function sceneEngine(c, u) {
    const k = inOutCubic(seg(u, 1.0, 2.4)), hy = engine(c, 520, 760, k);
    label(c, "실린더 헤드", 520, 760 + hy - 100, 60, AMBER, 900);
    fade(c, seg(u, 2.8, 3.3), () => { c.save(); c.translate(800, 470); c.rotate(-0.16); c.lineWidth = 7; box(c, -120, -52, 240, 104, 12, null, RED); label(c, "국산", 0, 2, 66, RED, 900); c.restore(); label(c, "1955년 3월 성공", 520, 1080, 44, PAPER, 900); });
    note(c, "구조를 단순하게 그린 그림", seg(u, 1, 1.5));
  }
  function scenePrize(c, u) {
    const r = rng(9); c.save(); for (let i = 0; i < 46; i++) { const x = r() * 1080, s = 90 + r() * 120, y = 260 + ((r() * 800 + u * s) % 800); c.save(); c.translate(x, y); c.rotate(u * 2 + i); c.fillStyle = [AMBER, MINT, PAPER, RED][i % 4]; c.globalAlpha = 0.55; c.fillRect(-9, -5, 18, 10); c.restore(); } c.restore();
    c.lineWidth = 5; box(c, 130, 990, 820, 80, 10, "#33291f", PAPER); car(c, "sibal", 540, 990, 1.15, { col: MINT });
    const k = outBack(seg(u, 0.8, 1.3)); if (k > 0) { c.save(); c.translate(540, 460); c.scale(k, k); path(c, "M -60 60 L -100 210 L -46 176 L -10 214 L 0 80 L 10 214 L 46 176 L 100 210 L 60 60 Z", RED, INK); c.fillStyle = AMBER; for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16; circle(c, Math.cos(a) * 118, Math.sin(a) * 118, 26, AMBER); } circle(c, 0, 0, 118, AMBER, INK); label(c, "대통령상", 0, 2, 54, INK, 900); c.restore(); }
    label(c, "광복 10주년 산업박람회", 540, 1032, 38, PAPER, 700);
  }
  function scenePrice(c, u) {
    const k = inOutCubic(seg(u, 1.2, 3.8)), base = 830, h = lerp(120, 450, k);
    label(c, `${Math.round(lerp(8, 30, k))}만 환`, 700, base - h - 80, 104, AMBER, 900);
    c.lineWidth = 5; box(c, 220, base - 120, 200, 120, 8, STEEL, PAPER); label(c, "8만 환", 320, base - 170, 52, PAPER, 900); box(c, 600, base - h, 200, h, 8, AMBER, PAPER);
    label(c, "처음", 320, base + 44, 38, DIM, 700); label(c, "1년 뒤", 700, base + 44, 38, DIM, 700);
    road(c, 1090, u, 260); for (let i = 0; i < 3; i++) { const x = ((u * 200 + i * 470) % 1410) - 170; car(c, "sibal", x, 1090, 0.52, { col: MINT, ang: u * 6 }); label(c, "택시", x - 45, 924, 28, PAPER, 900); }
  }
  function sceneGone(c, u) {
    const k = seg(u, 0.3, 1.8), gone = seg(u, 2.4, 4.0); label(c, fmt(2235 * outCubic(k)), 540, 380, 170, PAPER, 900); label(c, "대 생산", 540, 510, 50, DIM, 700);
    const r = rng(22); for (let i = 0; i < 20; i++) { const x = 170 + (i % 5) * 185, y = 690 + Math.floor(i / 5) * 118, off = r() * 0.8; fade(c, seg(k, i / 24, i / 24 + 0.1) * (1 - seg(gone, off, off + 0.2) * 0.86), () => car(c, "sibal", x, y, 0.28, { col: MINT, bare: gone > off + 0.1 })); }
    fade(c, seg(u, 3.9, 4.3), () => { c.save(); c.translate(540, 830); c.rotate(-0.06); c.lineWidth = 8; box(c, -290, -80, 580, 160, 16, "rgba(21,18,15,.86)", RED); label(c, "남은 진품 0대", 0, 2, 82, RED, 900); c.restore(); });
    note(c, "박물관에 있는 차는 나중에 다시 만든 복각차", seg(u, 3.9, 4.3));
  }
  function sceneNow(c, u) {
    const PT = [[230, 440], [540, 370], [850, 440], [200, 700], [880, 700]], k = inOutCubic(seg(u, 1.4, 3.2));
    fade(c, 1 - seg(u, 3.0, 3.3), () => car(c, "sibal", 540, 1000, 1.25, { col: MINT, bare: true }));
    PT.forEach(([x, y], i) => { const f = inOutCubic(seg(k, i * 0.12, 0.5 + i * 0.12)); fade(c, 1 - seg(f, 0.85, 1), () => drawPart(c, i, lerp(x, 540, f), lerp(y, 880, f), 74 * (1 - f * 0.5), u * 0.8 + i, AMBER)); });
    fade(c, seg(u, 3.0, 3.4), () => { car(c, "sibal", 540, 1000, 1.25, { col: MINT }); label(c, "맞는 부품이 모이면, 차가 된다", 540, 560, 56, AMBER, 900); });
    c.save(); c.strokeStyle = DIM; c.lineWidth = 3; line(c, 120, 1002, 960, 1002); c.restore();
  }
  episode({ series: "부품으로 보는 자동차사 · EP.4", scenes: SCENES, endAt: 5.4, draws: [sceneShop, sceneName, sceneJeep, sceneDrum, sceneEngine, scenePrize, scenePrice, sceneGone, sceneNow] });
})();
