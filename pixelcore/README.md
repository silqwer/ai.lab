# pixelcore

[xikhar/pixelcore](https://github.com/xikhar/pixelcore) 스킬(MIT, `.claude/skills/pixelcore/`)로 만든 실습이야. 픽셀풍 이벤트 페이지 한 장과 원버튼 미니게임 하나를 만들었어.
Threads 소개 글(조회 10.8만)은 "이미지 생성 모델 없이 코드만으로 픽셀 아트와 게임·애니메이션을 만든다"고 했는데, 그 말이 실제로 맞는지 확인하는 게 목적이었어.

| 실습 | 페이지 |
|---|---|
| 솔빛 운하 등불 야시장 (가상의 이벤트 페이지, 8초 루프 히어로) | [보기](https://silqwer.github.io/ai.lab/pixelcore/event/) |
| 등불지기 달리기 (오리지널 원버튼 미니게임) | [플레이](https://silqwer.github.io/ai.lab/pixelcore/game/) · [자동 조종 데모](https://silqwer.github.io/ai.lab/pixelcore/game/?demo=1) |
| 반딧불 파수꾼 (탑다운 서바이버류, 모바일 조작 지원) | [플레이](https://silqwer.github.io/ai.lab/pixelcore/warden/) · [자동 조종 데모](https://silqwer.github.io/ai.lab/pixelcore/warden/?demo=1) |

![이벤트 페이지 히어로 루프](event/media/loop.gif)

![미니게임 자동 조종 데모](game/media/demo.gif)

![서바이버류 자동 조종 데모](warden/media/demo.gif)

## 스킬이 하는 일

- **무엇:** 픽셀 아트 장면·루프·게임·포스터·UI·캐릭터 시트를 만드는 에이전트 스킬. 스프라이트 시트나 그려 둔 비트맵 없이, 깊이 평면·표면(모양·형태·재질)·빛 연산자·움직임 연산자로 매 프레임을 조립해.
- **엔진:** 의존성 없는 WebGL2 + Web Audio ES 모듈 146개(`assets/engine/`, 3.4 MB). 2D 디퍼드 라이팅으로 빛을 **계산**하고(그려 넣지 않음), 마지막에 팔레트로 스냅해.
- **출력 형식:** 브라우저 페이지(Canvas/WebGL2), 단일 HTML 파일(`build-single.mjs`, 모듈을 data: URL 로 인라인), PNG 스틸, MP4·GIF(`record.mjs`, ffmpeg 필요). SVG나 스프라이트 시트는 내보내지 않아.
- **런타임 의존성:** 보는 쪽은 WebGL2 브라우저면 끝. 스크립트를 돌리려면 Node 22+ 와 Chrome(헤드리스로 띄워 CDP 로 조종)이 필요하고, ffmpeg 는 영상을 뽑을 때만 써. npm 설치·번들러·CDN 은 없어.
- **절차:** `round.mjs --start` 로 시간 예산 시계를 켜고 → `DECISIONS.md` 에 프레임 스펙을 쓰고 → brief.json 을 plan.json 으로 바꾸면 첫 페이지(`loop.js`, `game.js` 등)가 그걸 조명된 첫 프레임으로 보여 줘. 그다음 `round.mjs` 로 "보기 라운드"를 반복하고, 예산의 80 % 에서 캡처한 뒤 `--handover` 로 넘기는 구조야.
- **소개 글과 비교:** Threads 글은 "코드만으로, 레이어 기반 2D 게임·애니메이션"이라고 했고 설치는 `npx skills add xikhar/pixelcore` 한 줄이었어. 이벤트 페이지 이야기는 글에 없었어. 레포 갤러리의 `generated/` 이미지는 README 에 적힌 대로 이미지 모델로 만든 참고 그림이야. 엔진 출력이 아니고, 이번 실습에서도 쓰지 않았어.

## 설치·사용 절차 (실제로 친 명령)

설치는 npm 패키지를 받아 실행하는 `npx skills add` 대신 README 의 수동 설치(폴더 복사)로 했어. 출처는 [`.claude/skills/pixelcore/SOURCE.md`](../.claude/skills/pixelcore/SOURCE.md) 에 적어 뒀어(커밋 `d6ed15e`, v0.2.0).

```bash
git clone --depth 1 https://github.com/xikhar/pixelcore.git <scratch>/pixelcore
cp -R <scratch>/pixelcore/skills/pixelcore .claude/skills/pixelcore
cp <scratch>/pixelcore/LICENSE .claude/skills/pixelcore/LICENSE
node .claude/skills/pixelcore/scripts/selftest.mjs   # Node 22.23, Chrome, WebGL2(Metal), ffmpeg: PASS, 5초
```

이벤트 히어로(루프):

```bash
S=$PWD/.claude/skills/pixelcore
node $S/scripts/new-project.mjs pixelcore/event/src --kind loop --size 320x180 --no-engine
cp -R $S/assets/engine pixelcore/event/src/engine       # 심링크는 serve.mjs 가 403 으로 막는다
cd pixelcore/event/src && export PX_PORT=8598
node $S/scripts/round.mjs --start --budget 60 --kind loop
node $S/scripts/refkit.mjs plan --brief brief.json --out plan.json --sheet shots/plan.png
node $S/scripts/serve.mjs --port $PX_PORT --detach
node $S/scripts/shot.mjs index.html --out shots/first.png --view final,prelut,albedo,normal,light,occluder --scale 2 --strict
node $S/scripts/round.mjs                                 # 보기 라운드 (3번)
node $S/scripts/record.mjs index.html --out shots/chk.mp4 --seconds 8 --check
node $S/scripts/record.mjs index.html --out out/loop.mp4 --seconds 8 --fps 25 --gif --twice --motion
node $S/scripts/round.mjs --handover --early "…"
node $S/scripts/build-single.mjs page.html --out ../index.html
```

미니게임:

```bash
node $S/scripts/new-project.mjs pixelcore/game/src --kind game --size 320x180
cd pixelcore/game/src && export PX_PORT=8886
node $S/scripts/round.mjs --start --budget 60 --kind game
node $S/scripts/refkit.mjs plan --brief brief.json --kind game --out plan.json --sheet shots/plan.png
node $S/scripts/node-run.mjs main.js --params demo=1 --ticks 1000 --trace 100 --fields x,state,lit,falls,mode
node $S/scripts/shot.mjs index.html --out shots/g1.png --extra demo=1 --step 330 --scale 2 --strict
node $S/scripts/round.mjs
node $S/scripts/record.mjs index.html --out out/demo.mp4 --seconds 16 --fps 20 --params demo=1 --mode step --gif --game
node $S/scripts/round.mjs --handover --early "…"
node $S/scripts/build-single.mjs page.html --out ../index.html
```

로컬에서 소스를 다시 돌리려면 엔진 사본을 먼저 복사해(용량 때문에 `.gitignore` 로 뺐어).

```bash
cp -R .claude/skills/pixelcore/assets/engine pixelcore/event/src/engine
```

```bash
cp -R .claude/skills/pixelcore/assets/engine pixelcore/game/src/engine
```

## 결과물

### (a) 솔빛 운하 등불 야시장 — 이벤트 페이지

- 히어로: 320×180 루프 장면을 정수배로 키워서 보여 줘(1280 폭이면 4×). 루프 스프라이트는 셋이야. **흔들리는 등불 4개**(warp, 위 고정, 4초), **도는 바람개비**(turn, 2초에 한 바퀴), **일렁이는 운하 반사**(물결 필드). 여기에 등불 빛 깜빡임, 버드나무 흔들림, 흘러가는 구름이 더 있어. 루프 길이는 8초야.
- 그 아래 이벤트 안내(기간·장소·프로그램·스탬프 미션·알림 버튼)는 HTML 이야. 글꼴은 Galmuri(jsDelivr, `galmuri@2.40.3`)를 썼어. 이벤트·장소·날짜는 모두 지어낸 거야.
- 파일: [`event/index.html`](event/index.html)(단일 파일 2.6 MB), 소스 [`event/src/`](event/src/): `brief.json` → `plan.json`, `main.js`, `page.html`, `DECISIONS.md`, `shots/LOG.md`(라운드 기록)

| 1280 | 375 |
|---|---|
| ![1280](event/media/shot-1280.png) | ![375](event/media/shot-375.png) |

**루프 확인:** `record.mjs --check` 결과 `t=8.000 is byte-identical to t=0.000` 이고 SEAM OK, 바람개비 CADENCE OK 가 나왔어. `--twice` 로 두 번 녹화한 200프레임도 바이트 단위로 같았어. 배포용 단일 파일에서도 `__px.time(t)` 로 프레임을 뽑아 비교했는데, t=0·t=8·t=16 은 같고 t=4 는 달라. 그러니까 움직이면서 이음매 없이 이어진다는 뜻이야([t0](event/media/loop-t0.png) · [t4](event/media/loop-t4.png) · [t8](event/media/loop-t8.png), [녹화 시트](event/media/loop-sheet.png)). 25 fps GIF 녹화에선 `SEAM CHECK`(이음매가 큰 변화 축에 듦) 경고가 떴어. 물 반사가 끊어지는 단계가 루프 지점과 겹쳐서 큰 프레임 차이로 잡힌 거고, t=T ≡ t=0 은 위 비교로 확인했어.

### (b) 등불지기 달리기 — 원버튼 미니게임

- 규칙(이 실습에서 지은 것): 꼬마 등불지기가 밤 부두를 저절로 달리고, 버튼 하나(스페이스·위·엔터·W·화면 누르기)로 점프해. 길게 누르면 더 높이 뛰어. 머리로 꺼진 등불을 건드리면 **엔진이 계산하는 진짜 빛**이 켜지면서 기둥·부두·주인공이 그 빛을 받아. 그 등불이 체크포인트가 되고, 부두 틈 운하에 빠지면 거기서 다시 시작해. 끝에 도착하면 켠 등불 수, 빠진 횟수, 시간을 보여 줘.
- 레벨은 6화면 폭(1920×180)이고 부두 5조각, 등불 10개야. `?demo=1` 은 자동 조종으로 등불 10/10 을 켜고 약 15초에 완주해.
- 파일: [`game/index.html`](game/index.html)(단일 파일 2.6 MB), 소스 [`game/src/`](game/src/)

| 1280 · 시작 | 1280 · 플레이 | 1280 · 결과 |
|---|---|---|
| ![ready](game/media/shot-1280-ready.png) | ![play](game/media/shot-1280.png) | ![end](game/media/shot-1280-end.png) |

| 375 | 키보드 플레이 테스트 |
|---|---|
| ![375](game/media/shot-375.png) | ![play](game/media/shot-1280-play.png) |

**확인:** 헤드리스 Chrome(스킬의 `harness.mjs --strict`)으로 확인했어. 이벤트·게임 모두 375 / 1280 에서 콘솔 메시지 0, 예외 0, 실패한 요청 0, Galmuri 폰트 로드 OK. 게임은 시작 버튼을 누르고 스페이스를 10번 눌러 봤는데 `run` 상태로 들어가 등불 3개를 켜고 한 번 빠졌어. 데모 모드는 `mode: end, lit: 10/10` 까지 갔고, 결과 패널도 떴어.

### (c) 반딧불 파수꾼: 탑다운 서바이버류 (후속 실습)

"요즘 인기 있는 스타일로 하나 더" 해서 서바이버류(이른바 뱀서라이크)로 정했어. 장르 규칙만 가져왔고, 특정 게임의 이름·캐릭터·그림·무기는 쓰지 않았어.

- **규칙:** 등불을 든 파수꾼이 밤 풀밭(3×3 화면, 960×540)을 돌아다녀. 플레이어는 이동만 하고 공격은 저절로 나가. 그림자 나방, 40초부터 먹물 덩이, 60·95·125·165초엔 둥글게 에워싸는 나방 떼, 150초엔 큰 그림자가 와. 쓰러뜨리면 불씨(경험치)가 떨어지고, 레벨업마다 업그레이드 셋 중 하나를 골라(불씨 화살 +1, 뜨거운 불씨, 빠른 손, 반딧불, 빛 파동, 등불 키우기, 가벼운 발, 따뜻한 차). 3분을 버티면 새벽이 와서 이겨.
- **Pixelcore 다운 점:** 등불이 이 밤의 주된 빛이야(`r.addLight` point). 바위·그루터기·숲 가장자리가 그 빛을 가려서 **주인공이 움직이면 그림자 쐐기가 같이 돌아**. 적 몸은 조명을 받는 `r.batch` 로 그려서, 어둠 속에선 눈(발광 fx)만 보이다가 빛 안에 들어와야 몸이 드러나. "등불 키우기"가 곧 시야 업그레이드가 되는 이유야.
- **조작:** PC 는 WASD·방향키, 레벨업은 클릭이나 1/2/3. 휴대폰은 화면을 누른 채 끄는 가상 조이스틱이야. 세로 화면에선 무대 아래 남는 공간 전체가 조작 패드가 되고, 가로로 눕히면 제목·설명을 숨기고 게임 화면이 꽉 차(812×375 에서 640×360). 레벨업·시작·결과 창은 휴대폰에서 화면 전체에 띄우고, 두 손가락 확대·스크롤로 화면이 밀리지 않게 막았어. 맞으면 지원하는 기기는 짧게 떨려.
- **밸런스(브라우저 없이 `node-run.mjs` 로 3분씩 돌림):** 자동 조종이 시드 5개 중 4개에서 이기고(HP 22–100 남김, 레벨 20 안팎, 약 700마리), 1개에서 120초에 졌어. 기본 시드 데모는 HP 84 로 이겨. 처음엔 HP 100 그대로 이길 만큼 쉬워서 등장 곡선(`0.7 + t/45 + (t/100)²` 마리/초), 적 체력·속도 증가, 포위 웨이브를 넣어 조였어.
- 파일: [`warden/index.html`](warden/index.html)(단일 파일 2.6 MB), 소스 [`warden/src/`](warden/src/)(게임 규칙 `main.js` 약 450줄, 손으로 씀)

| 1280 · 시작 | 1280 · 레벨업 | 1280 · 데모 |
|---|---|---|
| ![ready](warden/media/shot-1280-ready.png) | ![levelup](warden/media/shot-1280-levelup.png) | ![demo](warden/media/shot-1280-demo.png) |

| 큰 그림자 (150초) | 휴대폰 세로 | 휴대폰 가로 |
|---|---|---|
| ![boss](warden/media/shot-boss.png) | ![portrait](warden/media/shot-mobile-portrait.jpg) | ![landscape](warden/media/shot-mobile-landscape.jpg) |

**확인:** 빌드본을 `harness.mjs --strict` 로 375·1280 에서 돌렸어. 시작 → WASD 로 10초 이동 → 레벨업 창 → `2` 키로 선택 → 데모 모드 25초까지 갔고, 콘솔 에러 0, 예외 0, 실패한 요청 0 이었어. 휴대폰은 앱 내장 브라우저의 모바일 에뮬레이션(375×812 터치, 812×375)으로 확인했어. 패드를 끌면 주인공이 움직이고, 레이아웃도 위에 적은 대로 나와. 실제 폰에서는 아직 안 눌러 봤어.

**새로 걸린 점:** 탑다운은 스킬이 가정하는 그림(뒤쪽 평면·하늘·시차)과 달라서, 평면 몫·walks-through·opening-view 경고가 구조적으로 계속 떠. 바닥 relief 도 이벤트 때처럼 normal 2 % 에서 안 올라가(FLAT PLANE). 첫 페이지(`game.js`)는 플랫포머 전용이라 탑다운 이동·적·무기·레벨업은 전부 직접 썼어. 그래도 빛·그림자·바위 가림·주인공 피겨는 엔진이 다 해 줬어. 스킬 시계로는 60분 중 18분에서 `--handover --early` 로 넘겼어(NOT DONE, 12개 항목 열림, `warden/src/shots/LOG.md`).

## 잘된 점

- **정말 이미지 모델 없이 된다.** 화면의 모든 픽셀이 코드로 조립되고, 빛은 계산돼. 게임에서 등불을 켜는 순간 기둥이 주황으로 물드는 게 바로 그 계산 결과야. 소개 글의 핵심 주장은 맞아.
- **결정론이 단단하다.** 같은 시드와 같은 시간이면 같은 바이트가 나와. 루프 이음매를 "눈대중"이 아니라 바이트 비교로 증명할 수 있었어.
- **게임 뼈대가 거의 다 들어 있다.** 플랫포머 물리(코요테 타임, 가변 점프), 카메라 추적, 충돌 격자(plan 의 slab 에서 자동 생성), 피겨 키트 주인공, 자동 조종 데모가 기본으로 있어. 규칙만 얹으면 됐어(손으로 쓴 게임 규칙은 약 80줄).
- **브라우저 없이 게임을 돌려 보는 `node-run.mjs`** 가 특히 좋았어. 1000틱(17초)을 50 ms 에 돌리면서 x·상태·켠 등불 수를 찍어 주니까, 등불 높이나 점프 타이밍을 숫자로 맞출 수 있었어.
- **셀프테스트·단일 파일 빌드가 매끄럽다.** selftest 5초 PASS, `build-single` 은 2.6 MB 파일 하나로 GitHub Pages 에 그대로 올릴 수 있어.
- **라운드 리포트가 구체적이다.** "운하가 한 색 띠 17.8 %", "등불 1 반경 안에서 팔레트 스냅이 색을 바꿈" 처럼 위치와 수치를 짚어 줘.

## 걸린 점 (스킬이 막힌 곳, 손으로 고친 것)

- **엔진 심링크 불가.** 프로젝트마다 엔진(3.4 MB)을 복사하라는 구조인데, 심링크로 공유하면 `serve.mjs` 가 403 을 내. 결국 복사하고 `.gitignore` 로 뺐어.
- **루프 첫 페이지가 plan 의 반사(mirrors)를 안 그린다.** brief 에 운하 반사를 적었는데도 물이 한 색 띠로 나왔어. `createReflection` 을 직접 붙였어(손으로 고침).
- **매달린 것의 흔들림 고정점이 항상 아래(`pin: 'bottom'`)다.** 등불·버드나무는 위가 고정이어야 해서 손으로 바꿨어. `flicker`·`cycle` 은 "직접 쓰라"고 남겨 둬서 등불 깜빡임도 직접 썼어.
- **뒤쪽 평면(mid/far)에 형태가 안 들어간다.** brief 에서 relief·facet·pitched plane 을 줘도 라운드는 계속 "normal 0 %, FLAT PLANE" 이라고 해. 밤 장면이라 뒷줄 가게가 하늘과 같은 남색으로 뭉개졌어. 헤이즈 낮추기, 면 방향 바꾸기, 창문 램프 넣기까지 해 봤지만 plan 경로로는 안 풀렸어. 엔진 코드로 직접 칠해야 하는 부분이라 남겨 뒀어. 게임 쪽은 실루엣 명도 차이로 대신 읽히게 했어.
- **plan.json 의 `scene` 은 px 다.** brief 엔 `[6, 1]`(화면 수)로 쓰는데 plan.json 엔 `[1920, 180]` 으로 바뀌어. 내 코드가 이걸 화면 수로 읽어서 등불이 x=49456 에 놓였었어(내 실수, node-run 으로 바로 잡힘).
- **기본 주인공이 작다.** `px(26)` 은 "360 px 기준" 길이라 320×180 에선 13 px 가 돼. `px(40)`(26 px)로 키웠어.
- **켜졌다 꺼졌다 하는 물체는 plan 밖이다.** plan 은 굽는(bake) 그림이라, 등불의 꺼짐/켜짐은 `r.fx` 사각형과 `r.addLight` 로 직접 그렸어.
- **스킬 검사가 원버튼 게임을 모른다.** `walks-through` 검사는 오른쪽 키를 누른 채 걷는 플랫포머를 가정해. 오른쪽 키로도 출발하게 바꿨지만, 구멍에 빠졌다 돌아오는 걸 "프레임이 자른다"고 계속 경고해.
- **정수배 스케일이라 페이지에 넣으면 검은 테두리가 크다.** 캔버스가 1262 px 이면 3×(960 px)로 그리고 나머지는 검정이야. 무대 폭을 320 의 정수배(기기 px)로 맞추는 스크립트를 페이지에 넣었어.
- **자잘한 것:** 모든 스크립트가 Node 의 `MODULE_TYPELESS_PACKAGE_JSON` 경고를 찍어(엔진에 package.json 이 없어서). step 모드 녹화는 60 의 약수 fps 만 받아(25 거절 → 20). 팔레트가 216/216 으로 꽉 찼다는 경고도 계속 떠. 등불 둘레에 생기는 작은 색 띠(lamp-ramps)는 남겨 뒀어.
- **절차가 무겁다.** 스킬은 루프 90분, 게임 90분 예산을 전제로 라운드·노트·핸드오버를 강제해. 노트 없이 라운드를 다시 돌리면 거절하고, `--handover` 를 거치지 않은 빌드엔 "SAFETY COPY" 가 찍혀. 이번엔 둘 다 첫 완성본에서 `--handover --early` 로 넘겼어. 스킬 기준으로는 **NOT DONE** 이야(이벤트 10개, 게임 11개 항목이 열린 채, `src/shots/LOG.md`).

**걸린 시간(벽시계):** 조사·설치 약 5분, 이벤트 히어로+페이지 약 8분(15:49–15:57), 미니게임+페이지 약 8분(15:57–16:05), 기록 약 5분. 합쳐서 30분이 안 걸렸어. 스킬 시계로는 이벤트가 60분 중 5분(9 %), 게임이 60분 중 8분(13 %)에서 넘겼어.

## 시안용으로 쓸 만한가

- **이벤트 페이지 시안: 히어로 비주얼용으로는 쓸 만하고, 페이지 자체는 스킬 밖이야.** 움직이는 픽셀 장면 하나는 10분 안에 나오고 루프 품질도 증명돼. 다만 글자·레이아웃·한글은 HTML 로 따로 짜야 하고, 엔진이 페이지당 2.6 MB 를 차지해. 실서비스 이벤트 페이지엔 GIF/MP4 로 구워서 넣는 편이 가벼워. 뒤쪽 평면이 뭉개지는 문제는 엔진 코드를 직접 만져야 풀려.
- **미니게임 프로토타입: 잘 맞아.** 특히 횡스크롤·러너·플랫포머 계열이 그래. 물리, 카메라, 주인공, 자동 조종, 브라우저 없는 시뮬레이션까지 갖춰져 있어서, 규칙 아이디어를 30분 안에 "만져 볼 수 있는" 상태로 만들 수 있었어. 퍼즐·카드·UI 위주 게임엔 엔진이 과해.
- **한 줄 평:** "이미지 모델 없이 코드로 조명된 픽셀 장면과 이음매 없는 루프"는 사실이고, 원버튼 게임 시안엔 바로 쓸 만해. 다만 스킬이 요구하는 절차(라운드·예산)와 첫 페이지의 빈 곳(반사·깜빡임·뒤쪽 평면 형태)을 손으로 메울 각오는 해야 해.
