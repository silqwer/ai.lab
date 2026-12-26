// 부품으로 보는 자동차사 EP.40 · 검은색뿐이던 자동차 (자동차 페인트)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, seg, label } = window.Kit;
  const { TAU, path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, CREAM, make, year, memory, pop, stamp, arrow, bubble, ground, topcar } = window.Props;

  const F = "영문 위키백과 Ford Model T", I = "Invention & Technology 잡지, 자동차 색의 역사";
  const ROWS = [
    // 기: 유명한 말
    ["**검은색이기만 하면** 어떤 색이든 고르세요. 자동차 왕 헨리 포드의 유명한 말이죠.", `${F}. 포드 자서전에 1909년에 한 말로 적혀 있다`],
    ["그런데 정작 처음 나온 모델 T는 **빨강, 파랑, 초록, 회색**이었어요. 검은색만 없었죠.", `${F}. 1908~1913년`],
    // 승: 까매진 까닭
    ["문제는 시간이었습니다. 그땐 칠하고 말리는 데 **몇 주**가 걸렸거든요.", `${I}. 바니시 칠`],
    ["차는 쏟아지는데 칠이 안 말라요. 포드는 1914년부터 **검은색 하나로** 몰아 버립니다.", F],
    ["검은 물감이 **싸고 오래갔거든요**. 빨리 말라서라는 말도 있지만, 그건 아직 말이 갈려요.", `${F}는 더 빨리 말랐다는 증거가 없다고 적고, ${I}는 빨리 말랐다고 적는다`],
    ["그렇게 십 년 넘게 길은 **까맣게** 물들었어요. 미국 차의 절반이 모델 T였으니까요.", `${F}. 1918년 무렵 미국 차의 절반. 검은색만 판 때는 1914~1925년`],
    // 전: 폭약 공장에서 온 페인트
    ["답은 엉뚱한 데서 나옵니다. **폭약과 비슷한 원료**로 만든 페인트, 듀코였어요.", `${I}. 나이트로셀룰로스. 듀폰과 GM이 함께 다듬었다`],
    ["몇 주 걸리던 칠이 **며칠**로 줄어요. 색도 선명하고, 뿌리기만 하면 됐습니다.", `${I}. "cut painting time from weeks to days"`],
    ["1924년형 **오클랜드**가 파란 옷을 입고 나와요. 이름도 진짜 파랑, 트루 블루였죠.", `${I}. GM의 1924년형 오클랜드`],
    // 결: 색을 고르는 시대
    ["손님들은 이제 **색을 보고** 차를 골랐고, 버티던 포드도 결국 검은색만 팔기를 그만둡니다.", `${F}, ${I}. 검은색만 판 때는 1925년까지`],
    ["요즘 주차장엔 다시 **흰색, 검은색, 회색**이 많죠. 이번엔 우리가 고른 색이에요.", "일반 상식"],
    ["긁힌 자국엔 **색 번호**를 확인하세요. 붓펜 페인트도 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const BLK = "#26221e", COL = ["#a33d28", "#2f4f7a", "#3f6a4a", "#8a8a84"];
  const drip = (c, x, y, w, h, col, u) => { c.save(); c.fillStyle = col; c.fillRect(x, y, w, h); for (let i = 0; i < w / 60; i++) { const l = 40 + ((i * 37) % 70) + Math.sin(u + i) * 8; c.beginPath(); c.roundRect(x + 8 + i * 60, y + h - 10, 40, l, 20); c.fill(); } c.restore(); };
  const gun = (c, x, y, s, u, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -10, -34, 190, 58, 14, STEEL, PAPER); path(c, "M 110 20 L 176 20 L 196 160 L 136 160 Z", DARK, PAPER); box(c, 10, -130, 100, 100, 16, col, PAPER); box(c, -34, -20, 26, 30, 5, PAPER); for (let i = 0; i < 26; i++) { const p = (u * 1.6 + i / 26) % 1; c.save(); c.globalAlpha *= 1 - p; circle(c, -40 - p * 230, -5 + ((i * 29) % 41 - 20) * p * 4.4, 8 + p * 9, col); c.restore(); } c.restore(); };
  function s1(c, u) { person(c, 230, 1050, 1.9, "#5a4f44", -0.5); path(c, "M 180 580 L 280 580 L 280 566 L 262 566 L 262 510 L 198 510 L 198 566 L 180 566 Z", "#5a4f44", PAPER); car(c, "old", 720, 1050, 1.15, { col: BLK }); ground(c, 1050); bubble(c, "어떤 색이든 됩니다", 560, 400, 66, seg(u, 0.4, 0.8), { tx: -260, ty: 90 }); fade(c, seg(u, 1.8, 2.2), () => label(c, "검은색이면요", 700, 560, 80, AMBER, 900)); }
  function s2(c, u) { COL.forEach((col, i) => fade(c, seg(u, 0.2 + i * 0.5, 0.6 + i * 0.5), () => { const x = 290 + (i % 2) * 500, y = 690 + Math.floor(i / 2) * 340; car(c, "old", x, y, 0.84, { col }); label(c, ["빨강", "파랑", "초록", "회색"][i], x, y + 48, 50, i === 3 ? PAPER : ["#e0755a", "#7fa6d8", "#8fbf9f"][i], 900); })); label(c, "1908", 540, 360, 140, PAPER, 900, "center", SERIF); }
  function s3(c, u) { car(c, "old", 540, 960, 1.5, { col: "#a33d28" }); ground(c, 960); const d = Math.min(30, 1 + Math.floor(seg(u, 0.4, 4) * 30)); c.lineWidth = 6; box(c, 390, 300, 300, 250, 18, CREAM, INK); box(c, 390, 300, 300, 64, 18, RED, INK); label(c, "말리는 중", 540, 334, 40, PAPER, 900); label(c, `${d}일`, 540, 462, 110, INK, 900); for (let i = 0; i < 3; i++) { const p = (u * 0.7 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - p; path(c, `M ${370 + i * 160} ${850 + p * 130} q -16 26 0 38 q 16 -12 0 -38 Z`, "#e0573a"); c.restore(); } label(c, "아직도 축축", 540, 1080, 70, AMBER, 900); }
  function s4(c, u) { const k = seg(u, 1.6, 3.4); COL.concat(COL.slice(0, 2)).forEach((col, i) => { const x = 210 + (i % 3) * 330, y = 700 + Math.floor(i / 3) * 280; car(c, "old", x, y, 0.55, { col: k * 6 > i ? BLK : col }); }); year(c, 1914); label(c, "하나로 통일", 540, 1080, 72, AMBER, 900); }
  function s5(c, u) { c.lineWidth = 8; box(c, 330, 560, 420, 430, 20, STEEL, PAPER); c.beginPath(); c.ellipse(540, 560, 210, 56, 0, 0, TAU); c.fillStyle = "#0a0806"; c.fill(); c.strokeStyle = PAPER; c.stroke(); drip(c, 336, 560, 408, 60, "#0a0806", u); label(c, "검정", 540, 830, 110, INK, 900); stamp(c, "싸다", 210, 470, 84, AMBER, seg(u, 0.8, 1.2)); stamp(c, "오래간다", 830, 440, 80, AMBER, seg(u, 1.6, 2)); stamp(c, "빨리 마른다?", 540, 1080, 66, DIM, seg(u, 3, 3.4), 0.03); }
  function s6(c, u) { for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = (((i * 300 + (r % 2 ? 1 : -1) * u * 90 + r * 70) % 1500) + 1500) % 1500 - 210; car(c, "old", x, 580 + r * 165, 0.45, { col: BLK, ang: u * 3 }); } label(c, "1918", 300, 360, 130, PAPER, 900, "center", SERIF); label(c, "둘 중 하나", 730, 365, 90, AMBER, 900); }
  function s7(c, u) { c.lineWidth = 7; c.save(); c.translate(270, 740); for (let i = 0; i < 3; i++) box(c, -130 + i * 90, -150, 80, 300, 14, "#a33d28", PAPER); box(c, -140, -30, 280, 60, 6, INK, PAPER); label(c, "폭약", 0, 2, 50, AMBER, 900); c.strokeStyle = PAPER; c.lineWidth = 8; path(c, "M -5 -150 Q 10 -230 70 -240", null, PAPER); circle(c, 74, -242, 12 + Math.sin(u * 20) * 5, AMBER); c.restore(); arrow(c, 460, 740, 590, 740, AMBER, 16); pop(c, 800, 740, seg(u, 1.4, 1.9), () => { c.lineWidth = 7; box(c, -130, -160, 260, 320, 18, "#2f4f7a", PAPER); box(c, -130, -50, 260, 110, 4, CREAM, INK); label(c, "DUCO", 0, 6, 84, INK, 900); box(c, -100, -196, 200, 40, 8, STEEL, PAPER); }); label(c, "원료가 비슷하다", 540, 400, 82, PAPER, 900); }
  function s8(c, u) { const k = seg(u, 0.4, 3.6); c.save(); car(c, "old", 440, 1000, 1.45, { col: "#8a8a84" }); c.beginPath(); c.rect(860 - k * 880, 400, 1100, 700); c.clip(); car(c, "old", 440, 1000, 1.45, { col: "#2f5fa0" }); c.restore(); ground(c, 1000); gun(c, Math.max(300, 940 - k * 880), 580, 0.85, u, "#4f86cc"); label(c, "몇 주", 320, 390, 96, DIM, 900); arrow(c, 460, 390, 580, 390, AMBER, 14); label(c, "며칠", 740, 390, 120, AMBER, 900); }
  function s9(c, u) { year(c, 1924, PAPER, 350); car(c, "old", 540, 1030, 1.75, { ang: u * 5, col: "#2f5fa0" }); road(c, 1030, u, 320); label(c, "TRUE BLUE", 540, 485, 80, "#7fa6d8", 900, "center", SERIF); }
  function s10(c, u) { ["#a33d28", "#2f5fa0", "#3f6a4a", "#c9983a", "#6b4a7a", "#d8c9a4"].forEach((col, i) => fade(c, seg(u, 0.2 + i * 0.3, 0.5 + i * 0.3), () => { c.lineWidth = 6; box(c, 110 + i * 146, 420, 130, 190, 10, col, PAPER); })); const n = Math.floor(u * 1.2) % 6; car(c, "old", 400, 1040, 1.15, { col: ["#a33d28", "#2f5fa0", "#3f6a4a", "#c9983a", "#6b4a7a", "#d8c9a4"][n] }); person(c, 860, 1040, 1.6, MINT, 2.9); ground(c, 1040); arrow(c, 175 + n * 146, 690, 175 + n * 146, 630, AMBER, 12); label(c, "이 색으로요!", 760, 330, 74, AMBER, 900); }
  function sEnd(c, u) { memory(c, u, s2, "1908"); [["#e8e2d4", 200], [BLK, 420], ["#8a8a84", 640], ["#e8e2d4", 860]].forEach(([col, x], i) => topcar(c, x, 930, 1.3, 0, col)); c.strokeStyle = PAPER; c.lineWidth = 7; [90, 310, 530, 750, 970].forEach((x) => line(c, x, 780, x, 1080)); }
  function s12(c, u) { c.lineWidth = 8; box(c, 100, 760, 880, 260, 30, "#2f5fa0", PAPER); const k = seg(u, 0.8, 3.4); c.save(); c.lineCap = "round"; c.strokeStyle = PAPER; c.lineWidth = 12; path(c, "M 270 850 L 450 890 L 620 870 L 800 910", null, PAPER); c.beginPath(); c.rect(0, 760, 270 + k * 540, 260); c.clip(); c.lineWidth = 22; path(c, "M 270 850 L 450 890 L 620 870 L 800 910", null, "#2f5fa0"); c.restore(); c.save(); c.translate(270 + k * 530, 860 + k * 40); c.rotate(0.5); c.lineWidth = 6; box(c, -28, -330, 56, 260, 14, "#2f5fa0", PAPER); path(c, "M -18 -70 L 18 -70 L 0 0 Z", CREAM, INK); c.restore(); c.lineWidth = 6; box(c, 130, 330, 350, 150, 14, CREAM, INK); label(c, "색 번호", 305, 370, 44, "#6b5d48", 900); label(c, "UB7", 305, 432, 70, INK, 900); }
  make(40, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
