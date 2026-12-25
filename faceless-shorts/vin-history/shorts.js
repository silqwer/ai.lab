// 부품으로 보는 자동차사 EP.2 · 차대번호에 절대 안 쓰는 알파벳 3개
// 공용 도구는 ../lib/engine.js. 여기에는 대본과 장면 그림만 둔다.
(() => {
  "use strict";
  const { PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, outBack, drawPart, bigYear, label, episode } = window.Kit;
  const MONO = "ui-monospace, Menlo, Consolas, monospace";

  // ------------------------------------------------------------------ 대본
  const SCENES = [
    { t0: 0, t1: 4.5, cap: "차대번호에 **절대 안 쓰는 알파벳**이 3개 있습니다.", say: "차대번호에 절대 안 쓰는 알파벳이 세 개 있습니다." },
    { t0: 4.5, t1: 10, cap: "**I, O, Q**. 숫자 1, 0, 9와 헷갈리지 않으려고 뺐어요.", say: "아이, 오, 큐. 숫자 일, 영, 구와 헷갈리지 않으려고 뺐어요." },
    { t0: 10, t1: 15.5, cap: "1954년 미국에서 처음 쓰일 땐 **회사마다 형식이 제각각**이었죠.", say: "천구백오십사 년 미국에서 처음 쓰일 땐, 회사마다 형식이 제각각이었죠." },
    { t0: 15.5, t1: 20.5, cap: "그러다 1981년, 미국이 **17자리**로 통일합니다.", say: "그러다 천구백팔십일 년, 미국이 열일곱 자리로 통일합니다." },
    { t0: 20.5, t1: 27.5, cap: "자리마다 뜻이 있어요. **KMH**는 한국의 현대 승용차, 열 번째 **T**는 2026년식.", say: "자리마다 뜻이 있어요. 케이 엠 에이치는 한국의 현대 승용차, 열 번째 티는 이천이십육 년식." },
    { t0: 27.5, t1: 34.5, cap: "북미에선 아홉 번째가 **검사 숫자**예요. 나머지 16자리로 계산해서 나온 값이죠.", say: "북미에선 아홉 번째가 검사 숫자예요. 나머지 열여섯 자리로 계산해서 나온 값이죠." },
    { t0: 34.5, t1: 40, cap: "그래서 한 글자만 잘못 적어도 **대부분 들통납니다**.", say: "그래서 한 글자만 잘못 적어도, 대부분 들통납니다." },
    { t0: 40, t1: 45, cap: "재밌는 건, **1만 17번** 써도 계산은 통과한다는 거예요.", say: "재밌는 건, 일만 열일곱 번 써도 계산은 통과한다는 거예요." },
    { t0: 45, t1: 52, cap: "차 한 대를 가려내는 17글자. **내 차를 정확히 알아야** 맞는 부품도 찾습니다.", say: "차 한 대를 가려내는 열일곱 글자. 내 차를 정확히 알아야 맞는 부품도 찾습니다. 내 차에 맞는 부품, 파츠핏에서 한번에." },
  ];

  // ------------------------------------------------------------------ 검사 숫자 (49 CFR 565.15 표 III, IV)
  const VAL = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
  const WEIGHT = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
  const val = (ch) => VAL[ch] ?? Number(ch);
  const sumOf = (vin) => [...vin].reduce((s, ch, i) => s + val(ch) * WEIGHT[i], 0);
  const checkOf = (vin) => { const r = sumOf(vin) % 11; return r === 10 ? "X" : String(r); };
  const withCheck = (vin) => vin.slice(0, 8) + checkOf(vin) + vin.slice(9);

  const VIN = withCheck("KMHAB3CF0TU123456"); // 설명용으로 지어낸 번호. 검사 숫자만 실제로 계산한다
  const TYPO_AT = 13, TYPO = VIN.slice(0, TYPO_AT) + "8" + VIN.slice(TYPO_AT + 1); // 3 → 8
  const ONES = "1".repeat(17);

  // ------------------------------------------------------------------ 번호판 한 줄
  const X0 = 90, CW = 900 / 17, cellX = (i) => X0 + CW * (i + 0.5);
  function mono(c, s, x, y, size, col, weight = 800) { label(c, s, x, y, size, col, weight, "center", MONO); }
  function box(c, x, y, w, h, r, stroke = PAPER, fill = "#211b15", lw = 4) {
    c.save(); c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = lw; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); c.restore();
  }
  // colorOf(i): 글자 색, shown(i): 0~1 나타난 정도
  function vinPlate(c, vin, y, colorOf = () => PAPER, shown = () => 1, stroke = PAPER) {
    box(c, 70, y - 80, 940, 160, 16, stroke);
    for (let i = 0; i < 17; i++) {
      c.fillStyle = "rgba(239,228,204,.25)"; c.fillRect(cellX(i) - CW / 2 + 5, y + 49, CW - 10, 2);
      const k = shown(i); if (k <= 0) continue;
      c.save(); c.globalAlpha *= k; mono(c, vin[i], cellX(i), y + 4 - (1 - k) * 14, 60, colorOf(i)); c.restore();
    }
  }
  const madeUp = (c, k, y) => { c.save(); c.globalAlpha *= k; label(c, "번호는 설명용 예시", 540, y, 28, DIM, 500); c.restore(); };
  function stamp(c, text, y, k, col) {
    if (k <= 0) return;
    c.save(); c.translate(540, y); c.rotate(-0.07); const s = lerp(1.9, 1, outBack(k)); c.scale(s, s); c.globalAlpha *= Math.min(1, k * 3);
    c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.roundRect(-210, -62, 420, 124, 10); c.stroke();
    label(c, text, 0, 4, 72, col, 900); c.restore();
  }

  // ------------------------------------------------------------------ 장면 1~2: 알파벳 26개
  const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", BANNED = { I: "1", O: "0", Q: "9" };
  const gridPos = (i) => { const row = Math.floor(i / 6), n = row === 4 ? 2 : 6; return [540 + (i % 6 - (n - 1) / 2) * 148, 380 + row * 158]; };
  function letterTile(c, ch, x, y, col, k = 1) {
    c.save(); c.translate(x, y); c.scale(k, k); box(c, -62, -66, 124, 132, 14, col, "#211b15", 3); label(c, ch, 0, 4, 84, col, 900, "center", SERIF); c.restore();
  }
  function sceneAlphabet(c, u) { // 첫 프레임부터 꽉 차 있어야 썸네일과 훅이 산다
    const scan = Math.floor(u * 9);
    [...ALPHA].forEach((ch, i) => {
      const [x, y] = gridPos(i), hot = u < 3.2 && (i * 7 + scan * 5) % 26 < 3, drop = u > 3.2 && BANNED[ch];
      letterTile(c, drop ? "?" : ch, x, y, drop ? RED : hot ? AMBER : PAPER, drop ? lerp(1.25, 1, outCubic(seg(u, 3.2, 3.6))) : 1);
    });
  }
  function sceneBanned(c, u) {
    const go = inOutCubic(seg(u, 0.1, 1.0));
    [...ALPHA].forEach((ch, i) => { if (BANNED[ch]) return; const [x, y] = gridPos(i); c.save(); c.globalAlpha *= 1 - go; letterTile(c, ch, x, y, PAPER); c.restore(); });
    Object.entries(BANNED).forEach(([ch, num], n) => {
      const [gx, gy] = gridPos(ALPHA.indexOf(ch)), x = lerp(gx, 300, go), y = lerp(gy, 420 + n * 270, go);
      letterTile(c, ch, x, y, RED, lerp(1, 1.55, go));
      const k = outCubic(seg(u, 1.3 + n * 0.45, 1.8 + n * 0.45)); if (k <= 0) return;
      c.save(); c.globalAlpha *= k; label(c, "≈", 540, y, 110, DIM, 700); letterTile(c, num, 780, y, AMBER, 1.55); c.restore();
      const cut = seg(u, 3.0 + n * 0.2, 3.3 + n * 0.2);
      if (cut > 0) { c.strokeStyle = RED; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(195, y + 95); c.lineTo(195 + 210 * cut, y + 95 - 190 * cut); c.stroke(); }
    });
  }

  // ------------------------------------------------------------------ 장면 3~4: 제각각 → 17자리
  const OLD = [["A54K1207", -0.05], ["54-60318", 0.04], ["7H2015593B", -0.02], ["C 48 0091", 0.06], ["VS5411862", -0.04]];
  function oldPlate(c, i, x, y, rot, s = 1) {
    const w = OLD[i][0].length * 44 + 90;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    box(c, -w / 2, -52, w, 104, i % 2 ? 50 : 8, i % 2 ? DIM : PAPER, i % 2 ? "#2a231b" : "#33291f", 4);
    mono(c, OLD[i][0], 0, 3, 64, PAPER, 700);
    c.fillStyle = DIM; for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * (w / 2 - 22), 0, 6, 0, 7); c.fill(); }
    c.restore();
  }
  const OLD_X = [370, 720, 420, 700, 440];
  function sceneOld(c, u) {
    bigYear(c, "1954", 430, seg(u, 0, 0.8), 200);
    OLD.forEach(([, rot], i) => {
      const k = seg(u, 0.4 + i * 0.4, 0.8 + i * 0.4); if (k <= 0) return;
      c.save(); c.globalAlpha *= Math.min(1, k * 2); oldPlate(c, i, OLD_X[i], 560 + i * 128, rot * outBack(k), lerp(1.4, 1, outCubic(k))); c.restore();
    });
    madeUp(c, seg(u, 3, 3.4), 1165);
  }
  function sceneUnify(c, u) {
    bigYear(c, "1981", 430, seg(u, 0, 0.8), 200);
    label(c, "미국 도로교통안전국(NHTSA)", 540, 520, 38, DIM, 700);
    const k = inOutCubic(seg(u, 0.2, 1.5));
    if (k < 1) OLD.forEach(([, rot], i) => { c.save(); c.globalAlpha *= 1 - k; oldPlate(c, i, lerp(OLD_X[i], 540, k), lerp(560 + i * 128, 760, k), rot * (1 - k), lerp(1, 0.6, k)); c.restore(); });
    const p = seg(u, 1.1, 1.6); if (p <= 0) return;
    c.save(); c.globalAlpha *= p;
    vinPlate(c, VIN, 760, () => PAPER, (i) => seg(u, 1.4 + i * 0.09, 1.5 + i * 0.09));
    for (let i = 0; i < 17; i++) if (u > 1.4 + i * 0.09) mono(c, String(i + 1), cellX(i), 880, 28, i === 16 ? AMBER : DIM, 700);
    c.restore();
    const n = seg(u, 3.0, 3.4); if (n > 0) { c.save(); c.globalAlpha *= n; label(c, "17자리", 540, 1010, 110, AMBER, 900); c.restore(); }
    madeUp(c, seg(u, 3, 3.4), 1120);
  }

  // ------------------------------------------------------------------ 장면 5: 자리 읽기
  function bracket(c, a, b, y, name, sub, k, col) {
    if (k <= 0) return;
    const xa = X0 + CW * a + 5, xb = X0 + CW * b - 5, m = (xa + xb) / 2;
    c.save(); c.globalAlpha *= k; c.strokeStyle = col; c.lineWidth = 4;
    c.beginPath(); c.moveTo(xa, 505); c.lineTo(xa, 522); c.lineTo(xb, 522); c.lineTo(xb, 505); c.moveTo(m, 522); c.lineTo(m, y - 80); c.stroke();
    const w = 306, x = Math.min(Math.max(m, 90 + w / 2), 990 - w / 2);
    box(c, x - w / 2, y - 80, w, 160, 18, col, "#1b1611", 3);
    label(c, name, x, y - 28, 46, col, 900); label(c, sub, x, y + 34, 32, PAPER, 700); c.restore();
  }
  function sceneRead(c, u) {
    const wmi = outCubic(seg(u, 1.4, 1.9)), yr = outCubic(seg(u, 3.9, 4.4)), ser = outCubic(seg(u, 5.2, 5.7));
    vinPlate(c, VIN, 410, (i) => (i < 3 && wmi > 0) || (i === 9 && yr > 0) ? AMBER : PAPER);
    bracket(c, 0, 3, 690, "KMH", "한국 · 현대 승용차", wmi, AMBER);
    bracket(c, 9, 10, 690, "T", "2026년식", yr, AMBER);
    bracket(c, 11, 17, 930, "123456", "생산 일련번호", ser, DIM);
    madeUp(c, seg(u, 5.4, 5.8), 1120);
  }

  // ------------------------------------------------------------------ 장면 6: 검사 숫자 계산
  function sceneCheck(c, u) {
    const sum = sumOf(VIN), done = u > 5.3;
    vinPlate(c, VIN, 360, (i) => (i === 8 ? AMBER : PAPER), (i) => (i === 8 ? seg(u, 5.3, 5.6) : 1));
    if (!done) { c.save(); c.globalAlpha *= 0.65 + 0.35 * Math.sin(u * 7); mono(c, "?", cellX(8), 364, 60, AMBER); c.restore(); }
    // 글자 → 값, × 가중치
    let acc = 0;
    [["글자를 숫자로", 526], ["× 자리별 가중치", 636]].forEach(([s, y]) => { c.save(); c.globalAlpha *= seg(u, 0.8, 1.2); label(c, s, 90, y - 48, 32, DIM, 700, "left"); c.restore(); });
    for (let i = 0; i < 17; i++) {
      if (i === 8) continue;
      const k = seg(u, 1.0 + i * 0.13, 1.25 + i * 0.13); if (k <= 0) continue;
      acc += val(VIN[i]) * WEIGHT[i];
      c.save(); c.globalAlpha *= k; mono(c, String(val(VIN[i])), cellX(i), 526, 42, PAPER, 700); mono(c, String(WEIGHT[i]), cellX(i), 636, i === 7 ? 34 : 42, DIM, 700); c.restore();
    }
    const a = seg(u, 1.0, 1.3), b = outCubic(seg(u, 3.7, 4.1)), d = outCubic(seg(u, 4.6, 5.0));
    c.save(); c.globalAlpha *= a; label(c, "모두 더하면", 540, 708, 36, DIM, 700); mono(c, String(acc), 540, 810, 130, PAPER); c.restore();
    c.save(); c.globalAlpha *= b; mono(c, `${sum} ÷ 11`, 540, 945, 64, DIM, 700); c.restore();
    c.save(); c.globalAlpha *= d; label(c, `나머지 ${checkOf(VIN)}`, 540, 1070, 100, AMBER, 900); c.restore();
  }

  // ------------------------------------------------------------------ 장면 7: 한 글자 오타
  function sceneTypo(c, u) {
    const bad = u > 1.3, res = seg(u, 2.5, 3.0), shake = bad && u < 1.7 ? Math.sin(u * 70) * 8 : 0;
    c.save(); c.translate(shake, 0);
    vinPlate(c, bad ? TYPO : VIN, 480, (i) => (bad && i === TYPO_AT ? RED : i === 8 ? AMBER : PAPER), undefined, res > 0 ? RED : PAPER);
    if (bad) { c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.ellipse(cellX(TYPO_AT), 484, 44, 62, 0, 0, Math.PI * 2 * seg(u, 1.3, 1.8)); c.stroke(); label(c, `${VIN[TYPO_AT]} → ${TYPO[TYPO_AT]}`, cellX(TYPO_AT), 350, 50, RED, 900); }
    c.restore();
    const k = outCubic(seg(u, 1.9, 2.4));
    c.save(); c.globalAlpha *= k;
    [["적힌 숫자", VIN[8], 330, AMBER], ["다시 계산", checkOf(TYPO), 750, RED]].forEach(([s, v, x, col]) => { label(c, s, x, 660, 38, DIM, 700); mono(c, v, x, 780, 170, col); });
    label(c, "≠", 540, 775, 120, PAPER, 900); c.restore();
    stamp(c, "번호 오류", 1010, res, RED);
  }

  // ------------------------------------------------------------------ 장면 8: 1만 17번
  function sceneOnes(c, u) {
    vinPlate(c, ONES, 480, (i) => (i === 8 ? AMBER : PAPER), (i) => seg(u, 0.2 + i * 0.07, 0.3 + i * 0.07));
    const k = outCubic(seg(u, 1.8, 2.2)), d = outCubic(seg(u, 2.4, 2.8));
    c.save(); c.globalAlpha *= k; mono(c, `${sumOf(ONES)} ÷ 11`, 540, 680, 90, PAPER, 700); c.restore();
    c.save(); c.globalAlpha *= d; label(c, `나머지 ${checkOf(ONES)}`, 540, 820, 100, AMBER, 900); c.restore();
    stamp(c, "계산 통과", 1010, seg(u, 3.0, 3.5), AMBER);
  }

  // ------------------------------------------------------------------ 장면 9: 번호 → 내 차 → 부품
  function modernCar(c, x, y, s, k) { // 옆모습 승용차. 원점 = 가운데 바닥, 너비 약 640. k 만큼 선이 그어진다
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = PAPER; c.lineWidth = 6; c.lineJoin = c.lineCap = "round";
    c.setLineDash([2400 * k, 2400]);
    c.stroke(new Path2D("M -262 -50 L -300 -56 Q -322 -62 -318 -100 Q -314 -142 -262 -152 L -190 -162 Q -120 -236 -40 -240 L 40 -238 Q 110 -232 176 -162 L 270 -142 Q 318 -128 320 -86 Q 322 -54 296 -50 L 262 -50 M 138 -50 L -138 -50 M -262 -50 A 62 62 0 0 1 -138 -50 M 138 -50 A 62 62 0 0 1 262 -50"));
    c.stroke(new Path2D("M -160 -160 Q -104 -214 -40 -216 L -10 -216 L -10 -160 Z M 14 -216 L 40 -215 Q 92 -210 140 -160 L 14 -160 Z M 2 -160 L 2 -62"));
    c.setLineDash([]); c.globalAlpha *= k;
    for (const wx of [-200, 200]) { c.beginPath(); c.arc(wx, -48, 48, 0, 7); c.stroke(); c.beginPath(); c.arc(wx, -48, 22, 0, 7); c.stroke(); }
    c.restore();
  }
  const FITS = [["브레이크 패드", 3, 230, 1090, 340, 862], ["에어컨 필터", 2, 540, 1090, 610, 775], ["엔진오일 필터", 0, 850, 1090, 815, 800]];
  function sceneMyCar(c, u) {
    vinPlate(c, VIN, 360, () => (u > 0.8 ? AMBER : PAPER));
    const k = inOutCubic(seg(u, 0.5, 2.0));
    c.save(); c.globalAlpha *= 0.25 * k; c.fillStyle = AMBER; c.beginPath(); c.moveTo(70, 440); c.lineTo(1010, 440); c.lineTo(860, 900); c.lineTo(220, 900); c.fill(); c.restore();
    modernCar(c, 540, 900, 1, k);
    FITS.forEach(([name, kind, x, y, tx, ty], i) => {
      const a = outCubic(seg(u, 2.3 + i * 0.3, 2.8 + i * 0.3)); if (a <= 0) return;
      c.save(); c.globalAlpha *= a; c.strokeStyle = AMBER; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(x, y - 50); c.lineTo(lerp(x, tx, a), lerp(y - 50, ty, a)); c.stroke(); c.setLineDash([]);
      drawPart(c, kind, x, y, 36, 0.2 + u * 0.3, AMBER); label(c, name, x, y + 70, 34, PAPER, 700); c.restore();
    });
  }

  episode({ series: "부품으로 보는 자동차사 · EP.2", scenes: SCENES, endAt: 4.6, draws: [sceneAlphabet, sceneBanned, sceneOld, sceneUnify, sceneRead, sceneCheck, sceneTypo, sceneOnes, sceneMyCar] });
  Object.assign(window.Shorts, { vin: { VIN, TYPO, ONES, sumOf, checkOf, val } }); // 검산용
})();
