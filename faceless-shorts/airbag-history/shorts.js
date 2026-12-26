// 부품으로 보는 자동차사 EP.14 · 눈 깜빡할 새 터지는 주머니 (에어백)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, shop, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const A = "영문 위키백과 Airbag";
  const ROWS = [
    // 기: 눈 깜빡할 사이의 장치, 그 시작
    ["사고가 나고 눈 한 번 깜빡할 사이, **에어백은 이미** 부풀어 있습니다.", `${A}. 충돌 뒤 약 0.04초 안에 가스를 만드는 반응이 끝난다`],
    ["시작은 1952년. 해군에서 **어뢰**를 다룬 존 헤트릭이 가족을 지킬 방법을 찾습니다.", `${A}. 딸과 겪은 사고 일화는 근거를 찾지 못해 뺐다`],
    // 승: 떠올린 답
    ["부딪히는 순간 **공기주머니**가 부푼다면? 그는 곧 특허를 신청해요.", `${A}. 1952년 8월 신청, 1953년 8월 등록. 비슷한 독일 특허와 1919년 특허가 있어 "최초"라고 하지 않는다`],
    // 전: 거절, 모자란 기술, 끝난 특허, 식은 반응
    ["하지만 자동차 회사들을 만나도 **투자하겠다는 곳**이 없었어요.", `${A}. "Hetrick was unable to attract investment"`],
    ["기술도 모자랐죠. 압축 공기로는 **제때 부풀리지** 못했거든요.", `${A}. 1960년대 연구에서 드러남`],
    ["결국 1971년, 큰돈이 되지 못한 채 **특허가 끝납니다**.", A],
    ["그사이 다른 사람들이 답을 찾아요. 부딪히면 자석에서 **쇠구슬**이 떨어져 신호를 보내고,", `${A}. 1967년 앨런 브리드`],
    ["작은 폭발이 **0.03초 안에** 주머니를 부풀리는 방식이었죠.", A],
    ["1973년 드디어 차에 실리지만, 찾는 사람이 적어 **몇 년 만에 사라져요**.", `${A}. GM이 1977년형부터 중단, 이유는 "lack of consumer interest"`],
    // 결: 기본 장비가 되다
    ["그러다 1988년, 크라이슬러가 **기본으로** 답니다. 10년 뒤 미국에선 법이 됐죠.", `${A}. 1998년 9월 1일 뒤에 만든 승용차와 가벼운 트럭`],
    ["투자자도 못 찾던 생각이, 지금은 **눈 깜빡할 사이** 사람을 받아 줍니다.", "앞 장면의 정리"],
    ["한 번 터지면 **다시 못 쓰는 부품**. 벨트와 함께, 내 차에 맞는 걸로요.", `${A}, 일반 상식과 파츠핏 공식 문구. 에어백은 안전벨트를 돕는 장치`],
  ];
  const wheelSide = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.35); c.lineCap = "round"; c.strokeStyle = STEEL; c.lineWidth = 20; line(c, 0, -120, 0, 120); c.lineWidth = 16; line(c, 0, 0, 90, 30); c.restore(); };
  const bag = (c, x, y, r) => { if (r <= 2) return; c.save(); c.lineWidth = 6; path(c, `M ${x} ${y - r} Q ${x - r * 1.5} ${y - r * 0.8} ${x - r * 1.45} ${y} Q ${x - r * 1.5} ${y + r * 0.8} ${x} ${y + r} Z`, "rgba(239,228,204,.95)", INK); c.restore(); };
  function s1(c, u) { const p = u % 2.5, hit = p > 0.8, k = outCubic(seg(p, 0.85, 1.0)); seated(c, 330, 900, 1.6, BLUE, 3, hit ? 0.42 * outCubic(seg(p, 0.95, 1.2)) * (1 - seg(p, 2.1, 2.4)) : 0); wheelSide(c, 830, 700, 1.4); bag(c, 800, 660, 170 * k); if (hit) label(c, "0.1초도 안 걸린다", 540, 370, 80, AMBER, 900); else label(c, "깜", 540, 370, 80, DIM, 900); }
  function s2(c, u) { patent(c, 540, 720, seg(u, 0.2, 0.8), "1952년 신청", "2,649,311호", () => { c.lineWidth = 6; c.strokeStyle = INK; line(c, 110, -110, 110, 140); circle(c, 20, 10, 100 + Math.sin(u * 2.5) * 16, null, INK); line(c, 110, 100, 180, 140); }); label(c, "존 헤트릭", 540, 310, 64, PAPER, 900); }
  function s3(c, u) { c.fillStyle = "#1c2c38"; c.fillRect(0, 440, 1080, 640); c.save(); c.strokeStyle = BLUE; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= 1080; x += 20) c.lineTo(x, 440 + Math.sin(x / 60 + u * 3) * 10); c.stroke(); c.restore(); const x = lerp(260, 420, seg(u, 0, 5)); c.save(); c.translate(x, 740); c.lineWidth = 6; path(c, "M -230 -50 L 170 -50 Q 250 -40 262 0 Q 250 40 170 50 L -230 50 L -290 14 L -290 -14 Z", STEEL, PAPER); c.strokeStyle = PAPER; line(c, -200, -50, -250, -100); line(c, -200, 50, -250, 100); line(c, 110, -48, 110, 48); c.restore(); for (let i = 0; i < 16; i++) { const p = (u * 0.8 + i / 16) % 1; c.lineWidth = 4; circle(c, x - 300 - p * 240, 740 - p * 130 + Math.sin(i * 7) * 34, 8 + p * 18, null, PAPER); } fade(c, seg(u, 1.6, 2.1), () => { circle(c, 850, 730, 160, "rgba(239,228,204,.95)", INK); person(c, 800, 850, 0.8, BLUE, 1.3); person(c, 900, 850, 0.5, AMBER, 1.3); }); label(c, "압축 공기가 순식간에", 540, 350, 64, AMBER, 900); }
  function s4(c, u) { const k = seg(u, 0.4, 3), y = Math.round(lerp(1953, 1971, k)); label(c, String(y), 540, 420, 210, k >= 1 ? AMBER : PAPER, 900, "center", SERIF); for (let i = 0; i < 4; i++) { person(c, 210 + i * 220, 1020, 1.1, STEEL, 1.3); fade(c, seg(u, 0.5 + i * 0.4, 0.7 + i * 0.4), () => { c.lineWidth = 6; stamp(c, "거절", 210 + i * 220, 690, 46, RED, 1, i % 2 ? 0.08 : -0.08); }); } ground(c, 1020); }
  const sensor = (c, x, y, s, k, lit) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; box(c, -330, -80, 660, 160, 60, DARK, PAPER); box(c, -400, -66, 80, 66, 6, RED, INK); box(c, -400, 0, 80, 66, 6, BLUE, INK); c.strokeStyle = lit ? AMBER : STEEL; c.lineWidth = 14; line(c, 268, -110, 268, -34); line(c, 268, 34, 268, 110); circle(c, lerp(-262, 254, k), 0, 60, STEEL, PAPER); circle(c, lerp(-262, 254, k) - 18, -20, 13, PAPER); c.restore(); };
  function s5(c, u) { sensor(c, 550, 700, 1.15, 0, false); callout(c, "자석", 150, 480, 130, 650, RED, seg(u, 0.6, 1), 64); callout(c, "쇠구슬", 400, 940, 262, 750, PAPER, seg(u, 1.2, 1.6), 64); callout(c, "전기 접점", 830, 480, 858, 590, STEEL, seg(u, 1.8, 2.2), 58); note(c, "구조를 단순하게 그린 그림", 1, 1080); }
  function s6(c, u) { const p = u % 2.6, k = outCubic(seg(p, 0.8, 1.05)), lit = k > 0.97 && p < 2.3; sensor(c, 550 + (p > 0.8 && p < 1.1 ? Math.sin(p * 90) * 12 : 0), 640, 1.15, p < 2.3 ? k : 1 - seg(p, 2.3, 2.6), lit); if (lit) { bolt(c, 860, 430, 1.4); c.save(); c.strokeStyle = AMBER; c.lineWidth = 10; line(c, 858, 770, 858, 900); c.restore(); bag(c, 980, 960, 80 * outCubic(seg(p, 1.1, 1.3))); } label(c, lit ? "신호!" : "붙잡고 있다가", 400, 400, 90, lit ? AMBER : DIM, 900); label(c, "0.03초", 380, 960, 170, PAPER, 900); }
  function sPitch(c, u) { [["#2f5a5a", 230], ["#8a4a3a", 540], ["#6b5a8a", 850]].forEach(([col, x], i) => { shop(c, x, 720, 0.66, "자동차 회사", col); stamp(c, "거절", x, 610, 54, RED, seg(u, 1 + i * 0.7, 1.3 + i * 0.7), i % 2 ? 0.08 : -0.08); }); const x = lerp(160, 880, seg(u, 0.2, 3.4)); person(c, x, 1070, 1.2, BLUE, 0.1); box(c, x + 60, 860, 90, 120, 6, CREAM, INK); circle(c, x + 105, 915, 26, null, INK); ground(c, 1070); label(c, "존 헤트릭의 특허", 540, 370, 66, PAPER, 900); }
  function sSlow(c, u) { const p = u % 3.2, lean = 0.62 * outCubic(seg(p, 0.7, 1.1)); seated(c, 330, 900, 1.6, BLUE, 0, lean); wheelSide(c, 830, 700, 1.4); bag(c, 800, 660, 26 + 90 * seg(p, 0.8, 2.6)); if (p > 1.05) label(c, "이미 쿵", 330, 400, 100, RED, 900); label(c, "아직 부푸는 중…", 800, 500, 56, PAPER, 900); }
  function sGone(c, u) { const k = seg(u, 2.6, 3.8); label(c, String(Math.round(lerp(1973, 1977, seg(u, 0.4, 3.2)))), 540, 400, 170, PAPER, 900, "center", SERIF); fade(c, 1 - k * 0.8, () => { car(c, "fifties", 540, 960, 1.6, { col: "#2f5a5a" }); bag(c, 640, 730, 70); }); ground(c, 960); stamp(c, "주문 적음", 540, 760, 100, RED, seg(u, 3, 3.4)); }
  function sBack(c, u) { [["1988", "기본 장비", 290, "#8a4a3a", 0.3], ["1998", "미국 법", 790, "#4a5a66", 2.2]].forEach(([y, n, x, col, t]) => fade(c, seg(u, t, t + 0.5), () => { label(c, y, x, 440, 130, PAPER, 900, "center", SERIF); car(c, "sedan", x, 800, 0.8, { col }); pop(c, x + 30, 620, seg(u, t + 0.5, t + 0.9), () => { c.lineWidth = 5; circle(c, 0, 0, 44, CREAM, INK); label(c, "✓", 0, 4, 56, INK, 900); }); label(c, n, x, 910, 68, AMBER, 900); })); arrow(c, 500, 700, 580, 700, AMBER, 11); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s1, "처음 그 장면"); const k = outCubic(seg(u % 2.6, 0.7, 0.86)); [[RED, 220], [MINT, 700]].forEach(([col, x]) => { seated(c, x, 1030, 1.0, col, 3, 0.25 * k); bag(c, x + 200, 880, 100 * k); }); }
  function s8(c, u) { const swap = inOutCubic(seg(u, 2.2, 3)); c.lineWidth = 26; circle(c, 540, 690, 300, null, STEEL); c.lineWidth = 24; c.strokeStyle = STEEL; line(c, 250, 700, 430, 700); line(c, 650, 700, 830, 700); line(c, 540, 800, 540, 980); fade(c, 1 - swap, () => { c.lineWidth = 6; path(c, "M 450 640 Q 400 740 440 860 Q 480 960 540 880 Q 600 980 650 850 Q 690 740 630 640 Z", "#b9ab8c", INK); }); c.save(); c.translate(lerp(1100, 540, swap), 700); c.lineWidth = 7; box(c, -120, -100, 240, 200, 44, AMBER, INK); label(c, "AIRBAG", 0, 2, 50, INK, 900); c.restore(); stamp(c, "재사용 불가", 540, 760, 80, RED, seg(u, 0.8, 1.2) * (1 - seg(u, 2.0, 2.3))); label(c, "터진 에어백은 통째로 교체", 540, 1070, 56, PAPER, 900); }
  make(14, ROWS, [s1, s3, s2, sPitch, sSlow, s4, s5, s6, sGone, sBack, sEnd, s8]);
})();
