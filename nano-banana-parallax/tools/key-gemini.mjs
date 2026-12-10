#!/usr/bin/env node
// 제미나이 앱에서 받은 그림(gemini/out-raw/*.png)을 스킬 파이프라인에 넣을 수 있게 정리한다.
// 1) 오른쪽 아래 반투명 흰 반짝이 워터마크를 되돌린다.
//    자홍색(255,0,255) 바탕에서는 G = a*255 이므로, 그 그림에서 워터마크 투명도 지도를 뽑아
//    모든 그림에 원래색 = (픽셀 - a*255) / (1 - a) 를 적용한다.
// 2) 중경·근경은 자홍색을 알파로 바꾸고, 가장자리에 섞인 자홍색을 빼낸다.
// 결과: <out-dir>/sN_<scene|mid|near>_raw.png (build-layers-gemini.sh 가 이어서 쓴다)
//
// 사용: node nano-banana-parallax/tools/key-gemini.mjs <out-dir>
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(path.resolve(here, '../../.claude/skills/nano-banana-parallax/scripts/package.json'))('sharp');
const rawDir = path.resolve(here, '../gemini/out-raw');
const outDir = path.resolve(process.argv[2] || 'work');
await fs.mkdir(outDir, { recursive: true });

const load = async (name) => {
  const { data, info } = await sharp(path.join(rawDir, `${name}.png`)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};

// 워터마크 상자 (2720x1530 기준, 중심 약 2600,1410 · 지름 약 50px)
const BOX = { x0: 2550, y0: 1360, x1: 2650, y1: 1460 };

// 1) 워터마크 투명도 지도: 근경 1 은 오른쪽 아래가 비어 있는 자홍색이다.
const ref = await load('s1-near');
const alphaMap = new Float32Array((BOX.x1 - BOX.x0) * (BOX.y1 - BOX.y0));
for (let y = BOX.y0; y < BOX.y1; y++) {
  for (let x = BOX.x0; x < BOX.x1; x++) {
    const g = ref.data[(y * ref.width + x) * 3 + 1];
    const a = g < 6 ? 0 : g / 255;
    alphaMap[(y - BOX.y0) * (BOX.x1 - BOX.x0) + (x - BOX.x0)] = Math.min(a, 0.85);
  }
}

const unWatermark = ({ data, width }) => {
  for (let y = BOX.y0; y < BOX.y1; y++) {
    for (let x = BOX.x0; x < BOX.x1; x++) {
      const a = alphaMap[(y - BOX.y0) * (BOX.x1 - BOX.x0) + (x - BOX.x0)];
      if (a === 0) continue;
      const i = (y * width + x) * 3;
      for (let c = 0; c < 3; c++) data[i + c] = Math.max(0, Math.min(255, Math.round((data[i + c] - a * 255) / (1 - a))));
    }
  }
};

// 2) 자홍색 → 알파. m = min(R,B) - G 가 클수록 자홍색에 가깝다.
//    가장자리 1~2px 은 자홍색이 섞여 분홍 테두리가 되므로, 알파를 ERODE_RADIUS 만큼 깎아 그 띠를 버린다.
//    남은 픽셀에 자홍빛이 있으면(R·B 가 둘 다 G 보다 큼) 그만큼 뺀다.
const OPAQUE_BELOW = 20;
const CLEAR_ABOVE = 225;
const ERODE_RADIUS = 2;

const keyMagenta = ({ data, width, height }) => {
  const total = width * height;
  const alpha = new Float32Array(total);
  for (let p = 0; p < total; p++) {
    const m = Math.min(data[p * 3], data[p * 3 + 2]) - data[p * 3 + 1];
    alpha[p] = m <= OPAQUE_BELOW ? 1 : m >= CLEAR_ABOVE ? 0 : (CLEAR_ABOVE - m) / (CLEAR_ABOVE - OPAQUE_BELOW);
  }
  // 가로·세로 두 번에 나눈 최솟값 필터 (정사각 침식)
  const tmp = new Float32Array(total);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let v = 1;
      for (let d = -ERODE_RADIUS; d <= ERODE_RADIUS; d++) {
        const xx = Math.min(width - 1, Math.max(0, x + d));
        v = Math.min(v, alpha[y * width + xx]);
      }
      tmp[y * width + x] = v;
    }
  }
  const out = Buffer.alloc(total * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      let a = 1;
      for (let d = -ERODE_RADIUS; d <= ERODE_RADIUS; d++) {
        const yy = Math.min(height - 1, Math.max(0, y + d));
        a = Math.min(a, tmp[yy * width + x]);
      }
      let r = data[p * 3];
      const g = data[p * 3 + 1];
      let b = data[p * 3 + 2];
      const spill = Math.min(r, b) - g;
      if (spill > 0) {
        r -= spill;
        b -= spill;
      }
      out[p * 4] = r;
      out[p * 4 + 1] = g;
      out[p * 4 + 2] = b;
      out[p * 4 + 3] = Math.round(a * 255);
    }
  }
  return out;
};

// 장면 1 근경: 오른쪽 솔가지가 등대를 가려서, 화면 가운데 오른쪽(x 55% 이후)을 바깥으로 11% 민다.
// 스킬이 권하는 '전경을 바깥 가장자리로 밀어 넣기'를 그림 단계에서 한 것이다.
const tuckRight = ({ data, width, height }, fromX, shift) => {
  for (let y = 0; y < height; y++) {
    for (let x = width - 1; x >= fromX; x--) {
      const src = x - shift;
      const i = (y * width + x) * 3;
      if (src >= fromX) {
        const j = (y * width + src) * 3;
        data[i] = data[j];
        data[i + 1] = data[j + 1];
        data[i + 2] = data[j + 2];
      } else {
        data[i] = 255;
        data[i + 1] = 0;
        data[i + 2] = 255;
      }
    }
  }
};

for (const s of [1, 2, 3, 4]) {
  for (const plane of ['scene', 'mid', 'near']) {
    const img = await load(`s${s}-${plane}`);
    unWatermark(img);
    if (s === 1 && plane === 'near') tuckRight(img, Math.round(img.width * 0.55), Math.round(img.width * 0.11));
    const file = path.join(outDir, `s${s}_${plane}_raw.png`);
    if (plane === 'scene') {
      await sharp(img.data, { raw: { width: img.width, height: img.height, channels: 3 } }).png().toFile(file);
    } else {
      await sharp(keyMagenta(img), { raw: { width: img.width, height: img.height, channels: 4 } }).png().toFile(file);
    }
    console.log(`-> ${path.basename(file)}`);
  }
}
