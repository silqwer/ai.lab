# 유튜브 링크 리듬게임 조사 (2026-11-30)

목표: "유튜브 링크를 넣으면 플레이할 수 있는 음악게임" 컨셉을 잡기 전에 선례, 장르, 기술 제약을 정리한다.

## 1. 이미 있는 것 (선례)

| 이름 | 형태 | 노트를 어떻게 만드나 | 시사점 |
|---|---|---|---|
| [Playtune](https://www.producthunt.com/products/playtune) | 웹앱, 링크 붙여넣기 | 공개된 설명 없음 | "링크 넣고 바로 플레이" 자체는 이미 있음 |
| [DanceJump for YouTube](https://addons.mozilla.org/addon/dancejump-for-youtube/) | 브라우저 확장 | 자동 채보(방식 비공개) | 화살표 4방향, 댄스매트·패드·4인 로컬 멀티 지원 |
| [TubeSurf](https://greasyfork.org/scripts/589694-tubesurf) | 유저스크립트(Tampermonkey) | 오디오로 트랙 생성 | 유튜브 플레이어 위에 3D 서핑형 게임을 덮음. 영상 멈춤·광고 중엔 게임도 정지 |
| [Construct 3 YouTube 비트 싱크 실험](https://fodi.itch.io/construct-3-youtube-embed-beat-sync-experiment) | 웹 임베드 | 미리 만든 비트 타임스탬프 텍스트 | IFrame API로 재생 위치를 계속 읽어 비트를 맞추는 방식이 실제로 동작함 |
| [Rhythm Plus](https://wiki.rhythm-plus.com/development) | 웹 리듬게임 | 채보 에디터(BPM 변경, 스냅) | 유튜브 재생과 채보 에디터를 결합한 사례 |

**결론**: "링크 → 자동 노트 → 세로/화살표 낙하"는 이미 여러 개 있다. 같은 걸 만들면 차별점이 없으므로 **무엇이 다른지**를 정해야 한다.

## 2. 기술 경로 3가지

| 경로 | 오디오 분석 | 설치 | 어디서 | 한계 |
|---|---|---|---|---|
| A. 웹페이지 + 임베드 + BPM | 불가(교차 출처) | 없음 | PC·모바일, GitHub Pages | 박자에만 맞춤. 멜로디와는 따로 놂 |
| B. 웹페이지 + 임베드 + 탭 녹화 채보 | 불가 | 없음 | PC·모바일 | 곡마다 채보를 한 번 만들어야 함. 대신 곡과 정확히 맞고 공유 가능 |
| C. 확장/유저스크립트 (youtube.com 위에서 실행) | 가능(추정: 페이지 안의 영상 요소 소리를 Web Audio로 읽음) | 필요 | PC 브라우저만 | 설치 장벽, 유튜브 페이지 구조가 바뀌면 깨짐 |

- TubeSurf와 DanceJump가 "아무 곡이나 자동"을 할 수 있는 건 C 경로이기 때문으로 보인다(방식은 공개되지 않음).
- 오디오 파일을 내려받아 서버에서 분석하는 방식은 유튜브 약관 문제로 제외한다.

## 3. 자동 채보 연구에서 배운 것

- 자동 채보는 보통 **2단계**로 나뉜다: ① 언제 칠지(onset, 소리가 시작되는 지점 검출) → ② 어떤 노트를 놓을지(패턴). ([TaikoNation](https://arxiv.org/pdf/2107.12506), [AutoOsu](https://issyun.github.io/autoosu/AutoOsu-extended-abstract.pdf), [KLab](https://pdf.arxiv.org/pdf/2202.12823))
- 프로토타입 수준이라면 단순한 에너지/onset 검출로도 충분하다. ([freeCodeCamp onset 튜토리얼](https://www.freecodecamp.org/news/use-python-to-detect-music-onsets/), [OnBeat](https://www.github.com/callumc34/OnBeat), [Auto Rhythm](https://github.com/Garlov/AutoRhythm))
- 패턴이 기계적으로 느껴지지 않게 하려고 **가중치 랜덤으로 사람이 만든 듯한 패턴을 흉내** 내는 방법이 쓰인다. ([Roblox 개발 포럼](https://devforum.roblox.com/t/auto-mapping-rhythm-game-that-lets-you-play-any-sound/3862260))
- 경로 A, B에선 ①이 불가능하므로 ②(패턴 설계)의 품질이 재미를 좌우한다.

## 4. 리듬게임이 재미있는 이유 (설계 원칙)

- **조작은 단순하게**: 박자를 맞추는 것 자체가 이미 어려우므로 조작 복잡도를 더하면 핵심 재미를 해친다. ([CMU Jam Session](https://project-archives.etc.cmu.edu/2019/fall/jam-session/index.php/2019/12/06/innovative-and-engaging-rhythm-games))
- **난이도는 안무처럼**: 이유 없이 어려운 게 아니라 노래를 따라 짜인 듯한 느낌이어야 한다. ([Digitally Downloaded](https://digitallydownloaded.net/?p=45628))
- **타이밍 피드백은 명확하게**: Perfect/Good/Miss와 빠름/느림 표시가 있어야 스스로 교정할 수 있다.
- **채보 품질이 곧 재미**: 엉성한 채보는 플레이를 추측 게임으로 만든다.

## 5. 장르별 적합도 (경로 A 기준: BPM만 아는 경우)

| 타입 | 예 | 적합도 | 이유 |
|---|---|---|---|
| 세로 낙하 레인 | DJMAX, 비트매니아 | △ | 노트가 멜로디와 맞아야 재미있음 |
| 가로 스크롤 2종 노트 | 태고의 달인 | ○ | 북 치는 느낌이라 박자만으로도 자연스러움 |
| 화면 위치 클릭 | osu! | △ | 위치를 자동으로 정하면 조작 흐름이 어색함 |
| 스캔라인 | Cytus | ○ | 마디 단위로 선이 오가서 박자감이 잘 보임 |
| 회전 궤도 / 길 따라가기 | A Dance of Fire and Ice | ◎ | 박자 자체가 게임. 키 1개 |
| 박자 액션 | Crypt of the NecroDancer | ◎ | 어떤 곡이든 그 곡이 게임의 리듬이 됨. 작업량 큼 |
| 러너/플랫포머 | Geometry Dash류 | ○ | 장애물을 박자에 배치 |
| 원버튼 규칙형 | Rhythm Doctor | ○ | 패턴 설계가 필요 |
| 방향 베기 | Beat Saber 2D판 | ○ | 방향만 랜덤으로 줘도 손맛 있음 |

## 6. 우리 컨셉에 주는 시사점

1. 웹페이지(A/B)로 가면 "아무 곡 자동 채보"로는 기존 확장 프로그램을 이길 수 없다. 대신 **설치 없이 링크 하나로 공유**되는 점과 **박자 중심 장르**가 강점이 될 수 있다.
2. 실제 곡에 맞는 자동 채보가 꼭 필요하다면 경로 C(유저스크립트)가 유일한 현실적 방법이다. 대신 PC 전용이고 설치가 필요하다.
3. 어떤 경로든 **타이밍 피드백, 싱크 오프셋 보정, 광고·버퍼링 시 일시정지**는 기본 기능이다.
