// 부품으로 보는 자동차사 EP.19 · 트렁크 절반을 차지한 에어컨 (패커드)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const A = "영문 위키백과 Automobile air conditioning", P = "영문 위키백과 Packard";
  const ROWS = [
    // 기: 찜통 같은 차 안
    ["옛날 여름, 차 안은 **찜통**이었어요. 창문을 여는 것 말고는 별수가 없었죠.", "일반 상식"],
    // 승: 드디어 나온 에어컨
    ["1939년, 미국 패커드가 **에어컨 달린 차**를 발표합니다. 드디어 시원해졌을까요?", `${P}, Automobile air conditioning. 1940년형 모델`],
    // 전: 겹친 문제와 단종
    ["문제가 있었어요. 찬 바람을 만드는 장치가 **트렁크 절반**을 차지했죠.", A],
    ["온도 조절기도 없었습니다. 추우면 **바람을 끄는 것**뿐이었어요.", A],
    ["값은 **274달러**. 불황을 지나던 때라 대부분에겐 너무 비쌌습니다.", `${A}. "unaffordable to most people in depression/pre-war America"`],
    ["결국 2천 대쯤 만들고, 1941년을 끝으로 **사라져요**.", A],
    // 결: 냉장고 회사가 찾은 답
    ["13년 뒤, 답은 뜻밖의 곳에서 나옵니다. **냉장고도 만들던** 자동차 회사, 내시였죠.", `${A}. 1954년 내시-켈비네이터`],
    ["내시는 장치를 줄여 **차 앞쪽에 모아요**. 트렁크를 돌려준 거예요.", A],
    ["온도도 **손잡이 하나**로 맞췄죠. 지금 자동차 에어컨의 바탕이 된 방식입니다.", `${A}. "became established practice"`],
    ["1969년 미국에선 새 차 **절반 이상**에 에어컨이 달려요.", `${A}. 54%`],
    ["찜통이던 여름 차 안이, 이제 **단추 하나**면 시원해집니다.", "앞 장면의 정리"],
    ["바람에서 냄새가 난다면 **에어컨 필터**부터 봐요. 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const wind = (c, x, y, u, n = 3, len = 220, col = BLUE) => { c.save(); c.lineCap = "round"; for (let i = 0; i < n; i++) { c.lineWidth = 9; const d = (u * 160 + i * 40) % 60; path(c, `M ${x + d} ${y + i * 46} q ${len / 4} -26 ${len / 2} 0 t ${len / 2} 0`, null, col); } c.restore(); };
  const sun = (c, x, y, r, u) => { c.save(); c.translate(x, y); c.rotate(u * 0.3); for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.strokeStyle = AMBER; c.lineWidth = 10; line(c, 0, r + 18, 0, r + 50); } circle(c, 0, 0, r, AMBER); c.restore(); };
  function s1(c, u) { sun(c, 850, 440, 90, u); label(c, "1939", 340, 430, 190, PAPER, 900, "center", SERIF); car(c, "fifties", 540, 1020, 1.6, { col: "#2f5a5a" }); ground(c, 1020); wind(c, 380, 700, u, 2, 260); }
  function s2(c, u) { c.lineWidth = 8; path(c, "M 100 980 L 100 640 Q 110 560 260 550 L 980 540 L 980 980 Z", "#2f5a5a", PAPER); box(c, 150, 610, 780, 320, 16, INK, DIM); const k = outCubic(seg(u, 0.5, 1.5)); c.save(); c.translate(0, lerp(-300, 0, k)); box(c, 540, 630, 370, 280, 14, STEEL, PAPER); c.save(); c.translate(725, 770); c.lineWidth = 6; circle(c, 0, 0, 100, INK, PAPER); c.rotate(u * 9); for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); path(c, "M 0 0 Q 50 -50 0 -88 Q -26 -50 0 0 Z", BLUE); } c.restore(); c.restore(); box(c, 200, 780, 280, 140, 14, WOOD, PAPER); label(c, "짐은 여기만", 340, 700, 50, PAPER, 900); label(c, "에어컨", 725, 480, 64, BLUE, 900); label(c, "트렁크", 230, 480, 64, PAPER, 900); }
  function s3(c, u) { const off = u % 3 > 1.6; person(c, 300, 1040, 1.7, off ? AMBER : BLUE, off ? 0.1 : -0.3 + Math.sin(u * 26) * 0.05); if (!off) { wind(c, 60, 560, u, 3, 200); label(c, "덜덜", 460, 560, 60, BLUE, 900); } else label(c, "더워…", 470, 560, 60, RED, 900); c.lineWidth = 7; box(c, 640, 560, 330, 420, 30, DARK, PAPER); circle(c, 805, 740, 100, STEEL, PAPER); c.save(); c.translate(805, 740); c.rotate(off ? 0.8 : -0.8); c.strokeStyle = RED; c.lineWidth = 18; line(c, 0, 0, 0, -84); c.restore(); label(c, "세게", 730, 610, 38, PAPER, 700); label(c, "끔", 890, 610, 38, PAPER, 700); label(c, "온도 조절 없음", 805, 910, 46, RED, 900); }
  function s4(c, u) { label(c, `${count(u, 0.2, 1.6, 274)}달러`, 540, 440, 170, AMBER, 900); const n = seg(u, 0.8, 3) * 20; for (let i = 0; i < 20; i++) fade(c, seg(n, i, i + 1), () => car(c, "fifties", 180 + (i % 5) * 180, 680 + Math.floor(i / 5) * 105, 0.28, { col: "#2f5a5a" })); label(c, "약 2천 대 (한 대 = 100대)", 540, 1090, 50, PAPER, 700); }
  function s5(c, u) { const k = seg(u, 1.2, 2.8); label(c, "1941", 540, 420, 200, PAPER, 900, "center", SERIF); fade(c, 1 - k * 0.85, () => { car(c, "fifties", 540, 960, 1.4, { col: "#2f5a5a" }); wind(c, 400, 680, u, 2, 240); }); ground(c, 960); stamp(c, "단종", 540, 820, 120, RED, seg(u, 2.4, 2.8)); }
  function s6(c, u) { car(c, "fifties", 540, 960, 1.6, { col: "#8a4a3a" }); ground(c, 960); const k = inOutCubic(seg(u, 0.8, 2.4)), x = lerp(170, 830, k), y = 800 - Math.sin(k * Math.PI) * 330; c.lineWidth = 6; box(c, x - 70, y - 50, 140, 100, 14, BLUE, PAPER); label(c, "A/C", x, y + 2, 52, INK, 900); label(c, "1954", 540, 400, 170, PAPER, 900, "center", SERIF); label(c, "트렁크에서 앞으로", 540, 1070, 60, AMBER, 900); }
  function s7(c, u) { [["1960", 20, 330], ["1969", 54, 750]].forEach(([y, p, x], i) => { const k = outCubic(seg(u, 0.4 + i * 0.8, 1.6 + i * 0.8)); c.lineWidth = 6; box(c, x - 110, 460, 220, 500, 16, DARK, DIM); c.fillStyle = i ? AMBER : STEEL; c.fillRect(x - 104, 954 - 488 * (p / 100) * k, 208, 488 * (p / 100) * k); label(c, `${Math.round(p * k)}%`, x, 410, 90, i ? AMBER : PAPER, 900); label(c, `${y}년`, x, 1020, 56, PAPER, 900); }); c.save(); c.setLineDash([16, 14]); c.strokeStyle = RED; c.lineWidth = 5; line(c, 160, 710, 920, 710); c.restore(); label(c, "절반", 975, 710, 44, RED, 900); label(c, "미국 새 차 중 에어컨 단 비율", 540, 1100, 44, DIM, 700); }
  function sHot(c, u) { sun(c, 860, 430, 100, u); car(c, "fifties", 540, 1000, 1.7, { col: "#8a4a3a" }); ground(c, 1000); for (let i = 0; i < 5; i++) { const x = 330 + i * 90, p = (u * 0.5 + i / 5) % 1; c.save(); c.globalAlpha *= 1 - p; c.lineCap = "round"; c.lineWidth = 9; path(c, `M ${x} ${650 - p * 90} q 24 -26 0 -52 t 0 -52`, null, RED); c.restore(); } label(c, "아, 더워…", 330, 420, 96, RED, 900); }
  function sFridge(c, u) { year(c, 1954); c.lineWidth = 7; box(c, 140, 520, 290, 500, 34, CREAM, PAPER); c.strokeStyle = INK; line(c, 146, 690, 424, 690); box(c, 380, 590, 18, 70, 6, STEEL, INK); box(c, 380, 730, 18, 110, 6, STEEL, INK); label(c, "냉장고", 285, 900, 60, INK, 900); const k = inOutCubic(seg(u, 1, 2.4)); car(c, "fifties", 760, 1020, 1.05, { col: "#8a4a3a" }); ground(c, 1020); c.save(); c.globalAlpha *= k; wind(c, 450, 620, u, 3, 260); arrow(c, 470, 800, 590, 850, AMBER, 11); c.restore(); label(c, "내시", 760, 1085, 72, AMBER, 900); }
  function sKnob(c, u) { const a = Math.sin(u * 1.4) * 1.1; c.lineWidth = 9; circle(c, 540, 740, 250, DARK, PAPER); for (let i = 0; i <= 10; i++) { const t = Math.PI * (0.8 + i * 0.14); c.strokeStyle = i < 5 ? BLUE : RED; c.lineWidth = 14; line(c, 540 + Math.cos(t) * 285, 740 + Math.sin(t) * 285, 540 + Math.cos(t) * 325, 740 + Math.sin(t) * 325); } c.save(); c.translate(540, 740); c.rotate(a); c.lineWidth = 7; circle(c, 0, 0, 160, STEEL, INK); box(c, -16, -170, 32, 110, 10, AMBER, INK); c.restore(); label(c, "시원하게", 180, 1010, 60, BLUE, 900); label(c, "따뜻하게", 900, 1010, 60, RED, 900); label(c, `${Math.round(22 + a * 4)}℃`, 540, 350, 110, AMBER, 900); note(c, "눈금은 이해를 돕는 그림", 1, 1100); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, sHot, "그때"); const on = u > 1.6; c.lineWidth = 9; circle(c, 250, 920, 130, on ? BLUE : DARK, PAPER); label(c, "A/C", 250, 922, 84, on ? INK : PAPER, 900); box(c, 500, 800, 440, 230, 30, DARK, PAPER); for (let i = 0; i < 4; i++) box(c, 535, 832 + i * 46, 370, 20, 8, STEEL); if (on) wind(c, 560, 1070, u, 2, 300); }
  function s8(c, u) { const sw = inOutCubic(seg(u, 1.8, 2.8)), f = (x, y, col, d) => { c.save(); c.translate(x, y); c.lineWidth = 7; box(c, -220, -190, 440, 380, 12, col, PAPER); c.strokeStyle = "rgba(21,18,15,.35)"; for (let i = 0; i < 10; i++) line(c, -190 + i * 42, -176, -190 + i * 42, 176); if (d) { const r = rng(7); for (let i = 0; i < 60; i++) circle(c, -200 + r() * 400, -170 + r() * 340, 4 + r() * 10, "rgba(40,30,18,.7)"); } c.restore(); }; f(lerp(540, -300, sw), 720, "#8d7c5c", true); f(lerp(1400, 540, sw), 720, PAPER, false); if (sw > 0.95) wind(c, 780, 660, u, 3, 220); label(c, sw > 0.5 ? "새 필터" : "먼지 낀 필터", 540, 430, 84, sw > 0.5 ? MINT : RED, 900); label(c, "에어컨 필터 (캐빈 필터)", 540, 1030, 52, DIM, 700); }
  make(19, ROWS, [sHot, s1, s2, s3, s4, s5, sFridge, s6, sKnob, s7, sEnd, s8]);
})();
