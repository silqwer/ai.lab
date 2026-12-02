# papercraft

[xikhar/papercraft](https://github.com/xikhar/papercraft) 스킬(MIT, `.claude/skills/papercraft/`)로 만든 팝업북 종이 디오라마 실습.
인쇄된 카드가 경첩으로 일어서고, 매트한 종이 질감·컷 엣지·틸트시프트 렌즈로 "종이 모형을 찍은 사진"처럼 보이게 만드는 스킬이다.

| 실습 | 페이지 |
|---|---|
| 정비소 골목 (자동차 정비소 디오라마) | [보기](https://silqwer.github.io/ai.lab/papercraft/garage-street/) · [저녁](https://silqwer.github.io/ai.lab/papercraft/garage-street/?mood=dusk) · [밤](https://silqwer.github.io/ai.lab/papercraft/garage-street/?mood=night) · [9:16](https://silqwer.github.io/ai.lab/papercraft/garage-street/?size=1080x1920) |

![정비소 골목](garage-street/previews/overview.jpg)

## 구성
- `kit/lib/` · 스킬의 `assets/lib` 그대로 (종이 카드, 경첩, 조명, 렌즈, 생동감)
- `garage-street/harness.js` · 스킬의 popup-3d 하네스 그대로
- `garage-street/scene.js` · 이 월드만의 코드: 팔레트, 바닥 인쇄(도로·인도·주차선), 조각(정비소·타이어 가게·부품 가게·빌라·박스카·리프트·은행나무…), 배치, 생동감(낙엽·비둘기·구름 그림자·고양이·달리는 차)

## 조작
- 클릭: 세상 전체를 접었다 펼치기 · 드래그: 둘러보기
- `?mood=golden|dusk|night` 조명 · `?size=1080x1920` 쇼츠 비율 · `?test` 재질 테스트 카드

## 로컬 실행
```bash
python3 -m http.server 8765   # 레포 루트에서
# http://127.0.0.1:8765/papercraft/garage-street/
```
