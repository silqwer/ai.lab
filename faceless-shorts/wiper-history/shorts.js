// 부품으로 보는 자동차사 EP.7 · 창을 닦으려고 멈춰 서던 전차 (메리 앤더슨과 와이퍼)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const W = "영문 위키백과 Mary Anderson";
  const ROWS = [
    // 기: 불편한 장면과 질문
    ["눈 오는 날 뉴욕, 전차 운전사가 **창을 닦으려고** 자꾸 멈췄다고 해요.", `${W}. 널리 알려진 일화라 "멈췄다고 해요"로 썼다. 1902년과 1903년 겨울로 기록이 갈려 연도는 뺐다`],
    ["승객 **메리 앤더슨**은 생각했죠. 차 안에 앉은 채로 닦을 수는 없을까?", `${W}. 안에서 움직이는 장치를 떠올렸다는 기록을 물음으로 풀어 썼다`],
    // 승: 답을 만들고 기대가 커진다
    ["그래서 안에서 **손잡이**를 당기면 밖에서 고무 날이 움직이는 장치를 만듭니다.", `${W}, Windscreen wiper. 설계자를 고용하고 지역 회사에 시제품을 맡겼다`],
    ["1903년에는 **미국 특허**까지 받았어요. 이제 사 줄 회사만 찾으면 됐죠.", `${W}. 특허 743,801호. 더 이른 비슷한 장치도 있어 "최초"라고 하지 않는다`],
    // 전: 거절, 그 이유, 가장 낮은 곳
    ["그런데 2년 뒤, 캐나다 회사의 답은 차가웠어요. **팔 만한 가치가 없다**고요.", `${W}. 1905년 Dinning and Eckenstein의 답장을 줄여 옮겼다`],
    ["그때 자동차는 **부자들의 장난감**이었거든요. 닦을 창부터 몇 개 없었던 거예요.", `${W}. "cars were rich men's toys". 포드 모델 T는 1908년에 나왔다`],
    ["거리는 차로 가득 차는데, 특허는 1920년에 끝나요. **한 푼도 벌지 못한 채**로요.", `${W}. "Anderson never profited from her invention"`],
    // 결: 뒤집힌 평가, 되찾은 이름, 처음 질문의 답
    ["2년 뒤 캐딜락이 와이퍼를 **기본으로** 답니다. 가치 없다던 물건이 필수품이 된 거죠.", `${W}. 1922년`],
    ["그리고 2011년, 앤더슨은 미국 **발명가 명예의 전당**에 올라요. 세상을 떠난 지 58년 만이었죠.", `${W}. 1953년 별세, 2011년 헌액`],
    ["이제 **창을 닦으려고 멈추는 차**는 없어요. 그날 앤더슨이 떠올린 그대로요.", "앞 장면의 정리"],
    ["오늘 내 차 와이퍼는 **잘 닦이나요?** 길이까지, 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  function s1(c, u) { fall(c, u, 70, "snow", 0, 1080, 250, 1100); c.save(); c.lineWidth = 6; c.lineJoin = "round"; const x = 520; c.strokeStyle = DIM; line(c, 0, 330, 1080, 330); line(c, x, 330, x + 60, 440);
    box(c, x - 330, 440, 700, 60, 20, BROWN, PAPER); box(c, x - 310, 500, 660, 440, 10, "#7a3b2c", PAPER); for (let i = 0; i < 3; i++) box(c, x - 280 + i * 140, 550, 110, 170, 8, "#e8c98a", PAPER); box(c, x + 170, 540, 150, 200, 8, "#cfd8d6", PAPER); label(c, "NEW YORK", x - 80, 830, 56, PAPER, 900, "center", SERIF); circle(c, x - 180, 975, 44, INK, PAPER); circle(c, x + 200, 975, 44, INK, PAPER); c.restore();
    const a = Math.sin(u * 7) * 40; person(c, 930, 1020, 1.25, BLUE, -2.6 + Math.sin(u * 7) * 0.25); c.save(); c.fillStyle = "rgba(239,228,204,.8)"; c.fillRect(x + 178, 548, 134, 60 + a * 0.3); c.restore(); ground(c, 1020); }
  function s2(c, u) { box(c, 90, 320, 900, 640, 24, "#7a3b2c", PAPER); box(c, 160, 390, 760, 420, 16, "#2a3a44", PAPER); c.save(); c.beginPath(); c.rect(160, 390, 760, 420); c.clip(); fall(c, u, 46, "snow", 160, 920, 390, 810, 8); person(c, 540, 960, 2.0, AMBER, 1.2); path(c, "M 430 470 Q 540 400 650 470 L 690 486 L 390 486 Z", RED, INK); c.restore(); pop(c, 800, 470, seg(u, 1.6, 2.1), () => { circle(c, 0, 0, 74, PAPER); label(c, "?", 0, 4, 110, RED, 900); }); label(c, "메리 앤더슨", 540, 890, 64, PAPER, 900); }
  function s3(c, u) { const on = seg(u, 0.8, 1.2), a = Math.sin((u - 0.8) * 3.2) * 0.75 * on; windshield(c, "#33424c", () => { fall(c, u, 60, "snow", 100, 980, 300, 820, 6); c.save(); c.globalAlpha *= 0.75; c.fillStyle = "#d9d5c8"; c.beginPath(); c.moveTo(540, 800); c.arc(540, 800, 900, Math.PI, Math.PI * 1.5 - 0.75); c.fill(); c.beginPath(); c.moveTo(540, 800); c.arc(540, 800, 900, -Math.PI / 2 + 0.75, 0); c.fill(); c.restore(); wiper(c, 540, 800, a, 420, INK); }, () => { c.save(); c.translate(720, 920); c.rotate(-a); c.lineCap = "round"; c.strokeStyle = AMBER; c.lineWidth = 20; line(c, 0, 0, 0, 100); circle(c, 0, 116, 26, AMBER, INK); c.restore(); c.save(); c.strokeStyle = AMBER; c.lineWidth = 8; line(c, 560, 838, 720, 920); c.restore(); }); callout(c, "고무 날", 800, 400, 560, 520, AMBER, on); callout(c, "손잡이", 900, 960, 742, 1030, AMBER, on); }
  function s4(c, u) { patent(c, 540, 700, seg(u, 0.2, 0.8), "1903년 11월 10일", "743,801호", () => { c.lineWidth = 5; path(c, "M -150 -120 L 150 -120 L 180 110 L -180 110 Z", null, INK); wiper(c, 0, 110, Math.sin(u * 2.4) * 0.6, 200, INK); c.strokeStyle = INK; c.lineWidth = 8; line(c, 0, 110, 60, 180); }); label(c, "창문 닦는 장치", 540, 300, 58, AMBER, 900); }
  function s5(c, u) { const k = inOutCubic(seg(u, 0.3, 1.6)); c.save(); c.translate(lerp(-400, 540, k), 800); c.rotate(-0.05); c.lineWidth = 5; c.fillStyle = CREAM; c.fillRect(-340, -220, 680, 440); c.strokeStyle = INK; path(c, "M -340 -220 L 0 40 L 340 -220", null, "rgba(21,18,15,.5)"); label(c, "캐나다에서 온 답장", 0, 130, 50, "#6b5d48", 900); c.restore(); stamp(c, "팔 만한 가치 없음", 540, 740, 74, RED, seg(u, 2.2, 2.6)); label(c, "1905", 540, 400, 170, PAPER, 900, "center", SERIF); }
  function sToy(c, u) { label(c, "1905", 540, 400, 170, PAPER, 900, "center", SERIF); car(c, "old", 540, 1040, 1.6, { col: RED }); [110, 215, 875, 975].forEach((x, i) => person(c, x, 1040, 1.05, [STEEL, BLUE, MINT, BROWN][i], x < 540 ? -0.4 : 0.4)); ground(c, 1040); pop(c, 540, 540, seg(u, 1.0, 1.5), () => label(c, "거리에 어쩌다 한 대", 0, 0, 62, AMBER, 900)); }
  function s6(c, u) { const k = seg(u, 0.4, 4.4), y = Math.round(lerp(1905, 1920, k)); label(c, String(y), 540, 340, 150, k >= 1 ? RED : PAPER, 900, "center", SERIF); c.save(); c.translate(540, 620); c.scale(0.56, 0.56); fade(c, 1 - k * 0.55, () => patent(c, 0, 0, 1, "1903년 11월 10일", "743,801호", () => { c.lineWidth = 5; path(c, "M -150 -120 L 150 -120 L 180 110 L -180 110 Z", null, INK); wiper(c, 0, 110, -0.5, 200, INK); }, 0.02)); c.restore(); const cols = [RED, BLUE, MINT, AMBER, STEEL, "#6b5a8a"]; for (let i = 0; i < 10; i++) { const a = 0.4 + i * 0.38, q = outCubic(seg(u, a, a + 0.7)); if (q > 0) car(c, "old", lerp(-160, 940 - (i % 5) * 200, q), i < 5 ? 960 : 1110, 0.5, { col: cols[i % 6] }); } stamp(c, "특허 끝", 540, 620, 84, RED, seg(u, 4.4, 4.8)); }
  function s7(c, u) { bigYear(c, "1922", 440, seg(u, 0.1, 0.6)); fall(c, u, 40, "rain", 0, 1080, 500, 1040); car(c, "old", 540, 1040, 1.45, { col: "#6b5a8a" }); wiper(c, 684, 700, 0.2 + Math.sin(u * 4) * 0.5, 100, AMBER); ground(c, 1040); pop(c, 760, 560, seg(u, 1.4, 1.9), () => label(c, "와이퍼 기본 장착", 0, 0, 58, AMBER, 900)); }
  function sHall(c, u) { label(c, "2011", 540, 380, 170, PAPER, 900, "center", SERIF); pop(c, 540, 760, seg(u, 0.5, 1.1), () => { c.lineWidth = 8; box(c, -330, -230, 660, 460, 16, WOOD, AMBER); box(c, -290, -190, 580, 380, 8, CREAM, INK); c.save(); c.beginPath(); c.rect(-290, -190, 580, 210); c.clip(); person(c, 0, 130, 1.35, AMBER, 0.3); c.restore(); label(c, "메리 앤더슨", 0, 72, 68, INK, 900, "center", SERIF); label(c, "창문 닦는 장치 · 1903", 0, 142, 38, "#6b5d48", 700); }); fade(c, seg(u, 2.4, 3), () => label(c, "발명가 명예의 전당", 540, 1070, 58, AMBER, 900)); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s1, "그때"); fall(c, u, 40, "rain", 0, 1080, 690, 1120); car(c, "sedan", 540, 1110, 1.4, { ang: u * 6, col: "#6b5a8a" }); road(c, 1110, u, 420); }
  function s8(c, u) { const a = Math.sin(u * 3.4) * 0.62; windshield(c, "#2b3a45", () => { car(c, "sedan", 540, 700, 0.7, { col: "#4a5a66" }); fall(c, u, 60, "rain", 100, 980, 300, 840); wiper(c, 380, 810, a + 0.35, 400, INK); wiper(c, 720, 810, a + 0.35, 400, INK); }); fade(c, seg(u, 2.4, 2.9), () => { label(c, "왼쪽과 오른쪽", 760, 930, 50, AMBER, 900); label(c, "길이가 다르기도 해요", 760, 1005, 50, AMBER, 900); }); }
  make(7, ROWS, [s1, s2, s3, s4, s5, sToy, s6, s7, sHall, sEnd, s8]);
})();
