# blender-scene · 프로필 캐릭터가 이끼 낀 돌길을 달리는 장면

[Threads에서 본](https://www.threads.com/@ore_archive_/post/DgwzUjUEk1D) "캐릭터 시트 → Blender 3D → 회색 맵 동선 → 룩 통일 → HappyWan 장면 완성" 4단계 워크플로를 따라 해 본 실습이다.
원 게시물은 여우 캐릭터였지만 여기서는 내 프로필 일러스트로 바꿨다. 힉스필드(HappyWan)는 쓰지 않고, 3단계의 Blender 렌더를 최종본으로 삼았다.

## 단계별 결과

| 단계 | 한 일 | 결과물 |
|---|---|---|
| 0. 캐릭터 시트 | 프로필 일러스트를 제미나이 앱에 넣고 정면·측면·후면 3면도를 뽑았다 | `reference/character-sheet.png` |
| 1-a. 3D 형태 | 3면도 정면에 피부·청바지 색을 입히고(`hero/colorize_sheet.py`), Hugging Face의 Tencent Hunyuan3D-2.1 공개 Space에 넣어 형태를 만들었다 | `hero/hunyuan_shape.glb` (약 20만 면) |
| 1-b. 색 · 뼈대 | 뼈대 위치와 높이로 머리카락·피부·티셔츠·청바지·운동화를 단색으로 나누고, 얼굴 눈·입은 정면 그림을 투사했다. 관절 17개짜리 뼈대를 세우고 가중치는 뼈 굵기를 뺀 거리로 직접 계산했다 (Mixamo 대신) | `hero/hero_rig.py`, `renders/look_hero_*.png` |
| 2. 회색 맵 | 텍스처 없이 돌길·무너진 담·바위·나무·아치를 깔고, 3인칭 카메라로 8초 달리기 동선을 맞췄다 | `renders/grey.mp4`, `renders/grey_f*.png` |
| 3. 룩 통일 | 같은 씬·카메라에 초록 이끼(윗면을 따라 끼는 돌 재질), 낮은 주황빛 햇살, 따뜻한 안개를 입혔다 | `renders/look.mp4`, `renders/look_f*.png` |

회색 미리보기와 룩 영상은 **같은 키프레임**(캐릭터 위치, 달리기 동작, 카메라)을 쓴다. 그래서 회색 단계에서 맞춘 동선이 최종 장면까지 그대로 이어진다.

## 다시 만들기

```bash
B=/Applications/Blender.app/Contents/MacOS/Blender
$B --background --factory-startup --python build_scene.py -- grey renders video    # 회색 미리보기 영상
$B --background --factory-startup --python build_scene.py -- look renders video    # 룩 영상
$B --background --factory-startup --python build_scene.py -- look renders stills   # 1·96·192 프레임 스틸
$B --background --factory-startup --python build_scene.py -- look renders hero     # 캐릭터 3면 확인용
```

네 번째 인자로 `toy` 를 주면 처음 만든 도형 조합 캐릭터로 렌더한다 (기본값 `mesh`).
빌드하면 `renders/scene_*.blend` 가 생겨 Blender에서 씬을 직접 열어 볼 수 있다 (용량 때문에 저장소에는 올리지 않는다).

## 처음 버전(도형 조합)과 달라진 점

- 캐릭터 형태를 스크립트로 조립하지 않고 이미지→3D 모델로 만들었다. 머리카락 결, 귀, 티셔츠 주름, 운동화 모양이 3면도를 따른다.
- 무릎·팔꿈치가 굽고 골반·가슴이 비틀리는 달리기 자세가 됐다.
- 그림을 통째로 투사하면 경계마다 얼룩(옆모습의 눈이 볼에 번짐, 팔이 옆구리에 묻음)이 생겨서, 부위별 단색 칠하기로 바꿨다.

## 한계

- Hunyuan3D 공개 Space는 로그인 없이 GPU 시간이 짧아, 텍스처까지 만드는 모드는 막혔다. 형태만 받아 색은 Blender에서 칠했다.
- 뼈대 가중치를 거리로 계산해서, 팔을 크게 흔들 때 겨드랑이가 조금 접힌다.
- 설치된 Blender가 3.0(2021)이라 EEVEE 구버전으로 렌더했다.
