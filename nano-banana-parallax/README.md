# nano-banana-parallax

구글 [google-gemini/demolab](https://github.com/google-gemini/demolab/tree/main/skills/nano-banana-parallax) 의 **nano-banana-parallax** 스킬(Apache-2.0, `.claude/skills/nano-banana-parallax/`) 실습.

스크롤하면 여러 이미지 레이어가 서로 다른 속도로 움직이는 2.5D 패럴랙스 원페이지를 만드는 스킬이다. 구성은 세 가지다.

1. **이미지 생성**: Nano Banana 3 로 투명 배경 4K 레이어를 만드는 `layer_pipeline.mjs generate`
2. **레이어 정리**: `export-base`·`clean-rgba`·`inspect-alpha`
3. **무대 설계 규칙과 QA**: 장면당 3평면, 소품 뒤로 숨는 전환, 대비 검사(`check-contrast`), Playwright 캡처(`qa_capture.mjs`)

- 출처 글: [Threads @choi.openai](https://www.threads.com/@choi.openai/post/Dgt4o00EvTe)
- 글의 주장 한 줄: **"Nano Banana 3 의 투명 배경 생성으로 레이어를 만들어, 디자인 작업 부담 없이 입체적인 스크롤 사이트를 만들 수 있다."**

| 결과물 | 페이지 |
|---|---|
| A/B 비교 (숫자 + 스크린샷) | [보기](https://silqwer.github.io/ai.lab/nano-banana-parallax/) |
| A · 스킬 없이 만든 페이지 | [보기](https://silqwer.github.io/ai.lab/nano-banana-parallax/a-no-skill/) |
| B · 스킬을 따라 만든 페이지 | [보기](https://silqwer.github.io/ai.lab/nano-banana-parallax/b-with-skill/) |

## 무엇을 테스트했나

두 단계로 했다.

**1단계 · SVG 대체 그림으로 A/B (커밋 a4a63a4)**

`GEMINI_API_KEY` 가 없어서 스킬의 이미지 생성(1)은 못 돌렸다. 키를 받으려면 사용자 계정으로 Google AI Studio 에 로그인하고 이미지 모델 과금도 켜야 한다. 그래서 스킬의 나머지 절반인 (2)·(3) 이 결과를 얼마나 바꾸는지부터 쟀다.

1. 대체 레이어 12장을 SVG 로 그렸다(`tools/make-layers.mjs`). 장면 4개 × 평면 3장(scene 불투명, mid·near 투명)이고 3840x2160 이다. 이걸 스킬의 `export-base`·`clean-rgba`·`inspect-alpha` 에 태웠다(`tools/build-layers.sh`).
2. 같은 [브리프](brief.md)(가상 행사 「물안개곶 등대 여름밤 개방」)와 같은 레이어 12장을 서로 독립된 에이전트 두 개에 줬다.
   - **A**: 스킬을 열지 못하게 하고 알아서 만들게 했다.
   - **B**: `SKILL.md` 를 따르고 `qa_capture.mjs` 가 통과할 때까지 고치게 했다.
3. A·B 를 내 측정기(`tools/measure.mjs`)로 똑같이 쟀다. 측정기는 B 의 QA 훅을 쓰지 않고 실제로 스크롤한다. 지점은 21곳, 화면 크기는 1440x900·1366x768·390x844 세 가지다. 대비 판정은 스킬의 `checkPixelContrast` 를 빌려 썼다.

**2단계 · 제미나이 앱 그림으로 교체 (지금 상태)**

API 키 대신 **제미나이 앱(Nano Banana)** 으로 같은 구도의 그림 12장을 받아 SVG 를 바꿨다. 레이어 배치가 페이지 글 위치와 맞물려 있어서, 구도는 그대로 두고 그림체만 바꾸는 게 목표였다.

1. 프롬프트([gemini/PROMPT.md](gemini/PROMPT.md))와 참고 이미지 16장(`gemini/refs/`)을 만들었다. 참고 이미지는 SVG 레이어에서 뽑았고, 전경은 비울 곳을 단색 자홍색 `#FF00FF` 으로 칠했다. 앱이 투명 PNG 를 주지 않아서, 전경을 자홍색 바탕으로 받아 나중에 투명으로 빼려는 것이다. 장면 4 모래언덕에 초록 풀이 있어서 초록 대신 자홍색을 골랐다.
2. 사용자가 앱에서 한 장씩 받아 왔다(2720x1530, 16:9).
3. `tools/key-gemini.mjs` 로 정리했다.
   - 오른쪽 아래 반투명 흰 반짝이 워터마크를 되돌렸다. 자홍색 바탕에서는 G = 투명도×255 라서, 그 그림에서 워터마크 투명도 지도를 뽑아 모든 그림에 거꾸로 적용했다. 눈에 보이는 표시만 지운 것이고, 보이지 않는 SynthID 는 그대로다.
   - 자홍색을 알파로 바꾸고, 분홍 테두리를 없애려고 가장자리를 2px 깎았다.
   - 장면 1 근경의 오른쪽 솔가지가 등대를 가려서 바깥으로 11% 밀었다.
4. 스킬 파이프라인(`export-base`·`clean-rgba`·`inspect-alpha`)으로 4K WebP 를 만들었다(`tools/build-layers-gemini.sh`).
5. A·B 코드는 그대로 두고 다시 쟀다. 그다음 B 만 스킬 순서대로 QA 가 통과할 때까지 고치고 또 쟀다. A 는 원래 그런 단계가 없으니 손대지 않았다.

## 실제로 친 명령

```bash
git clone --depth 1 https://github.com/google-gemini/demolab.git   # 482f4ef
cp -R demolab/skills/nano-banana-parallax/. .claude/skills/nano-banana-parallax/
cp demolab/LICENSE .claude/skills/nano-banana-parallax/LICENSE
cd .claude/skills/nano-banana-parallax/scripts && npm install && npx playwright install chromium

# 이미지 생성 시도 → 키 없음
node layer_pipeline.mjs generate --background opaque --prompt "test" --out x.png
# Error: Missing GEMINI_API_KEY (or GOOGLE_API_KEY). Export it or pass --env-file=.env.

# 1단계: SVG 대체 레이어 → 스킬 파이프라인 (레포 루트에서)
bash nano-banana-parallax/tools/build-layers.sh

# 2단계: 제미나이 앱에 올릴 참고 이미지 → 앱에서 12장 생성(수동) → gemini/out-raw/
node nano-banana-parallax/tools/make-gemini-refs.mjs
bash nano-banana-parallax/tools/build-layers-gemini.sh
#   내부: key-gemini.mjs(워터마크·자홍색 처리) → export-base / clean-rgba --bleed 12,16,14 / inspect-alpha

# B 의 스킬 QA
python3 -m http.server 8130 --directory nano-banana-parallax
node .claude/skills/nano-banana-parallax/scripts/qa_capture.mjs \
  --url "http://localhost:8130/b-with-skill/" --out-dir /tmp/b-qa \
  --chapters "0.00,0.28,0.38,0.54,0.64,0.82,0.97" \
  --transitions "0.16:0.24,0.42:0.50,0.68:0.76" --cover-allow-busy-bg
# 그림 교체 직후: Contrast audits: 10/14 passed → B 수정 후: 14/14 passed / errors 0

# A·B 공통 측정
node nano-banana-parallax/tools/measure.mjs http://localhost:8130 a-no-skill b-with-skill
```

## 결과

괄호 안은 1단계(SVG 대체 그림) 값이다. 1단계 숫자 전체는 `compare/metrics-svg.json` 에 있다.

| 항목 | A · 스킬 없이 | B · 스킬 따라 |
|---|---|---|
| 글자 대비 통과 (WCAG 픽셀 검사, 데스크톱 2종 × 21지점) | 458/621 · **74%** (83%) | 286/308 · **93%** (96%) |
| 스킬 `qa_capture.mjs` | 못 돌림 (QA 훅 없어 시간 초과) | 39장 · **14/14** · 오류 0 (교체 직후 10/14) |
| 커버에서 120px 스크롤할 때 평면 이동 (배경 / 중경 / 근경) | 2.2 / 2.0 / 3.7px | 5.7 / 6.2 / 18.8px |
| 근경 ÷ 배경 속도 (스킬 권장 2~3배) | 1.7배 | 3.3배 |
| 동시에 보이는 4K 레이어 최대 (스킬 권장 ≤6) | 9 | 6 |
| 콘솔 에러 · 실패 요청 | 0 | 0 |
| 동작 줄이기 설정 시 레이어 이동 | 0 | 0 |
| 스킬 "피할 것" 위반 | 장 번호(02·03·04) 3, 대시 1, `#fff/#000` 9, 스크롤 안내 1, 장 이동 링크 10 | 0 |
| 맨 위에서 Tab 한 번 | 보이는 "신청 안내로 바로 가기" 링크 | 초점이 아무 데도 안 감 |
| 만드는 데 든 것 (1단계 에이전트) | 16만 토큰 · 도구 23회 · 9.6분 | 26만 토큰 · 도구 50회 · 17.6분 |
| 코드 (HTML+CSS+JS) | 27KB | 36KB |
| 레이어 12장 용량 | 4.1MB (SVG 때 630KB) | 같음 |

### 그림을 바꾸자 생긴 일

- **둘 다 대비가 떨어졌다.** 제미나이 노을 하늘이 SVG 보다 훨씬 밝고, 붓질 질감이 있어서 밝기가 고르지 않다.
  - A 는 83% → 74%. 커버 제목·본문·상단 메뉴가 밝은 하늘 위에서 계속 실패한다. 글자 그림자가 있어서 눈으로는 조금 읽힌다.
  - B 는 크림색 커버 제목이 대비 1.3:1 로 거의 안 보였다. 첫 글자는 솔가지 뒤에 숨었다.
- **B 를 스킬 순서대로 고쳤다.** CSS 세 군데다.
  - 커버 제목을 어두운 글자로 바꾸고, 솔가지에 덜 가리게 오른쪽으로 옮겼다(left 21vw → 33vw).
  - 포구 정보 마지막 줄이 1366x768 에서 3.6:1 로 기준(3.82)에 살짝 모자랐다. 스킬 규칙("먼저 위치, 안 되면 끝이 안 보이게 퍼지는 `radial-gradient`")대로 옅은 원형 그라데이션을 깔았다.
  - 스킬 QA 가 재지 않는 모바일 커버도 고쳤다. 하단 설명이 밝은 바다 위에서 안 읽혀서 어두운 글자로 바꿨다.
- **B 의 남은 실패 22건은 모두 p=0.05~0.25** 다. 커버에서 포구로 넘어가는 동안 크림색 상단 바 이름이 밝은 하늘 위에 뜨고, 포구 글이 반쯤 나타난 상태라 생긴다. 스킬 QA 는 장면이 멈춘 지점만 재서 여기를 못 본다.
- **그림 자체는 크게 좋아졌다.** 특히 포구 장면은 기둥·밧줄·배가 자기 자리에 들어가 SVG 때보다 훨씬 입체적으로 보인다.

### 눈으로 본 차이

- **커버**
  - A: 일반적인 왼쪽 위 제목에 상단 메뉴가 처음부터 있다.
  - B: 제목이 바위(중경)와 솔가지(근경) 사이에 끼어 있어 첫 화면부터 깊이가 읽힌다. 상단 바는 스크롤해야 나온다.
- **전환**
  - A: 다음 장면 카드가 아래에서 올라와 이전 장면을 덮는다. sticky 쌓기라 경계선이 그대로 보인다.
  - B: 소품의 단단한 부분 안으로 다음 장면을 잘라 넣는다(포구 기둥, 등명실 벽 띠, 옆벽). 그래서 카메라가 옆으로 가거나 탑을 올라가는 것처럼 보인다.
- **끝**
  - A: 그림 없는 크림색 "한눈에 보기" 카드로 끝난다. 모바일에서는 상단 바가 카드 제목에 겹친다.
  - B: 새벽 장면 위에 피날레를 올리고 정보를 정리했다.
- **글**
  - A: 반투명 카드, 정보 칩, 장 번호를 썼다.
  - B: 카드 없이 그림의 빈 하늘에 글을 놓았다. 스킬의 "카드·번호·스크롤 안내 금지"를 그대로 따른 것이다.

## 잘된 점

- **QA 도구가 진짜 쓸모 있다.** `check-contrast` 는 중간값만 보지 않는다. 하위 15% 픽셀, 3x2 칸 최솟값, 마지막 줄, 배경 휘도 분산까지 본다.
  - 1단계에서는 눈으로 괜찮아 보이던 작은 호박색 라벨을 B 에이전트 첫 실행이 잡아냈다(2/14 → 14/14).
  - 2단계에서는 그림을 바꾸자마자 커버 제목이 안 보이는 걸 바로 잡았다(14/14 → 10/14). 고칠 곳이 정확히 나와서 CSS 세 군데로 끝났다.
- **그림을 바꿔도 페이지는 안 깨진다.** 구도만 맞추면 A·B 코드를 건드리지 않고 레이어 파일만 바꿔 끼울 수 있었다. 스킬이 레이어 배치를 "어디가 비었나" 기준으로 계획하게 해서다.
- **규칙이 구체적이다.** "근경은 배경의 2~3배 속도", "활성 4K 텍스처 6장 이하", "들어오는 장면은 전환 창 안에서만 켠다" 같은 숫자 규칙이 결과에 그대로 찍혔다(3.3배, 6장, 경계 프레임 깜빡임 0).
- **레이어 스크립트**는 키 없이도 돈다. `inspect-alpha` 의 "어느 가장자리에 붙었나 / 떠 있는 섬 경고" 출력은 레이어 배치 계획에 바로 쓸 수 있었다.
- 결과물은 의존성 없는 정적 파일 3개라 Pages 에 그대로 올라간다.

## 걸린 점

- **앱으로는 투명 레이어를 바로 못 받는다.** 스킬의 `generate --background transparent` 는 API 로 RGBA 를 받는다. 앱에서는 자홍색 바탕으로 받아 직접 빼야 했고, 이게 생각보다 손이 갔다.
  - 가는 솔잎·풀끝에 분홍 테두리가 남아서 방식을 네 번 바꿨다. 결국 가장자리를 2px 깎는 게 제일 깔끔했다.
  - 앱 그림에는 눈에 보이는 워터마크가 붙는다.
  - 크기가 2720x1530 이라 4K 로 키우면 조금 흐려진다.
  - 구도는 꽤 잘 따랐지만 완벽하진 않았다. 장면 1 바위가 계획(높이 65%)보다 높게(46%) 올라왔고, 솔가지가 등대를 가렸다.
- **비싸다.** 1단계에서 B 는 A 보다 토큰을 1.6배, 시간을 1.8배 썼다(QA 를 돌리고 고치는 시간 포함).
- **QA 의 사각지대가 있다.**
  - `qa_capture` 는 장면이 멈춘 지점만 대비를 잰다. 두 단계 모두 B 의 남은 실패는 전부 전환 중(p=0.05~0.25)에서 나왔다.
  - 모바일 대비는 아예 안 잰다. 2단계에서 모바일 커버 설명이 안 읽히는 건 눈으로 보고 찾았다.
  - 판정이 글자 상자를 얼마나 꽉 잡느냐에 따라 크게 흔들린다(1단계 B 에이전트가 직접 겪었다).
- **규칙을 따르다 생긴 문제가 있다.** "p=0 에서 상단 바를 숨기고 `inert`"를 따르자 맨 위에서 Tab 을 눌러도 갈 곳이 없어졌다. 키보드 사용자는 스크롤해야 메뉴에 닿는다.
- **스킬 전제와 이번 조건이 달랐다.** 스킬은 장면 5~6개와 별도 전환용 레이어(`z-wipe`)를 전제한다. 브리프가 장면 4개로 정해져 있어서, B 는 기존 그림의 소품으로 전환을 만들어야 했다.
- 세로 모바일에서는 cover 크기 16:9 무대의 가운데 약 24% 만 보인다. 장면마다 가로 초점을 어디 둘지는 스킬이 말해 주지 않는다.

## 글의 주장이 맞았나

**대체로 맞다. 단, API 키로 돌리는 원래 경로는 여전히 못 봤다.**

- "여러 레이어가 스크롤에 따라 다른 속도로 움직이는 입체 사이트": **맞다.** 같은 그림을 줘도 스킬을 따르면 평면 간 속도 차가 뚜렷하다(근경이 배경의 3.3배 대 1.7배). 전환은 카메라 이동처럼 보이고, 글자 대비도 높다(제미나이 그림 기준 74% 대 93%). 단, 시간과 토큰은 더 든다.
- "Nano Banana 로 레이어를 만들어 디자인 부담을 줄인다": **절반쯤 맞다.** 제미나이 앱으로 12장을 받는 데는 사용자가 붙여 넣고 저장하는 시간만 들었고, 결과 그림은 내가 SVG 로 그린 것보다 훨씬 좋다. 다만 앱 경로는 투명 처리·워터마크·구도 보정을 따로 해야 했다. 스킬이 전제하는 API 경로(`generate --background transparent`)라면 이 손질이 대부분 없어질 텐데, 키가 없어서 확인은 못 했다.

## 폴더

- `brief.md`: A·B 공통 브리프와 레이어 배치표
- `assets/layers/`: 제미나이 앱 그림으로 만든 레이어 12장 (스킬 파이프라인 출력, 약 4.1MB)
- `a-no-skill/`, `b-with-skill/`: 결과 페이지
- `compare/`: 측정기 스크린샷과 `metrics.json` (1단계 숫자는 `metrics-svg.json`)
- `gemini/PROMPT.md`, `gemini/refs/`: 제미나이 앱용 프롬프트와 참고 이미지. 앱에서 받은 원본(`gemini/out-raw/`, 약 37MB)은 커서 올리지 않았다.
- `tools/make-layers.mjs`, `tools/build-layers.sh`: 1단계 SVG 대체 레이어
- `tools/make-gemini-refs.mjs`: 제미나이용 참고 이미지 만들기
- `tools/key-gemini.mjs`, `tools/build-layers-gemini.sh`: 제미나이 그림 정리 → 스킬 파이프라인
- `tools/measure.mjs`: A·B 공통 측정
- `index.html`: 비교 페이지
