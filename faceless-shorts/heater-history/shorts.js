// 부품으로 보는 자동차사 EP.32 · 기차에서 내려온 자동차 히터 (마거릿 윌콕스와 히터)
(() => {
  "use strict";
  const { INK, PAPER, DIM, AMBER, RED, SERIF, lerp, seg, label } = window.Kit;
  const { path, circle, line, box, fade, road, car, person } = window.Shapes;
  const { BLUE, MINT, STEEL, DARK, BROWN, CREAM, make, year, memory, pop, stamp, arrow, patent, fall, seated, spoke, ground, gauge } = window.Props;

  const W = "영문 위키백과 Margaret A. Wilcox", C = "영문 위키백과 Heater core";
  const ROWS = [
    // 기: 히터 없는 겨울
    ["히터 없는 차로 **겨울**을 난다고요? 백 년 전 운전자들은 정말 그랬습니다.", `${W}. 간단한 자동차 히터는 1917년 무렵에야 나왔다`],
    ["담요를 덮고, 장갑을 끼고. 그런데 답은 이미 **기차**에서 나와 있었어요.", `${W}. 앞 문장은 그 시절 겨울 운전을 풀어 쓴 것`],
    // 승: 시카고의 추운 기차
    ["1890년대 **시카고**. 겨울 기차 안은 얼음장이었고, 난로와 등불은 불이 날까 무서웠죠.", W],
    ["이 도시에서 태어난 **마거릿 윌콕스**가 생각합니다. 버려지는 열을 쓰면 어떨까?", `${W}. 1838년 시카고 출생`],
    ["불로 물을 데우고, 그 **뜨거운 물**이 객차 바닥 양쪽을 돌게 했어요.", `${W}. 물을 두른 연소실과 바닥 옆 배관`],
    ["1893년 특허를 받습니다. 예전 발명은 남편 이름이었지만, 이번엔 **자기 이름**으로요.", `${W}. 1893년 11월 28일`],
    // 전: 온도를 못 맞추는 히터
    ["그런데 큰 흠이 있었어요. **온도를 줄일 수가 없었죠**. 몇 시간 뒤엔 땀이 뻘뻘 났습니다.", W],
    ["결국 널리 쓰이지 못했고, 윌콕스는 자동차에 히터가 달리는 걸 **못 보고** 떠납니다.", `${W}. 1912년 세상을 떠났다`],
    // 결: 되살아난 생각
    ["1929년 포드 모델 A가 **엔진 열로 데운 공기**를 안에 넣어요. 버리는 열을 쓴 거죠.", W],
    ["요즘 히터는 더 닮았습니다. 엔진을 식힌 **뜨거운 물**이 작은 열판을 돌거든요.", `${C}. 히터 코어`],
    ["기차를 데우던 생각이, 오늘 아침 여러분의 **발끝**을 녹이고 있어요.", "앞 장면의 정리"],
    ["찬 바람만 나온다면 **냉각수**부터 보세요. 냉각수도 내 차에 맞는 걸로요.", `${C}, 파츠핏 공식 문구. 냉각수가 모자라면 히터가 약해진다`],
  ];
  const wave = (c, x, y, u, col = RED, n = 3, h = 90) => { c.save(); c.lineCap = "round"; c.lineWidth = 10; for (let i = 0; i < n; i++) { const p = (u * 0.6 + i / n) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); const xx = x + (i - (n - 1) / 2) * 52, yy = y - p * h; path(c, `M ${xx} ${yy} q 22 -22 0 -44 q -22 -22 0 -44`, null, col); c.restore(); } c.restore(); };
  const train = (c, x, y, s, u, warm = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; box(c, -400, -360, 800, 290, 20, "#6b2f3a", PAPER); path(c, "M -420 -360 Q 0 -430 420 -360 Z", "#3a332a", PAPER); for (let i = 0; i < 4; i++) box(c, -350 + i * 185, -310, 145, 130, 8, warm ? "#e8b45a" : "#9fb8c4", INK); for (let i = 0; i < 4; i++) { const xx = -278 + i * 185, j = warm ? 0 : Math.sin(u * 34 + i) * 3; circle(c, xx + j, -232, 24, PAPER); path(c, `M ${xx - 38 + j} -182 Q ${xx + j} -226 ${xx + 38 + j} -182 Z`, [BLUE, MINT, STEEL, "#b07a5a"][i]); } [-280, -170, 170, 280].forEach((w) => spoke(c, w, -44, 44, u * 3, STEEL, 6, 8)); c.restore(); };
  const lady = (c, x, y, s, arm) => { c.save(); c.translate(x, y); c.scale(s, s); path(c, "M -36 -130 L 36 -130 L 74 0 L -74 0 Z", "#8a5a6a"); c.restore(); person(c, x, y, s, "#8a5a6a", arm); c.save(); c.translate(x, y - 226 * s); c.scale(s, s); path(c, "M -34 4 Q -36 -40 0 -40 Q 36 -40 34 4 Q 18 -16 0 -14 Q -18 -16 -34 4 Z", BROWN); circle(c, 0, -42, 15, BROWN); c.restore(); };
  const flame = (c, x, y, s, u) => { const f = Math.sin(u * 13) * 8; c.save(); c.translate(x, y); c.scale(s, s); path(c, `M -50 0 Q -70 -60 -20 -100 Q -10 -70 0 ${-150 - f} Q 60 -90 50 0 Z`, RED); path(c, `M -26 0 Q -34 -40 0 ${-80 + f} Q 34 -40 26 0 Z`, AMBER); c.restore(); };
  function s1(c, u) { car(c, "old", 540, 1030, 1.75, { ang: u * 5, col: "#4a5a66" }); road(c, 1030, u, 300); fall(c, u, 60, "snow", 0, 1080, 250, 1030, 5); label(c, "영하 10도", 540, 380, 120, BLUE, 900); }
  function s2(c, u) { const j = Math.sin(u * 36) * 4; seated(c, 420 + j, 930, 1.8, BLUE, 0, 0); path(c, `M ${330 + j} 800 Q ${470 + j} 760 ${640 + j} 850 L ${700 + j} 1050 Q ${540 + j} 1000 ${360 + j} 960 Z`, "#8a3524", PAPER); label(c, "담요", 520 + j, 900, 56, PAPER, 900); label(c, "덜덜", 200, 350, 84, BLUE, 900); fall(c, u, 30, "snow", 0, 1080, 250, 1080, 9); pop(c, 830, 560, seg(u, 2, 2.5), () => { circle(c, 0, 0, 150, DARK, AMBER); train(c, 0, 60, 0.3, u, 1); }); }
  function s3(c, u) { train(c, 540, 1010, 1.15, u); c.strokeStyle = STEEL; c.lineWidth = 9; line(c, 0, 1016, 1080, 1016); fall(c, u, 50, "snow", 0, 1080, 250, 1010, 3); label(c, "시카고의 겨울 기차", 540, 380, 84, PAPER, 900); }
  function s4(c, u) { lady(c, 280, 1050, 2.0, -0.9); ground(c, 1050); fade(c, seg(u, 0.4, 0.9), () => label(c, "마거릿 윌콕스", 330, 400, 70, PAPER, 900)); pop(c, 760, 690, seg(u, 1.4, 1.9), () => { circle(c, -200, 160, 15, PAPER); circle(c, -170, 120, 24, PAPER); circle(c, 0, 0, 190, DARK, PAPER); }); if (u > 1.7) { flame(c, 760, 800, 1.1, u); wave(c, 760, 640, u, AMBER, 3, 50); } fade(c, seg(u, 2.6, 3), () => label(c, "버리는 열", 760, 950, 60, AMBER, 900)); }
  function s5(c, u) { c.lineWidth = 7; box(c, 130, 430, 820, 400, 24, "#6b2f3a", PAPER); box(c, 180, 480, 720, 150, 12, "#e8b45a", INK); c.lineJoin = "round"; c.lineWidth = 40; path(c, "M 460 960 L 200 960 L 200 760 L 880 760 L 880 960 L 620 960", null, "#3a332a"); c.save(); c.setLineDash([34, 34]); c.lineDashOffset = -u * 150; c.lineWidth = 20; path(c, "M 460 960 L 200 960 L 200 760 L 880 760 L 880 960 L 620 960", null, "#ff7a50"); c.restore(); box(c, 430, 880, 220, 170, 16, STEEL, PAPER); flame(c, 540, 1035, 0.8, u); wave(c, 540, 720, u, AMBER, 7, 60); label(c, "뜨거운 물이 돈다", 540, 350, 80, AMBER, 900); }
  function s6(c, u) { patent(c, 540, 690, seg(u, 0.2, 0.7), "1893년 11월 28일", "난방 장치", () => { c.lineWidth = 7; box(c, -110, -80, 220, 160, 10, null, INK); for (let i = 0; i < 4; i++) line(c, -80 + i * 53, -80, -80 + i * 53, 80); }); stamp(c, "마거릿 A. 윌콕스", 560, 1100, 72, RED, seg(u, 2.6, 3.1)); }
  function s7(c, u) { const k = seg(u, 0.4, 4); gauge(c, 760, 640, 190, k, ["춥다", "덥다"], RED); person(c, 280, 1050, 2.1, k > 0.6 ? "#c8573a" : BLUE, 0.4 + Math.sin(u * 14) * (k > 0.6 ? 0.3 : 0)); ground(c, 1050); if (k > 0.55) for (let i = 0; i < 5; i++) { const p = (u * 0.8 + i / 5) % 1; c.save(); c.globalAlpha *= 1 - p; path(c, `M ${180 + i * 50} ${540 + p * 200} q -14 24 0 34 q 14 -10 0 -34 Z`, BLUE); c.restore(); } label(c, `${Math.round(k * 5)}시간 뒤`, 540, 340, 90, AMBER, 900); stamp(c, "조절 못 함", 760, 930, 68, RED, seg(u, 3.6, 4)); }
  function s8(c, u) { label(c, "1912", 540, 350, 150, DIM, 900, "center", SERIF); c.save(); c.translate(540, 720); c.rotate(-0.03); c.fillStyle = CREAM; c.fillRect(-200, -230, 400, 460); c.fillStyle = "#3a332a"; c.fillRect(-170, -200, 340, 330); c.save(); c.beginPath(); c.rect(-170, -200, 340, 330); c.clip(); lady(c, 0, 250, 1.6, 1.3); c.restore(); label(c, "1838–1912", 0, 180, 48, INK, 900); c.restore(); fall(c, u, 20, "snow", 0, 1080, 500, 1100, 12); }
  function s9(c, u) { year(c, 1929, PAPER, 350); car(c, "old", 540, 1030, 1.7, { ang: u * 5, col: "#2f3f5a" }); road(c, 1030, u, 300); for (let i = 0; i < 6; i++) { const p = (u * 0.5 + i / 6) % 1; c.save(); c.globalAlpha *= Math.sin(p * Math.PI); circle(c, lerp(790, 430, p), lerp(830, 690, p) - Math.sin(p * Math.PI) * 60, 20, "#ff7a50"); c.restore(); } label(c, "엔진 열을 안으로", 540, 490, 60, AMBER, 900); }
  const core = (c, x, y, s, u) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 7; box(c, -210, -130, 420, 260, 14, STEEL, PAPER); for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? "#ff7a50" : INK; c.lineWidth = 10; line(c, -176 + i * 44, -108, -176 + i * 44, 108); } c.lineWidth = 30; c.strokeStyle = "#a33d28"; line(c, -300, -80, -214, -80); c.strokeStyle = "#5a7a8a"; line(c, -300, 80, -214, 80); c.restore(); };
  function s10(c, u) { core(c, 560, 690, 1.15, u); wave(c, 880, 780, u, AMBER, 3, 120); arrow(c, 120, 520, 210, 575, RED, 12); label(c, "뜨거운 물", 210, 480, 54, RED, 900); label(c, "식은 물", 190, 880, 54, BLUE, 900); label(c, "히터 코어", 560, 950, 72, PAPER, 900); label(c, "따뜻한 바람", 850, 480, 54, AMBER, 900); }
  function sEnd(c, u) { memory(c, u, s3, "1893"); c.lineWidth = 7; box(c, 140, 740, 380, 150, 26, DARK, PAPER); for (let i = 0; i < 5; i++) line(c, 180, 768 + i * 24, 480, 768 + i * 24); wave(c, 700, 900, u, AMBER, 5, 110); c.save(); c.translate(720, 1010); path(c, "M -200 60 L -200 -30 Q -190 -70 -130 -64 L -40 -10 Q 0 10 0 60 Z", BROWN, PAPER); path(c, "M 40 60 L 40 -30 Q 50 -70 110 -64 L 200 -10 Q 240 10 240 60 Z", BROWN, PAPER); c.restore(); }
  function s12(c, u) { c.lineWidth = 8; box(c, 300, 480, 480, 480, 40, "rgba(239,228,204,.18)", PAPER); box(c, 440, 410, 200, 80, 16, STEEL, PAPER); const h = 230 + Math.sin(u * 2) * 5; c.save(); c.beginPath(); c.roundRect(306, 486, 468, 468, 36); c.clip(); c.fillStyle = "rgba(143,191,159,.8)"; c.fillRect(300, 960 - h, 480, h); c.restore(); [["MAX", 620], ["MIN", 830]].forEach(([s, y]) => { c.strokeStyle = PAPER; line(c, 640, y, 770, y); label(c, s, 570, y, 50, PAPER, 900); }); label(c, "냉각수", 540, 330, 84, MINT, 900); label(c, "식은 뒤에 확인", 540, 1040, 62, AMBER, 900); }
  make(32, ROWS, [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, sEnd, s12]);
})();
