// 부품으로 보는 자동차사 EP.9 · 아들의 세발자전거에서 나온 타이어 (존 던롭)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, rng, drawPart, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, note, road, tire, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, WOOD, DARK, BROWN, CREAM, make, year, shop, memory, pop, stamp, arrow, callout, bubble, patent, windshield, wiper, fall, bolt, plane, seated, gavel, spoke, coin, ground, count } = window.Props;

  const T = "영문 위키백과 Tire", D = "영문 위키백과 John Boyd Dunlop", R = "영문 위키백과 Robert William Thomson";
  const ROWS = [
    // 기: 불편한 장면과 까닭
    ["1880년대 벨파스트, 아들이 세발자전거만 타면 **머리가 아프다**고 해요.", `${T}. 발명 연도는 1887년(${D})과 1888년(${T})으로 갈려 "1880년대"로 썼다`],
    ["그때 바퀴는 **딱딱했거든요**. 울퉁불퉁한 길이 그대로 몸에 전해졌죠.", `${T}, John Boyd Dunlop`],
    // 승: 답을 만들고 기대가 커진다
    ["그래서 수의사 아버지 **존 던롭**은 고무관에 바람을 넣어 바퀴에 감아 봅니다.", D],
    ["마당에서 굴리자 딱딱한 바퀴는 멈추는데, **바람 바퀴**는 문기둥까지 굴러가요.", D],
    ["1889년엔 이 타이어를 단 선수가 대회 네 종목을 **전부 이깁니다**.", `${D}. 윌리 흄, 1889년 5월 18일 벨파스트`],
    // 전: 무효가 된 특허와 떠난 발명가
    ["그런데 특허가 무효가 돼요. **로버트 톰슨**이 40여 년 먼저 냈던 거예요.", `${D}, ${R}. 톰슨 1845~1847년, 던롭 1888년`],
    ["톰슨의 바퀴는 왜 잊혔을까요? 너무 비싸서 **마차 몇 대**에 달리고 말았거든요.", `${R}. 1847년 런던 리젠트 파크 시연, 값이 비싸고 기술이 덜 익어 팔리지 않았다`],
    ["던롭도 1895년에 회사를 떠납니다. 발명으로 **큰돈은 벌지 못했어요**.", `${D}. "did not make any great fortune by his invention"`],
    // 결: 자동차를 만난 이름, 처음 장면의 답
    ["그런데 1900년 **자동차 타이어**가 나와요. 그의 이름은 지금도 타이어에 남아 있죠.", `${D}. 자동차 타이어 생산은 은퇴한 뒤인 1900년에 시작`],
    ["머리가 아프다던 아들을 위해 넣은 바람이, 이제 **우리 차**를 받치고 있어요.", "앞 장면의 정리"],
    ["크기는 **옆면 숫자**에 다 있어요. 타이어도, 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구. 그림의 숫자는 예시"],
  ];
  const trike = (c, x, y, s, ang, col = PAPER, fat = false) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; [[-120, 56], [130, 84]].forEach(([wx, r]) => { spoke(c, wx, -r, r, ang * (84 / r), col); if (fat) { c.lineWidth = 18; circle(c, wx, -r, r + 6, null, AMBER); } }); c.strokeStyle = col; c.lineWidth = 9; path(c, "M -120 -56 L -40 -130 L 110 -170 M 130 -84 L 104 -214 M 76 -222 L 136 -206 M -40 -130 L -50 -168 M -82 -170 L -20 -168", null, col); c.restore(); };
  const kid = (c, x, y, s, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = 34; line(c, -50, -196, -30, -270); c.lineWidth = 16; line(c, -26, -258, 76, -222); c.lineWidth = 20; line(c, -50, -190, 40, -150); line(c, 40, -150, 30, -80); circle(c, -20, -318, 34, PAPER); c.lineWidth = 3; path(c, "M -56 -326 Q -20 -372 18 -330 L 38 -324 Z", col, INK); c.restore(); };
  const cobble = (c, y, u, sp) => { const r = rng(2); for (let i = 0; i < 22; i++) { const x = (((i * 64 - u * sp) % 1408) + 1408) % 1408 - 130; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 12, 34, 18 + r() * 10, 0, 0, TAU); c.fillStyle = BROWN; c.fill(); c.strokeStyle = DIM; c.stroke(); } };
  function s1(c, u) { const b = Math.abs(Math.sin(u * 16)) * 12; cobble(c, 1010, u, 190); trike(c, 540, 1000 - b, 1.7, u * 3); kid(c, 540, 1000 - b * 1.6, 1.7, BLUE); for (let i = 0; i < 3; i++) { const a = u * 3 + (i * TAU) / 3; bolt(c, 510 + Math.cos(a) * 130, 400 + Math.sin(a) * 40, 0.6, RED); } }
  function s2(c, u) { const b = Math.abs(Math.sin(u * 12)) * 26; spoke(c, 540, 660 - b, 300, u * 1.6, PAPER, 14, 14); cobble(c, 985, u, 260); for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= Math.max(0, 1 - b / 20); c.strokeStyle = RED; c.lineWidth = 9; c.lineCap = "round"; line(c, 420 - i * 34, 960 - i * 12, 380 - i * 44, 920 - i * 22); line(c, 660 + i * 34, 960 - i * 12, 700 + i * 44, 920 - i * 22); c.restore(); } label(c, "쿵", 230, 800, 90, RED, 900); label(c, "쿵", 850, 740, 70, RED, 900); note(c, "금속이나 통고무를 두른 바퀴", 1, 1110); }
  function s3(c, u) { const k = seg(u, 0.8, 3); person(c, 210, 1040, 1.7, AMBER, -0.05 + Math.sin(u * 8) * 0.18); c.lineWidth = 6; box(c, 380, 720, 60, 250, 10, STEEL, PAPER); c.save(); c.strokeStyle = PAPER; c.lineWidth = 9; const p = Math.sin(u * 8) * 40; line(c, 410, 720, 410, 660 + p); line(c, 370, 660 + p, 450, 660 + p); c.lineWidth = 7; path(c, "M 440 950 Q 500 1010 560 900", null, DIM); c.restore(); spoke(c, 740, 700, 190, 0, PAPER, 12, 9); c.lineWidth = lerp(8, 64, outCubic(k)); circle(c, 740, 700, 214, null, AMBER); label(c, "공기", 740, 1010, 60, AMBER, 900); label(c, "수의사 던롭", 230, 520, 50, PAPER, 900); ground(c, 1040); }
  function s4(c, u) { const a = outCubic(seg(u, 0.4, 2.0)), b = seg(u, 0.4, 3.0); box(c, 930, 420, 60, 640, 6, WOOD, PAPER); [[560, a * 360, false, "딱딱한 바퀴"], [1000, b * 650, true, "바람 바퀴"]].forEach(([y, d, f, n]) => { ground(c, y); const x = 180 + d; spoke(c, x, y - (f ? 92 : 80), 80, d / 80, PAPER, 10, 8); if (f) { c.lineWidth = 24; circle(c, x, y - 92, 82, null, AMBER); } label(c, n, 330, y + 50, 44, f ? AMBER : DIM, 900); }); fade(c, seg(u, 2.0, 2.3), () => label(c, "멈춤", 560, 350, 60, RED, 900)); pop(c, 850, 780, seg(u, 3.0, 3.2), () => label(c, "쿵!", 0, 0, 90, AMBER, 900)); }
  function s5(c, u) { bigYear(c, "1889", 420, seg(u, 0.1, 0.5), 180); const k = seg(u, 0.4, 3.6); ground(c, 1040); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? PAPER : INK; c.fillRect(900 + (i % 2) * 24, 700 + i * 28, 24, 28); c.fillStyle = i % 2 ? INK : PAPER; c.fillRect(900 + ((i + 1) % 2) * 24, 700 + i * 28, 24, 28); } [[0, 0.5, STEEL, false, 720], [1, 0.66, STEEL, false, 880], [2, 1, AMBER, true, 1040]].forEach(([i, v, col, f, y]) => { const x = lerp(110, 800, outCubic(k) * v); trike(c, x, y, 0.56, u * 9, PAPER, f); kid(c, x, y, 0.56, col); }); pop(c, 780, 590, seg(u, 3.0, 3.4), () => label(c, "전승!", 0, 0, 90, AMBER, 900)); }
  function s6(c, u) { patent(c, 310, 780, seg(u, 0.2, 0.7), "던롭", "1888년", () => { c.lineWidth = 16; circle(c, 0, 30, 110, null, INK); }, -0.05); stamp(c, "무효", 310, 780, 100, RED, seg(u, 2.6, 3.0)); c.save(); c.translate(780, 780); c.scale(0.86, 0.86); patent(c, 0, 0, seg(u, 1.4, 1.9), "톰슨", "1840년대", () => { c.lineWidth = 16; circle(c, 0, 30, 110, null, INK); }, 0.04); c.restore(); label(c, "먼저 낸 사람이 있었다", 540, 330, 58, PAPER, 900); }
  function sThom(c, u) { year(c, 1847, PAPER, 340); const x = lerp(400, 560, seg(u, 0, 6)); c.lineWidth = 7; path(c, `M ${x - 230} 640 L ${x + 170} 640 L ${x + 130} 830 L ${x - 190} 830 Z`, "#2f5a5a", PAPER); box(c, x - 150, 670, 110, 90, 8, CREAM, INK); box(c, x + 10, 670, 110, 90, 8, CREAM, INK); c.strokeStyle = PAPER; line(c, x + 170, 790, x + 370, 830); [[x - 150, 100], [x + 130, 84]].forEach(([wx, r]) => { spoke(c, wx, 1000 - r, r - 10, u * 1.4, PAPER, 10, 8); c.lineWidth = 20; circle(c, wx, 1000 - r, r, null, AMBER); }); ground(c, 1012); stamp(c, "너무 비쌈", 540, 560, 84, RED, seg(u, 2.6, 3)); }
  function sLeave(c, u) { year(c, 1895); shop(c, 350, 1040, 1.25, "바람 타이어 회사", "#2f5a5a"); const x = lerp(560, 930, outCubic(seg(u, 0.6, 4.4))); person(c, x, 1040 - Math.abs(Math.sin(u * 5)) * 6, 1.25, AMBER, 1.2); label(c, "던롭", x, 690, 52, AMBER, 900); ground(c, 1040); }
  function sCar(c, u) { year(c, 1900); car(c, "old", 540, 960, 1.75, { col: "#6b5a8a", ang: u * 4 }); [[260, 845, 128], [838, 845, 128]].forEach(([x, y, r]) => { c.save(); c.globalAlpha *= seg(u, 0.8, 1.4); c.lineWidth = 16; circle(c, x, y, r, null, AMBER); c.restore(); }); road(c, 970, u, 300); pop(c, 540, 1070, seg(u, 1.8, 2.3), () => label(c, "던롭이라는 이름은 남았다", 0, 0, 60, AMBER, 900)); }
  // 맺는 장면: 처음 장면을 사진으로 돌려보고 지금과 잇는다
  function sEnd(c, u) { memory(c, u, s1, "그때"); road(c, 1100, u, 420); tire(c, 200, 980, 120, u * 5); car(c, "sedan", 700, 1100, 1.15, { ang: u * 6, col: BLUE }); }
  function s8(c, u) { c.save(); c.translate(540, 1120); c.lineWidth = 7; circle(c, 0, 0, 640, "#1a1714", PAPER); circle(c, 0, 0, 380, INK, DIM); circle(c, 0, 0, 340, STEEL, PAPER); const s = "205/55 R16"; [...s].forEach((ch, i) => { c.save(); c.rotate((i - 4.5) * 0.135); label(c, ch, 0, -510, 96, seg(u, 0.3 + i * 0.08, 0.5 + i * 0.08) > 0.5 ? AMBER : DIM, 900); c.restore(); }); c.restore(); fade(c, seg(u, 1.4, 1.8), () => { box(c, 120, 820, 840, 250, 20, "rgba(21,18,15,.93)", PAPER); [["205", "너비 mm"], ["55", "옆면 비율"], ["16", "휠 인치"]].forEach(([a, b], i) => { label(c, a, 270 + i * 270, 915, 92, AMBER, 900); label(c, b, 270 + i * 270, 1010, 40, PAPER, 700); }); }); label(c, "숫자 예시", 540, 330, 40, DIM, 700); }
  make(9, ROWS, [s1, s2, s3, s4, s5, s6, sThom, sLeave, sCar, sEnd, s8]);
})();
