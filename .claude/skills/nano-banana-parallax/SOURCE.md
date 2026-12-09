# 출처

- 원본: https://github.com/google-gemini/demolab/tree/main/skills/nano-banana-parallax
- 커밋: `482f4ef68d6faf4daca4443aca7a63d073f8f21d` (2026-12-08, 스킬 버전 `1.0.0`, 플러그인 `demolab` 1.2.0)
- 받은 날짜: 2026-12-09
- 저자: Google Gemini 팀
- 라이선스: Apache-2.0 (같은 폴더 `LICENSE` 는 원본 레포 루트 `LICENSE` 원문 그대로. 원본 레포에 `NOTICE` 파일은 없다)
- 가져온 파일: `skills/nano-banana-parallax/` 폴더 전체(6개) — 수정 없이 복사

## 설치하며 확인한 것

- 원본 README 의 설치 방법은 `npx skills add google-gemini/demolab --skill nano-banana-parallax` 지만, 남의 CLI 를 받아 실행하지 않고 폴더를 그대로 복사했다.
- 스크립트(`scripts/`)는 Node 22+ 에 `@google/genai`·`sharp`·`playwright` 세 의존성을 쓴다. `npm install` 로 받은 `node_modules/` 는 `.gitignore` 로 빠진다.
- `layer_pipeline.mjs generate` 만 Gemini API 를 부른다. 키는 `GEMINI_API_KEY`(또는 `GOOGLE_API_KEY`) 환경 변수에서만 읽고, 기본 모델은 `gemini-nano-banana-3` 이다.
- 나머지 서브커맨드(`export-base`, `clean-rgba`, `inspect-alpha`, `check-contrast`)와 `qa_capture.mjs` 는 네트워크 없이 로컬에서 돈다.
- 스크립트를 읽어 본 결과 외부로 보내는 요청은 `generate` 의 Gemini 호출 하나뿐이다.
