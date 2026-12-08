# 출처

- 원본: https://github.com/xikhar/pixelcore/tree/main/skills/pixelcore
- 커밋: `d6ed15e496217985402e6ef0f6c37bb6d35d7b42` (2026-12-06, 스킬 버전 `0.2.0`)
- 받은 날짜: 2026-12-08
- 저자: Shikhar (xikhar)
- 라이선스: MIT (같은 폴더 `LICENSE` 는 원본 레포 루트 `LICENSE` 원문 그대로)
- 가져온 파일: `skills/pixelcore/` 폴더 전체(256개, 약 16MB. 갤러리 PNG/GIF/MP4 10MB 포함) — 수정 없이 복사

## 설치하며 확인한 것

- 원본 README 의 설치 방법은 `npx skills add xikhar/pixelcore` 지만, npm 패키지를 받아 실행하지 않고 README 의 "Manual install"(폴더 복사) 방식으로 넣었다.
- 엔진(`assets/engine/`)은 npm 의존성 없는 순수 ES 모듈(WebGL2 + Web Audio)이다. 외부 CDN·네트워크 요청이 없다.
- 스크립트(`scripts/`)는 Node 22+ 와 로컬 Chrome 을 쓴다. `harness.mjs` 가 Chrome 을 헤드리스로 띄워 CDP 로 조종하고, `serve.mjs` 는 127.0.0.1 에 정적 서버를 연다. `ffmpeg` 는 MP4/GIF 녹화에만 쓰고 없어도 된다.
- 갤러리의 `generated/` 이미지는 원본 README 설명대로 이미지 모델로 만든 그림이다(엔진 출력 아님). 이 레포 실습에선 쓰지 않았다.
