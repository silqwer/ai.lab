# extract-taste

[ibelick/skills](https://github.com/ibelick/skills) 의 **extract-taste** 스킬(MIT, `.claude/skills/extract-taste/`) 실습.
화면 하나를 측정해서 색·글꼴·타입 스케일·컴포넌트를 "디자인 규칙 캔버스"(HTML) 로 뽑아 주는 스킬이다.
질문은 하나: **화면 하나에서 뽑은 캔버스를 주면, 새 화면이 팀 디자인 토큰을 얼마나 더 잘 지키나?**

| 결과물 | 페이지 |
|---|---|
| 디자인 규칙 캔버스 (shadcn dashboard-01, 다크) | [보기](https://silqwer.github.io/ai.lab/extract-taste/taste/dashboard/) |
| A · 캔버스 없이 만든 관리자 설정 화면 | [보기](https://silqwer.github.io/ai.lab/extract-taste/a-no-canvas/) |
| B · 캔버스를 규칙으로 준 관리자 설정 화면 | [보기](https://silqwer.github.io/ai.lab/extract-taste/b-with-canvas/) |
| 2차 · 디자인 규칙 캔버스 (학습 앱 iOS 화면 2장, 라이트) | [보기](https://silqwer.github.io/ai.lab/extract-taste/taste/learning-app/) |
| 2차 · A · 캔버스 없이 만든 모바일 설정 화면 | [보기](https://silqwer.github.io/ai.lab/extract-taste/mobile-a-no-canvas/) |
| 2차 · B · 캔버스를 규칙으로 준 모바일 설정 화면 | [보기](https://silqwer.github.io/ai.lab/extract-taste/mobile-b-with-canvas/) |

## 실험 방법

1. **레퍼런스**: 공개 예제 [shadcn/ui dashboard-01 블록](https://ui.shadcn.com/view/new-york-v4/dashboard-01) (1440×900, 헤드리스 크롬에서 다크로 렌더링됨).
   사이트 헤더·히어로가 섞인 `/examples/dashboard` 대신 블록 단독 페이지를 골랐다. 그래야 측정값에 문서 사이트 크롬이 안 섞인다.
2. **캔버스 추출**: `node .claude/skills/extract-taste/measure.mjs site <url>` 로 스크린샷·호버 상태·스타일 다이제스트를 받고,
   `pick` 으로 픽셀 색을 확인해서 `taste/dashboard/index.html` 을 만들었다. 스킬의 `check` 게이트는 문제 0개로 통과했다.
   - `:root` 값 12개, 규칙 5줄(Feels / Rules / Swaps / Avoid), 조각 13개: Source, Palette, Fonts, Type scale, Signature(인셋 패널과 지표 카드), Button, Sidebar, Badge, Toggle group, Input, Table, Corners and depth, Application(초대 다이얼로그)
3. **같은 요구사항으로 두 번 생성**: "Relay(팀 인박스 툴) 관리자 설정 화면. 사이드바, 헤더, General·Notifications·Security 폼, 저장 버튼, API keys 빈 상태."
   각각 **새 에이전트**에게 맡겨서 서로의 결과와 내 측정값을 못 보게 했다.
   - **A**: 레퍼런스 스크린샷만 주고 "이 제품처럼 보이게" (웹 조회 금지, 레포의 다른 파일 읽기 금지)
   - **B**: 캔버스 폴더만 주고 스킬의 "Building with a taste" 절차대로 (웹 조회 금지)
4. **비교**: `compare/tokens.mjs` 로 세 페이지(레퍼런스·A·B)의 보이는 모든 요소에서 **계산된(computed) CSS** 를 뽑고,
   `compare/score.py` 로 레퍼런스 값 집합과 대조했다. 색은 채널 ±3, 알파 ±2%p 까지 같은 값으로 본다.

## 결과

| | A · 캔버스 없음 | B · 캔버스 사용 |
|---|---|---|
| 첫 화면 | ![A](a-no-canvas/screenshot.png) | ![B](b-with-canvas/screenshot.png) |
| 빈 상태 | ![A 빈 상태](a-no-canvas/screenshot-empty.png) | ![B 빈 상태](b-with-canvas/screenshot-empty.png) |

### 토큰 일치 (계산된 CSS 기준)

칸 읽는 법: `레퍼런스에 있는 값 수/쓴 서로 다른 값 수 · 사용 횟수 기준 일치율 · 규칙 밖 값 수`
("규칙 밖" = 레퍼런스에도, 캔버스에도 없는 값)

| 토큰 | 레퍼런스 값 수 | A · 캔버스 없음 | B · 캔버스 사용 |
|---|---|---|---|
| 글자 색 | 5 | 3/5 · 83% · 2 | 3/3 · 100% · 0 |
| 배경 색 | 8 | 7/11 · 83% · 3 | 7/9 · 89% · 0 |
| 테두리 | 2 | 2/6 · 70% · 4 | 2/2 · 100% · 0 |
| 글자 크기 | 4 | 3/4 · 99% · 1 | 3/3 · 100% · 0 |
| 굵기 | 3 | 3/3 · 100% · 0 | 3/3 · 100% · 0 |
| 행간 | 7 | 4/6 · 93% · 2 | 4/4 · 100% · 0 |
| 자간 | 1 | 1/3 · 97% · 2 | 1/1 · 100% · 0 |
| 글꼴 | 1 | 1/1 · 100% · 0 | 1/1 · 100% · 0 |
| 라운드 | 6 | 4/4 · 100% · 0 | 3/3 · 100% · 0 |
| 그림자 | 2 | 1/2 · 95% · 1 | 2/2 · 100% · 0 |
| 간격(패딩·마진·gap) | 10 | 8/12 · 96% · 3 | 7/11 · 96% · 4 |
| 컨트롤 높이 | 7 | 4/7 · 55% · 3 | 3/5 · 64% · 2 |
| **합계** | | **41/64 · 92% · 21** | **39/47 · 98% · 6** |

**규칙 밖 값**
- **A (21개)**: 글자 `#e5e5e5` `#b3b3b3` · 배경 `#2e2e2e` `#2f2f2f` `white 12.2%` · 테두리 `#383838` `#222323` `#3a3a3a` `#262626` · 글자 크기 `24px` · 행간 `32px` `21px` · 자간 `-0.4px` `-0.6px` · 그림자 1종(inset 링) · 간격 `18` `36` `40px` · 컨트롤 높이 `30` `34` `18px`
- **B (6개)**: 간격 `88.8px`(퍼센트 폭) `1px` `36px` `48px` · 컨트롤 높이 `34px` `18px`(스위치, 캔버스에 없던 부품)

### 숫자 말고 눈에 띈 차이

| | A | B |
|---|---|---|
| 소스에 하드코딩된 서로 다른 hex | 17개 | 9개 (전부 `:root` 에 한 번씩) |
| 테두리 | 불투명 회색 `#383838` 등 4종 섞임. 카드 위에선 white 15% 와 거의 같은 색이지만, 바탕이 바뀌면 어긋난다 | 전부 white 10% / 15% |
| 채워진 밝은 버튼(`#e5e5e5`) | 한 화면에 3개 (New conversation, Create key, Save changes) | 1개 (Save changes) — "One primary per view" 규칙 |
| 카드 바닥 그라데이션 (white 5%) | 없음 (평평한 `#171717`) | 있음 |
| 페이지 제목 | 24px/32 semibold, 자간 -0.6px (레퍼런스에 없는 크기) | 16/24 500 (레퍼런스 헤더와 같음) |

둘 다 첫인상은 비슷하다. A 에이전트도 스크린샷 픽셀을 직접 찍어 보며 색을 맞췄고 shadcn 기본값을 알고 있어서, 사용 횟수 기준 일치율은 이미 92% 다.
차이는 **꼬리**에서 난다. 캔버스 없이는 "비슷한 회색", "조금 큰 제목", "조금 다른 높이" 같은 근삿값이 21개 생겼고, 캔버스가 있으면 6개로 줄었다. 남은 6개도 캔버스가 다루지 않은 부품(스위치)이나 레이아웃 폭이다.

## 2차: 모바일 이미지 레퍼런스 (URL 대신 스크린샷)

1차는 CSS 를 잴 수 있는 웹 페이지였다. 2차는 **CSS 가 없는 앱 화면 이미지**에서도 쓸 만한지 봤다.

1. **레퍼런스**: Mobbin 에 공개된 유명 언어 학습 앱(iOS)의 하이라이트 화면 2장. 로그인이 필요해서 사용자 크롬에서 재생 중인 프레임을 캡처했다.
   스킬 규칙대로 원본(`source.png`)은 커밋하지 않는다. 브랜드 서체는 공개 서체 Nunito(OFL)로 바꿨다.
2. **캔버스 추출**: `measure.mjs image` → `pick` 으로 픽셀 색을 찍고, 725px ÷ 393pt ≈ 1.845 로 pt 를 환산해서 `taste/learning-app/` 을 만들었다. `check` 통과.
   - 핵심 규칙: 누를 수 있는 건 전부 한 단계 어두운 **4pt 받침(ledge)** 위에 선다 · 중립 컨트롤은 2pt `#e5e5e5` 테두리 · 역할마다 채도 100% 색 하나(go `#63d400`, path `#22b8f5`, hard `#ff545a`) · 버튼 15/800 대문자 +0.06em · 라운드 12/16
   - 조각 11개: Source, Palette, Fonts, Type scale, Signature(경로·유닛 배너), Buttons, Chips, Top bar, Feedback, Tab bar, Application(레슨 요약)
3. **같은 요구사항으로 두 번 생성**: "가상의 언어 연습 앱 Tandi 의 설정 화면. 프로필, 하루 목표, 알림·사운드 토글, 친구 빈 상태, 저장." 393pt 폭.
   - **A**: 레퍼런스 이미지만 주고 "이 앱처럼" / **B**: 캔버스 폴더만 주고 스킬 절차대로. 둘 다 새 에이전트.
4. **비교**: CSS 실측값이 없으니 **캔버스 값을 레퍼런스로** 놓고 채점했다. 색이 동영상 프레임에서 나와 압축 오차가 있어서, 색 허용 ±3 과 ±12 두 가지로 냈다.
   캔버스 조각은 화면 맞춤으로 축소돼 렌더링되므로 컨트롤 높이는 뺐다.

| | A · 캔버스 없음 | B · 캔버스 사용 |
|---|---|---|
| 첫 화면 | ![A](mobile-a-no-canvas/screenshot.png) | ![B](mobile-b-with-canvas/screenshot.png) |
| 빈 상태 | ![A 빈 상태](mobile-a-no-canvas/screenshot-empty.png) | ![B 빈 상태](mobile-b-with-canvas/screenshot-empty.png) |

| 토큰 (색 허용 ±12) | 캔버스 값 수 | A · 캔버스 없음 | B · 캔버스 사용 |
|---|---|---|---|
| 글자 색 | 11 | 5/7 · 94% · 2 | 5/6 · 97% · 1 |
| 배경 색 | 11 | 5/7 · 92% · 2 | 5/5 · 100% · 0 |
| 테두리 | 7 | 2/5 · 79% · 3 | 3/3 · 100% · 0 |
| 글자 크기 | 10 | 4/7 · 60% · 3 | 6/6 · 100% · 0 |
| 굵기 | 5 | 3/4 · 97% · 1 | 4/4 · 100% · 0 |
| 행간 | 8 | 1/8 · 29% · 7 | 4/7 · 84% · 3 |
| 자간 | 4 | 2/6 · 77% · 4 | 3/4 · 97% · 1 |
| 글꼴 | 2 | 1/1 · 100% · 0 | 1/1 · 100% · 0 |
| 라운드 | 4 | 3/3 · 100% · 0 | 3/3 · 100% · 0 |
| 그림자 | 7 | 1/3 · 33% · 2 | 3/5 · 85% · 2 |
| 간격(패딩·마진·gap) | 14 | 9/11 · 97% · 2 | 13/18 · 87% · 5 |
| **합계 (±12)** | | **36/62 · 83% · 26** | **50/62 · 94% · 12** |
| **합계 (±3)** | | **31/62 · 80% · 31** | **50/62 · 94% · 12** |

**규칙 밖 값 (±12)**
- **A (26개)**: 글자 `#000` `#4b4b4b/80%` · 배경 `#fff4d6` `#f3e8ff` · 테두리 `4px #e5e5e5` `2px/4px #84d8ff` · 글자 크기 `21` `16` `14px` · 굵기 `900` · 행간 7종(`25.5` `28.5` `31.5px` …, 전부 배수 행간) · 자간 4종 · 그림자 2종 · 간격 `32` `34px`
- **B (12개)**: 글자 `#000` · 행간 `18` `26` `21px` · 자간 `0.4px` · 그림자 2종(연한 파랑·회색 받침, 캔버스에 없던 상태) · 간격 `30` `3` `5` `22` `34px`

**숫자 말고 눈에 띈 차이**
- A 는 앱을 알아봐서 **실제 브랜드 색과 비슷한 값**(`#1CB0F6`, `#5CCB00` 계열)을 직접 넣었다. 이미지에서 찍은 캔버스 값과 ±3 에선 어긋나고, ±12 에서야 일부 맞는다. 소스의 서로 다른 hex 는 A 17개, B 12개.
- 둘 다 "받침 버튼" 스타일은 잡았다. 차이는 세부다: A 는 스위치를 파랑으로, 버튼 높이를 50px 로 잡았고, B 는 스위치까지 초록+받침으로 맞추고 "Find friends" 를 중립 외곽선 버튼으로 내려 **초록 primary 를 한 화면에 하나**만 남겼다.
- A 의 행간은 전부 `font-size × 1.5` 같은 배수라 캔버스 행간 값과 거의 안 맞는다(29%). 캔버스가 `24/30` 처럼 고정 행간을 적어 둔 효과가 B 에서 가장 크게 보인 항목이다.

이미지 레퍼런스에서도 경향은 같다. 일치율보다 **규칙 밖 값 수(26 → 12)** 에서 차이가 크다. 다만 여기선 캔버스 자체가 정답 역할이라 B 에 유리한 채점이고, 캔버스 색도 동영상에서 눈대중(≈)으로 찍은 값이라는 점은 감안해야 한다.

## 스킬 평가

**좋았던 점**
- `measure.mjs site` 한 번이면 글꼴·타입 스타일·색·테두리·라운드·그림자·간격·트랜지션·CSS 변수가 사용량 순으로 나온다. 픽셀만 보면 놓치는 값(카드 바닥 white 5% 그라데이션, 입력칸 white 4.5% 채움, white 10%/15% 두 단계 선)이 숫자로 잡힌다.
- 규칙을 "모델이 그냥 따라 하면 틀릴 것만, 한 줄에 숫자 하나 이상"으로 쓰게 강제한다. 실제로 B 는 그 규칙들(primary 1개, 선은 흰색 알파, 자간 0)을 정확히 지켰다.
- `check` 게이트가 꼼꼼하다: reduced-motion 누락, 큰 문구 중복, 조각 폭, 소스 파일 커밋 방지(.gitignore)까지 잡아 준다.
- 결과물이 살아 있는 HTML 이라 B 에이전트가 조각의 CSS 를 그대로 가져다 쓸 수 있었다.

**아쉬운 점**
- 조각 고르기와 규칙 쓰기는 결국 사람(모델)의 판단이다. 측정은 자동이지만 캔버스 한 장 만드는 데 시간이 꽤 든다.
- 캔버스에 없는 부품(스위치, 빈 상태 아이콘 타일)은 B 도 즉흥으로 만든다. 화면 하나만 보고 뽑으니 그 화면에 없는 컴포넌트는 규칙이 비어 있다.
- 헤드리스 크롬이 사이트를 다크로 렌더링했다. 라이트 테마를 원하면 따로 맞춰야 한다.
- `site` 명령은 쿠키 동의 배너가 보이면 **'수락'을 먼저 누르고** 캡처한다(임시 프로필이라 실제 계정엔 남지 않음). 배너 있는 사이트를 잴 땐 알고 써야 한다.
- 스킬 규칙상 레퍼런스 스크린샷(`source.png`)은 커밋하지 않는다. 그래서 Pages 의 캔버스에선 Source 조각 이미지가 비어 보인다.
- 이미지 레퍼런스(`image` 명령)는 색·크기를 픽셀에서 추정할 뿐이라 정확도가 원본 화질에 묶인다. 동영상 프레임이면 색이 몇 단계씩 흔들리고, 로그인 뒤 화면은 사람이 직접 캡처해 줘야 한다.

## 구성

```
extract-taste/
├── taste/dashboard/       1차 캔버스: index.html(값·규칙·조각), canvas.js(스킬 원본), .gitignore(source.*)
├── taste/learning-app/    2차 캔버스 (모바일 이미지 레퍼런스)
├── a-no-canvas/           1차 A 화면 + 스크린샷
├── b-with-canvas/         1차 B 화면 + 스크린샷
├── mobile-a-no-canvas/    2차 A 화면 + 스크린샷
├── mobile-b-with-canvas/  2차 B 화면 + 스크린샷
└── compare/
    ├── tokens.mjs         계산된 CSS 추출기 (Node 22 + 로컬 Chrome)
    ├── score.py           레퍼런스 대비 채점 (색·그림자 색 허용 오차 --tol)
    ├── result.md          1차 채점 결과
    ├── result-mobile.md   2차 채점 결과 (±12, ±3)
    ├── data/              1차 ref·canvas·a·b 토큰 JSON
    └── data-mobile/       2차 canvas·a·b 토큰 JSON
```

## 다시 돌리기

```bash
cd extract-taste
node compare/tokens.mjs https://ui.shadcn.com/view/new-york-v4/dashboard-01 /tmp/ref.json
node compare/tokens.mjs taste/dashboard/index.html /tmp/canvas.json --shadow-only
node compare/tokens.mjs a-no-canvas/index.html /tmp/a.json --shot a-no-canvas/screenshot.png
node compare/tokens.mjs b-with-canvas/index.html /tmp/b.json --shot b-with-canvas/screenshot.png
python3 compare/score.py /tmp/ref.json /tmp/canvas.json /tmp/a.json /tmp/b.json

# 2차 (모바일, 393pt · dpr 2, 캔버스를 레퍼런스로)
node compare/tokens.mjs taste/learning-app/index.html /tmp/m-canvas.json --shadow-only
node compare/tokens.mjs mobile-a-no-canvas/index.html /tmp/m-a.json --w 393 --h 852 --dpr 2 --shot mobile-a-no-canvas/screenshot.png
node compare/tokens.mjs mobile-b-with-canvas/index.html /tmp/m-b.json --w 393 --h 852 --dpr 2 --shot mobile-b-with-canvas/screenshot.png
python3 compare/score.py /tmp/m-canvas.json /tmp/m-canvas.json /tmp/m-a.json /tmp/m-b.json --tol 12 --skip controlHeight
```

한계: 생성은 한 번씩만 했다(표본 1). 에이전트 실행마다 결과가 달라지니, 숫자는 경향으로만 보자.
