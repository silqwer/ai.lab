# 출처

- 원본: https://github.com/sergebulaev/instagram-skills
- 커밋: `449b17944f3731b6702a66315dda1f723272a06f` (2026-12-04)
- 받은 날짜: 2026-12-09
- 저자: Sergey Bulaev
- 라이선스: MIT (같은 폴더 `LICENSE` 는 원본 레포 루트 `LICENSE` 원문 그대로)
- 가져온 파일(수정 없이 복사):
  - 루트 `SKILL.md`(번들 소개), `references/` 전체
  - `skills/ig-caption-writer/`, `skills/ig-humanizer/`

`ig-caption-writer` 가 `../../references/` 를 읽기 때문에 번들 폴더 구조를 그대로 뒀다.
나머지 7개 스킬, `assets/`(3.9MB 예시 이미지), `lib/`·`scripts/`(Python 게시·메모리 도구)는 넣지 않았다.
게시는 Publora API(외부 서비스, 계정·키 필요)로 하게 돼 있어서 쓰지 않았다. 키가 없으면 스킬도 복사용 캡션만 돌려준다.
