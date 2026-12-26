// 부품으로 보는 자동차사 EP.16 · 이름이 곧 광고였던 부품 (오일 필터)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const O = "영문 위키백과 Oil filter", P = "영문 위키백과 Purolator Filters";
  const ROWS = [
    // 기: 더러워지는 오일과 물음
    ["초기 자동차엔 **오일 필터가 없었습니다**. 있는 건 성긴 철망 하나였죠.", O],
    ["그래서 오일이 금방 더러워지고, **아주 자주** 갈아야 했어요. 돈도 많이 들었죠.", `${O}, ${P}. "a regular and costly maintenance item"`],
    ["버리지 말고 **걸러 쓰면** 안 될까? 1922년, 미국의 두 사람이 답을 냅니다.", `${P}. 발명한 까닭을 물음으로 풀어 썼다`],
    // 승: 이름이 곧 약속
    ["**스위틀랜드와 그린할프**가 만든 오일 거르는 통. 이듬해 특허를 신청해요.", `${O}, ${P}. 특허 1,721,250호, 1923년 11월 27일 신청`],
    ["이름은 **퓨롤레이터**. '나중에도 깨끗한 오일'이라는 영어를 줄인 말이죠.", `${O}. pure oil later`],
    ["이름이 곧 약속이었어요. 곧 **크라이슬러** 새 차에 기본으로 실립니다.", `${P}. 크라이슬러 식스`],
    // 전: 반쪽짜리 약속
    ["그런데 약속은 반쪽이었어요. 오일의 **일부만** 거르고 나머지는 그냥 보냈거든요.", `${O}. 바이패스 방식`],
    ["초기 필터는 갈기도 번거로웠죠. 통을 열고 **속만 꺼내** 바꿔야 했습니다.", `${O}. 카트리지 방식`],
    // 결: 약속을 지키다
    ["그래서 엔진으로 가는 오일을 **모두 거르는** 방식이 자리 잡고,", `${O}. 풀플로 방식`],
    ["1950년대엔 통째로 **돌려 끼우는** 필터가 나옵니다. 이제 갈기도 쉬워졌죠.", `${O}. 1950년대 중반`],
    ["철망 하나로 버티던 엔진이 이제 걸러진 오일로 돌아요. **이름의 약속**이 지켜진 셈이죠.", "앞 장면의 정리"],
    ["오일 갈 때 **필터도 함께**. 비슷해 보여도 규격은 달라요. 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const drop = (c, x, y, r, col) => path(c, `M ${x} ${y - r * 1.7} Q ${x + r * 1.1} ${y - r * 0.2} ${x + r} ${y + r * 0.25} A ${r} ${r} 0 1 1 ${x - r} ${y + r * 0.25} Q ${x - r * 1.1} ${y - r * 0.2} ${x} ${y - r * 1.7} Z`, col, INK);
  const can = (c, x, y, s, col = AMBER) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -120, -150, 240, 300, 34, col, PAPER); c.strokeStyle = "rgba(21,18,15,.4)"; for (let i = 0; i < 9; i++) line(c, -96 + i * 24, 70, -96 + i * 24, 140); box(c, -134, -176, 268, 38, 10, STEEL, PAPER); c.restore(); };
  const flow = (c, u, pts, col, n = 9, r = 11) => { const L = []; let sum = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); sum += d; } for (let i = 0; i < n; i++) { let q = ((u * 0.28 + i / n) % 1) * sum, j = 0; while (j < L.length - 1 && q > L[j]) q -= L[j++]; const k = q / L[j]; circle(c, lerp(pts[j][0], pts[j + 1][0], k), lerp(pts[j][1], pts[j + 1][1], k), r, col); } };
  const engine = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -140, -90, 280, 190, 14, BROWN, PAPER); box(c, -110, -140, 220, 50, 8, STEEL, PAPER); for (let i = 0; i < 4; i++) circle(c, -84 + i * 56, 0, 20, INK, DIM); c.restore(); };
  function s1(c, u) { c.lineWidth = 7; box(c, 230, 420, 620, 560, 30, "#3a2a14", PAPER); c.fillStyle = "#7a5316"; c.fillRect(236, 640, 608, 334); c.strokeStyle = STEEL; c.lineWidth = 5; for (let i = 0; i < 9; i++) { line(c, 300 + i * 60, 760, 300 + i * 60, 860); } for (let i = 0; i < 3; i++) line(c, 270, 770 + i * 40, 810, 770 + i * 40); const r = rng(5); for (let i = 0; i < 26; i++) { const x = 270 + r() * 540, y = 650 + ((r() * 320 + u * 70) % 320); circle(c, x, y, 4 + r() * 6, INK); } callout(c, "철망", 955, 500, 780, 800, AMBER, seg(u, 0.8, 1.2), 64); label(c, "쇳가루가 숭숭", 540, 1060, 60, PAPER, 900); label(c, "필터 없음", 540, 350, 80, RED, 900); }
  function s2(c, u) { const k = (u % 2.2) / 2.2, cl = [lerp(242, 40, k), lerp(163, 28, k), lerp(58, 14, k)].map(Math.round); drop(c, 540, 660, 170, `rgb(${cl})`); const n = Math.floor(u / 2.2); for (let i = 0; i < 3; i++) { fade(c, i <= n ? 1 : 0.25, () => { c.lineWidth = 6; box(c, 210 + i * 230, 940, 200, 120, 14, i <= n ? RED : DARK, PAPER); label(c, "또 교환", 310 + i * 230, 1002, 46, PAPER, 900); }); } arrow(c, 760, 560, 760, 760, RED, 10); label(c, "점점 까맣게", 880, 830, 44, PAPER, 700); }
  function s3(c, u) { patent(c, 540, 720, seg(u, 0.2, 0.8), "1923년 신청", "1,721,250호", () => { c.lineWidth = 6; box(c, -80, -120, 160, 240, 30, null, INK); c.strokeStyle = INK; for (let i = 0; i < 5; i++) line(c, -56, -80 + i * 40, 56, -80 + i * 40); arrow(c, -190, -60, -92, -60, INK, 6); arrow(c, 92, 60, 190, 60, INK, 6); }); label(c, "오일 거르는 통", 540, 310, 60, AMBER, 900); }
  function s4(c, u) { const k = inOutCubic(seg(u, 2.0, 3.4)); [["PUR", "E", -1, "깨끗한"], ["O", "IL", 0, "오일"], ["LATER", "", 1, "나중에"]].forEach(([a, b, i, ko], j) => { const y = 480 + j * 170; const tx = [340, 505, 724][j]; const x = lerp(400, tx, k), yy = lerp(y, 720, k); label(c, a, x, yy, 110, AMBER, 900); fade(c, 1 - k, () => { if (b) { c.font = `900 110px ${window.Kit.SANS}`; label(c, b, 400 + c.measureText(a).width / 2 + 8, y, 110, DIM, 900, "left"); } label(c, ko, 850, y, 58, PAPER, 700); }); }); fade(c, seg(u, 3.4, 3.8), () => label(c, "퓨롤레이터", 540, 880, 100, PAPER, 900)); }
  function loop(c, u, full) { engine(c, 540, 560, 1.3); can(c, 830, 880, 0.75); c.lineWidth = 6; box(c, 130, 960, 420, 100, 20, "#7a5316", PAPER); label(c, "오일 통", 340, 1012, 44, PAPER, 900); label(c, "필터", 830, 890, 52, INK, 900); if (full) flow(c, u, [[550, 1010], [830, 1010], [830, 760], [830, 560], [725, 560]], AMBER, 14); else { flow(c, u, [[260, 960], [260, 560], [355, 560]], "#7a5316", 14, 14); flow(c, u, [[550, 1010], [830, 1010]], AMBER, 4, 9); } }
  function s5(c, u) { loop(c, u, false); label(c, "대부분은 그냥 통과", 330, 325, 56, RED, 900); label(c, "일부만", 860, 690, 56, AMBER, 900); note(c, "흐름을 단순하게 그린 그림", 1, 1120); }
  function s6(c, u) { loop(c, u, true); label(c, "전부 걸러서 엔진으로", 540, 315, 72, AMBER, 900); note(c, "흐름을 단순하게 그린 그림", 1, 1120); }
  function s7(c, u) { const k = outCubic(seg(u, 0.6, 2.6)); c.lineWidth = 7; box(c, 300, 380, 480, 130, 14, BROWN, PAPER); box(c, 500, 508, 80, 74, 4, STEEL, PAPER); const y = lerp(960, 760, k); can(c, 540, y, 1.05); c.save(); c.strokeStyle = PAPER; c.lineWidth = 10; c.beginPath(); c.ellipse(540, y + 210, 170, 40, 0, 0.3, 2.8); c.stroke(); c.restore(); label(c, "드르륵", 860, 700, 70, AMBER, 900); label(c, "1950년대", 220, 700, 70, PAPER, 900); }
  function sAsk(c, u) { person(c, 220, 1050, 1.55, BLUE, -0.3); person(c, 860, 1050, 1.55, AMBER, 3.5); ground(c, 1050); drop(c, 540, 880, 100, "#4a3416"); bubble(c, "버리지 말고\n걸러 쓰면?", 540, 580, 66, seg(u, 0.6, 1.1)); arrow(c, 540, 990, 540, 1040, PAPER, 8); year(c, 1922, PAPER, 340); }
  function sHit(c, u) { car(c, "old", 540, 900, 1.7, { col: "#2f5a5a" }); ground(c, 900); const k = inOutCubic(seg(u, 0.6, 1.8)); can(c, lerp(130, 800, k), lerp(480, 700, k), lerp(0.75, 0.42, k)); label(c, "크라이슬러", 540, 400, 100, PAPER, 900); fade(c, seg(u, 2, 2.4), () => label(c, "필터 기본 장착", 540, 1030, 80, AMBER, 900)); }
  function sHard(c, u) { const k = inOutCubic(seg(u, 0.6, 2)); c.lineWidth = 7; path(c, "M 330 600 L 330 1000 Q 330 1040 370 1040 L 710 1040 Q 750 1040 750 1000 L 750 600", DARK, PAPER); const y = lerp(800, 520, k); box(c, 400, y - 160, 280, 340, 20, CREAM, PAPER); c.strokeStyle = BROWN; c.lineWidth = 8; for (let i = 0; i < 9; i++) line(c, 430 + i * 28, y - 140, 430 + i * 28, y + 160); const r = rng(4); for (let i = 0; i < 18; i++) circle(c, 410 + r() * 260, y - 140 + r() * 300, 6 + r() * 8, "#3a2a14"); for (let i = 0; i < 4; i++) { const p = (u * 0.7 + i / 4) % 1; if (k > 0.8) drop(c, 440 + i * 66, lerp(y + 190, 1000, p), 14, "#4a3416"); } box(c, lerp(300, 60, k), lerp(560, 900, k), 480 * (1 - k * 0.55), 40, 10, STEEL, PAPER); label(c, "뚝, 뚝…", 890, 760, 60, DIM, 900); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s1, "그때"); drop(c, 190, 900, 90, "#4a3416"); arrow(c, 300, 900, 390, 900, PAPER, 9); can(c, 540, 900, 0.72); arrow(c, 690, 900, 780, 900, PAPER, 9); drop(c, 890, 900 + Math.sin(u * 3) * 10, 100, AMBER); fade(c, seg(u, 1, 1.4), () => { label(c, "더러운 오일", 190, 1080, 46, DIM, 900); label(c, "깨끗한 오일", 890, 1080, 46, AMBER, 900); }); }
  function s8(c, u) { drop(c, 330, 700, 130, AMBER); label(c, "+", 540, 700, 150, PAPER, 900); can(c, 770, 690, 0.95); label(c, "오일", 330, 930, 64, PAPER, 900); label(c, "필터", 770, 930, 64, PAPER, 900); fade(c, seg(u, 1.6, 2), () => { [["지름", 270], ["높이", 540], ["나사", 810]].forEach(([n, x]) => label(c, "✓ " + n, x, 1060, 54, AMBER, 900)); }); label(c, "짝으로 바꾸기", 540, 390, 76, PAPER, 900); }
  make(16, ROWS, [s1, s2, sAsk, s3, s4, sHit, s5, sHard, s6, s7, sEnd, s8]);
})();
