// 부품으로 보는 자동차사 EP.34 · 돌려도 시동이 안 걸리던 열쇠 (자동차 열쇠)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, lerp, seg, outCubic, inOutCubic, drawPart, bigYear, label } = window.Kit;
  const { path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, make, year, memory, stamp, arrow, spoke, ground } = window.Props;

  const K0 = "영문 위키백과 Car key", R = "영문 위키백과 Remote keyless system";
  const ROWS = [
    // 기: 열쇠 없던 차
    ["첫 자동차엔 **열쇠가 없었습니다**. 잠글 문조차 없었거든요.", `${K0}. "Very early automobiles had no doors"`],
    // 승: 하나씩 생긴 열쇠
    ["1900년대에 문이 생기고, 곧 **문 열쇠**가 나와요. 그래도 시동은 손으로 돌려야 했죠.", `${K0}. 1904년 문, 1908년 뷰익 모델 10의 문 열쇠`],
    ["1910년엔 엔진 열쇠도 나와요. 그런데 돌려도 **시동은 안 걸렸습니다**. 전기만 막았죠.", K0],
    ["시동은 여전히 크랭크, 나중엔 **단추**를 눌러 걸었어요. 열쇠 따로, 단추 따로였죠.", `${K0}. 1920년대`],
    // 전: 단추의 문제
    ["여기서 문제가 생깁니다. 기어가 걸린 차에서 **아이가** 단추를 누르면 차가 움직였어요.", `${K0}. 1949년 4월 파퓰러 메카닉스 기사`],
    ["1949년 크라이슬러가 둘을 합칩니다. 열쇠를 **끝까지 돌려야** 시동이 걸리게요.", K0],
    ["찰칵, 부르릉. 우리가 아는 그 손맛은 **이때** 생긴 거예요.", K0],
    // 결: 다시 사라지는 열쇠
    ["1982년엔 멀리서 단추로 문을 여는 차가 나와요. 르노 **푸에고**였습니다.", `${R}. 1981년 폴 리프시츠의 특허`],
    ["그다음 열쇠는 **암호**를 품어요. 모양이 똑같아도 암호가 다르면 시동이 안 걸리죠.", `${K0}. 트랜스폰더 열쇠`],
    ["이제 열쇠는 주머니에 있고, 시동은 **다시 단추**예요. 백 년 만에 돌아온 셈이죠.", "앞 장면의 정리"],
    ["열쇠가 말을 안 들으면 **건전지**부터 갈아 보세요. 크기까지, 내 차에 맞는 걸로요.", "일반 상식과 파츠핏 공식 문구"],
  ];
  const key = (c, x, y, s, rot = 0, col = AMBER) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineWidth = 6; path(c, "M 60 -20 L 260 -20 L 284 4 L 260 24 L 236 24 L 222 42 L 206 24 L 184 24 L 170 40 L 152 24 L 60 24 Z", col, INK); circle(c, 0, 0, 78, col, INK); circle(c, -24, 0, 22, INK); c.restore(); };
  const fob = (c, x, y, s, on = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 6; box(c, -80, -130, 160, 260, 60, DARK, PAPER); [-60, 10].forEach((yy, i) => { circle(c, 0, yy, 30, i === on ? AMBER : STEEL, PAPER); }); box(c, -30, 64, 60, 30, 10, STEEL, PAPER); c.restore(); };
  const sw = (c, x, y, r, a, marks = 1) => { c.lineWidth = 8; circle(c, x, y, r * 1.35, DARK, PAPER); circle(c, x, y, r, STEEL, PAPER); c.save(); c.translate(x, y); c.rotate(a); box(c, -12, -r * 0.7, 24, r * 1.4, 8, INK); box(c, -26, -r * 1.05, 52, r * 2.1, 20, AMBER, INK); c.restore(); if (marks) [["끔", -0.8], ["켬", 0], ["시동", 0.8]].forEach(([s, m]) => label(c, s, x + Math.sin(m) * r * 1.85, y - Math.cos(m) * r * 1.75, r * 0.36, Math.abs(a - m) < 0.2 ? AMBER : DIM, 900)); };
  function s1(c, u) { const x = 540; spoke(c, x - 200, 940, 110, u * 2, PAPER, 12, 8); spoke(c, x + 220, 940, 110, u * 2, PAPER, 12, 8); c.lineWidth = 7; box(c, x - 300, 780, 620, 60, 14, "#6b2f3a", PAPER); box(c, x - 230, 640, 230, 140, 30, "#6b2f3a", PAPER); person(c, x - 60, 830, 1.15, BLUE, 0.2); c.strokeStyle = PAPER; c.lineWidth = 10; line(c, x + 140, 780, x + 60, 640); road(c, 1050, u, 260); key(c, 420, 400, 0.85); fade(c, seg(u, 1, 1.5), () => { c.strokeStyle = RED; c.lineWidth = 18; line(c, 380, 300, 640, 500); line(c, 640, 300, 380, 500); }); }
  function s2(c, u) { car(c, "old", 560, 960, 1.6, { col: "#6b2f3a", bare: 0 }); ground(c, 960); key(c, lerp(-200, 300, outCubic(seg(u, 0.6, 1.6))), 480, 0.95); label(c, "문 열쇠", 760, 480, 84, AMBER, 900); const a = u * 7; c.save(); c.translate(990, 860); c.strokeStyle = STEEL; c.lineWidth = 16; line(c, 0, 0, Math.cos(a) * 60, Math.sin(a) * 60); circle(c, Math.cos(a) * 60, Math.sin(a) * 60, 18, AMBER); c.restore(); label(c, "시동은 손으로", 700, 1060, 62, PAPER, 900); }
  function s3(c, u) { year(c, 1910); const a = inOutCubic(seg(u % 3.4, 0.4, 1.2)) * 0.8 - 0.8; sw(c, 330, 780, 130, a, 0); const on = a > -0.15; c.strokeStyle = on ? AMBER : DIM; c.lineWidth = 10; c.beginPath(); c.moveTo(510, 780); c.lineTo(620, 780); c.lineTo(620, 640); c.lineTo(700, 640); c.stroke(); circle(c, 780, 640, 70, on ? "#f7d78a" : DARK, PAPER); label(c, "전기", 920, 640, 60, on ? AMBER : DIM, 900); drawPart(c, 0, 790, 930, 90, 0, STEEL); label(c, "엔진은 조용", 790, 1070, 56, RED, 900); }
  function s4(c, u) { sw(c, 300, 720, 120, 0, 0); label(c, "열쇠 따로", 300, 960, 66, PAPER, 900); const p = u % 1.8 > 1.1; circle(c, 780, 720, 160, DARK, PAPER); circle(c, 780, 720, p ? 96 : 110, RED, PAPER); label(c, "START", 780, 720, 50, PAPER, 900); label(c, "단추 따로", 780, 960, 66, PAPER, 900); if (p) label(c, "부릉", 780, 460, 90, AMBER, 900); label(c, "+", 545, 720, 110, AMBER, 900); }
  function s5(c, u) { const g = seg(u, 2.2, 4.4), x = 430 + g * 330; car(c, "fifties", x, 1020, 1.55, { ang: g * 7, col: "#2f5a5a" }); circle(c, x + 26, 790, 20, PAPER); road(c, 1020, 0, 0); const p = u > 1.4; circle(c, 250, 520, 110, DARK, PAPER); circle(c, 250, 520, p ? 60 : 72, RED, PAPER); c.save(); c.translate(p ? 270 : 330, p ? 540 : 610); c.rotate(-0.6); c.lineCap = "round"; c.strokeStyle = "#d9b48a"; c.lineWidth = 26; line(c, 0, 0, 0, 70); circle(c, 10, 96, 40, "#d9b48a"); c.restore(); if (u > 2.2) label(c, "어, 어!", 740, 480, 110, RED, 900); else label(c, "이건 뭐지?", 700, 480, 84, PAPER, 900); }
  function s6(c, u) { year(c, 1949); const a = lerp(-0.8, 0.8, inOutCubic(seg(u, 0.8, 2.6))); sw(c, 540, 850, 150, a); if (a > 0.6) for (let i = 0; i < 5; i++) { c.save(); c.translate(540, 850); c.rotate(0.1 + i * 0.74); c.strokeStyle = AMBER; c.lineWidth = 10; line(c, 226, 0, 256 + Math.sin(u * 20) * 10, 0); c.restore(); } }
  function s7(c, u) { const t = u % 2.6, on = t > 1; const j = on ? Math.sin(u * 60) * 5 : 0; car(c, "fifties", 540, 1030 + j, 1.7, { col: "#6b2f3a" }); ground(c, 1034); if (on) for (let i = 0; i < 4; i++) { const p = (u * 0.9 + i / 4) % 1; c.save(); c.globalAlpha *= (1 - p) * 0.6; circle(c, 110 - p * 90, 990 - p * 70, 16 + p * 36, DIM); c.restore(); } label(c, "찰칵", 300, 450, 120, on ? DIM : AMBER, 900); if (on) label(c, "부르릉!", 740, 450, 130, AMBER, 900); }
  function s8(c, u) { bigYear(c, "1982", 400, seg(u, 0.1, 0.6), 180); car(c, "scoupe", 640, 1030, 1.35, { col: "#2f3f5a" }); ground(c, 1030); person(c, 150, 1030, 1.5, BLUE, -0.4); fob(c, 258, 720, 0.4); for (let i = 0; i < 3; i++) { const p = (u * 0.8 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); c.strokeStyle = AMBER; c.lineWidth = 9; c.beginPath(); c.arc(270, 720, 50 + p * 260, -0.4, 0.5); c.stroke(); c.restore(); } if (u % 1.6 > 0.8) label(c, "삑!", 700, 620, 100, AMBER, 900); }
  function s9(c, u) { [["7A3F", 480, MINT, "맞음"], ["7A3E", 830, RED, "틀림"]].forEach(([code, y, col, r], i) => { key(c, 190, y, 0.95, 0, i ? STEEL : AMBER); fade(c, seg(u, 0.6 + i * 1.6, 1 + i * 1.6), () => { c.lineWidth = 6; box(c, 530, y - 66, 260, 132, 18, DARK, col); label(c, code, 660, y + 2, 76, col, 900); }); stamp(c, r, 900, y, 62, col, seg(u, 1.4 + i * 1.6, 1.8 + i * 1.6)); }); label(c, "모양은 같아도", 540, 1060, 70, PAPER, 900); }
  function sEnd(c, u) { memory(c, u, s4, "1920년대"); const p = u % 2 > 1.2; circle(c, 640, 920, 150, DARK, PAPER); circle(c, 640, 920, p ? 98 : 110, p ? AMBER : STEEL, PAPER); label(c, "START", 640, 905, 46, INK, 900); label(c, "STOP", 640, 955, 40, INK, 900); fob(c, 250, 930, 0.95, p ? 0 : 1); }
  function s11(c, u) { const k = outCubic(seg(u, 0.6, 1.6)); fob(c, lerp(540, 300, k), 720, 1.5, -1); c.lineWidth = 8; c.save(); c.globalAlpha *= k; circle(c, 760, 720, 150, "#cfd8d6", INK); circle(c, 760, 720, 122, null, "#8a8f8c"); label(c, "+", 760, 660, 80, INK, 900); label(c, "3V", 760, 760, 76, INK, 900); arrow(c, 590, 720, 460, 720, AMBER, 14); c.restore(); label(c, "뒷면 숫자를 확인", 540, 1040, 66, AMBER, 900); label(c, "열쇠 건전지", 540, 380, 84, PAPER, 900); }
  make(34, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, sEnd, s11]);
})();
