
## round 01 · min 2/60 · vs the spec · shots/rounds/r01/sheet.png
- r01.1 뒷줄 가게(mid)가 하늘과 같은 남색으로 뭉개짐 -> haze 낮춤·면 방향(yaw) 바꿈·창문 램프까지 시도, 개선 미미
- r01.2 하늘 평면이 넓게 한 색 -> 구름 한 줄(move) 추가
- r01.3 등불 흔들림 핀이 bottom -> top 으로 손으로 고침, 빛 flicker 직접 작성

COMPLETE (min 4/60): a complete working version exists. From here every round spends the time on the biggest difference or the next lever (process.md §9.1).

## round 02 · min 4/60 · vs the spec · shots/rounds/r02/sheet.png
- r02.1 운하가 한 색 띠(17.8 %) -> createReflection 직접 붙임
- r02.2 먼 지붕·뒷줄 normal 0 % -> relief+facet 시도
- r02.3 near plane 8.4 % -> 말뚝 넓힘

## round 03 · min 5/60 · vs the spec · shots/rounds/r03/sheet.png
- r03.1 mid/far 가 relief+facet 을 줘도 normal 0 %: plan 경로로는 뒤쪽 평면에 형태가 안 들어감 -> 엔진 코드로 직접 칠해야 함(시간 예산 밖, 남김)
- r03.2 버드나무를 키우면 등불을 가림 -> 원래 크기로 되돌림
- r03.3 하늘 오른쪽 평면 5.8 % -> 남김

HANDOVER EARLY (min 5/60, 9 %): 실습 시간 예산: 이벤트 페이지와 미니게임 두 개를 한 세션에서 만들어야 해서 첫 완성본+3라운드에서 멈춤
