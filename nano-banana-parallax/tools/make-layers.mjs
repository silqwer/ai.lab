#!/usr/bin/env node
// Nano Banana 3 대신 쓰는 대체 레이어 생성기.
// GEMINI_API_KEY 가 없어 `layer_pipeline.mjs generate` 를 못 돌리므로,
// 같은 구도(z-scene 불투명 + z-mid / z-near 투명 RGBA, 3840x2160)를 SVG 로 그려 PNG 로 굽는다.
// 결과 PNG 는 스킬의 export-base / clean-rgba / inspect-alpha 에 그대로 넣는다.
//
// 사용: node nano-banana-parallax/tools/make-layers.mjs <out-dir>

import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const skillScripts = path.resolve(here, '../../.claude/skills/nano-banana-parallax/scripts/package.json');
const sharp = createRequire(skillScripts)('sharp');

const W = 3840;
const H = 2160;
const outDir = path.resolve(process.argv[2] || 'work');

// 결정론적 난수 (매번 같은 그림)
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 0..W 를 지나는 울퉁불퉁한 능선 (아래쪽은 화면 밖까지 닫음)
function ridge(r, { y, amp, step = 60, x0 = -40, x1 = W + 40, bottom = H + 40, rough = 0.5 }) {
  const pts = [];
  let cur = y;
  for (let x = x0; x <= x1; x += step) {
    cur += (r() - 0.5) * amp * rough;
    cur = cur * 0.85 + y * 0.15;
    pts.push(`${x.toFixed(0)},${(cur + Math.sin(x / 300) * amp * 0.3).toFixed(0)}`);
  }
  return `M${x0},${bottom} L${pts.join(' L')} L${x1},${bottom} Z`;
}

function stars(r, n, yMax, color = '#f3ead8') {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = r() * yMax;
    const rad = 1.5 + r() * 3.5;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(1)}" fill="${color}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

function seaStripes(r, y0, y1, color, n = 40) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const y = y0 + (y1 - y0) * (i / n) ** 1.6 + r() * 6;
    const x = r() * W;
    const w = 80 + r() * 600 * (1 + i / n);
    out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(3 + i * 0.25).toFixed(1)}" rx="3" fill="${color}" opacity="${(0.18 + r() * 0.25).toFixed(2)}"/>`;
  }
  return out;
}

// 등대 (x = 중심, base = 바닥 y, h = 높이)
function lighthouse(x, base, h, { body = '#efe6d6', band = '#b8473a', lamp = '#ffd27a', glow = true } = {}) {
  const wb = h * 0.2;
  const wt = h * 0.13;
  const top = base - h;
  const bands = [0.18, 0.46, 0.74]
    .map((f) => {
      const y = base - h * f;
      const hw = wb / 2 - ((wb - wt) / 2) * f;
      const y2 = y - h * 0.12;
      const hw2 = wb / 2 - ((wb - wt) / 2) * (f + 0.12);
      return `<path d="M${x - hw},${y} L${x + hw},${y} L${x + hw2},${y2} L${x - hw2},${y2} Z" fill="${band}"/>`;
    })
    .join('');
  return `
    ${glow ? `<circle cx="${x}" cy="${top - h * 0.12}" r="${h * 0.5}" fill="url(#lampGlow)"/>` : ''}
    <path d="M${x - wb / 2},${base} L${x + wb / 2},${base} L${x + wt / 2},${top} L${x - wt / 2},${top} Z" fill="${body}"/>
    ${bands}
    <rect x="${x - wt * 0.75}" y="${top - h * 0.03}" width="${wt * 1.5}" height="${h * 0.035}" fill="#2b2a33"/>
    <rect x="${x - wt * 0.42}" y="${top - h * 0.17}" width="${wt * 0.84}" height="${h * 0.14}" fill="${lamp}"/>
    <path d="M${x - wt * 0.55},${top - h * 0.17} L${x + wt * 0.55},${top - h * 0.17} L${x},${top - h * 0.26} Z" fill="#2b2a33"/>`;
}

// 소나무 가지 덩어리: 가장자리에 붙은 침엽 실루엣
function pineCluster(r, cx, cy, size, color, count = 26) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = r() * size * 0.6;
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d * 0.6;
    const s = size * (0.25 + r() * 0.3);
    const rot = (r() - 0.5) * 50;
    out += `<g transform="translate(${x.toFixed(0)},${y.toFixed(0)}) rotate(${rot.toFixed(0)})">`;
    for (let k = -4; k <= 4; k++) {
      out += `<path d="M0,0 L${(s * 0.95).toFixed(0)},${(k * s * 0.07).toFixed(0)} L${(s * 0.95).toFixed(0)},${(k * s * 0.07 + s * 0.03).toFixed(0)} Z" fill="${color}"/>`;
      out += `<path d="M0,0 L${(-s * 0.95).toFixed(0)},${(k * s * 0.07).toFixed(0)} L${(-s * 0.95).toFixed(0)},${(k * s * 0.07 + s * 0.03).toFixed(0)} Z" fill="${color}"/>`;
    }
    out += `<ellipse cx="0" cy="0" rx="${(s * 0.75).toFixed(0)}" ry="${(s * 0.32).toFixed(0)}" fill="${color}"/></g>`;
  }
  return out;
}

function branch(x0, y0, x1, y1, width, color) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 - Math.abs(x1 - x0) * 0.08;
  return `<path d="M${x0},${y0} Q${mx},${my} ${x1},${y1}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round"/>`;
}

function grassTufts(r, y, n, color, hMax, xMax = W) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = r() * xMax;
    const base = y + r() * 160;
    const blades = 4 + Math.floor(r() * 5);
    for (let b = 0; b < blades; b++) {
      const h = hMax * (0.4 + r() * 0.6);
      const lean = (r() - 0.5) * h * 0.6;
      out += `<path d="M${(x + b * 10).toFixed(0)},${base.toFixed(0)} Q${(x + lean * 0.5).toFixed(0)},${(base - h * 0.6).toFixed(0)} ${(x + lean).toFixed(0)},${(base - h).toFixed(0)} L${(x + b * 10 + 14).toFixed(0)},${base.toFixed(0)} Z" fill="${color}"/>`;
    }
  }
  return out;
}

const defs = `
  <defs>
    <radialGradient id="lampGlow">
      <stop offset="0" stop-color="#ffe2a0" stop-opacity="0.75"/>
      <stop offset="0.35" stop-color="#ffcf7a" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="sunGlow">
      <stop offset="0" stop-color="#ffd9a3" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#ffd9a3" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffe9b8" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/>
    </linearGradient>
  </defs>`;

const svg = (body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs}${body}</svg>`;

// ---------- 장면 1: 해 질 녘 곶 (커버) ----------
function s1Scene() {
  const r = rng(11);
  return svg(`
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c2846"/><stop offset="0.45" stop-color="#4a4a72"/>
      <stop offset="0.72" stop-color="#c9786a"/><stop offset="1" stop-color="#f0a46e"/>
    </linearGradient>
    <rect width="${W}" height="1470" fill="url(#g1)"/>
    ${stars(r, 120, 520)}
    <circle cx="1350" cy="1440" r="420" fill="url(#sunGlow)"/>
    <circle cx="1350" cy="1460" r="130" fill="#ffd3a0"/>
    <path d="${ridge(r, { y: 1400, amp: 50, x0: -40, x1: 1100 })}" fill="#5a4a6a" opacity="0.7"/>
    <linearGradient id="sea1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d98a6c"/><stop offset="0.25" stop-color="#5d5476"/><stop offset="1" stop-color="#1e2340"/>
    </linearGradient>
    <rect y="1460" width="${W}" height="${H - 1460}" fill="url(#sea1)"/>
    ${seaStripes(r, 1470, H, '#ffd9b0', 70)}
    <path d="M2380,${H} L2460,1520 L2620,1380 L2800,1270 L3060,1225 L3300,1250 L3560,1180 L3900,1160 L3900,${H} Z" fill="#2e2638"/>
    <path d="M2460,1520 L2620,1380 L2800,1270 L2900,1300 L2700,1460 Z" fill="#3d3247"/>
    ${lighthouse(3080, 1240, 560)}
    <rect x="3180" y="1170" width="150" height="80" fill="#3a2f42"/>
    <rect x="3215" y="1195" width="34" height="34" fill="#ffcf7a"/>
  `);
}
function s1Mid() {
  const r = rng(12);
  // 커버 제목 아래쪽을 살짝 가리는 앞바위 (왼쪽~가운데, 바닥에서 솟음)
  return svg(`
    <path d="M-40,${H + 40} L-40,1500 L180,1430 L420,1480 L640,1400 L900,1470 L1150,1560 L1420,1620 L1700,1700 L1960,1820 L2200,1980 L2360,${H + 40} Z" fill="#241d2e"/>
    <path d="M180,1430 L420,1480 L520,1560 L300,1600 Z" fill="#34293f"/>
    <path d="M900,1470 L1150,1560 L1080,1650 L860,1600 Z" fill="#34293f"/>
    ${grassTufts(r, 1440, 22, '#1b1624', 110, 1100)}
  `);
}
function s1Near() {
  const r = rng(13);
  return svg(`
    ${branch(-60, 120, 980, 260, 46, '#141019')}
    ${branch(300, 180, 760, 520, 22, '#141019')}
    ${pineCluster(r, 380, 200, 520, '#141019', 30)}
    ${pineCluster(r, 860, 300, 340, '#141019', 18)}
    ${branch(W + 60, 820, 3420, 980, 40, '#141019')}
    ${pineCluster(r, 3640, 900, 460, '#141019', 26)}
  `);
}

// ---------- 장면 2: 밤 포구 마을 ----------
function s2Scene() {
  const r = rng(21);
  let houses = '';
  let x = 1500;
  while (x < 3900) {
    const w = 120 + r() * 160;
    const h = 120 + r() * 200;
    const base = 1520 + r() * 20;
    const col = ['#2c3350', '#353b5c', '#283048'][Math.floor(r() * 3)];
    houses += `<rect x="${x.toFixed(0)}" y="${(base - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${col}"/>`;
    houses += `<path d="M${(x - 12).toFixed(0)},${(base - h).toFixed(0)} L${(x + w / 2).toFixed(0)},${(base - h - 70).toFixed(0)} L${(x + w + 12).toFixed(0)},${(base - h).toFixed(0)} Z" fill="#20253c"/>`;
    const lit = Math.floor(r() * 3);
    for (let i = 0; i < lit; i++) {
      const wx = x + 20 + r() * (w - 60);
      const wy = base - h + 30 + r() * (h - 80);
      houses += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="30" height="38" fill="#ffc96b"/>`;
      houses += `<rect x="${(wx + 4).toFixed(0)}" y="${(1560 + (base - wy) * 0.6).toFixed(0)}" width="22" height="${(60 + r() * 120).toFixed(0)}" fill="#ffc96b" opacity="0.35"/>`;
    }
    x += w + 10 + r() * 40;
  }
  return svg(`
    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0d1430"/><stop offset="0.7" stop-color="#1f2a52"/><stop offset="1" stop-color="#34406a"/>
    </linearGradient>
    <rect width="${W}" height="1560" fill="url(#g2)"/>
    ${stars(r, 260, 1100)}
    <circle cx="820" cy="420" r="110" fill="#f4ead2"/>
    <circle cx="860" cy="400" r="104" fill="#16204a" opacity="0.55"/>
    <path d="${ridge(r, { y: 1300, amp: 90 })}" fill="#1a2242"/>
    <path d="${ridge(r, { y: 1420, amp: 60 })}" fill="#151c38"/>
    <rect y="1520" width="${W}" height="${H - 1520}" fill="#121a36"/>
    ${houses}
    ${seaStripes(r, 1560, H, '#8ea4d8', 60)}
    ${lighthouse(560, 1480, 260, { glow: true })}
  `);
}
function s2Mid() {
  // 오른쪽 아래로 잘려 나가는 작은 어선
  return svg(`
    <path d="M2380,1880 L3900,1860 L3900,2200 L2600,2200 Z" fill="#1d2440"/>
    <path d="M2380,1880 L3900,1860 L3900,1920 L2420,1940 Z" fill="#b8473a"/>
    <rect x="3000" y="1600" width="420" height="270" fill="#e6dccb"/>
    <rect x="3040" y="1640" width="90" height="80" fill="#ffc96b"/>
    <rect x="3170" y="1640" width="90" height="80" fill="#2c3350"/>
    <rect x="3380" y="1240" width="22" height="640" fill="#1a1f33"/>
    <path d="M3391,1260 L3700,1720" stroke="#1a1f33" stroke-width="8"/>
    <path d="M3391,1260 L3100,1600" stroke="#1a1f33" stroke-width="8"/>
    <circle cx="3391" cy="1240" r="16" fill="#ffd27a"/>
  `);
}
function s2Near() {
  const r = rng(23);
  // 왼쪽 가장자리 나무 기둥 + 밧줄
  let rope = '';
  for (let i = 0; i < 9; i++) {
    rope += `<ellipse cx="260" cy="${1100 + i * 46}" rx="190" ry="30" fill="none" stroke="#3a2c22" stroke-width="22"/>`;
  }
  return svg(`
    <rect x="-40" y="-40" width="340" height="${H + 80}" fill="#22180f"/>
    <rect x="40" y="-40" width="40" height="${H + 80}" fill="#2e2216"/>
    <rect x="200" y="-40" width="24" height="${H + 80}" fill="#1a120b"/>
    ${rope}
    <path d="M300,1300 Q620,1500 760,${H + 40}" stroke="#3a2c22" stroke-width="26" fill="none"/>
    ${Array.from({ length: 6 }, () => `<rect x="${(20 + r() * 240).toFixed(0)}" y="${(r() * H).toFixed(0)}" width="${(30 + r() * 80).toFixed(0)}" height="6" fill="#120c07"/>`).join('')}
  `);
}

// ---------- 장면 3: 등명실 창 너머 (창문 개구부 분리) ----------
function s3Scene() {
  const r = rng(31);
  return svg(`
    <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1028"/><stop offset="1" stop-color="#22305a"/>
    </linearGradient>
    <rect width="${W}" height="1260" fill="url(#g3)"/>
    ${stars(r, 320, 1150)}
    <path d="M1920,980 L${W + 200},620 L${W + 200},1340 Z" fill="url(#beam)"/>
    <rect y="1250" width="${W}" height="${H - 1250}" fill="#0f1832"/>
    ${seaStripes(r, 1260, H, '#9fb4e6', 80)}
    <path d="M2600,1250 L2700,1236 L2820,1250 Z" fill="#1d2440"/>
    <circle cx="2700" cy="1232" r="8" fill="#ffd27a"/>
  `);
}
function s3Near() {
  // 방 안 벽(어두운 테) + 가운데 큰 창 = 투명 구멍, 창살
  const wx0 = 520, wy0 = 300, wx1 = 3320, wy1 = 1720;
  const mullions = [1453, 2387].map((x) => `<rect x="${x - 18}" y="${wy0}" width="36" height="${wy1 - wy0}" fill="#2a2420"/>`).join('');
  return svg(`
    <path fill-rule="evenodd" d="M-40,-40 H${W + 40} V${H + 40} H-40 Z M${wx0},${wy0} H${wx1} V${wy1} H${wx0} Z" fill="#1c1714"/>
    <rect x="${wx0 - 40}" y="${wy0 - 40}" width="${wx1 - wx0 + 80}" height="40" fill="#3a302a"/>
    <rect x="${wx0 - 40}" y="${wy1}" width="${wx1 - wx0 + 80}" height="70" fill="#4a3d33"/>
    <rect x="${wx0 - 40}" y="${wy0}" width="40" height="${wy1 - wy0}" fill="#3a302a"/>
    <rect x="${wx1}" y="${wy0}" width="40" height="${wy1 - wy0}" fill="#3a302a"/>
    ${mullions}
    <rect x="${wx0}" y="${(wy0 + wy1) / 2 - 14}" width="${wx1 - wx0}" height="28" fill="#2a2420"/>
  `);
}
function s3Mid() {
  // 아래쪽에서 솟은 등명기 렌즈 받침 + 난간
  return svg(`
    <rect x="-40" y="1560" width="${W + 80}" height="30" fill="#8a6a3c"/>
    ${Array.from({ length: 28 }, (_, i) => `<rect x="${i * 142}" y="1580" width="14" height="700" fill="#6e5530"/>`).join('')}
    <path d="M1500,${H + 40} L1580,1620 L2260,1620 L2340,${H + 40} Z" fill="#3a2e22"/>
    <rect x="1620" y="1380" width="600" height="250" rx="40" fill="#c99a4a"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="1640" y="${1400 + i * 38}" width="560" height="14" fill="#f6d79a" opacity="0.8"/>`).join('')}
    <ellipse cx="1920" cy="1500" rx="130" ry="80" fill="#fff1c6" opacity="0.9"/>
  `);
}

// ---------- 장면 4: 새벽 (피날레) ----------
function s4Scene() {
  const r = rng(41);
  return svg(`
    <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9fbcd4"/><stop offset="0.6" stop-color="#e9d2bf"/><stop offset="1" stop-color="#f6c79c"/>
    </linearGradient>
    <rect width="${W}" height="1500" fill="url(#g4)"/>
    <circle cx="2880" cy="1500" r="520" fill="url(#sunGlow)"/>
    <circle cx="2880" cy="1500" r="120" fill="#fff0d6"/>
    <path d="M-40,1500 L-40,1250 L260,1200 L520,1230 L760,1320 L980,1420 L1120,1500 Z" fill="#6d6a86"/>
    ${lighthouse(420, 1215, 300, { body: '#f3ece0', glow: false })}
    <linearGradient id="sea4" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1c6a2"/><stop offset="1" stop-color="#7f97b5"/>
    </linearGradient>
    <rect y="1495" width="${W}" height="${H - 1495}" fill="url(#sea4)"/>
    ${seaStripes(r, 1500, H, '#fff4e2', 70)}
  `);
}
function s4Mid() {
  const r = rng(42);
  return svg(`
    <path d="M-40,${H + 40} L-40,1820 Q700,1700 1500,1830 Q2300,1960 3000,1840 Q3500,1760 ${W + 40},1800 L${W + 40},${H + 40} Z" fill="#c9a983"/>
    <path d="M-40,${H + 40} L-40,1950 Q900,1880 1800,1990 Q2800,2080 ${W + 40},1960 L${W + 40},${H + 40} Z" fill="#b8956c"/>
    ${grassTufts(r, 1760, 70, '#7a7a4e', 200)}
  `);
}
function s4Near() {
  const r = rng(43);
  return svg(`
    ${branch(W + 60, 60, 2900, 220, 50, '#3b3a3f')}
    ${branch(3400, 140, 3100, 480, 24, '#3b3a3f')}
    ${pineCluster(r, 3460, 160, 540, '#3b3a3f', 30)}
    ${pineCluster(r, 3000, 300, 300, '#3b3a3f', 16)}
  `);
}

const LAYERS = [
  ['s1_scene_raw.png', s1Scene],
  ['s1_mid_raw.png', s1Mid],
  ['s1_near_raw.png', s1Near],
  ['s2_scene_raw.png', s2Scene],
  ['s2_mid_raw.png', s2Mid],
  ['s2_near_raw.png', s2Near],
  ['s3_scene_raw.png', s3Scene],
  ['s3_mid_raw.png', s3Mid],
  ['s3_near_raw.png', s3Near],
  ['s4_scene_raw.png', s4Scene],
  ['s4_mid_raw.png', s4Mid],
  ['s4_near_raw.png', s4Near],
];

await fs.mkdir(outDir, { recursive: true });
for (const [name, fn] of LAYERS) {
  const file = path.join(outDir, name);
  await sharp(Buffer.from(fn()), { density: 72 }).png().toFile(file);
  const meta = await sharp(file).metadata();
  console.log(`${name}: ${meta.width}x${meta.height} channels=${meta.channels} hasAlpha=${meta.hasAlpha}`);
}
