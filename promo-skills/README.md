# promo-skills

Threads 글 [「마케팅·릴스·스레드 홍보에 바로 써먹기 좋은 클로드 스킬 6선」](https://www.threads.com/@je_o.ong/post/DguBF4nmubD) (@je_o.ong) 실습.
글은 1인 개발자 홍보용 Claude 스킬 레포 6개를 소개한다.

**글의 주장(한 줄)**: 이 스킬들을 깔면 1인 개발자가 마케팅·릴스·스레드 홍보 문구를 바로 더 잘 쓸 수 있다.

**확인한 것**: 같은 사실 시트로 홍보 문구 4종을 스킬 없이 두 번(A), 스킬을 읽고 두 번(B) 만들고, 누가 썼는지 모르는 심사로 비교했다.

| 결과물 | 링크 |
|---|---|
| 비교 페이지 (결론·점수·산출물 16개) | [보기](https://silqwer.github.io/ai.lab/promo-skills/) |
| 공통 브리프 (사실 시트·요구사항) | [brief.md](brief.md) |
| 생성 원본 | [runs/](runs/) (`a1` `a2` `b1` `b2`) |
| 심사 입력·결과·키 | [compare/](compare/) |

## 글에 나온 스킬 6개

받은 날짜 2026-12-09. 6개 모두 MIT.

| # | 레포 | ★ | 이번에 한 것 |
|---|---|---|---|
| 1 | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | 65.3k | 53개 중 `copywriting` 으로 랜딩 히어로 작성 |
| 2 | [ScrapeCreators/social-media-research-skills](https://github.com/ScrapeCreators/social-media-research-skills) | 9.1k | **못 함**. 13개 스킬 모두 ScrapeCreators 유료 API 키(`SCRAPECREATORS_API_KEY`)로 데이터를 긁는다. 계정·결제가 필요한 지점이라 멈췄다 |
| 3 | [ParthJadhav/app-store-screenshots](https://github.com/ParthJadhav/app-store-screenshots) | 8.2k | **안 함**. 실제 앱 화면을 받아 스토어 스크린샷 세트를 만드는 스킬인데 스토어에 낼 앱이 없다 |
| 4 | [appeeky/aso-skills](https://github.com/appeeky/aso-skills) | 2.4k | 40개 중 API 없이 도는 `metadata-optimization` 으로 앱스토어 메타데이터 작성. `aso-audit`·`competitor-tracking` 은 Appeeky MCP/API(계정) 필요 |
| 5 | [sergebulaev/instagram-skills](https://github.com/sergebulaev/instagram-skills) | 1.0k | 9개 중 `ig-caption-writer`(+ `ig-humanizer` 규칙)로 릴스 캡션 작성. 자동 게시는 Publora 계정 필요 |
| 6 | [social-media-skills/skills](https://github.com/social-media-skills/skills) | 0.5k | 106개 중 `threads-post` 로 Threads 글 작성. 자동 게시는 WoopSocial 계정 필요 |

쓴 스킬 4개는 `.claude/skills/{copywriting, threads-post, instagram-skills, metadata-optimization}/` 에 넣었다. 폴더마다 원본 `LICENSE` 와 `SOURCE.md`(원본 URL, 커밋 해시, 받은 날짜, 넣지 않은 것)가 있다.

## 실험 방법

1. **브리프**: 내 탁구 스낵게임 [Ring Rally](https://silqwer.github.io/ai.lab/ring-rally/) 의 사실 시트([brief.md](brief.md)). 회사 데이터 없음.
   사용자 수·평점·후기 같은 지표는 "없다"고 적어 뒀다(지어내면 바로 잡히도록).
   만들 것: ① 랜딩 히어로 ② Threads 글(500자 이하) ③ 인스타 릴스 캡션(첫 125자) ④ 앱스토어 메타데이터(가정, 제목·부제 30자·키워드 100자·프로모션 170자).
2. **생성**: 새 에이전트 4개를 동시에 띄워 서로의 결과를 못 보게 했다. 웹 조회 금지.
   - **A1·A2**: brief.md 만 읽고 작성.
   - **B1·B2**: brief.md + 산출물별 스킬 파일(SKILL.md 와 그 references)을 직접 읽고 스킬 절차대로 작성.
     스킬이 사용자에게 물어보라는 건 brief.md 로 답하고, 후보를 고르라는 건 에이전트가 하나 고르고, 게시·스크립트 실행은 빼라고 했다.
3. **블라인드 심사**: 산출물 4종 × 짝 2개(A1↔B1, A2↔B2) = 8건을 X/Y 로 가려 심사 에이전트에게 줬다(스킬·A/B 언급 없음).
   같은 8건을 X/Y 를 뒤집어 다른 심사 에이전트에게 한 번 더 줬다(자리 편향 확인). 항목 5개 × 10점: 명확성, 구체성, 채널 적합, 사실 정확, 행동 유도.
4. **기계 채점**: 글자 수 한도, 해시태그·이모지 수(인스타 스킬 규칙 3~5개·0~3개), 키워드 필드 낭비, 과장어, AI 문형, 사실 시트에 없는 숫자.

### 실제로 친 명령

```bash
git fetch origin
# 원본 받기 (스크래치 폴더에서)
for r in coreyhaines31/marketingskills ScrapeCreators/social-media-research-skills ParthJadhav/app-store-screenshots \
         appeeky/aso-skills sergebulaev/instagram-skills social-media-skills/skills; do
  git clone --depth 1 https://github.com/$r $(echo $r | tr / _)
done
# 4개 스킬만 .claude/skills/ 로 복사 (공식 방법은 npx skills add <repo> 지만 npm 패키지를 실행하지 않고 폴더 복사로 넣음)

node promo-skills/compare/score.mjs              # 기계 채점 + data.js 생성
node promo-skills/compare/make-judge-input.mjs   # 심사 입력 2벌 + 키 (고정 시드)
# 심사 에이전트 2개가 judge-1-raw.json / judge-2-raw.json 을 쓴 뒤
node promo-skills/compare/score.mjs              # 심사 결과를 A/B 기준으로 풀어 data.js 갱신
(cd promo-skills && python3 -m http.server 8765) &   # Pages 처럼 http 로 열기
node promo-skills/compare/shot.mjs http://127.0.0.1:8765/ promo-skills/screenshot.png 1280 900 light
node promo-skills/compare/shot.mjs http://127.0.0.1:8765/ promo-skills/screenshot-mobile-dark.png 390 844 dark
# 두 번 다 콘솔 에러 0, 가로 넘침 없음
```

## 결과

![비교 페이지](screenshot.png)

### 블라인드 심사 (16건)

| 산출물 (B가 읽은 스킬) | B 승 : A 승 | 평균 B / A (50점) |
|---|---|---|
| 랜딩 히어로 (`copywriting`) | **4 : 0** | 42.5 / 37.5 |
| Threads 글 (`threads-post`) | **4 : 0** | 44.3 / 42.3 |
| 인스타 릴스 캡션 (`ig-caption-writer`) | 0 : **4** | 39.8 / 44.0 |
| 앱스토어 메타데이터 (`metadata-optimization`) | **3** : 1 | 39.0 / 38.0 |
| **합계** | **11 : 5** | 41.4 / 40.4 |

| 항목 평균 | 명확성 | 구체성 | 채널 적합 | 사실 정확 | 행동 유도 |
|---|---|---|---|---|---|
| B · 스킬 사용 | 7.8 | **8.4** | **7.8** | 9.9 | 7.5 |
| A · 스킬 없음 | **8.2** | 7.4 | 7.3 | 9.9 | **7.6** |

- X/Y 를 뒤집어 다시 심사해도 승자가 같았던 건: 7/8. X 자리 승률 9/16 (자리 편향 작음).
- 사실 시트 밖 주장 지적: A 1건(A2 헤드라인 "그게 탁구다"를 과장된 단정으로), B 0건.

### 기계 채점

| | A1 | A2 | B1 | B2 |
|---|---|---|---|---|
| Threads 글자 수 (≤500) | 348 | 305 | 285 | 287 |
| 인스타 해시태그 수 (스킬 규칙 3~5) | **10** | **9** | 5 | 5 |
| 인스타 이모지 (스킬 규칙 0~3, ▶ 포함) | **4** | 0 | 1 | 0 |
| 앱스토어 제목/부제/키워드/프로모 (30/30/100/170) | 17/17/60/99 | 20/19/59/95 | 18/22/80/91 | 22/21/90/89 |
| 키워드가 제목·부제와 중복 | 0 | **타이밍** | 0 | 0 |
| 과장어 · AI 문형 · 시트 밖 숫자 | 0 · 0 · 0 | 0 · 0 · 0 | 0 · 0 · 0 | 0 · 0 · 0 |

### 비용

| | 시간 | 토큰 | 도구 호출 |
|---|---|---|---|
| A (스킬 없음) | 29~30초 | 약 10.6만 | 2회 |
| B (스킬 사용) | 2분 8초~2분 25초 | 약 20만 | 20~26회 |

### 눈에 띈 차이

- **랜딩**: A 헤드라인은 "링이 닿는 순간, 탭." 처럼 멋은 있지만 처음 보면 뭔지 모른다. B 는 "링이 안쪽 원에 닿는 순간 탭해서 받아치는 탁구 게임"처럼 헤드라인만으로 정체가 드러났고, 특징 줄에 히트스톱·진동·도장 깨기 상대 이름 같은 장면이 들어갔다. copywriting 의 "경쟁사도 쓸 수 있는 문장인가" 검사가 그대로 보였다.
- **Threads**: A 는 "점수 댓글로 남겨 주세요" + "판정이 빡빡한지도 궁금해요"로 요청이 둘이었다(A2 는 링크를 "프로필에"로 뺌). B 는 둘 다 반말로 "±40ms 면 빡빡해, 널널해?" 질문 하나로 끝났고 링크를 본문에 넣었다. threads-post 의 "답하기 쉬운 질문 하나, 링크는 본문에" 규칙 그대로다.
- **인스타**: B 는 해시태그 5개·이모지 1개 이하로 스킬 규칙을 지켰고 첫 125자를 판정 설명(±40ms)에 썼다. A 는 첫 125자에 "설치 없이 · 2~3분 · 저장해두세요"를 다 넣었다. 심사 넷 모두 A 를 골랐다. 스킬 규칙 준수와 심사 점수가 엇갈린 유일한 곳이다.
- **앱스토어**: B 는 키워드 필드를 80~90자로 채우고 제목 단어를 반복하지 않았다. A 는 59~60자만 쓰고 "타이밍"(A2)·"탁구게임/랠리"(A1, 심사 지적)를 제목과 겹쳤다. 다만 심사 한 번은 A2 프로모션 문구가 더 구체적이라며 A 를 골랐다.
- **안 지어내기**: 두 쪽 다 사실 시트 밖 숫자 0개. copywriting·ig-caption-writer 가 강하게 요구하는 "숫자·후기 지어내지 않기"는 사실 시트를 잘 써 주면 스킬 없이도 지켜졌다.

## 잘된 점

- 4개 스킬 모두 API 키 없이 SKILL.md 만 읽혀도 돌아갔고, 규칙이 결과물에 눈에 보이게 반영됐다(헤드라인 명확성, 질문 하나, 해시태그 5개, 키워드 필드 채우기).
- copywriting 과 threads-post 는 블라인드 심사에서 4:0 으로 차이가 분명했다.
- 스킬 쪽 문장이 더 구체적이었다(구체성 8.4 vs 7.4).

## 걸린 점

- **"바로" 써먹기 어렵다**: 6개 중 Social Media Research 는 유료 API 키, App Store Screenshots 는 실제 앱이 있어야 한다. 스레드·인스타 스킬의 자동 게시(WoopSocial, Publora)도 외부 계정이 필요하다. ASO 스킬 40개 중 상당수도 Appeeky API 를 부른다.
- **양이 많다**: 6개 레포 합쳐 스킬 222개(53 + 13 + 1 + 40 + 9 + 106). 글 제목은 "6선"이지만 실제로는 어떤 스킬을 골라 쓸지부터 정해야 한다.
- **스킬은 사용자에게 물어보는 걸 전제로 한다**: copywriting 은 페이지 목적·고객 언어를, ig-caption-writer 는 목소리 프로필·과거 게시물을, threads-post 는 `brand-profile`·`goals-and-kpis` 스킬을 먼저 읽으라고 한다. 이번엔 사실 시트로 대신했다. 혼자 쓰는 1인 개발자라면 이 준비 단계가 실제 비용이다.
- **두 배 넘게 느리고 비싸다**: 생성 1회 30초 → 2분 넘게, 토큰 약 2배.
- **영어 기준 규칙**: 스킬은 영어 플랫폼 데이터·관용구 기준이다. 한국어로도 규칙은 통했지만 "AI 티" 목록 같은 건 한국어로 옮겨 써야 했다.
- **인스타 스킬은 이번 비교에서 졌다**: 규칙(해시태그 수, 이모지 수, 휴머나이저)은 지켰지만 첫 125자를 쓰는 판단에서 스킬 없는 쪽이 나았다.

## 한계

- 표본이 작다: 산출물당 A 2개·B 2개, 심사 2회. 같은 모델(Claude Opus)이 쓰고 같은 모델이 심사했다.
- 실제 게시해서 댓글·저장·클릭을 잰 게 아니라 심사 점수다.

## 판단

**절반은 맞다.** 글쓰기형 스킬(copywriting, threads-post)은 깔기만 해도 문구가 눈에 띄게 나아졌다(블라인드 4:0). ASO 메타데이터는 약간 나았고, 인스타 캡션 스킬은 오히려 졌다. "바로 써먹기 좋은"은 글쓰기형에만 맞고, 리서치·스크린샷·자동 게시는 유료 계정이나 실제 앱이 있어야 시작할 수 있다.
