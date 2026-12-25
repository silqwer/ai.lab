// 쇼츠 공용 그림: 선·원·바퀴·옆모습 자동차. EP.4부터 쓴다. engine.js 다음에 불러온다.
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, label } = window.Kit, TAU = Math.PI * 2;
  const path = (c, d, fill, stroke) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.stroke(p); } };
  const circle = (c, x, y, r, fill, stroke) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } };
  const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  const box = (c, x, y, w, h, r, fill, stroke) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.stroke(); } };
  const fade = (c, k, fn) => { if (k <= 0) return; c.save(); c.globalAlpha *= Math.min(1, k); fn(); c.restore(); };
  const note = (c, s, k, y = 1150) => fade(c, k, () => label(c, s, 540, y, 28, DIM, 500));
  const road = (c, y, u, sp) => { c.save(); c.strokeStyle = DIM; c.lineWidth = 3; line(c, 0, y, 1080, y); c.setLineDash([46, 60]); c.lineDashOffset = u * sp; c.globalAlpha *= 0.5; line(c, 0, y + 26, 1080, y + 26); c.restore(); };

  function tire(c, x, y, r, ang) {
    c.save(); c.translate(x, y); c.rotate(ang); c.lineWidth = 4; circle(c, 0, 0, r, "#0f0c0a", PAPER); circle(c, 0, 0, r * 0.58, "#3a342c", PAPER);
    for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; circle(c, Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.07, PAPER); } c.restore();
  }
  // 옆모습(오른쪽이 앞). 원점 = 차 가운데 바닥, 너비 약 520~560
  const CARS = {
    sibal: { body: "M -252 -54 L -252 -152 L 104 -152 L 236 -142 Q 250 -138 250 -120 L 250 -54 Z", cabin: "M -246 -152 L -238 -264 Q -236 -272 -226 -272 L 56 -272 Q 66 -272 70 -262 L 100 -152 Z",
      glass: ["M -222 -164 L -216 -250 L -96 -250 L -96 -164 Z", "M -72 -164 L -72 -250 L 46 -250 L 72 -164 Z"], seams: "M -84 -272 L -84 -66 M 86 -152 L 86 -66 M -60 -132 L -34 -132 M 130 -122 L 130 -86 M 150 -122 L 150 -86 M 170 -122 L 170 -86", lamp: [240, -112, 13], wheels: [[-150, 54], [166, 54]] },
    pony: { body: "M -272 -46 L -280 -100 L -262 -128 L 92 -132 L 252 -114 Q 278 -108 278 -88 L 274 -46 Z", cabin: "M -262 -128 L -138 -188 Q -130 -192 -118 -192 L 6 -192 Q 18 -192 28 -184 L 96 -131 Z",
      glass: ["M -196 -136 L -124 -176 L -62 -176 L -62 -136 Z", "M -48 -136 L -48 -176 L 6 -176 L 62 -136 Z"], seams: "M -55 -190 L -55 -56 M 66 -132 L 60 -56 M -146 -128 L -138 -90 M -40 -112 L -18 -112 M -136 -112 L -114 -112 M -276 -84 L 276 -80", lamp: [264, -96, 10], wheels: [[-168, 44], [174, 44]] },
    scoupe: { body: "M -270 -42 Q -284 -80 -272 -116 Q -262 -126 -236 -126 L 88 -122 Q 226 -114 268 -88 Q 280 -76 276 -42 Z", cabin: "M -206 -125 Q -140 -180 -92 -182 L -20 -182 Q 10 -180 96 -122 Z",
      glass: ["M -168 -130 Q -128 -166 -92 -168 L -76 -168 L -76 -130 Z", "M -62 -130 L -62 -168 L -22 -168 Q 4 -164 54 -130 Z"], seams: "M -76 -124 L -84 -54 M 66 -122 L 62 -54 M -60 -106 L -36 -106 M -278 -72 L 276 -66 M -262 -126 L -262 -146 L -214 -146", lamp: [262, -84, 8], wheels: [[-164, 44], [172, 44]] },
    // EP.7부터: 1910년대 무개차, 1950년대 승용차, 요즘 승용차
    old: { body: "M -240 -84 L -246 -176 Q -246 -186 -234 -186 L -60 -186 L -50 -150 L 70 -150 L 82 -166 L 226 -160 L 232 -84 Z", cabin: "M 78 -166 L 96 -262 L 104 -262 L 90 -166 Z",
      glass: [], seams: "M -50 -150 L -50 -90 M -150 -186 L -150 -90 M 82 -166 L 82 -90 M 120 -146 L 120 -104 M 146 -146 L 146 -104 M 172 -146 L 172 -104 M 30 -150 L 58 -214 M 40 -222 L 78 -206", lamp: [244, -140, 17], wheels: [[-160, 66], [170, 66]] },
    fifties: { body: "M -284 -52 L -290 -132 Q -250 -140 -200 -132 L 90 -134 Q 200 -136 262 -118 Q 284 -108 282 -52 Z", cabin: "M -176 -132 Q -150 -206 -96 -210 L 6 -210 Q 60 -206 96 -134 Z",
      glass: ["M -142 -138 Q -122 -190 -92 -194 L -46 -194 L -46 -138 Z", "M -30 -138 L -30 -194 L 4 -194 Q 42 -188 66 -138 Z"], seams: "M -38 -132 L -38 -62 M 84 -132 L 80 -62 M -286 -98 L 278 -92 M -24 -116 L 0 -116", lamp: [264, -104, 14], wheels: [[-176, 46], [178, 46]] },
    sedan: { body: "M -276 -44 Q -290 -90 -272 -122 L 100 -126 Q 220 -118 264 -92 Q 282 -78 276 -44 Z", cabin: "M -236 -122 Q -150 -194 -84 -196 L 0 -196 Q 40 -192 118 -124 Z",
      glass: ["M -186 -130 Q -128 -178 -84 -181 L -62 -181 L -62 -130 Z", "M -46 -130 L -46 -181 L -2 -181 Q 30 -178 82 -130 Z"], seams: "M -54 -126 L -54 -56 M 88 -126 L 82 -56 M -40 -108 L -14 -108 M -146 -108 L -120 -108 M -272 -72 L 274 -66", lamp: [254, -88, 11], wheels: [[-172, 46], [176, 46]] },
  };
  function car(c, kind, x, y, s, { ang = 0, col = AMBER, bare = false } = {}) {
    const m = CARS[kind]; c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 4; c.lineJoin = c.lineCap = "round";
    path(c, m.cabin, bare ? null : col, PAPER); path(c, m.body, bare ? null : col, PAPER); m.glass.forEach((g) => path(c, g, bare ? null : INK, PAPER));
    c.lineWidth = 3; path(c, m.seams, null, bare ? PAPER : INK); circle(c, ...m.lamp, PAPER, INK);
    m.wheels.forEach(([wx, r]) => { circle(c, wx, -r, r + 9, INK); tire(c, wx, -r, r, ang); }); c.restore();
  }
  // 서 있는 사람 실루엣. 원점 = 발밑, 키 약 250
  function person(c, x, y, s, col, arm = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = 24; line(c, -14, -100, -18, -10); line(c, 14, -100, 18, -10);
    box(c, -36, -192, 72, 104, 20, col); c.lineWidth = 18; line(c, -34, -176, -48, -104); line(c, 34, -176, 34 + Math.cos(arm) * 74, -176 + Math.sin(arm) * 74); circle(c, 0, -224, 25, PAPER); c.restore();
  }
  window.Shapes = { TAU, path, circle, line, box, fade, note, road, tire, car, person };
})();
