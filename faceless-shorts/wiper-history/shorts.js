// 부품으로 보는 자동차사 EP.7 · 창을 닦으려고 멈춰 서던 전차 (메리 앤더슨과 와이퍼)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const W = "영문 위키백과 Mary Anderson";
  const ROWS = [
    ["눈 오는 날 뉴욕, 전차 운전사가 **창을 닦으려고** 자꾸 멈췄다고 해요.", `${W}. 널리 알려진 일화라 "멈췄다고 해요"로 썼다. 1902년과 1903년 겨울로 기록이 갈려 연도는 뺐다`],
    ["그걸 본 승객이 **메리 앤더슨**. 앨라배마에서 온 사람이었죠.", W],
    ["안에서 손잡이를 당기면 밖에서 **고무 날**이 유리를 닦는 장치를 떠올립니다.", `${W}, Windscreen wiper`],
    ["1903년 11월, **미국 특허**를 받아요.", `${W}, Windscreen wiper. 특허 743,801호. 더 이른 특허도 있어 "최초"라고 하지 않는다`],
    ["1905년 캐나다 회사에 팔려 했지만, **상업적 가치가 없다**는 답이 왔죠.", W],
    ["특허는 1920년에 끝납니다. **한 번도 제품이 되지 못한 채**로요.", W],
    ["2년 뒤, 캐딜락이 와이퍼를 **기본으로** 달기 시작했어요.", `${W}. 1922년`],
    ["지금은 비 오는 날 **없으면 못 달리는** 부품이죠. 길이까지, 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  function s1(c, u) { fall(c, u, 70, "snow", 0, 1080, 250, 1100); c.save(); c.lineWidth = 6; c.lineJoin = "round"; const x = 520; c.strokeStyle = DIM; line(c, 0, 330, 1080, 330); line(c, x, 330, x + 60, 440);
    box(c, x - 330, 440, 700, 60, 20, BROWN, PAPER); box(c, x - 310, 500, 660, 440, 10, "#7a3b2c", PAPER); for (let i = 0; i < 3; i++) box(c, x - 280 + i * 140, 550, 110, 170, 8, "#e8c98a", PAPER); box(c, x + 170, 540, 150, 200, 8, "#cfd8d6", PAPER); label(c, "NEW YORK", x - 80, 830, 56, PAPER, 900, "center", SERIF); circle(c, x - 180, 975, 44, INK, PAPER); circle(c, x + 200, 975, 44, INK, PAPER); c.restore();
    const a = Math.sin(u * 7) * 40; person(c, 930, 1020, 1.25, BLUE, -2.6 + Math.sin(u * 7) * 0.25); c.save(); c.fillStyle = "rgba(239,228,204,.8)"; c.fillRect(x + 178, 548, 134, 60 + a * 0.3); c.restore(); ground(c, 1020); }
  function s2(c, u) { box(c, 90, 320, 900, 640, 24, "#7a3b2c", PAPER); box(c, 160, 390, 760, 420, 16, "#2a3a44", PAPER); c.save(); c.beginPath(); c.rect(160, 390, 760, 420); c.clip(); fall(c, u, 46, "snow", 160, 920, 390, 810, 8); person(c, 540, 960, 2.0, AMBER, 1.2); path(c, "M 430 470 Q 540 400 650 470 L 690 486 L 390 486 Z", RED, INK); c.restore(); pop(c, 800, 470, seg(u, 1.6, 2.1), () => { circle(c, 0, 0, 74, PAPER); label(c, "!", 0, 4, 110, RED, 900); }); label(c, "메리 앤더슨", 540, 890, 64, PAPER, 900); }
  function s3(c, u) { const on = seg(u, 0.8, 1.2), a = Math.sin((u - 0.8) * 3.2) * 0.75 * on; windshield(c, "#33424c", () => { fall(c, u, 60, "snow", 100, 980, 300, 820, 6); c.save(); c.globalAlpha *= 0.75; c.fillStyle = "#d9d5c8"; c.beginPath(); c.moveTo(540, 800); c.arc(540, 800, 900, Math.PI, Math.PI * 1.5 - 0.75); c.fill(); c.beginPath(); c.moveTo(540, 800); c.arc(540, 800, 900, -Math.PI / 2 + 0.75, 0); c.fill(); c.restore(); wiper(c, 540, 800, a, 420, INK); }, () => { c.save(); c.translate(720, 920); c.rotate(-a); c.lineCap = "round"; c.strokeStyle = AMBER; c.lineWidth = 20; line(c, 0, 0, 0, 100); circle(c, 0, 116, 26, AMBER, INK); c.restore(); c.save(); c.strokeStyle = AMBER; c.lineWidth = 8; line(c, 560, 838, 720, 920); c.restore(); }); callout(c, "고무 날", 800, 400, 560, 520, INK, on); callout(c, "손잡이", 900, 960, 742, 1030, AMBER, on); }
  function s4(c, u) { patent(c, 540, 700, seg(u, 0.2, 0.8), "1903년 11월 10일", "743,801호", () => { c.lineWidth = 5; path(c, "M -150 -120 L 150 -120 L 180 110 L -180 110 Z", null, INK); wiper(c, 0, 110, Math.sin(u * 2.4) * 0.6, 200, INK); c.strokeStyle = INK; c.lineWidth = 8; line(c, 0, 110, 60, 180); }); label(c, "창문 닦는 장치", 540, 300, 58, AMBER, 900); }
  function s5(c, u) { const k = inOutCubic(seg(u, 0.3, 1.6)); c.save(); c.translate(lerp(-400, 540, k), 800); c.rotate(-0.05); c.lineWidth = 5; c.fillStyle = CREAM; c.fillRect(-340, -220, 680, 440); c.strokeStyle = INK; path(c, "M -340 -220 L 0 40 L 340 -220", null, "rgba(21,18,15,.5)"); label(c, "캐나다에서 온 답장", 0, 130, 50, "#6b5d48", 900); c.restore(); stamp(c, "상업적 가치 없음", 540, 740, 74, RED, seg(u, 2.2, 2.6)); label(c, "1905", 540, 400, 170, PAPER, 900, "center", SERIF); }
  function s6(c, u) { const k = seg(u, 0.4, 3.2), y = Math.round(lerp(1903, 1920, k)); label(c, String(y), 540, 340, 170, k >= 1 ? RED : PAPER, 900, "center", SERIF); fade(c, 1 - k * 0.65, () => patent(c, 540, 800, 1, "1903년 11월 10일", "743,801호", () => { c.lineWidth = 5; path(c, "M -150 -120 L 150 -120 L 180 110 L -180 110 Z", null, INK); wiper(c, 0, 110, -0.5, 200, INK); }, 0.02)); stamp(c, "기한 끝", 540, 800, 90, RED, seg(u, 3.2, 3.5)); }
  function s7(c, u) { bigYear(c, "1922", 440, seg(u, 0.1, 0.6)); fall(c, u, 40, "rain", 0, 1080, 500, 1040); car(c, "old", 540, 1040, 1.45, { col: "#6b5a8a" }); wiper(c, 684, 700, 0.2 + Math.sin(u * 4) * 0.5, 100, AMBER); ground(c, 1040); pop(c, 760, 560, seg(u, 1.4, 1.9), () => label(c, "와이퍼 기본 장착", 0, 0, 58, AMBER, 900)); }
  function s8(c, u) { const a = Math.sin(u * 3.4) * 0.62; windshield(c, "#2b3a45", () => { car(c, "sedan", 540, 700, 0.7, { col: "#4a5a66" }); fall(c, u, 60, "rain", 100, 980, 300, 840); wiper(c, 380, 810, a + 0.35, 400, INK); wiper(c, 720, 810, a + 0.35, 400, INK); }); fade(c, seg(u, 2.4, 2.9), () => { label(c, "왼쪽과 오른쪽", 760, 930, 50, AMBER, 900); label(c, "길이가 다르기도 해요", 760, 1005, 50, AMBER, 900); }); }
  make(7, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8]);
})();
