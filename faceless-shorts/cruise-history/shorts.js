// 부품으로 보는 자동차사 EP.26 · 앞을 못 보는 사람이 만든 정속 주행 (랄프 티터와 크루즈 컨트롤)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, lerp, seg, outCubic, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, make, memory, pop, stamp, arrow, bubble, patent, seated, spoke, ground, steer, gauge } = window.Props;

  const T = "영문 위키백과 Ralph Teetor", C = "영문 위키백과 Cruise control";
  const ROWS = [
    // 기: 익숙한 기능과 뜻밖의 주인공
    ["발을 떼도 **같은 속도로** 달리는 차. 이 기능은 누가 생각해 냈을까요?", `${C}. 이보다 앞선 속도 유지 장치도 있어 "최초"라고 하지 않는다`],
    ["랄프 티터. 다섯 살에 눈을 다쳐 **앞을 못 보게 된** 기술자였습니다.", `${T}. 다섯 살에 다치고 1년 안에 두 눈의 시력을 잃었다`],
    // 승: 손끝으로 쌓은 실력, 그리고 그날의 차
    ["그래도 기계를 놓지 않았어요. 열두 살엔 고물 엔진으로 **자동차**를 만들었죠.", T],
    ["손끝이 워낙 예민해서, 군함 터빈의 **균형**을 맞추는 방법까지 찾아냈고요.", `${T}. 1918년 어뢰정 구축함의 증기 터빈`],
    ["어느 날 변호사가 모는 차를 탔는데, **말할 땐 느려지고** 들을 땐 빨라졌대요.", `${T}. 집안에 전해 오는 이야기라 "빨라졌대요"로 썼다`],
    // 전: 불편을 붙들고 10년, 그래도 외면
    ["울컥울컥, 몸이 앞뒤로 흔들렸죠. 티터는 결심합니다. **속도를 붙잡자**.", `${T}. "so annoyed Teetor that he was determined to invent a speed control device"`],
    ["10년을 매달린 끝에 1948년 **첫 특허**를 받아요. 원하는 속도를 붙잡아 주는 장치였죠.", `${T}. "In 1948, after ten years of tinkering"`],
    ["하지만 차에 실리기까지 또 기다려야 했어요. **1958년** 크라이슬러 고급차였습니다.", `${T}. "오토 파일럿"이라는 이름의 선택 장비`],
    // 결: 이름을 얻고 모두의 것이 되다
    ["캐딜락은 이걸 **크루즈 컨트롤**이라고 불렀고, 그 이름이 그대로 굳었습니다.", T],
    ["앞을 못 본 사람이 만든 장치가, 지금 수많은 운전자의 **오른발을** 쉬게 해요.", "앞 장면의 정리"],
    ["브레이크를 밟으면 바로 풀리죠. 그 일을 돕는 **스위치**도 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구. 브레이크 스위치 신호로 정속 주행이 풀린다"],
  ];
  const glasses = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 4; c.strokeStyle = STEEL; line(c, -28, -3, 28, -3); circle(c, -12, 1, 8.5, INK, STEEL); circle(c, 12, 1, 8.5, INK, STEEL); c.restore(); };
  const teetor = (c, x, y, s, arm = 0.4) => { person(c, x, y, s, BLUE, arm); glasses(c, x, y - 226 * s, s); };
  function s1(c, u) { for (let i = 0; i < 5; i++) { const x = (((i * 300 - u * 300) % 1500) + 1500) % 1500 - 200; path(c, `M ${x} 900 L ${x + 150} 640 L ${x + 300} 900 Z`, "rgba(239,228,204,.08)"); } car(c, "sedan", 540, 1000, 1.6, { ang: u * 9, col: "#4a5a66" }); road(c, 1000, u, 620); c.lineWidth = 6; box(c, 290, 330, 500, 200, 30, DARK, AMBER); label(c, "100", 480, 432, 130, AMBER, 900); label(c, "km/h", 690, 456, 52, PAPER, 900); pop(c, 880, 620, seg(u, 1.2, 1.7), () => label(c, "발은 뗐는데?", -70, 0, 54, PAPER, 900)); }
  function s2(c, u) { teetor(c, 540, 1040, 2.5, 0.5); ground(c, 1040); fade(c, seg(u, 0.4, 0.9), () => label(c, "랄프 티터", 540, 330, 90, PAPER, 900)); fade(c, seg(u, 1.6, 2.1), () => { label(c, "1890년생", 230, 620, 56, DIM, 700); label(c, "기술자", 855, 560, 60, AMBER, 900); }); }
  function s3(c, u) { const x = lerp(140, 560, outCubic(seg(u, 0.4, 3))); spoke(c, x - 150, 960, 80, u * 3, PAPER, 10, 8); spoke(c, x + 170, 960, 80, u * 3, PAPER, 10, 8); c.lineWidth = 6; box(c, x - 230, 820, 480, 46, 8, WOOD, PAPER); box(c, x + 90, 700, 130, 120, 10, STEEL, PAPER); for (let i = 0; i < 4; i++) { c.strokeStyle = INK; line(c, x + 104, 722 + i * 24, x + 206, 722 + i * 24); } for (let i = 0; i < 4; i++) { const p = (u * 0.8 + i / 4) % 1; c.save(); c.globalAlpha *= (1 - p) * 0.6; circle(c, x - 250 - p * 170, 830 - p * 70, 14 + p * 34, DIM); c.restore(); } teetor(c, x - 60, 826, 1.0, 0.1); c.strokeStyle = PAPER; c.lineWidth = 9; line(c, x + 60, 820, x + 20, 690); ground(c, 1040); label(c, "열두 살", 540, 370, 130, AMBER, 900); fade(c, seg(u, 1.4, 1.9), () => label(c, "고물 엔진으로", 540, 500, 60, PAPER, 900)); }
  function s4(c, u) { const w = Math.sin(u * 18) * 14 * (1 - seg(u, 2, 3.4)); c.save(); c.translate(540, 700 + w); c.lineWidth = 6; box(c, -430, -20, 860, 40, 10, STEEL, PAPER); [-300, -180, -60, 60, 180, 300].forEach((x, i) => { const h = 220 - Math.abs(i - 2.5) * 26; box(c, x - 34, -h, 68, h * 2, 14, "#4a5a66", PAPER); c.strokeStyle = PAPER; c.lineWidth = 4; for (let j = 0; j < 6; j++) { const yy = -h + (((j * h) / 3 + u * 240) % (h * 2)); line(c, x - 30, yy, x + 30, yy); } c.lineWidth = 6; }); c.restore(); c.save(); c.translate(180, 960); c.rotate(-0.5); c.lineCap = "round"; c.strokeStyle = "#d9b48a"; c.lineWidth = 34; [-54, -18, 18, 54].forEach((x, i) => line(c, x, 0, x, -100 - (i % 3) * 14)); c.lineWidth = 30; line(c, 74, 40, 122, -20); box(c, -76, -16, 152, 110, 34, "#d9b48a"); c.restore(); stamp(c, "균형", 800, 1040, 74, MINT, seg(u, 3.3, 3.8)); label(c, "군함 터빈", 540, 350, 76, PAPER, 900); }
  function s5(c, u) { const talk = u % 3.4 < 1.7, v = Math.sin((u / 3.4) * TAU), x = 540 - v * 40; car(c, "fifties", x, 1030, 1.7, { ang: u * 5 - v * 2, col: "#2f5a5a" }); road(c, 1030, u, 380); circle(c, x + 60, 760, 30, PAPER); circle(c, x - 110, 760, 30, PAPER); glasses(c, x - 108, 757, 0.9); if (talk) bubble(c, "그러니까 말이죠…", 660, 500, 60, 1, { tx: -10, ty: 60 }); label(c, talk ? "말할 땐 느려지고" : "들을 땐 빨라지고", 540, 340, 78, talk ? BLUE : RED, 900); }
  function s6(c, u) { const a = Math.sin(u * 4.4) * 0.2; seated(c, 520, 965, 1.9, BLUE, 0, a); c.save(); c.translate(520, 965); c.scale(1.9, 1.9); c.rotate(a); glasses(c, 2, -238, 1.1); c.restore(); arrow(c, 300, 330, 180, 330, a < 0 ? AMBER : DIM, 14); arrow(c, 780, 330, 900, 330, a > 0 ? AMBER : DIM, 14); label(c, "울컥", 540, 330, 100, PAPER, 900); }
  function s7(c, u) { patent(c, 300, 700, seg(u, 0.2, 0.7), "1948년", "속도 조절 장치", () => { c.lineWidth = 6; circle(c, 0, 0, 100, null, INK); c.strokeStyle = INK; c.lineWidth = 9; line(c, 0, 0, 58, -58); }); const k = outCubic(seg(u, 1.4, 3.6)), sp = 0.62; gauge(c, 790, 660, 190, k * sp + (u > 3.6 ? 0 : Math.sin(u * 9) * 0.03), ["0", "90"]); c.save(); c.translate(790, 660); c.rotate(lerp(-2.1, 2.1, sp)); path(c, "M 0 -196 L -24 -246 L 24 -246 Z", RED, PAPER); c.restore(); stamp(c, "딱 고정", 790, 1000, 72, AMBER, seg(u, 3.7, 4.2)); }
  function s8(c, u) { bigYear(c, "1958", 430, seg(u, 0.1, 0.6)); car(c, "fifties", 540, 1020, 1.75, { ang: u * 5, col: "#6b2f3a" }); road(c, 1020, u, 420); fade(c, seg(u, 1.2, 1.7), () => label(c, "고급차의 선택 장비", 540, 560, 62, AMBER, 900)); }
  function s9(c, u) { const names = ["컨트롤매틱", "터치오매틱", "프레소매틱", "스피도스탯"], n = seg(u, 0.3, 2.6) * 4; names.forEach((s, i) => fade(c, seg(n, i, i + 0.6), () => { c.lineWidth = 5; box(c, 220, 330 + i * 124, 640, 98, 14, DARK, DIM); label(c, s, 540, 382 + i * 124, 58, DIM, 800); c.strokeStyle = RED; c.lineWidth = 8; const k = seg(u, 2.7 + i * 0.1, 3 + i * 0.1); if (k > 0) line(c, 290, 382 + i * 124, 290 + 500 * k, 382 + i * 124); })); stamp(c, "크루즈 컨트롤", 540, 960, 88, AMBER, seg(u, 3.4, 3.9), -0.04); }
  function sEnd(c, u) { memory(c, u, (c, u) => s6(c, u), "그날"); steer(c, 300, 930, 170, Math.sin(u) * 0.08); c.lineWidth = 6; box(c, 560, 800, 400, 240, 26, DARK, AMBER); label(c, "SET", 670, 870, 54, MINT, 900); label(c, "100", 760, 965, 110, AMBER, 900); }
  function s11(c, u) { const on = u % 3 > 1.4; c.lineWidth = 7; box(c, 130, 380, 820, 190, 26, DARK, on ? DIM : MINT); label(c, on ? "정속 주행 꺼짐" : "정속 주행 중", 540, 478, 78, on ? DIM : MINT, 900); c.save(); c.translate(400, 700); c.rotate(on ? 0.16 : 0); c.strokeStyle = STEEL; c.lineWidth = 26; line(c, 0, 0, 40, 250); box(c, -50, 246, 190, 62, 14, STEEL, PAPER); c.restore(); c.lineWidth = 6; box(c, 560, 740, 210, 110, 14, "#6b4a2c", PAPER); box(c, on ? 520 : 470, 778, on ? 40 : 90, 34, 6, AMBER, INK); c.strokeStyle = AMBER; c.lineWidth = 8; c.beginPath(); c.moveTo(770, 795); c.bezierCurveTo(900, 795, 860, 660, 860, 570); c.stroke(); label(c, "브레이크 스위치", 700, 920, 58, AMBER, 900); }
  make(26, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, sEnd, s11]);
})();
