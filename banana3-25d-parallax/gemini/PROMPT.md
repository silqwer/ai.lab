# 제미나이 앱용 프롬프트 · 엔진 정비소 (원본 1장 + 레이어 4장)

이번에는 스킬의 핵심 주장인 **"그림 한 장을 레이어로 나눈다"** 를 테스트한다. 그래서 순서가 지난번과 다르다.

1. **원본 1장**을 먼저 받는다 (`original.png`).
2. 그 원본을 첨부한 채로 **레이어 4장**을 하나씩 받는다 (`L1`~`L4`).
3. 다섯 장을 주면, 자홍색을 투명으로 바꾸고 `verify_layers.py` 로 원본과 겹쳐 보고, 60fps 영상으로 렌더할게.

사용법

- 블록 하나가 이미지 한 장이다. 블록을 통째로 복사해 붙여 넣는다.
- `L1`~`L4` 는 매번 **`original.png` 를 첨부**한다. 같은 대화에서 이어 가도 되지만, 그림이 조금씩 달라지면 새 대화를 열고 원본만 첨부해 다시 요청한다.
- 제미나이 앱은 투명 PNG 를 주지 않아서, 레이어 배경은 단색 자홍색 `#FF00FF` 로 받는다. 엔진·공구 그림에는 분홍이 거의 없어서 자홍색이 안전하다.
- 받은 그림은 블록 제목의 이름으로 저장해서 주면 된다.

| 파일 | 역할 | 깊이(z, 예정) |
|---|---|---|
| `original.png` | 원본 한 장 | - |
| `L1.png` | 뒷벽·바닥 (앞의 물건을 모두 지우고 메운 불투명 배경) | 2400 |
| `L2.png` | 주인공 엔진 + 엔진 스탠드 | 1300 |
| `L3.png` | 위에서 매달린 작업등 (진자처럼 흔들 예정) | 900 |
| `L4.png` | 맨 앞 작업대 모서리와 공구 | 620 |

---

## 0. `original.png` · 첨부 없음

```text
Generate one 16:9 landscape image at the highest resolution you can.

Style: detailed semi-realistic digital painting with a cinematic look, warm practical lighting, gentle film grain, clean readable shapes. No text anywhere.

Scene: a quiet small auto repair workshop at dusk, seen from a low eye level. Clear depth layers from far to near:
1. Far background: the back wall of the garage, a pegboard full of neatly hung wrenches and tools, a half-open roll-up door on the right showing a deep blue dusk sky, and a smooth grey concrete floor with faint oil stains. Soft cool light from the door.
2. Hero, midground: a car engine (an inline four-cylinder engine with a clean aluminium head, an exposed timing belt cover, an intake manifold and a few hoses) mounted on a dark red engine stand. It sits center-right, roughly from 45% to 85% of the width and from 30% to 90% of the height. It stands clearly apart from the wall, with floor visible all around it.
3. Near midground: a single caged work lamp hanging on a black cord from the top edge of the frame at about 27% from the left. The lamp itself sits at about 35% of the image height and glows warm, lighting the engine from the upper left. Nothing touches the lamp; there is open air all around it.
4. Extreme foreground: the edge of a steel workbench in the bottom-left corner, from the left edge to about 38% of the width and from about 78% of the height to the bottom, with a socket wrench, a few sockets and a rag on it. It runs off the left and bottom edges and is slightly out of focus.

Keep the four layers separated: the lamp does not overlap the engine, and the workbench does not overlap the engine. No people, no hands, no car body, no smoke, no sparks, no lens flare, no rain, no text, logos, signs or watermarks. No pink or magenta colors.
```

---

## 1. `L1.png` · 배경판 · 첨부 `original.png`

```text
Use the attached image as the exact reference. Generate one 16:9 image with the exact same framing, perspective, lighting, colors and brushwork. Do not crop, zoom, pan, add borders, or shift anything.

Remove these objects completely: the engine and its red engine stand, the hanging work lamp and its cord, and the workbench with all the tools and the rag in the bottom-left corner.

Fill every removed area seamlessly with what would naturally be behind it: continue the pegboard wall with its hung tools, continue the grey concrete floor with faint oil stains all the way to the bottom and left edges, and continue the empty air of the workshop. Keep the warm glow on the wall and floor where the lamp light used to fall, but no lamp is visible.

The result is a full, opaque background with no empty or flat-color areas. No text, logos or watermarks.
```

## 2. `L2.png` · 엔진 · 첨부 `original.png`

```text
Use the attached image as the exact reference. Generate one 16:9 image with the exact same framing, perspective, lighting, colors and brushwork. Do not crop, zoom, pan, add borders, or shift anything.

Keep ONLY the car engine and its dark red engine stand, at exactly the same position, size and shape as in the reference, including the warm lamp light on it.

Replace everything else (the wall, the floor, the roll-up door, the hanging lamp, the workbench and the tools) with a perfectly flat, solid #FF00FF magenta background. No gradient, texture, floor shadow, glow or haze in the magenta. No magenta or pink inside the engine. Crisp silhouette edges, no halo, no white rim. No text, logos or watermarks.
```

## 3. `L3.png` · 작업등 · 첨부 `original.png`

```text
Use the attached image as the exact reference. Generate one 16:9 image with the exact same framing, perspective, lighting, colors and brushwork. Do not crop, zoom, pan, add borders, or shift anything.

Keep ONLY the hanging caged work lamp and its black cord, from the top edge of the frame down to the lamp, at exactly the same position, size and shape as in the reference. The lamp bulb glows warm, but the glow stays inside the lamp cage.

Replace everything else (the wall, the floor, the door, the engine, the stand, the workbench and the tools) with a perfectly flat, solid #FF00FF magenta background. No gradient, texture, light rays, glow or haze in the magenta. No magenta or pink inside the lamp. Crisp silhouette edges, no halo, no white rim. No text, logos or watermarks.
```

## 4. `L4.png` · 앞쪽 작업대 · 첨부 `original.png`

```text
Use the attached image as the exact reference. Generate one 16:9 image with the exact same framing, perspective, lighting, colors and brushwork. Do not crop, zoom, pan, add borders, or shift anything.

Keep ONLY the steel workbench edge in the bottom-left corner with the socket wrench, the sockets and the rag on it, at exactly the same position, size and shape as in the reference, still slightly out of focus. It runs off the left and bottom edges.

Replace everything else (the wall, the floor, the door, the engine, the stand and the hanging lamp) with a perfectly flat, solid #FF00FF magenta background. No gradient, texture, shadow, glow or haze in the magenta. No magenta or pink inside the workbench. Crisp silhouette edges, no halo, no white rim. No text, logos or watermarks.
```

---

## 다시 요청할 때

구도가 틀어졌을 때 (`L1`~`L4`)

```text
The position or size changed. Match the attached reference exactly: same framing, same object positions and sizes, nothing moved, cropped or zoomed. Try again.
```

배경이 자홍색 단색이 아닐 때 (`L2`~`L4`)

```text
The background must be one perfectly flat solid #FF00FF color with no shading, shadow, glow, texture or gradient at all. Keep the subject exactly the same and try again.
```

`L1` 에 엔진이나 작업등이 남아 있을 때

```text
The engine, the engine stand, the hanging lamp and the workbench must be completely gone. Fill those areas with the pegboard wall and the concrete floor that would be behind them. Try again.
```
