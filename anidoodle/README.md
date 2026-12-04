# anidoodle

[alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) 스킬(Apache-2.0, `.claude/skills/anidoodle/`)로 만든 짧은 영상 실습.
이미지 생성 없이 Canvas 코드로 프레임을 그리고, 같은 코드면 언제 돌려도 같은 픽셀이 나오는(결정론적) 애니메이션 스킬이다.

| 실습 | 페이지 |
|---|---|
| 정비견적서가 데이터가 되는 순간 (신문 망점 화풍, 14초) | [보기](https://silqwer.github.io/ai.lab/anidoodle/claim-dots/) |
| 클러치 분해도가 스스로 그려지는 청사진 (청사진 화풍, 24초) | [보기](https://silqwer.github.io/ai.lab/anidoodle/clutch-print/) |

![정비견적서가 데이터가 되는 순간](claim-dots/media/poster.jpg)

![클러치 분해도](clutch-print/media/poster.jpg)

## 구성
- `claim-dots/` · 스킬 엔진에 연결된(linked) 프로젝트. 엔진은 `.claude/skills/anidoodle/engine/` 을 그대로 쓴다
  - `src/canvas-core/claimDots.ts` · 이 영상만의 코드: 책상과 견적서 "사진", 스캔 빛, 데이터 태그, 인쇄기 시동(한 박자마다 새 인쇄지)
  - `src/canvas-core/hangul.ts` · 폰트 없이 한글을 획으로 조립 (초성·중성·종성 배치)
  - `BRIEF.md` · 기획 (이야기 세 문장, 서식 출처, 값이 모두 가짜인 이유)
  - `media/` · 렌더 결과 MP4와 포스터
- `clutch-print/` · 같은 방식의 연결 프로젝트
  - `src/canvas-core/clutchPrint.ts` · 클러치 어셈블리 분해 단면도, 조립 상태, 상세 A, 부품표를 펜이 한 획씩 그리는 영상
  - `src/canvas-core/hangul.ts` · claim-dots 것에 Ø × μ ≈ 기호를 더한 사본
- 견적서 서식은 자동차관리법 시행규칙 별지 제89호의3 「자동차점검·정비견적서」 구조만 따랐고, 업체·차량·금액 값은 모두 지어냈다.

## 로컬 실행
엔진 의존성을 한 번 설치한다 (Chromium은 playwright가 받는다).
```bash
cd .claude/skills/anidoodle/engine && npm install --omit=optional
```
```bash
cd anidoodle/claim-dots
npm run still -- --frames 270,400 --out out/look-{frame}.png   # 정지 프레임 확인
npm run render -- --workers 6 --out out/claimDots.mp4          # 전체 MP4 (약 1시간)
```
```bash
cd anidoodle/clutch-print
npm run render -- --workers 6 --out out/clutchPrint.mp4        # 전체 MP4 (30초 안쪽)
```
