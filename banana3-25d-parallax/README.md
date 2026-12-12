# banana3-25d-parallax

[maobao-ai/banana3-25d-parallax](https://github.com/maobao-ai/banana3-25d-parallax) (MIT, 커밋 `2a1ba90`) 스킬 실습.

**그림 한 장을 투명 레이어 3~6장으로 나누고, 레이어마다 깊이를 줘서 8초짜리 60fps 2.5D 패럴랙스 영상(MP4)을 만드는 스킬**이다. 두 부분으로 나뉜다.

1. **레이어 분리**: Google Antigravity 안의 Nano Banana 3(`image-generator`)로 원본 한 장을 투명 PNG 레이어로 나눈다. Antigravity 에서만 돈다.
2. **검증과 렌더**: `verify_layers.py` 로 투명도를 검사하고 다시 합쳐 본 뒤, `render_25d_parallax.py` 가 원근 변환(호모그래피)으로 레이어를 움직여 60fps MP4 와 검수 이미지 4장을 만든다. 평범한 파이썬 스크립트다.

- 출처 글: [Threads @choi.openai](https://www.threads.com/@choi.openai/post/Dgy7ZF7ifn_)
- 글의 주장 한 줄: **"영상 생성 모델 없이 그림 한 장으로 60fps 입체 영상을 만들고, 매 프레임을 새로 그리지 않아 얼굴과 화풍이 무너지지 않는다."**

| 결과물 | 보기 |
|---|---|
| 영상 3개 모아 보기 | [페이지](https://silqwer.github.io/ai.lab/banana3-25d-parallax/) |
| 엔진 정비소 (제미나이 앱 레이어 4장) | [MP4](engine/engine-parallax-60fps.mp4) · [GIF 640px·12fps](engine/engine-parallax.gif) · [검수 4장](engine/engine-keyframes.jpg) · [레이어 합성](engine/engine-layers.jpg) |
| 등대 장면 1·3 (지난 실습 레이어) | [장면 1](render-test/s1-parallax-60fps.mp4) · [장면 3](render-test/s3-parallax-60fps.mp4) |

## 결론

- **렌더는 글 그대로다.** 렌더러를 한 줄도 고치지 않고 돌려 세 영상 모두 1920x1080 · 60fps · 480프레임이 나왔고, 끝과 처음이 끊김 없이 이어지고 검은 테두리도 없다.
- **"화풍이 안 무너진다"는 구조상 맞다.** 매 프레임을 생성하지 않고 같은 레이어 그림을 원근으로 늘리고 기울이기만 한다.
- **핵심 주장인 "한 장을 깔끔하게 나눈다"는 아직 확인 못 했다.** Antigravity 가 없어서 제미나이 앱으로 레이어를 따로따로 받았다. 그래서 품질 문제는 전부 분리 단계에서 나왔다(아래 "보인 한계").

## 무엇을 했나

### 1. 지난 실습 레이어로 렌더만 (`render-test/`)

[nano-banana-parallax](../nano-banana-parallax/) 실습에서 받은 등대 레이어(장면당 배경·중경·근경 3장)를 그대로 넣었다. 카메라는 스킬 기본값 `medium`.

### 2. 엔진 정비소, 제미나이 앱 레이어 4장 (`engine/`)

1. 제미나이 앱용 프롬프트를 썼다: [gemini/PROMPT.md](gemini/PROMPT.md). 원래는 원본 한 장을 먼저 받고 그 원본을 첨부해 레이어를 받는 순서다. 앱이 투명 PNG 를 주지 않아서 레이어 배경은 단색 자홍색 `#FF00FF` 으로 받는다. **스킬은 단색 배경을 쓰지 말라고 금지하므로 여기서부터 스킬과 다르다.**
2. 실제로는 원본 없이 레이어 4장을 받았다(2000x1125): [gemini/raw/](gemini/raw/).
3. [tools/key_layers.py](tools/key_layers.py) 로 정리했다.
   - 오른쪽 아래 반짝이 워터마크 자리를 주변 색으로 메웠다(`cv2.inpaint`). 지난번처럼 투명도를 거꾸로 계산하는 방식은 작업대 그림에서 반짝이가 진하게 찍혀 있어 남았다. 눈에 보이는 표시만 지운 것이고 SynthID 는 그대로다.
   - 자홍색을 알파로 바꾸고, 분홍 테두리를 없애려고 가장자리를 2px 깎았다.
4. 스킬의 `verify_layers.py` 를 통과했다. 투명 비율은 엔진 92% · 작업등 99% · 작업대 86%.
5. [scene_config.json](engine/scene_config.json) 을 쓰고 `render_25d_parallax.py` 로 렌더했다.
   - 첫 렌더는 작업대(z 620)가 카메라가 다가갈 때 화면 아래로 거의 다 빠져나가서 z 를 850 으로 늘렸다.
   - 작업등은 천장 쪽 고정점을 축으로 2° 진자처럼 흔들리게 했다(`rot_pivot`).

## 측정

`cv2` 로 MP4 를 읽어 쟀다. 이음매는 마지막 프레임과 첫 프레임의 평균 밝기 차이이고, 괄호는 보통 프레임 사이 평균 변화량이다.

| 영상 | fps · 프레임 | 이음매 (평균 변화량) | 렌더 시간 |
|---|---|---|---|
| 등대 장면 1 | 60 · 480 | 1.88 (1.16) | 약 52초 |
| 등대 장면 3 | 60 · 480 | 1.26 (0.91) | 약 54초 |
| 엔진 정비소 | 60 · 480 | 1.79 (0.86) | 재지 않음 |

가장자리가 어두운 프레임 검사에서 엔진 영상 6프레임(417~422)이 걸렸는데, 열어 보니 원래 어두운 오른쪽 벽과 비네팅이었다. 배경판은 가장자리 픽셀을 늘려 채워서 빈 테두리가 생기지 않는다.

## 보인 한계

- 원본 없이 레이어를 따로 받아서 위치가 프롬프트와 달랐다. 4기통 대신 V8 엔진이 가운데 놓였고, 작업등은 가운데로, 작업대는 화면 아래 전체로 왔다.
- 엔진 레이어에 바닥 그림자가 없어 스탠드가 살짝 떠 보인다. 한 장에서 나눴다면 배경판에 남았을 그림자다.
- 작업등 철망 아래쪽 가는 선에 분홍빛이 조금 남았다.
- 가까운 레이어는 기본 강도(`medium`)에서도 크게 움직인다. 등대 장면 3 의 창틀(z 620)은 4초쯤 화면 밖으로 크게 밀려난다.

## 스킬 단계별로 쓴 것 / 바꾼 것

| 스킬 단계 | 이번 실습 |
|---|---|
| 1. `init_task.py` 작업 폴더·원본 정리 | 원본이 없어 안 씀 |
| 2. 깊이 분석, `prompts.md`·`prompts.json` 저장 | 스킬 가이드를 참고해 제미나이 앱용 `PROMPT.md` 를 따로 씀 |
| 3. Antigravity Nano Banana 3 로 투명 레이어 분리 | 제미나이 앱 + 자홍색 배경 + `key_layers.py` 로 대신함 |
| 4. `verify_layers.py` | 그대로 씀 |
| 5. `scene_config.json` + `render_25d_parallax.py` | 그대로 씀 (`medium` 값, z 는 장면마다 조정) |
| 6. 검수 4장 확인 | 그대로 씀 |

스킬은 `.claude/skills/` 에 설치하지 않았다. 원본 저장소를 받아 스크립트만 직접 실행했다.

## 실제로 친 명령

```bash
git clone --depth 1 https://github.com/maobao-ai/banana3-25d-parallax.git b3   # 2a1ba90
python3 -m venv venv && ./venv/bin/pip install pillow numpy opencv-python-headless imageio-ffmpeg
ln -s "$(./venv/bin/python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" bin/ffmpeg   # 시스템에 ffmpeg 가 없어서
export PATH=$PWD/bin:$PATH

# 엔진: 레이어 정리 → 스킬 검증 → 렌더 (task 폴더에 scene_config.json 을 둔다)
./venv/bin/python banana3-25d-parallax/tools/key_layers.py tasks/engine
./venv/bin/python b3/scripts/verify_layers.py --task-dir tasks/engine
./venv/bin/python b3/scripts/render_25d_parallax.py --config tasks/engine/scene_config.json
```
