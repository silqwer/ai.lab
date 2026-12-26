// 쇼츠 공용 소품: 대본 시간 나누기, 도장, 특허증, 말풍선, 앞유리 등. EP.7부터 쓴다. shapes.js 다음에 불러온다.
(() => {
  "use strict";
  const K = window.Kit, S = window.Shapes;
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, outBack, rng, label, episode } = K, { TAU, path, circle, line, box, fade } = S;
  const BLUE = "#6f9cb8", MINT = "#8fb8a0", STEEL = "#8b867b", WOOD = "#8a6238", DARK = "#211b15", BROWN = "#33291f", CREAM = "#e8dcc0";

  // rows = [자막, 근거, 읽을 말(없으면 자막 그대로)]. 끝에서 두 번째 줄은 이야기를 맺는 장면이다
  const SLOGAN = " 내 차에 맞는 부품, 파츠핏에서 한번에.";
  // 전체 길이를 맞추지 않고 장면마다 읽는 시간에 숨 고를 틈을 더한다. 맺는 장면은 1.5초 더 머문다
  const paced = (rows, tail = 9.8) => { let t = 0; return rows.map(([cap, src, say], i) => { const last = i === rows.length - 1, d = last ? tail : Math.max(5, cap.replaceAll("**", "").length * 0.135 + 1.1) + (i === rows.length - 2 ? 1.5 : 0), t0 = t; t = Math.round((t + d) * 10) / 10; return { t0, t1: t, cap, src, say: (say || cap.replaceAll("**", "")) + (last ? SLOGAN : "") }; }); };
  const make = (no, rows, draws) => episode({ series: `부품으로 보는 자동차사 · EP.${no}`, scenes: paced(rows), endAt: 5.8, draws });

  // 맺는 장면 위쪽: 첫 장면을 작은 사진으로 다시 보여 준다. 아래쪽(y 690~1120)은 편마다 지금 모습을 그린다
  const memory = (c, u, first, tag) => { const k = outCubic(seg(u, 0, 0.6)); c.save(); c.translate(320, 460); c.rotate(lerp(-0.2, -0.045, k)); c.lineWidth = 4; c.fillStyle = CREAM; c.fillRect(-232, -204, 464, 408); c.beginPath(); c.rect(-216, -188, 432, 376); c.clip(); c.fillStyle = INK; c.fillRect(-216, -188, 432, 376); c.scale(0.4, 0.4); c.translate(-540, -710); first(c, 2.6 + Math.min(u, 2) * 0.6, 0); c.restore();
    label(c, tag, 790, 400, tag.length > 3 ? 60 : 84, PAPER, 900); fade(c, seg(u, 0.5, 0.9), () => { arrow(c, 790, 470, 790, 570, AMBER, 11); label(c, "지금", 790, 625, 72, AMBER, 900); }); };

  const pop = (c, x, y, k, fn, rot = 0) => { if (k <= 0) return; const s = outBack(Math.min(1, k)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
  const stamp = (c, s, x, y, size, col, k, rot = -0.08) => pop(c, x, y, k, () => { c.font = `900 ${size}px ${K.SANS}`; const w = c.measureText(s).width + size * 0.9; c.lineWidth = 8; box(c, -w / 2, -size * 0.85, w, size * 1.7, 14, "rgba(21,18,15,.88)", col); label(c, s, 0, 2, size, col, 900); }, rot);
  const arrow = (c, x1, y1, x2, y2, col = AMBER, w = 8) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 3.2; c.save(); c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = w; line(c, x1, y1, x2 - Math.cos(a) * h * 0.7, y2 - Math.sin(a) * h * 0.7); c.translate(x2, y2); c.rotate(a); path(c, `M 0 0 L ${-h} ${-h * 0.6} L ${-h} ${h * 0.6} Z`, col); c.restore(); };
  const callout = (c, s, x, y, tx, ty, col, k, size = 46) => fade(c, k, () => { c.strokeStyle = col; c.lineWidth = 4; line(c, x, y + (ty > y ? size * 0.75 : -size * 0.75), tx, ty); circle(c, tx, ty, 9, col); label(c, s, x, y, size, col, 900); });
  const bubble = (c, s, x, y, size, k, { col = PAPER, tx = 0, ty = 70 } = {}) => pop(c, x, y, k, () => { const L = s.split("\n"); c.font = `900 ${size}px ${K.SANS}`; const w = Math.max(...L.map((l) => c.measureText(l).width)) + 80, h = L.length * size * 1.35 + 50; path(c, `M ${tx - 26} ${h / 2 - 4} L ${tx * 1.5} ${h / 2 + ty} L ${tx + 26} ${h / 2 - 4} Z`, col); box(c, -w / 2, -h / 2, w, h, 26, col); L.forEach((l, i) => label(c, l, 0, (i - (L.length - 1) / 2) * size * 1.35, size, INK, 900)); });
  // 특허증: 종이 위에 제목·번호·간단한 그림
  const patent = (c, x, y, k, top, no, fn, rot = -0.03) => pop(c, x, y, k, () => { c.fillStyle = CREAM; c.fillRect(-270, -350, 540, 700); c.strokeStyle = "rgba(21,18,15,.45)"; c.lineWidth = 3; c.strokeRect(-250, -330, 500, 660); label(c, "특 허", 0, -268, 60, INK, 900, "center", SERIF); label(c, top, 0, -200, 34, "#6b5d48", 700); line(c, -210, -165, 210, -165); c.save(); c.translate(0, 20); fn && fn(); c.restore(); label(c, no, 0, 268, 52, INK, 900); }, rot);
  // 운전석에서 본 앞유리. outside() 는 유리 안쪽만 그린다
  const GLASS = "M 190 330 Q 540 296 890 330 L 970 800 Q 540 836 110 800 Z";
  const windshield = (c, sky, outside, inside) => { c.save(); c.save(); c.clip(new Path2D(GLASS)); c.fillStyle = sky; c.fillRect(0, 280, 1080, 580); outside && outside(); c.restore(); c.lineWidth = 9; path(c, GLASS, null, PAPER); path(c, "M 40 850 Q 540 790 1040 850 L 1040 1110 L 40 1110 Z", DARK, DIM); c.lineWidth = 16; c.beginPath(); c.arc(330, 1080, 170, Math.PI, TAU); c.strokeStyle = STEEL; c.stroke(); inside && inside(); c.restore(); };
  const wiper = (c, px, py, ang, len, col = PAPER) => { c.save(); c.translate(px, py); c.rotate(ang); c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = 12; line(c, 0, 0, 0, -len * 0.62); c.lineWidth = 20; line(c, 0, -len * 0.3, 0, -len); circle(c, 0, 0, 18, STEEL, INK); c.restore(); };
  const fall = (c, u, n, kind, x0 = 0, x1 = 1080, y0 = 250, y1 = 1100, seed = 4) => { const r = rng(seed); c.save(); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), sp = kind === "rain" ? 900 + r() * 400 : 90 + r() * 90, y = y0 + ((r() * (y1 - y0) + u * sp) % (y1 - y0)); if (kind === "rain") { c.strokeStyle = "rgba(143,176,200,.6)"; c.lineWidth = 4; line(c, x, y, x - 8, y + 40); } else { c.globalAlpha = 0.75; circle(c, x + Math.sin(u + i) * 22, y, 4 + r() * 6, PAPER); c.globalAlpha = 1; } } c.restore(); };
  const bolt = (c, x, y, s, col = AMBER) => { c.save(); c.translate(x, y); c.scale(s, s); path(c, "M 14 -60 L -34 10 L -6 10 L -16 62 L 36 -14 L 8 -14 Z", col, INK); c.restore(); };
  const plane = (c, x, y, s, rot = 0, col = PAPER) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineWidth = 3; path(c, "M -150 -8 L -178 -62 L -146 -62 L -108 -18 L 96 -22 Q 150 -14 156 4 Q 140 22 90 24 L -120 20 Z", col, INK); path(c, "M -30 4 L -78 74 L -42 74 L 42 6 Z", STEEL, INK); circle(c, 104, -4, 9, INK); c.restore(); };
  // 앉은 사람 옆모습(오른쪽을 봄). belt: 0 없음, 2 골반만, 3 어깨까지
  const seated = (c, x, y, s, col, belt = 0, lean = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = "round"; c.lineWidth = 5; path(c, "M -92 40 L -118 -250 Q -116 -276 -88 -274 L -62 -262 L -34 6 L 118 14 L 118 58 L -88 58 Z", BROWN, DIM);
    c.strokeStyle = col; c.lineWidth = 46; line(c, 0, -22, 118, -14); c.lineWidth = 36; line(c, 118, -14, 138, 104); c.save(); c.rotate(lean); c.lineWidth = 74; line(c, -10, -40, -26, -150); c.lineWidth = 26; line(c, -14, -160, 74, -96); circle(c, -14, -236, 42, PAPER); if (belt === 3) { c.strokeStyle = AMBER; c.lineWidth = 17; line(c, -58, -186, 26, -34); } c.restore(); if (belt) { c.strokeStyle = AMBER; c.lineWidth = 17; line(c, -44, -26, 28, -30); circle(c, 26, -30, 14, RED, INK); } c.restore(); };
  const gavel = (c, x, y, s, u) => { const a = -0.75 * Math.abs(Math.cos(u * 3)); c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; box(c, -130, 70, 260, 44, 10, WOOD, PAPER); c.save(); c.translate(190, 46); c.rotate(-a); c.lineCap = "round"; c.strokeStyle = WOOD; c.lineWidth = 24; line(c, 0, 0, -190, -10); box(c, -238, -68, 82, 118, 12, WOOD, PAPER); c.restore(); c.restore(); };
  const spoke = (c, x, y, r, ang, col = PAPER, n = 12, lw = 5) => { c.save(); c.translate(x, y); c.lineWidth = lw; circle(c, 0, 0, r, null, col); c.lineWidth = lw * 0.5; for (let i = 0; i < n; i++) { const a = ang + (i * TAU) / n; line(c, 0, 0, Math.cos(a) * r, Math.sin(a) * r); } circle(c, 0, 0, r * 0.12, col); c.restore(); };
  const coin = (c, x, y, r) => { c.lineWidth = 4; circle(c, x, y, r, AMBER, INK); label(c, "$", x, y + 2, r * 1.2, INK, 900); };
  const ground = (c, y) => { c.save(); c.strokeStyle = DIM; c.lineWidth = 3; line(c, 0, y, 1080, y); c.restore(); };
  const count = (u, a, b, n) => Math.round(n * outCubic(seg(u, a, b))).toLocaleString("ko-KR");
  // 연도, 종이 문서, 회사 건물: 기승전결 대본에서 새로 자주 쓰는 그림
  const year = (c, s, col = PAPER, y = 400) => label(c, String(s), 540, y, 170, col, 900, "center", SERIF);
  const paper = (c, x, y, s, title, sub, k = 1, rot = -0.04) => pop(c, x, y, k, () => { c.scale(s, s); c.fillStyle = CREAM; c.fillRect(-190, -250, 380, 500); label(c, title, 0, -140, title.length > 1 ? 96 : 130, INK, 900, "center", SERIF); c.strokeStyle = "rgba(21,18,15,.4)"; c.lineWidth = 6; for (let i = 0; i < 4; i++) line(c, -130, -20 + i * 44, 130 - (i % 2) * 50, -20 + i * 44); label(c, sub, 0, 198, 44, "#6b5d48", 900); }, rot);
  const shop = (c, x, y, s, name, col = STEEL) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -200, -300, 400, 300, 6, col, PAPER); box(c, -220, -340, 440, 90, 10, DARK, PAPER); c.font = `900 56px ${K.SANS}`; label(c, name, 0, -294, Math.min(56, (56 * 400) / c.measureText(name).width), PAPER, 900); for (let i = 0; i < 3; i++) box(c, -165 + i * 120, -210, 90, 80, 6, "#e8c98a", INK); box(c, -50, -100, 100, 100, 6, INK, PAPER); c.restore(); };
  window.Props = { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, paper, shop, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count };
})();
