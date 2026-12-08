# Decisions — 솔빛 운하 등불 야시장 (가상의 이벤트) 히어로 루프

- **Deliverable:** loop — 8 s 이음매 없는 루프. 이벤트 페이지 맨 위 히어로 캔버스로 쓰고, 그 아래 이벤트 안내는 HTML. 넘길 파일: 단일 파일 `../index.html`(build-single + 페이지 껍데기), GIF 한 개.
- **Budget:** 60 min (사용자 지정 없음, 두 결과물을 한 세션에 만들어야 해서 기본 90 → 60).
- **Frame:** 320×180. 읽혀야 하는 가장 작은 것은 등불(13×14 px, 짧은 변의 8 %)과 바람개비 날개(약 6 px). 출력은 정수배(CSS 폭에 맞춰 1×–4×). 카메라 고정, 측면 뷰.
- **Input:** 말뿐. 주제: 밤의 운하 옆 부두에 노점 두 채가 서고, 줄에 매단 등불이 흔들리고, 가운데 장대 위 바람개비가 돌고, 운하 물빛이 일렁이는 가상의 야시장.
- **Planes:** fore(왼쪽 버드나무 가지, 오른쪽 말뚝: 가장 어두운 어둠) · play(노점, 부두, 운하, 등불: 가장 밝은 빛은 등불) · mid(뒷줄 가게 지붕선) · far(마을 지붕선) · sky(밤하늘, 달).
- **Shapes:** 하늘 0–62 %, 먼 지붕선 18–50 %, 뒷줄 32–66 %, 노점 둘(각 폭 30 %), 차양 둘, 장대+바람개비(가운데), 부두 66–76 %, 운하 76–100 %, 등불 넷(group lantern), 버드나무, 말뚝.
- **Forms:** 차양 plane(pitch 40), 부두 plane(pitch 60, horizon), 운하 plane(pitch 70, horizon), 등불·장대 round cylinder, 나머지 flat/relief.
- **Materials:** 노점 boards, 차양 boards(줄무늬), 지붕 courses, 부두 courses, 운하 reflect .6 gloss .5.
- **Light:** key 60°/35°, 차가운 달빛 #9fb4e8 0.6 · fill .38/.48 · 등불 4개가 각자 램프(따뜻한 주황, 반경 .35) · 운하는 y .76 선 기준 반사.
- **Motion:** 등불 4개 → warp(위 고정) 바람에 흔들림 4 s · 바람개비 → turn 2 s에 한 바퀴 · 운하 → flow ripple 4 s · 버드나무 → warp 4 s · 등불 빛 → 깜빡임(flicker) 8 s 안에 정수 주기. 루프 8 s.
- **Palette:** plan 이 만든 램프(≤ 256). 액센트는 등불 주황, 화면의 5 % 미만.
- **Sound:** 없음.
- **Anchor:** none
- **Regions to check:** stall-left, stall-right(판자), quay(돌), canal(물·반사), roofs(먼 지붕).
- **Out of scope:** 사람·동물 피겨(시간 예산), 글자(이벤트 문구는 HTML 로).
