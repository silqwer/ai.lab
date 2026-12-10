# 제미나이 앱용 이미지 프롬프트 (12장)

블록 하나에 이미지 한 장이야. 블록을 통째로 복사해서 제미나이 앱에 붙여 넣고, 블록 위에 적힌 참고 이미지를 같이 올리면 돼.

- 참고 이미지는 `refs/` 에 있어. 구도를 맞추는 용도야.
- 중경·근경을 만들 때는 그 장면에서 먼저 받은 배경 그림도 두 번째 이미지로 같이 올려 줘. 빛과 색이 맞춰져.
- 받은 그림은 블록 제목에 적힌 이름(`s1-scene.png` 등)으로 저장해서 나한테 주면 돼. 자홍색을 투명으로 빼는 일과 4K 변환은 내가 할게.
- 구도가 틀어지면 맨 아래 "다시 요청" 문장을 붙여 넣어.

---

## 장면 1 · 커버, 해 질 녘 곶과 등대

### `s1-scene.png` · 참고 `refs/s1-2-scene.jpg`

```text
Generate one 16:9 landscape image at the highest resolution you can. Keep the exact composition of the attached reference (same positions, sizes and horizon height) and repaint it in this style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, rich but gentle color, a cohesive storybook travel-poster feel on a quiet Korean fishing cape in midsummer.

Scene: a full-frame summer sunset over the sea. The horizon sits at 68% of the image height. A large soft sun hangs just above the horizon at 35% from the left. On the right, a rocky cliff rises with a small white-and-red lighthouse on top at about 80% from the left. Keep the sky from 10% to 55% height across the left and center calm and smooth (warm gradient, only a few thin clouds) because a large title will sit there. Keep the lower-left corner and the right edge simple and understated.

No text, letters, numbers, logos, watermarks or borders. No pure white or pure black. Any people are tiny and far away.
```

### `s1-mid.png` · 참고 `refs/s1-3-mid-magenta.png` (+ 받은 `s1-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: dark coastal boulders in the lower-left corner, from the left edge to about 59% of the width, with the top of the rocks below 65% of the image height. They run off the left and bottom edges. A few tufts of seaside grass grow on the left part of the rocks only. Sunset light catches their upper edges softly in warm orange.

Everything else is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

### `s1-near.png` · 참고 `refs/s1-4-near-magenta.png` (+ 받은 `s1-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: close-up pine branches with needle clusters, almost in silhouette. One branch enters from the top-left corner and reaches about 30% across and 24% down. A second cluster enters from the right edge between 28% and 53% of the height and reaches about 15% into the frame. Deep green-brown with faint warm sunset edge tones. The center of the frame stays completely clear.

Everything else is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

## 장면 2 · 밤 포구 마을

### `s2-scene.png` · 참고 `refs/s2-2-scene.jpg`

```text
Generate one 16:9 landscape image at the highest resolution you can. Keep the exact composition of the attached reference (same positions, sizes and horizon height) and repaint it in this style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, rich but gentle color, a cohesive storybook travel-poster feel on a quiet Korean fishing cape in midsummer.

Scene: a calm harbor village at night. A thin crescent moon sits high at about 21% from the left. A small lighthouse with a lit lamp stands on a low point on the left at about 15% from the left. Warm village lights and low houses line the right side of the shore between 60% and 72% of the height, reflecting on the dark water below. Keep the sky from the center to the upper right (10% to 50% height) calm and dark blue with only sparse stars because text will sit there. Keep the left edge and the lower right simple.

No text, letters, numbers, logos, signs, watermarks or borders. No pure white or pure black. Any people are tiny and far away.
```

### `s2-mid.png` · 참고 `refs/s2-3-mid-magenta.png` (+ 받은 `s2-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: a small wooden fishing boat in the lower-right corner, from about 64% of the width to the right edge and from 74% of the height to the bottom. It runs off the right and bottom edges. Two warm lanterns hang on the boat and softly light its hull at night.

Everything else is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

### `s2-near.png` · 참고 `refs/s2-4-near-magenta.png` (+ 받은 `s2-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: a thick weathered wooden mooring post with coiled rope wrapped around it, on the left edge of the frame. It fills the full height from top to bottom and spans the left 0% to 19% of the width. Cool moonlight on one side, warm village glow on the other, mostly in shadow.

Everything else is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

## 장면 3 · 등명실, 창 너머 밤바다

### `s3-scene.png` · 참고 `refs/s3-2-scene.jpg`

```text
Generate one 16:9 landscape image at the highest resolution you can. Keep the exact composition of the attached reference (same positions, sizes and horizon height) and repaint it in this style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, rich but gentle color, a cohesive storybook travel-poster feel on a quiet Korean fishing cape in midsummer.

Scene: the open night sea seen from high up, full frame. A starry sky with the horizon at 58% of the height and a faint distant island with one tiny light on the right. A soft pale lighthouse beam starts near the center (about 50% across, 45% down) and sweeps to the right edge, widening as it goes. Keep the upper-left sky calm with fewer stars because text will sit there. The bottom 30% is dark rippling water.

No text, letters, numbers, logos, watermarks or borders. No pure white or pure black.
```

### `s3-mid.png` · 참고 `refs/s3-3-mid-magenta.png` (+ 받은 `s3-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: inside the lantern room at the top of a lighthouse. A large glowing Fresnel lighthouse lens with ribbed glass rings sits on a dark pedestal at the bottom center, between 42% and 58% of the width and between 64% and 78% of the height, with a warm golden glow. A brass safety railing with vertical posts runs across the full width from 72% of the height down to the bottom.

Everything above 64% of the height, and every gap between railing posts, is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp edges, no halo, no white rim light. No text, logos or watermarks.
```

### `s3-near.png` · 참고 `refs/s3-4-near-magenta.png` (+ 받은 `s3-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer with a window hole: the window panes are a perfectly flat, solid #FF00FF magenta. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its color temperature.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: the inner wall of a lighthouse lantern room, seen straight on, filling the whole frame. One large window opening is cut into it from 13.5% to 86.5% of the width and from 14% to 80% of the height. Inside the opening, two vertical window bars sit at about 38% and 62% of the width and one horizontal bar at about 47% of the height. The wall around the window is dark warm-brown painted metal with a deep window frame and a sill along the bottom, lit faintly gold from below.

Every pane between the window bars is flat solid #FF00FF with no gradient, reflection, texture, shadow or glow. No magenta or pink in the wall. Crisp edges, no halo. No text, logos or watermarks.
```

## 장면 4 · 새벽 일출 산책

### `s4-scene.png` · 참고 `refs/s4-2-scene.jpg`

```text
Generate one 16:9 landscape image at the highest resolution you can. Keep the exact composition of the attached reference (same positions, sizes and horizon height) and repaint it in this style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, rich but gentle color, a cohesive storybook travel-poster feel on a quiet Korean fishing cape in midsummer.

Scene: a soft summer dawn over the sea, bright and airy. A small lighthouse stands on a headland on the far left at about 11% from the left. The sun is rising on the horizon at about 75% from the left, and the horizon sits at 69% of the height. Keep the sky from 10% to 55% height in the center very pale, smooth and bright (cream, peach and light blue) because dark text will sit there. Keep the bottom 25% and the top-right corner simple.

No text, letters, numbers, logos, watermarks or borders. No pure white or pure black. Any people are tiny and far away.
```

### `s4-mid.png` · 참고 `refs/s4-3-mid-magenta.png` (+ 받은 `s4-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: gentle sand dunes with tall beach grass across the full width of the bottom, from 75% of the height down. They run off the left, right and bottom edges. Warm low dawn light from the right.

Everything above the dune line is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

### `s4-near.png` · 참고 `refs/s4-4-near-magenta.png` (+ 받은 `s4-scene.png`)

```text
Generate one 16:9 landscape image at the highest resolution you can. It is a cutout layer: the subject sits on a perfectly flat, solid #FF00FF magenta background. Keep the exact shape placement of the first attached reference, where magenta means empty. If a second image is attached, match its light direction, color temperature and haze.

Style: hand-painted gouache illustration on lightly textured paper, soft painterly edges, storybook travel-poster feel.

Subject: a close-up pine branch entering from the top-right corner, from about 73% of the width to the right edge and from the top down to about 20% of the height. Soft dawn backlight with warm edges, deep green needles.

Everything else is flat solid #FF00FF with no gradient, texture, shadow, glow or haze. No magenta or pink inside the subject. Crisp silhouette edges, no halo, no white rim light. No text, logos or watermarks.
```

---

## 다시 요청

구도가 틀어졌을 때:

```text
The composition drifted from the reference. Redo it keeping the exact positions and sizes from the reference image; change only the painting style. Keep it 16:9.
```

자홍색 부분에 그림자나 그라데이션이 생겼을 때:

```text
The magenta area has shading or gradients. Redo it with every empty area as perfectly flat solid #FF00FF, and no magenta or pink inside the subject.
```
