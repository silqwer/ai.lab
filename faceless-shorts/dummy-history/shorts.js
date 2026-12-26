// 부품으로 보는 자동차사 EP.39 · 사람 대신 앉은 인형 (충돌 실험 인형)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, outCubic, inOutCubic, label } = window.Kit;
  const { path, circle, line, box, fade, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, make, year, memory, pop, stamp, bubble, plane, seated, ground, gauge } = window.Props;

  const C = "영문 위키백과 Crash test dummy", S = "영문 위키백과 John Stapp";
  const ROWS = [
    // 기: 인형이 앉기 전
    ["새 차가 벽에 쾅. 안에 앉은 건 **인형**이죠. 그런데 인형이 없던 땐 누가 앉았을까요?", C],
    ["1950년대까지도 자동차 회사들은 **사고가 나면 어쩔 수 없다**고 했어요.", `${C}. "vehicle accidents simply could not be made survivable"`],
    // 승: 제 몸으로 확인한 사람들
    ["정말 그럴까? 1954년, 군인 의사 **존 스탭**이 직접 로켓 썰매에 앉습니다.", S],
    ["시속 1,000km까지 올렸다가 **1.4초** 만에 섰어요. 크게 다쳤지만, 살아 나왔습니다.", `${S}, ${C}. 1954년 12월 10일, 시속 1,017km`],
    ["웨인 주립대의 **로런스 패트릭** 교수는 썰매를 400번 넘게 탔고요. 몸으로 숫자를 모은 거죠.", C],
    // 전: 사람의 한계
    ["하지만 사람은 **한계**가 있었죠. 정말 위험한 속도는 못 재니까요.", C],
    ["마침 비행기 쪽에 **인형**이 있었어요. 1949년 탈출 의자를 시험하던 시에라 샘입니다.", `${C}. 새뮤얼 올더슨이 만들었다`],
    ["그걸 자동차에 맞게 다듬고 또 다듬어, 1976년 **하이브리드 3**이 나옵니다.", `${C}. GM이 개발`],
    ["그런데 빠진 게 있었어요. 기준이 **보통 키 남자**였거든요. 175cm에 77kg.", C],
    // 결: 가족이 된 인형
    ["그래서 여자, 아이, 노인 인형이 하나씩 생겨요. **모두가** 안전해야 안전한 차니까요.", `${C}. 작은 체격의 여성 인형은 2003년 미국 충돌 시험에 들어갔다`],
    ["인형이 대신 부딪힌 만큼 차는 안전해졌어요. 그 앞엔 **제 몸을 내준** 사람들이 있었고요.", "앞 장면의 정리"],
    ["인형도 매번 매는 게 **안전벨트**죠. 느슨하다면, 벨트도 내 차에 맞는 걸로요.", "파츠핏 공식 문구"],
  ];
  const mark = (c, x, y, r) => { for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2); c.closePath(); c.fillStyle = i % 2 ? INK : "#f2c53a"; c.fill(); } c.lineWidth = 3; circle(c, x, y, r, null, INK); };
  const DUM = "#d9a05a";
  const dummy = (c, x, y, s, arm = 1.25, col = DUM) => { person(c, x, y, s, col, arm); circle(c, x, y - 226 * s, 27 * s, col, INK); mark(c, x + 9 * s, y - 228 * s, 11 * s); mark(c, x, y - 140 * s, 14 * s); };
  const seatDummy = (c, x, y, s, belt = 1, lean = 0) => { seated(c, x, y, s, DUM, belt, lean); c.save(); c.translate(x, y); c.scale(s, s); c.rotate(lean); mark(c, 6, -236, 16); c.restore(); };
  const sled = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; box(c, -330, -70, 600, 50, 10, STEEL, PAPER); path(c, "M -330 -80 L -330 -170 L -210 -170 L -180 -125 L -210 -80 Z", "#8a3524", PAPER); path(c, `M -334 -156 L ${-520 - Math.sin(u * 40) * 40} -125 L -334 -94 Z`, AMBER); seated(c, 40, -110, 0.95, BLUE, 1, 0); for (const w of [-250, 200]) box(c, w - 40, -22, 80, 24, 6, DARK, PAPER); c.restore(); };
  function s1(c, u) { const t = u % 3.6, k = seg(t, 0.4, 1.2), hit = t > 1.2; const x = lerp(-300, 560, k * k); c.lineWidth = 8; box(c, 860, 440, 130, 590, 8, STEEL, PAPER); for (let i = 0; i < 5; i++) { c.strokeStyle = INK; line(c, 864, 540 + i * 110, 986, 540 + i * 110); } car(c, "sedan", x, 1030, 1.15, { ang: x / 60, col: "#4a5a66" }); ground(c, 1030); if (hit) { label(c, "쾅!", 420, 400, 170, RED, 900); } pop(c, 430, 600, seg(u, 2, 2.5), () => { mark(c, 0, 0, 74); }); }
  function s2(c, u) { car(c, "fifties", 540, 1010, 1.7, { col: "#4a5a66" }); ground(c, 1010); bubble(c, "부딪히면 할 수 없죠", 540, 500, 66, seg(u, 0.5, 1)); label(c, "1950년대", 540, 350, 96, DIM, 900, "center", SERIF); }
  function s3(c, u) { sled(c, 640, 1040, 1.1, u); ground(c, 1040); label(c, "1954", 540, 370, 160, PAPER, 900, "center", SERIF); fade(c, seg(u, 1, 1.5), () => label(c, "군인 의사 존 스탭", 540, 500, 66, AMBER, 900)); }
  function s4(c, u) { const t = Math.min(u, 5), go = seg(t, 0, 2.6), stop = seg(t, 2.6, 4), v = u < 2.6 ? go : 1 - stop; for (let i = 0; i < 14; i++) { const x = 1080 - ((i * 170 + u * 900 * v) % 1300); c.strokeStyle = DIM; c.lineWidth = 6; if (v > 0.05) line(c, x, 640 + (i % 5) * 70, x + 150 * v, 640 + (i % 5) * 70); } sled(c, 600 + stop * 60, 1000, 1.15, v > 0.1 && u < 2.6 ? u : 0); ground(c, 1000); label(c, `시속 ${Math.round(v * 1017).toLocaleString("ko-KR")}km`, 540, 345, 104, u < 2.6 ? AMBER : RED, 900); if (u > 2.6) label(c, `${(stop * 1.4).toFixed(1)}초`, 540, 460, 84, PAPER, 900); }
  function s5(c, u) { const n = Math.round(outCubic(seg(u, 0.4, 4)) * 400); person(c, 250, 1040, 1.9, MINT, -0.5); ground(c, 1040); label(c, `${n}번 넘게`, 720, 420, 130, AMBER, 900); for (let i = 0; i < Math.floor(n / 10); i++) { c.strokeStyle = PAPER; c.lineWidth = 7; const g = Math.floor(i / 5), x = 500 + (g % 4) * 130, y = 560 + Math.floor(g / 4) * 160; if (i % 5 < 4) line(c, x + (i % 5) * 22, y, x + (i % 5) * 22, y + 90); else line(c, x - 14, y + 74, x + 80, y + 14); } label(c, "패트릭 교수", 250, 1100, 50, PAPER, 900); }
  function s6(c, u) { gauge(c, 540, 700, 290, 0.35 + 0.65 * inOutCubic(seg(u, 0.6, 3)), ["느림", "빠름"]); stamp(c, "여기부턴 못 탄다", 540, 1080, 76, RED, seg(u, 3, 3.4)); label(c, "사람의 한계", 540, 340, 84, PAPER, 900); }
  function s7(c, u) { label(c, "1949", 280, 400, 150, PAPER, 900, "center", SERIF); plane(c, 380, 960, 1.05, 0, "#4a5a66"); const k = outCubic(seg(u % 4.2, 0.8, 2.2)), y = lerp(860, 480, k), x = lerp(440, 730, k); c.save(); c.translate(x, y); c.rotate(k * 0.3); seatDummy(c, 0, 0, 0.8); c.restore(); if (k > 0.05 && k < 0.98) for (let i = 0; i < 4; i++) circle(c, x - 20 - i * 26, y + 80 + i * 36, 22 - i * 4, i % 2 ? AMBER : RED); fade(c, seg(u, 1.6, 2), () => label(c, "시에라 샘", 850, 760, 66, AMBER, 900)); }
  function s8(c, u) { year(c, 1976); dummy(c, 540, 1080, 2.2, 1.25); ground(c, 1080); [["목", 250, 640], ["가슴", 830, 730], ["무릎", 250, 940]].forEach(([s, x, y], i) => fade(c, seg(u, 1 + i * 0.7, 1.4 + i * 0.7), () => { label(c, s, x, y, 60, AMBER, 900); c.lineWidth = 6; const d = x < 540 ? 1 : -1; c.save(); c.strokeStyle = AMBER; line(c, x + d * 80, y, 540 - d * 60, y); c.restore(); })); }
  function s9(c, u) { dummy(c, 330, 1060, 2.3, 1.25); c.strokeStyle = DIM; c.lineWidth = 7; line(c, 560, 1060, 560, 490); for (let i = 0; i < 8; i++) line(c, 540, 1060 - i * 81, 580, 1060 - i * 81); ground(c, 1060); label(c, "175cm", 800, 620, 120, AMBER, 900); label(c, "77kg", 800, 770, 120, AMBER, 900); fade(c, seg(u, 2.6, 3), () => label(c, "나는요?", 800, 930, 76, RED, 900)); }
  function s10(c, u) { [[190, 1.85, DUM], [400, 1.6, "#c98aa0"], [590, 1.2, "#8fbf9f"], [740, 0.9, "#9fb8d8"], [910, 1.65, "#b0a898"]].forEach(([x, s, col], i) => fade(c, seg(u, 0.2 + i * 0.5, 0.6 + i * 0.5), () => dummy(c, x, 1040, s, 1.3, col))); ground(c, 1040); label(c, "모두가 안전해야", 540, 380, 92, AMBER, 900); }
  function sEnd(c, u) { memory(c, u, s3, "1954"); seatDummy(c, 360, 1000, 1.0); c.lineWidth = 8; c.save(); c.translate(790, 900); path(c, "M 0 -140 L 120 -96 Q 124 60 0 140 Q -124 60 -120 -96 Z", "#3f5a4a", PAPER); c.strokeStyle = MINT; c.lineWidth = 20; c.lineCap = "round"; const k = seg(u, 1, 1.8); if (k > 0) { line(c, -50, 0, -10, 44); if (k > 0.5) line(c, -10, 44, 60, -46); } c.restore(); }
  function s12(c, u) { seatDummy(c, 460, 930, 1.75, 1); label(c, "찰칵", 830, 640, 110, AMBER, 900); label(c, "안전벨트", 540, 340, 84, PAPER, 900); }
  make(39, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
