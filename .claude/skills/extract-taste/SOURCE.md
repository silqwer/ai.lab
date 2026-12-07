# 출처

- 원본: https://github.com/ibelick/skills/tree/main/skills/extract-taste
- 커밋: `aa3806d9817883d1c9d7a0a31d14d22d2da06571` (2026-12-04)
- 저자: Julien Thibeaut (ibelick)
- 라이선스: MIT (같은 폴더 `LICENSE` 원문 그대로)
- 가져온 파일: `SKILL.md`, `measure.mjs`, `canvas/index.html`, `canvas/canvas.js` — 수정 없이 복사

## 설치하며 확인한 것

- `measure.mjs` 는 로컬 Chrome 을 임시 프로필(`--headless=new`, 확장·동기화 끔)로 띄워 CDP 파이프로만 통신한다. 측정 대상 URL 외에 외부로 보내는 요청은 없다.
- `site` 명령은 페이지에 쿠키 동의 배너가 보이면 **'수락(accept/agree/ok)' 버튼을 먼저 누르고** 캡처한다. 임시 프로필이라 실제 계정엔 남지 않지만, 개인정보 기본값(거절)과 다르니 배너 있는 사이트를 측정할 땐 알고 써야 한다.
- `canvas.js` 는 레이아웃(카메라·조각 위치)을 `localStorage` 에만 저장한다.
- SKILL.md 의 `CLAUDE.md`/`AGENTS.md` 한 줄 추가 제안은 "묻고 나서" 하라는 지시라 이 레포엔 넣지 않았다.
- `canvas.js` 가 따르는 `create-canvas` 스킬은 설치하지 않았다(캔버스 동작엔 필요 없음).
