// 페이지의 계산된(computed) CSS 값을 토큰 단위로 뽑는다. Node 22 + 로컬 Chrome.
//
//   node tokens.mjs <url|file> <out.json> [--shadow-only] [--shot out.png] [--full out.png] [--find "text" --find-shot out.png] [--w 1440 --h 900 --dpr 1]
//
// --shadow-only: shadow root 안의 요소만 센다 (taste 캔버스의 조각들만, 캔버스 UI 제외)
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const [target, outFile, ...rest] = process.argv.slice(2)
if (!target || !outFile) {
  console.log('node tokens.mjs <url|file> <out.json> [--shadow-only] [--shot out.png] [--full out.png]')
  process.exit(1)
}
const opt = (n) => { const i = rest.indexOf('--' + n); return i >= 0 ? rest[i + 1] : undefined }
const shadowOnly = rest.includes('--shadow-only')
const url = /^https?:|^file:/.test(target) ? target : pathToFileURL(resolve(target)).href
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const COLLECT = `(async () => {
  await document.fonts.ready
  // 색은 relative color 로 sRGB 실수값을 받아 정규화한다 (lab/oklab/oklch/rgba 모두)
  const probe = document.createElement('i'); probe.style.display = 'none'; document.body.append(probe)
  const norm = (c) => {
    if (!c || c === 'transparent') return null
    probe.style.color = ''; probe.style.color = 'color(from ' + c + ' srgb r g b / alpha)'
    const m = getComputedStyle(probe).color.match(/color\\(srgb ([-\\d.e]+) ([-\\d.e]+) ([-\\d.e]+)(?: \\/ ([\\d.e]+))?\\)/)
    if (!m) return c
    const a = m[4] === undefined ? 1 : parseFloat(m[4])
    if (a === 0) return null
    const hex = '#' + [m[1], m[2], m[3]].map((v) => Math.max(0, Math.min(255, Math.round(parseFloat(v) * 255))).toString(16).padStart(2, '0')).join('')
    return a >= 0.999 ? hex : hex + '/' + Math.round(a * 1000) / 10 + '%'
  }
  const px = (v) => (v === 'normal' ? 'normal' : Math.round(parseFloat(v) * 100) / 100 + 'px')
  const out = { color: {}, background: {}, border: {}, fontSize: {}, fontWeight: {}, lineHeight: {}, letterSpacing: {}, fontFamily: {}, radius: {}, shadow: {}, spacing: {}, controlHeight: {} }
  const add = (k, v) => { if (v == null || v === '') return; out[k][v] = (out[k][v] || 0) + 1 }
  const walk = (root, inShadow, cb) => {
    for (const el of root.querySelectorAll('*')) {
      if (!${shadowOnly} || inShadow) cb(el)
      if (el.shadowRoot) walk(el.shadowRoot, true, cb)
    }
  }
  walk(document, false, (el) => {
    if (['SCRIPT', 'STYLE', 'TEMPLATE', 'HEAD', 'META', 'LINK', 'TITLE', 'svg'].includes(el.tagName) || el.closest('svg')) return
    const s = getComputedStyle(el)
    if (s.display === 'none' || s.visibility === 'hidden' || el.getClientRects().length === 0) return
    const r = el.getBoundingClientRect(); if (r.width === 0 && r.height === 0) return
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || (['TEXTAREA', 'SELECT'].includes(el.tagName)) || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'hidden', 'range', 'color'].includes(el.type)) || (el.tagName === 'BUTTON' && el.textContent.trim() !== '')
    if (hasText) {
      add('color', norm(s.color))
      add('fontSize', px(s.fontSize)); add('fontWeight', s.fontWeight)
      add('lineHeight', s.lineHeight === 'normal' ? 'normal' : px(s.lineHeight))
      add('letterSpacing', s.letterSpacing === 'normal' ? '0px' : px(s.letterSpacing))
      add('fontFamily', s.fontFamily.split(',')[0].replace(/["']/g, '').trim())
    }
    add('background', norm(s.backgroundColor))
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) if (parseFloat(s['border' + side + 'Width']) > 0 && s['border' + side + 'Style'] !== 'none') { const bc = norm(s['border' + side + 'Color']); if (bc) add('border', s['border' + side + 'Width'] + ' ' + bc) }
    const rad = [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius].map((v) => { const n = parseFloat(v); return n >= 999 || /%/.test(v) && n >= 50 ? 'full' : Math.round(n) + 'px' })
    if (rad.some((v) => v !== '0px')) for (const v of new Set(rad.filter((v) => v !== '0px'))) add('radius', v)
    if (s.boxShadow !== 'none') {
      const parts = s.boxShadow.split(/,(?![^(]*\\))/).map((p) => p.trim()).filter((p) => !/^rgba\\(0, 0, 0, 0\\)|^oklab\\([^)]*\\/ 0\\)|^lab\\([^)]*\\/ 0\\)/.test(p) && !/ 0px 0px 0px 0px$/.test(p))
      if (parts.length) add('shadow', parts.join(', '))
    }
    for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft']) { const n = parseFloat(s[p]); if (n > 0 && n <= 120) add('spacing', Math.round(n * 10) / 10 + 'px') }
    for (const p of ['rowGap', 'columnGap']) if (s[p] !== 'normal') { const n = parseFloat(s[p]); if (n > 0) add('spacing', Math.round(n * 10) / 10 + 'px') }
    if (['BUTTON', 'INPUT', 'SELECT'].includes(el.tagName) || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'switch' || el.getAttribute('role') === 'combobox') add('controlHeight', Math.round(r.height) + 'px')
  })
  return { title: document.title, scheme: getComputedStyle(document.documentElement).colorScheme, height: document.documentElement.scrollHeight, tokens: out }
})()`

const profile = mkdtempSync(join(tmpdir(), 'tokens-'))
const browser = spawn(chrome, ['--headless=new', `--user-data-dir=${profile}`, '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' })
try {
  let port
  for (let i = 0; i < 100 && !port; i++) { await sleep(100); const f = join(profile, 'DevToolsActivePort'); if (existsSync(f)) port = readFileSync(f, 'utf8').split('\n')[0] }
  const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((ok) => ws.addEventListener('open', ok))
  let id = 0; const pending = new Map(); const waits = new Map()
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    if (m.method && waits.has(m.method)) { waits.get(m.method)(); waits.delete(m.method) }
  })
  const send = (method, params = {}) => new Promise((ok) => { pending.set(++id, ok); ws.send(JSON.stringify({ id, method, params })) })
  await send('Page.enable')
  const W = Number(opt('w') ?? 1440), H = Number(opt('h') ?? 900), DPR = Number(opt('dpr') ?? 1)
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: W < 768 })
  const loaded = new Promise((ok) => waits.set('Page.loadEventFired', ok))
  await send('Page.navigate', { url })
  await Promise.race([loaded, sleep(30000)])
  await sleep(2500) // Tailwind CDN JIT, web fonts
  const r = await send('Runtime.evaluate', { expression: COLLECT, awaitPromise: true, returnByValue: true })
  if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails))
  const data = { url: target, ...r.result.result.value }
  writeFileSync(outFile, JSON.stringify(data, null, 2))
  const shot = opt('shot'), full = opt('full')
  if (shot) writeFileSync(shot, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))
  if (full) {
    const h = Math.min(data.height, 4000)
    writeFileSync(full, Buffer.from((await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: W, height: h, scale: 1 } })).result.data, 'base64'))
  }
  const find = opt('find'), findShot = opt('find-shot')
  if (find && findShot) {
    // 내부 스크롤 영역도 따라가도록, 그 글자를 가진 제목을 화면 가운데로 스크롤해서 찍는다
    await send('Runtime.evaluate', { expression: `(() => { const t = ${JSON.stringify(find)}; const el = [...document.querySelectorAll('h1,h2,h3,h4,legend,[role=heading]')].find((e) => e.textContent.trim().startsWith(t)); el?.scrollIntoView({ block: 'start' }); })()` })
    await sleep(600)
    writeFileSync(findShot, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'))
  }
  console.log(`${target} · ${data.scheme} · ${Object.entries(data.tokens).map(([k, v]) => k + ' ' + Object.keys(v).length).join(', ')}`)
  ws.close()
} finally {
  browser.kill(); await sleep(300); try { rmSync(profile, { recursive: true, force: true }) } catch {}
}
