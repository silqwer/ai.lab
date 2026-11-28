# anatomy

[Anatomy](https://github.com/wheresryan22/anatomy) 스킬 실습 폴더. 기술 개념을 화살표·박스 대신 **실제로 움직이는 기계**를 아이소메트릭 그림으로 만들어 설명하는 Claude Code 스킬이다(제작 @wheresryan22, MIT 라이선스).

| 폴더 | 내용 | 배포 페이지 |
|---|---|---|
| [brake-corner/](brake-corner/) | 자동차 디스크 브레이크 코너 분해도 + 제동 시뮬레이션 | [다크](https://silqwer.github.io/ai.lab/anatomy/brake-corner/brake-corner.html) · [라이트](https://silqwer.github.io/ai.lab/anatomy/brake-corner/brake-corner-light.html) |

![휠을 떼고 제동 중인 브레이크 코너](brake-corner/previews/braking-light.png)

## 테스트한 내용

### 1. 스킬 조사
- 공식 페이지(skills.wheresryan.sh/anatomy)는 배포가 일시 중지된 상태(Deployment Paused)라 열리지 않았다. 대신 GitHub README와 소개 기사로 내용을 확인했다.
- 렌더링 방식은 세 가지다. SVG가 기본이고, 불꽃·물 같은 효과는 SVG + WebGL 셰이더, 회전하는 부품은 3D(베타)로 그린다.
- 작업 순서: 실제 수치 조사 → 비유할 기계 고안 → 부품 목록 → 지오메트리 → 앞뒤 순서대로 칠하기 → 카드에 넣기 → 동작 추가 → 검증.
- 작업 규모 등급
  - Figure: 기계 하나, 30~90분
  - Hero: 밀도 높은 물체, 2~4시간
  - Epic: 차량·건물 전체, 6시간 이상. Epic은 바로 만들지 않고 축소안부터 제안하는 것이 스킬 규칙이다.

### 2. 설치
```bash
git clone --depth 1 https://github.com/wheresryan22/anatomy.git ~/.claude/skills/anatomy
```
- 권장 설치는 `npx skills add wheresryan22/anatomy -g -a claude-code`지만, 기본 node가 깨져 있어 git clone으로 대신 설치했다.
- 설치 후 따로 재시작하지 않아도 세션 스킬 목록에 `anatomy`가 바로 잡혔다.

### 3. Node 환경 문제와 해결
- **증상:** `/opt/homebrew/bin/node`(22.2.0)가 `libicui18n.74.dylib`(icu4c)를 찾지 못해 실행 자체가 안 됐다. 스킬은 Node 20.10 이상이 필요하다.
- **조치**
  ```bash
  nvm alias default 22.21.1
  ```
  ```bash
  brew unlink node
  ```
  - `nvm alias`만으로는 부족했다. `~/.zshrc` 131번 줄이 nvm을 불러온 뒤 `/opt/homebrew/bin`을 PATH 맨 앞에 다시 넣어서, 깨진 Homebrew node가 계속 먼저 잡혔다.
  - `brew unlink node` 후에는 새 로그인 셸에서 `~/.nvm/versions/node/v22.21.1/bin/node`가 잡히는 것을 확인했다.
- `brew reinstall node`도 실행해 보았다. 설치하면 Homebrew node가 다시 링크될 수 있으니, nvm을 계속 쓰려면 설치 후 `brew unlink node`를 다시 해야 한다.

### 4. 기본 예제 빌드 (dial-indicator)
```bash
node ~/.claude/skills/anatomy/examples/dial-indicator/build.mjs
```
- 결과물이 저장소에 커밋된 파일과 바이트 단위로 같았다(`git status` 변경 없음).
- `scripts/capture.mjs`로 헤드리스 Chrome에서 캡처했고 콘솔 오류는 없었다. 수치 표시는 `block 1 · reads 18.0 px`로 나왔다.
- 자동 모드에서 내려받은 코드를 실행하는 첫 시도는 권한 검사에 막혔다. 사용자가 직접 요청한 뒤에는 실행됐다.

### 5. 자동차 분해도 → 디스크 브레이크 코너
- 자동차 전체는 스킬 규칙상 Epic 등급이라 일부를 골랐다.
- 후보: 디스크 브레이크 코너 / 4기통 엔진 블록 / 맥퍼슨 서스펜션 / 수동 변속기.
- 선택: **디스크 브레이크 코너 · 단독 HTML · 다크 테마**. 규모는 Hero, 부품 약 100개다.
- 상세 결과는 [brake-corner/README.md](brake-corner/README.md).

## 해 보고 알게 된 점
- **구멍을 지나는 부품:** 고리 모양 부품과 그 구멍을 지나는 부품은 앞뒤가 순환해 그리는 순서가 꼬인다. 휠은 배럴·디스크·림을 하나의 닫힌 컵 형상으로, 로터는 링·햇·면을 하나의 몸체로 기록해서 해결했다.
- **분해 중 충돌:** 분해할 때 스터드가 로터·휠 구멍을 미끄러져 지나간다. 구멍을 스터드의 조립 위치에만 뚫으면 분해 도중에 충돌로 잡히므로, 축 방향으로 긴 원기둥으로 깎아야 한다.
- **분해 순서:** 분해 순서(stagger)에 움직이지 않는 부품까지 넣으면 감사가 20분 넘게 걸린다. 움직이는 부품만 넣고 충돌 검사 프레임을 6장마다 1장으로 줄였더니 약 4분 반이 됐다.
- **스프링 시차:** 조립할 때는 분해의 역순으로 돌아온다. 브래킷이 로터보다 늦게 내려와야 하므로 스프링 강성과 시차(0.34 s)를 늘려 충돌을 없앴다.
