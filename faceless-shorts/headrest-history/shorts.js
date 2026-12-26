// 부품으로 보는 자동차사 EP.36 · 베개가 아니었던 머리 받침 (머리 지지대)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, bigYear, label } = window.Kit;
  const { path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, CREAM, make, memory, pop, stamp, bubble, patent, spoke, coin, ground, rear } = window.Props;

  const H = "영문 위키백과 Head restraint";
  const ROWS = [
    // 기: 이름의 오해
    ["의자 위 **머리 받침**. 기대서 쉬라고 있는 걸까요? 사실은 그게 아닙니다.", `${H}. 영어 이름은 "머리를 붙잡는 장치"`],
    ["뒤에서 쿵 받히면 몸은 의자가 밀어 주는데, **머리만** 뒤로 남아요. 목이 꺾이죠.", `${H}. 목 다침(whiplash)`],
    // 승: 오래된 문제, 이른 답
    ["오래된 문제예요. 19세기 기차 사고 때도 겉은 멀쩡한데 **목과 등**이 아팠거든요.", "영문 위키백과 Whiplash. 철도 척추(railway spine)라고 불렀다"],
    ["1921년, 오클랜드에 사는 **벤저민 카츠**가 자동차 머리 받침 특허를 받습니다.", H],
    // 전: 40년의 외면
    ["하지만 차에 달리진 않았어요. 1950년대 멋진 차들도 의자 등이 **어깨까지**뿐이었죠.", `${H}. 1930년, 1950년에도 특허가 나왔다. 어깨 높이는 그 시절 의자의 일반 모습`],
    ["1960년대 중반에야 **돈을 더 내면** 달 수 있는 장비가 됩니다.", `${H}. 북미 차의 선택 장비`],
    ["그리고 **1969년**부터 미국 새 승용차는 앞자리에 꼭 달아야 했어요. 특허 48년 만이죠.", `${H}. 1969년 1월 1일 이후`],
    ["그런데 1982년 조사해 보니 이상했어요. 높이를 **조절하는 것**이 효과가 더 적었거든요.", `${H}. 고정식 17%, 조절식 10% 감소`],
    // 결: 이유와 지금
    ["까닭은 싱거웠어요. 사람들이 **높이를 안 맞췄던** 거예요. 목 뒤에 두면 소용이 없거든요.", `${H}. "adjustable restraints being improperly positioned"`],
    ["그러니 오늘 딱 한 번만. 받침 윗끝을 **머리 꼭대기**에 맞추고, 머리 가까이 당기세요.", `${H}. 높이와 머리와의 거리가 중요하다`],
    ["뒤에서 받히지 않는 게 먼저죠. **브레이크등**까지, 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  // 옆에서 본 의자와 사람. hx = 머리가 뒤로 젖혀진 정도, rest = 받침 높이(없으면 null)
  const sit = (c, x, y, s, hx = 0, rest = 0, col = BLUE) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; c.lineJoin = "round"; path(c, "M -110 -250 Q -70 -262 -60 -230 L -30 0 L 170 0 Q 190 40 160 60 L -60 60 Q -84 60 -90 30 L -122 -220 Z", "#5a4a38", PAPER); if (rest !== null) { c.strokeStyle = STEEL; c.lineWidth = 8; line(c, -96, -250, -100, -280 - rest); c.lineWidth = 6; box(c, -128, -372 - rest, 56, 96, 20, "#6b5a44", PAPER); } c.lineCap = "round"; c.strokeStyle = col; c.lineWidth = 74; line(c, 0, -30, -22, -190); c.lineWidth = 52; line(c, 10, -20, 170, -14); line(c, 170, -14, 200, 130); c.lineWidth = 34; line(c, -10, -180, 90, -90); c.strokeStyle = PAPER; c.lineWidth = 24; line(c, -22, -220, -18 - hx * 50, -262 + hx * 14); circle(c, -14 - hx * 92, -308 + hx * 40, 48, PAPER); c.restore(); };
  function s1(c, u) { sit(c, 480, 920, 1.55, 0, 0); pop(c, 830, 470, seg(u, 0.6, 1.1), () => { path(c, "M -120 -50 Q 0 -80 120 -50 Q 150 0 120 50 Q 0 80 -120 50 Q -150 0 -120 -50 Z", CREAM, INK); label(c, "베개?", 0, 2, 68, INK, 900); }); fade(c, seg(u, 2.2, 2.6), () => { c.strokeStyle = RED; c.lineWidth = 18; line(c, 710, 400, 950, 540); line(c, 950, 400, 710, 540); }); }
  function s2(c, u) { const t = u % 2.8, hit = seg(t, 0.8, 1.05), k = outCubic(hit) * (1 - seg(t, 1.5, 2.2)); sit(c, 520 + k * 90, 960, 1.42, k, null); path(c, `M ${60 + hit * 90} 760 L ${190 + hit * 90} 760 L ${190 + hit * 90} 700 L ${300 + hit * 90} 800 L ${190 + hit * 90} 900 L ${190 + hit * 90} 840 L ${60 + hit * 90} 840 Z`, RED, PAPER); label(c, k > 0.3 ? "쿵!" : "뒤에서…", 540, 350, k > 0.3 ? 140 : 84, k > 0.3 ? RED : DIM, 900); if (k > 0.5) { c.lineWidth = 9; circle(c, 480 + k * 60, 585, 84, null, AMBER); } }
  function s3(c, u) { const j = Math.sin(u * 22) * 6 * (u % 2 < 0.8 ? 1 : 0); c.save(); c.translate(400 + j, 990); c.lineWidth = 7; box(c, -330, -150, 480, 90, 40, "#3a332a", PAPER); box(c, 90, -300, 180, 240, 10, "#6b2f3a", PAPER); box(c, 124, -270, 112, 90, 6, INK, PAPER); path(c, "M -270 -150 L -286 -270 L -196 -270 L -212 -150 Z", "#3a332a", PAPER); [-250, -110, 30, 190].forEach((w) => spoke(c, w, -46, 50, u * 3, STEEL, 7, 8)); c.restore(); for (let i = 0; i < 4; i++) { const p = (u * 0.4 + i / 4) % 1; c.save(); c.globalAlpha *= (1 - p) * 0.5; circle(c, 160 - p * 90, 690 - p * 190, 26 + p * 60, DIM); c.restore(); } c.strokeStyle = STEEL; c.lineWidth = 10; line(c, 0, 1042, 1080, 1042); person(c, 860, 1036, 1.5, STEEL, -2.4); c.lineWidth = 8; circle(c, 860, 740, 66, null, RED); bubble(c, "목이 아파요", 830, 520, 56, seg(u, 0.8, 1.2)); label(c, "19세기", 300, 400, 120, PAPER, 900, "center", SERIF); }
  function s4(c, u) { patent(c, 540, 670, seg(u, 0.2, 0.7), "1921년", "머리 받침", () => { c.save(); c.scale(0.55, 0.55); c.translate(0, 130); sit(c, 0, 0, 1, 0, 0, "#6b5d48"); c.restore(); }); label(c, "벤저민 카츠", 540, 1125, 76, AMBER, 900); }
  function s5(c, u) { car(c, "fifties", 540, 760, 1.5, { ang: u * 4, col: "#2f5a5a" }); road(c, 760, u, 300); for (let i = 0; i < 2; i++) sit(c, 290 + i * 440, 1060, 0.58, 0, null, [BLUE, MINT][i]); label(c, "1950년대", 540, 340, 110, PAPER, 900, "center", SERIF); fade(c, seg(u, 2, 2.5), () => { c.lineWidth = 7; [240, 680].forEach((x) => { c.save(); c.setLineDash([12, 10]); circle(c, x + 2, 860, 42, null, RED); c.restore(); }); }); }
  function s6(c, u) { sit(c, 380, 930, 1.5, 0, 200 * (1 - outCubic(seg(u, 0.8, 1.8)))); label(c, "+ 추가 요금", 760, 440, 84, AMBER, 900); for (let i = 0; i < 5; i++) fade(c, seg(u, 1 + i * 0.3, 1.2 + i * 0.3), () => coin(c, 800, 980 - i * 62, 60)); }
  function s7(c, u) { bigYear(c, "1969", 430, seg(u, 0.1, 0.6)); sit(c, 300, 960, 1.05, 0, 0); sit(c, 740, 960, 1.05, 0, 0, MINT); stamp(c, "꼭 달 것", 520, 545, 70, RED, seg(u, 1.6, 2)); ground(c, 1096); }
  function s8(c, u) { const k = outCubic(seg(u, 0.4, 1.8)); [["붙박이", 300, 17, MINT], ["조절식", 780, 10, AMBER]].forEach(([n, x, v, col]) => { const h = v * 28 * k; c.lineWidth = 6; box(c, x - 110, 980 - h, 220, h + 1, 10, col, PAPER); label(c, `${Math.round(v * k)}%`, x, 930 - h, 88, col, 900); label(c, n, x, 1046, 62, PAPER, 900); }); ground(c, 980); label(c, "줄어든 다침", 540, 340, 78, PAPER, 900); pop(c, 780, 500, seg(u, 2.6, 3), () => label(c, "왜지?", 0, 0, 92, RED, 900)); }
  function s9(c, u) { sit(c, 320, 950, 1.3, 0, -74); label(c, "목 뒤", 330, 1100, 62, RED, 900); c.save(); c.translate(780, 640); c.lineWidth = 14; c.lineCap = "round"; c.strokeStyle = RED; line(c, -90, -90, 90, 90); line(c, 90, -90, -90, 90); c.restore(); label(c, "소용없음", 780, 820, 76, RED, 900); label(c, "안 맞춘 높이", 540, 340, 78, PAPER, 900); }
  function sEnd(c, u) { memory(c, u, s4, "1921"); const k = inOutCubic(seg(u, 1, 2.4)); sit(c, 440, 1060, 0.82, 0, lerp(-90, -16, k)); c.save(); c.setLineDash([16, 12]); c.strokeStyle = AMBER; c.lineWidth = 7; line(c, 270, 768, 690, 768); c.restore(); label(c, "머리 꼭대기", 850, 768, 54, AMBER, 900); if (k > 0.9) label(c, "딱 좋아요", 850, 900, 64, MINT, 900); }
  function s11(c, u) { const on = u % 1.6 > 0.7; rear(c, 540, 1010, 2.0, { col: "#4a5a66", brake: on, top: on ? 2 : 1 }); ground(c, 1016); label(c, on ? "반짝" : "꾹", 540, 335, 84, on ? RED : DIM, 900); }
  make(36, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, sEnd, s11]);
})();
