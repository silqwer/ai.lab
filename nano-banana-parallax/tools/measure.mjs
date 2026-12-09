#!/usr/bin/env node
// A·B 를 같은 잣대로 재는 측정기. 스킬의 QA 훅(?p=, ?screenshot=1)에 기대지 않고 실제로 스크롤한다.
// 글자 대비는 스킬의 checkPixelContrast(WCAG 2.1, 픽셀 기준)를 그대로 빌려 쓴다.
//
// 사용 (레포 루트에서, 정적 서버가 nano-banana-parallax/ 를 루트로 떠 있어야 함):
//   node nano-banana-parallax/tools/measure.mjs http://localhost:8130 a-no-skill b-with-skill
// 결과: nano-banana-parallax/compare/metrics.json, compare/<variant>/*.jpg

import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const skillScripts = path.resolve(here, '../../.claude/skills/nano-banana-parallax/scripts');
const req = createRequire(path.join(skillScripts, 'package.json'));
const { chromium } = req('playwright');
const sharp = req('sharp');
const { checkPixelContrast } = await import(pathToFileURL(path.join(skillScripts, 'layer_pipeline.mjs')).href);

const [baseUrl, ...variants] = process.argv.slice(2);
if (!baseUrl || variants.length === 0) {
  console.error('usage: measure.mjs <baseUrl> <variant>...');
  process.exit(2);
}

const STOPS = Array.from({ length: 21 }, (_, i) => i / 20); // 0, 0.05, ... 1
const SHOT_STOPS = [0, 0.15, 0.35, 0.55, 0.75, 1];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, contrast: true },
  { name: 'laptop', width: 1366, height: 768, contrast: true },
  { name: 'mobile', width: 390, height: 844, contrast: false },
];
const SETTLE_MS = 1400;
const tmpDir = path.join(root, 'compare', '.tmp');

// qa_capture.mjs 의 글자 상자 추출(폴백 경로)과 같은 규칙
function collectTextBoxes() {
  const effectiveOpacity = (el) => {
    let cur = el, op = 1;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return 0;
      op *= parseFloat(cs.opacity || '1');
      if (op <= 0) return 0;
      cur = cur.parentElement;
    }
    return op;
  };
  const canvas = document.createElement('canvas');
  canvas.width = 1; canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const resolveRgba = (css, extraOp = 1) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#010203';
    ctx.fillStyle = String(css);
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a8] = ctx.getImageData(0, 0, 1, 1).data;
    const a = Math.max(0, Math.min(1, (a8 / 255) * extraOp));
    return a >= 0.999 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(4))})`;
  };
  const vw = innerWidth, vh = innerHeight;
  const sel = 'h1, h2, h3, h4, p, a, button, li, figcaption, address, dt, dd, .cover-title, .brand-mark, [data-qa-text]';
  const boxes = [];
  for (const el of document.querySelectorAll(sel)) {
    if (el.closest('dialog:not([open])')) continue;
    const text = (el.innerText || el.textContent || '').trim();
    if (!text) continue;
    const direct = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (el.querySelector('h1, h2, h3, p, button, a') && !direct) continue;
    const op = effectiveOpacity(el);
    if (op < 0.25) continue;
    // 글자를 실제로 그리는 텍스트 노드가 하나라도 보여야 한다 (opacity:0 툴팁 라벨 등은 제외)
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let shown = false;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.textContent.trim() && effectiveOpacity(n.parentElement) >= 0.25) { shown = true; break; }
    }
    if (!shown) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.right <= 0 || r.left >= vw || r.bottom <= 0 || r.top >= vh) continue;
    const cs = getComputedStyle(el);
    const x0 = Math.max(0, Math.round(r.left)), y0 = Math.max(0, Math.round(r.top));
    const x1 = Math.min(vw, Math.round(r.right)), y1 = Math.min(vh, Math.round(r.bottom));
    if (x1 - x0 < 4 || y1 - y0 < 4) continue;
    boxes.push({
      label: `${el.tagName.toLowerCase()}: ${text.replace(/\s+/g, ' ').slice(0, 30)}`,
      tag: el.tagName.toLowerCase(),
      color: resolveRgba(cs.color, op),
      fontSize: parseFloat(cs.fontSize || '16'),
      fontWeight: parseInt(cs.fontWeight || '400', 10) || 400,
      x0, y0, x1, y1,
    });
  }
  return boxes;
}

// 지금 화면에 보이는 레이어 그림(평면별) 위치
function layerRects() {
  const out = [];
  for (const img of document.querySelectorAll('img')) {
    const m = /s(\d)-(scene|mid|near)-3840/.exec(img.getAttribute('src') || '');
    if (!m) continue;
    let cur = img, vis = true;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) { vis = false; break; }
      cur = cur.parentElement;
    }
    const r = img.getBoundingClientRect();
    const onScreen = r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
    out.push({ scene: Number(m[1]), plane: m[2], visible: vis && onScreen, x: r.left, y: r.top, w: r.width, h: r.height });
  }
  return out;
}

async function scrollTo(page, frac) {
  await page.evaluate((f) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    window.scrollTo({ top: Math.round(max * f), behavior: 'instant' });
  }, frac);
  await page.waitForTimeout(SETTLE_MS);
}

async function openPage(context, url, errors) {
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  return page;
}

// 커버에서 스크롤 120px 동안 각 평면이 움직인 거리(px). 같은 값이면 "깊이 없음".
async function planeSpeeds(page) {
  await scrollTo(page, 0);
  const a = await page.evaluate(layerRects);
  await page.evaluate(() => window.scrollBy({ top: 120, behavior: 'instant' }));
  await page.waitForTimeout(SETTLE_MS);
  const b = await page.evaluate(layerRects);
  const speeds = {};
  for (const plane of ['scene', 'mid', 'near']) {
    const ra = a.find((r) => r.scene === 1 && r.plane === plane);
    const rb = b.find((r) => r.scene === 1 && r.plane === plane);
    if (!ra || !rb) continue;
    speeds[plane] = Math.round(Math.hypot(rb.x - ra.x, rb.y - ra.y, (rb.w - ra.w) / 2) * 10) / 10;
  }
  return speeds;
}

async function measureVariant(browser, variant) {
  const url = `${baseUrl}/${variant}/`;
  const shotDir = path.join(root, 'compare', variant);
  await fs.mkdir(shotDir, { recursive: true });
  await fs.mkdir(tmpDir, { recursive: true });
  const result = { variant, url, viewports: {}, errors: [] };

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const errors = [];
    const page = await openPage(context, url, errors);
    const v = { audits: 0, passed: 0, failures: [], maxVisibleLayers: 0, scenesSeen: new Set(), shots: [] };

    v.speeds = await planeSpeeds(page);
    v.docHeightVh = Math.round((await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)) * 10) / 10;
    v.horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

    for (const f of STOPS) {
      await scrollTo(page, f);
      const layers = await page.evaluate(layerRects);
      const visible = layers.filter((l) => l.visible);
      v.maxVisibleLayers = Math.max(v.maxVisibleLayers, visible.length);
      visible.forEach((l) => v.scenesSeen.add(l.scene));

      const shotPng = path.join(tmpDir, `${variant}_${vp.name}_${f.toFixed(2)}.png`);
      await page.screenshot({ path: shotPng });
      if (SHOT_STOPS.includes(f)) {
        const jpg = `${vp.name}-p${String(Math.round(f * 100)).padStart(3, '0')}.jpg`;
        await sharp(shotPng).resize({ width: vp.width > 800 ? 960 : 390 }).jpeg({ quality: 78 }).toFile(path.join(shotDir, jpg));
        v.shots.push(jpg);
      }
      if (vp.contrast) {
        const boxes = await page.evaluate(collectTextBoxes);
        // 두 쪽 모두 같은 예외: 커버(맨 위)의 h1 만 배경이 복잡해도 허용 (스킬의 --cover-allow-busy-bg 와 같은 범위)
        boxes.forEach((b) => { b.allowBusyBg = f === 0 && b.tag === 'h1'; });
        if (boxes.length) {
          const log = console.log;
          console.log = () => {};
          const audit = await checkPixelContrast(shotPng, boxes, { maxLumaStd: 0.2 });
          console.log = log;
          for (const r of audit.results) {
            v.audits++;
            if (r.passed) v.passed++;
            else v.failures.push({ p: f, label: r.label, reasons: r.reasons });
          }
        }
      }
    }

    // 키보드: 맨 위에서 Tab 한 번 누르면 초점이 보이는 요소에 가나?
    await scrollTo(page, 0);
    await page.keyboard.press('Tab');
    v.firstTabTarget = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { tag: 'body', visible: true };
      let cur = el, op = 1;
      while (cur && cur.nodeType === 1) {
        const cs = getComputedStyle(cur);
        if (cs.visibility === 'hidden' || cs.display === 'none') { op = 0; break; }
        op *= parseFloat(cs.opacity || '1');
        cur = cur.parentElement;
      }
      return { tag: el.tagName.toLowerCase(), text: (el.innerText || '').trim().slice(0, 20), visible: op > 0.2 };
    });

    // 버튼 클릭 → dialog 열리나 (첫 번째로 보이는 button 중 dialog 를 여는 것)
    if (vp.name === 'desktop') {
      await scrollTo(page, 1);
      v.dialogOpens = await page.evaluate(async () => {
        const btns = [...document.querySelectorAll('button, a')].filter((b) => {
          const r = b.getBoundingClientRect();
          return r.width > 0 && r.top < innerHeight && r.bottom > 0 && getComputedStyle(b).visibility !== 'hidden';
        });
        for (const b of btns) {
          b.click();
          await new Promise((r) => setTimeout(r, 300));
          const open = document.querySelector('dialog[open]');
          if (open) { open.close(); return true; }
        }
        return false;
      });
    }
    await page.close();

    // 동작 줄이기 설정을 켜면 평면이 덜 움직이나?
    if (vp.name === 'desktop') {
      const rmCtx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
      const rmPage = await openPage(rmCtx, url, errors);
      v.reducedMotionSpeeds = await planeSpeeds(rmPage);
      await rmCtx.close();
    }

    v.scenesSeen = [...v.scenesSeen].sort();
    v.errors = errors;
    result.errors.push(...errors.map((e) => `[${vp.name}] ${e}`));
    result.viewports[vp.name] = v;
    await context.close();
  }

  // 파일 크기 (그림 제외)
  const dir = path.join(root, variant);
  let codeBytes = 0;
  for (const f of await fs.readdir(dir)) {
    if (/\.(html|css|js)$/.test(f)) codeBytes += (await fs.stat(path.join(dir, f))).size;
  }
  result.codeBytes = codeBytes;
  return result;
}

const browser = await chromium.launch({ headless: true });
const all = {};
try {
  for (const variant of variants) {
    console.log(`measuring ${variant} ...`);
    all[variant] = await measureVariant(browser, variant);
    const r = all[variant];
    for (const [name, v] of Object.entries(r.viewports)) {
      console.log(
        `  ${name}: contrast ${v.passed}/${v.audits}, speeds ${JSON.stringify(v.speeds)}, ` +
          `scenes ${v.scenesSeen.join('')}, maxLayers ${v.maxVisibleLayers}, overflowX ${v.horizontalOverflow}, ` +
          `tab ${JSON.stringify(v.firstTabTarget)}${v.reducedMotionSpeeds ? `, reduced ${JSON.stringify(v.reducedMotionSpeeds)}` : ''}` +
          `${v.dialogOpens !== undefined ? `, dialog ${v.dialogOpens}` : ''}`
      );
    }
    console.log(`  errors: ${r.errors.length}, codeBytes: ${r.codeBytes}`);
  }
} finally {
  await browser.close();
  await fs.rm(tmpDir, { recursive: true, force: true });
}
await fs.writeFile(path.join(root, 'compare', 'metrics.json'), JSON.stringify(all, null, 2));
console.log('wrote compare/metrics.json');
