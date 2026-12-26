// 부품으로 보는 자동차사 EP.37 · 비 오는 날 태어난 작은 화살표 (짐 모일런과 주유구 화살표)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, bigYear, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, STEEL, DARK, CREAM, make, memory, pop, stamp, arrow, fall, ground, gauge, pump, topcar } = window.Props;

  const G = "영문 위키백과 Fuel gauge", D = "The Drive, Ford Authority 기사", M = "The Drive에 실린 1986년 메모";
  const ROWS = [
    // 기: 못 보고 지나친 표시
    ["기름 게이지 옆 **작은 화살표**, 보셨어요? 주유구가 어느 쪽인지 알려 주는 표시예요.", G],
    // 승: 비 오던 날의 짜증
    ["1986년, 포드 디자이너 **짐 모일런**이 회사 차를 몰고 회의에 가던 길이었습니다.", `${D}. 디어본에 있는 다른 건물로 가던 중`],
    ["기름이 떨어져 주유소에 들렀는데, 아뿔싸. 주유구가 **반대쪽**이었어요.", D],
    ["하필 비까지 왔죠. 차를 돌려 대고 나니 **흠뻑** 젖었습니다.", `${D}, 포드의 소개 글. 비 오는 날의 일로 전해진다`],
    ["여기서 투덜대고 말 수도 있었어요. 하지만 그는 그날 바로 **메모**를 씁니다.", `${D}. "Later that day, he drafted a product convenience suggestion memo"`],
    ["게이지 옆에 어느 쪽인지 **표시 하나만** 넣자고요. 처음 그림은 뚜껑 열린 자동차였죠.", M],
    // 전: 잊힌 메모, 퍼진 화살표
    ["보내 놓고 본인은 **잊어버립니다**. 그런데 회사는 그 생각을 받아들였어요.", D],
    ["1989년형 **에스코트**부터 화살표가 들어가요. 다른 회사들도 하나둘 따라 그렸고요.", `${G}. 1989년 포드 에스코트와 머큐리 트레이서`],
    ["화살표는 온 세상에 퍼졌지만, 누가 만들었는지는 **아무도 몰랐습니다**. 30년 가까이요.", `${D}. 2018년 무렵 팟캐스트가 찾아내 알려졌다`],
    // 결: 이름을 찾다
    ["뒤늦게 이름이 알려지자, 포드는 문서 보관소에서 **그 메모**를 찾아냅니다.", D],
    ["모일런은 2025년 세상을 떠났어요. 다음에 주유할 때 **그 화살표**를 한번 봐 주세요.", `${D}. 2025년 12월, 80세`],
    ["화살표 쪽엔 **주유구 캡**이 있죠. 헐거워졌다면, 캡도 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  const cluster = (c, x, y, s, k, on = 1) => { c.save(); c.translate(x, y); c.scale(s, s); gauge(c, 0, 0, 200, k); c.save(); c.translate(-18, 138); c.scale(0.85, 0.85); c.lineWidth = 5; box(c, -26, -26, 36, 52, 5, null, PAPER); path(c, "M 10 -10 Q 26 -10 24 14 L 24 22", null, PAPER); c.save(); c.globalAlpha *= on; path(c, "M 44 -20 L 78 0 L 44 20 Z", AMBER, INK); c.restore(); c.restore(); c.restore(); };
  const rainy = (c, u, n = 70) => fall(c, u, n, "rain", 0, 1080, 250, 1050, 4);
  const memo = (c, x, y, s, k, rot = -0.03) => pop(c, x, y, k, () => { c.scale(s, s); c.fillStyle = CREAM; c.fillRect(-260, -330, 520, 660); label(c, "제안서", -150, -270, 60, INK, 900); c.strokeStyle = "rgba(21,18,15,.4)"; c.lineWidth = 6; for (let i = 0; i < 4; i++) line(c, -210, -190 + i * 42, 210 - (i % 2) * 70, -190 + i * 42); c.save(); c.translate(0, 150); c.lineWidth = 6; box(c, -170, -110, 340, 230, 10, null, INK); car(c, "sedan", 0, 90, 0.5, { col: "#b9a988" }); path(c, "M -96 26 L -140 0 L -140 48 L -96 60 Z", RED, INK); c.restore(); }, rot);
  function s1(c, u) { cluster(c, 540, 700, 1.75, 0.7, 0.4 + Math.abs(Math.sin(u * 3)) * 0.6); c.lineWidth = 10; fade(c, seg(u, 0.8, 1.3), () => circle(c, 599, 941, 62, null, RED)); fade(c, seg(u, 1.4, 1.9), () => { arrow(c, 830, 1085, 680, 985, RED, 12); label(c, "이거!", 900, 1110, 74, RED, 900); }); }
  function s2(c, u) { car(c, "sedan", 540, 1020, 1.7, { ang: u * 6, col: "#4a5a66" }); road(c, 1020, u, 480); rainy(c, u); label(c, "1986", 540, 390, 170, PAPER, 900, "center", SERIF); fade(c, seg(u, 1.2, 1.7), () => label(c, "포드 디자이너 짐 모일런", 540, 530, 66, AMBER, 900)); }
  function s3(c, u) { pump(c, 790, 1030, 1.35); car(c, "sedan", lerp(-400, 330, outCubic(seg(u, 0.1, 1.6))), 1030, 1.15, { ang: lerp(-8, 0, seg(u, 0.1, 1.6)), col: "#4a5a66" }); ground(c, 1030); rainy(c, u, 50); if (u > 2.2) { pop(c, 360, 480, seg(u, 2.2, 2.6), () => label(c, "반대쪽이네…", 0, 0, 96, RED, 900)); } }
  function s4(c, u) { const k = inOutCubic(seg(u, 0.4, 3)), a = k * Math.PI; pump(c, 880, 760, 0.8); c.save(); c.setLineDash([20, 16]); c.strokeStyle = DIM; c.lineWidth = 7; c.beginPath(); c.arc(430, 700, 190, 0, Math.PI, true); c.stroke(); c.restore(); topcar(c, 430 + Math.cos(-a) * 190, 700 + Math.sin(-a) * 190, 0.95, -a, "#4a5a66"); person(c, 860, 1090, 1.2, "#4f7fa0", 1.2); rainy(c, u, 110); fade(c, seg(u, 2.8, 3.2), () => label(c, "흠뻑", 640, 990, 96, BLUE, 900)); }
  function s5(c, u) { memo(c, 440, 690, 1.05, seg(u, 0.2, 0.7), -0.03); const t = u * 5; c.save(); c.translate(700 + Math.sin(t) * 40, 880 + Math.cos(t * 0.7) * 20); c.rotate(-0.6); c.lineWidth = 5; box(c, -16, -250, 32, 210, 6, AMBER, INK); path(c, "M -16 -40 L 16 -40 L 0 0 Z", CREAM, INK); c.restore(); label(c, "그날 바로", 860, 420, 72, AMBER, 900); }
  function s6(c, u) { const k = inOutCubic(seg(u, 2.8, 3.8)); c.save(); c.globalAlpha *= 1 - k * 0.75; c.lineWidth = 7; box(c, 110, 500, 400, 330, 20, CREAM, INK); car(c, "sedan", 310, 760, 0.62, { col: "#b9a988" }); path(c, "M 190 680 L 130 646 L 130 706 L 190 722 Z", RED, INK); label(c, "처음 그림", 310, 900, 58, PAPER, 900); c.restore(); fade(c, k, () => { arrow(c, 530, 665, 610, 665, AMBER, 14); c.lineWidth = 7; box(c, 640, 500, 330, 330, 20, DARK, AMBER); path(c, "M 720 570 L 900 665 L 720 760 Z", AMBER, INK); label(c, "나중 모습", 805, 900, 58, AMBER, 900); }); label(c, "표시 하나만", 540, 370, 90, PAPER, 900); }
  function s7(c, u) { for (let i = 0; i < 5; i++) { c.lineWidth = 6; box(c, 200, 960 - i * 92, 680, 84, 8, ["#6b5a44", "#5a4a38"][i % 2], PAPER); label(c, "서류", 300, 1004 - i * 92, 40, CREAM, 800); } const k = inOutCubic(seg(u, 0.4, 1.8)); c.save(); c.translate(0, lerp(-260, 0, k)); memo(c, 540, 480, 0.34, 1, 0.05); c.restore(); stamp(c, "채택", 780, 420, 110, RED, seg(u, 3, 3.4)); }
  function s8(c, u) { bigYear(c, "1989", 420, seg(u, 0.1, 0.6)); const n = seg(u, 0.8, 4.5) * 9; for (let i = 0; i < 9; i++) fade(c, seg(n, i, i + 0.8), () => cluster(c, 220 + (i % 3) * 320, 590 + Math.floor(i / 3) * 220, 0.46, 0.3 + (i * 0.13) % 0.6)); }
  function s9(c, u) { c.save(); c.translate(0, 50); circle(c, 540, 700, 290, "#28465a", PAPER); c.lineWidth = 6; path(c, "M 360 560 Q 430 480 520 520 Q 560 600 480 660 Q 440 760 380 700 Z", "#5a7a4a"); path(c, "M 580 600 Q 700 520 780 640 Q 760 780 660 860 Q 600 760 580 600 Z", "#5a7a4a"); for (let i = 0; i < 10; i++) fade(c, seg(u, 0.3 + i * 0.25, 0.6 + i * 0.25), () => { const a = i * 2.4, r = 60 + (i * 53) % 190; c.save(); c.translate(540 + Math.cos(a) * r, 700 + Math.sin(a) * r); path(c, "M -24 -26 L 28 0 L -24 26 Z", AMBER, INK); c.restore(); }); c.restore(); label(c, "만든 사람 ?", 540, 345, 92, RED, 900); }
  function s10(c, u) { [0, 1, 2].forEach((i) => { c.lineWidth = 7; const o = i === 1 ? outCubic(seg(u, 0.4, 1.4)) * 60 : 0; box(c, 130 - o / 2, 780 + i * 112 - 0, 820 + o, 100, 10, STEEL, PAPER); box(c, 480, 815 + i * 112, 120, 26, 8, DARK, PAPER); }); const k = outCubic(seg(u, 1.2, 2.2)); if (k > 0) { c.save(); c.globalAlpha *= k; memo(c, 540, lerp(860, 560, k), 0.72, 1, 0.04); c.restore(); } if (u > 2.4) label(c, "찾았다!", 890, 400, 74, AMBER, 900); }
  function sEnd(c, u) { memory(c, u, s3, "1986"); cluster(c, 540, 905, 0.98, 0.55, 0.5 + Math.abs(Math.sin(u * 2.4)) * 0.5); }
  function s12(c, u) { const a = Math.sin(u * 1.6) * 0.8; c.lineWidth = 10; circle(c, 540, 690, 280, "#4a5a66", PAPER); circle(c, 540, 690, 210, INK, PAPER); c.save(); c.translate(540, 690); c.rotate(a); circle(c, 0, 0, 176, DARK, PAPER); for (let i = 0; i < 18; i++) { c.save(); c.rotate((i * TAU) / 18); c.strokeStyle = PAPER; c.lineWidth = 7; line(c, 0, -174, 0, -150); c.restore(); } box(c, -130, -34, 260, 68, 26, STEEL, PAPER); c.restore(); label(c, "딸깍 소리 날 때까지", 540, 1060, 66, AMBER, 900); label(c, "주유구 캡", 540, 345, 84, PAPER, 900); }
  make(37, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
