#!/usr/bin/env node
// 제미나이에게 올릴 참고 이미지를 만든다 (1920x1080).
// gemini/refs/ 의 16장은 SVG 대체 레이어 시절의 assets/layers/ 로 만든 것이다(커밋 a4a63a4).
// 지금 다시 돌리면 제미나이 레이어로 만들어진다.
// - sN-1-composite.jpg : 세 장을 겹친 완성 장면
// - sN-2-scene.jpg     : 배경 원본
// - sN-3-mid-magenta.png / sN-4-near-magenta.png : 투명한 곳을 #FF00FF 으로 채운 전경
// 사용: node nano-banana-parallax/tools/make-gemini-refs.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sharp = createRequire(path.resolve(here, '../../.claude/skills/nano-banana-parallax/scripts/package.json'))('sharp');
const layers = path.resolve(here, '../assets/layers');
const out = path.resolve(here, '../gemini/refs');
await fs.mkdir(out, { recursive: true });

const W = 1920;
const H = 1080;
const small = (f) => sharp(path.join(layers, f)).resize(W, H).png().toBuffer();
const KEY = { r: 255, g: 0, b: 255, alpha: 1 };

for (const s of [1, 2, 3, 4]) {
  const [scene, mid, near] = await Promise.all(['scene', 'mid', 'near'].map((p) => small(`s${s}-${p}-3840.webp`)));
  await sharp(scene).composite([{ input: mid }, { input: near }]).jpeg({ quality: 88 }).toFile(path.join(out, `s${s}-1-composite.jpg`));
  await sharp(scene).jpeg({ quality: 88 }).toFile(path.join(out, `s${s}-2-scene.jpg`));
  for (const [n, buf] of [['3-mid', mid], ['4-near', near]]) {
    await sharp({ create: { width: W, height: H, channels: 4, background: KEY } })
      .composite([{ input: buf }])
      .flatten({ background: KEY })
      .png()
      .toFile(path.join(out, `s${s}-${n}-magenta.png`));
  }
}
console.log(`refs -> ${out}`);
