# Ring Rally 1단계 구현 계획

> 실행: 이 세션에서 직접 구현(Native). 커밋은 사용자 요청 시에만.

**Goal:** 탭 하나로 링 타이밍을 맞춰 컴퓨터와 탁구 랠리를 하는 세로 화면 웹게임.

**Architecture:** 순수 로직(`core.js`: 판정·궤적·컴퓨터 오차·점수)과 화면(`game.js`: 루프·렌더·입력)을 나눈다. `core.js`는 브라우저(`window.RingRally`)와 node(`module.exports`) 양쪽에서 쓴다. 선수는 공통 인터페이스로 추상화해 2단계 원격 선수를 끼울 자리를 둔다.

**Tech Stack:** 바닐라 JS, Canvas 2D, `node --test`(로직 테스트).

**Spec:** `docs/specs/2026-12-05-ring-rally-design.md`

## Global Constraints
- 정적 파일만(GitHub Pages). 외부 라이브러리 없음.
- 정타 ±40ms = 스매시, 일찍 −150~−40ms = 왼쪽, 늦게 +40~+150ms = 오른쪽, 그 밖/무입력 = 실점.
- 링은 도착 0.6~0.9초 전에 등장.
- 11점 선승, 듀스 2점 차. 서브권 2점마다 교대, 10:10 이후 매 점 교대.
- 세로 화면, 한 손 탭(PC: Space·클릭).

## Review Focus
- 탭을 여러 번 연타: 한 공에 첫 유효 탭만 판정, 나머지는 무시.
- 탭이 너무 일찍(−150ms보다 전): 즉시 실점이 아니라 무시하고 창 안 탭을 기다림 → 단, 창이 지나면 실점.
- 탭 지연 보정(offset)이 판정에 반영.
- 탭 전환·백그라운드: 화면 숨김 시 일시정지(공이 혼자 지나가 실점 금지).
- 화면 회전/리사이즈: 캔버스 다시 맞춤.

---

### Task 1: core.js 로직 + 테스트
**Files:** Create `ring-rally/core.js`, `ring-rally/test/core.test.js`

**Produces:**
- `JUDGE = { SMASH: 40, WINDOW: 150 }`
- `judgeTap(errMs) -> 'smash' | 'early' | 'late' | null` (null = 창 밖)
- `makeShot({ fromX, toSide, kind, speed, now, rng }) -> { x0, y0, x1, y1, t0, t1, bounceAt, kind, toSide }`; 좌표는 정규화(0~1), 위=cpu(y 0.08), 아래=me(y 0.92). kind: 'serve'|'smash'|'early'|'late'. 'early'는 친 사람 시점 왼쪽, 'late'는 오른쪽, 'smash'는 중앙 근처·0.7배 시간.
- `ballAt(shot, t) -> { x, y, h }` (h ≥ 0, 바운드 시점 h=0)
- `ringLead(shot) -> seconds` (0.6~0.9로 clamp)
- `rallySpeed(hits) -> number` (1부터 상승, 상한 1.8)
- `cpuErrorMs(level, speed, rng) -> number` (정규분포, σ = {easy:95, normal:60, hard:38}[level] × speed)
- `class Score { points:{me,cpu}; server; add(side); winner -> side|null }`

**Tests (node --test):**
- judgeTap(0)='smash', (-40)='smash', (-41)='early', (150)='late', (151)=null, (-151)=null
- ballAt(shot, t0) ≈ (x0,y0); ballAt(shot, t1) ≈ (x1,y1); ballAt at bounceAt h=0
- early/late: me가 친 early 공 x1 < 0.5, late 공 x1 > 0.5
- ringLead ∈ [0.6, 0.9]
- rallySpeed(0)=1, 증가, ≤1.8
- Score: 11:9 → winner me; 11:10 → null; 12:10 → me; 서브 교대 0,0→me, 2점 후 cpu; 10:10 이후 매 점 교대

### Task 2: 게임 화면·루프·입력
**Files:** Create `ring-rally/index.html`, `ring-rally/game.js`
- 선수: `HumanPlayer{ side:'me' }`(탭 시각 기록), `CpuPlayer{ side:'cpu', level, plan(shot, rng) -> hitTime|null }`.
- 상태: 'title' → 'serve' → 'rally' → 'point' → … → 'over'. 서브는 서버가 me면 탭, cpu면 0.8초 후 자동.
- 렌더: 탁구대, 네트, 공+그림자(h로 오프셋), 라켓 위치, 내 쪽 링(좁혀짐), 판정 문구, 점수.
- 설정: 난이도 select, 판정 싱크(offset ms) 슬라이더(localStorage 저장, try/catch).
- `visibilitychange` 숨김 시 일시정지.
- 브라우저에서 플레이 확인(데스크톱 + 375×812).

### Task 3: 링크 정리
**Files:** Modify `README.md` (배포 표·폴더 목록에 Ring Rally 추가)
