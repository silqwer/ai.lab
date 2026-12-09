(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Query flags & motion preferences
  // ---------------------------------------------------------------------------
  const params = new URLSearchParams(location.search);
  const SCREENSHOT = params.get('screenshot') === '1';
  const REDUCED =
    params.get('reducedMotion') === '1' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P_PARAM = params.has('p') ? clamp(parseFloat(params.get('p')) || 0, 0, 1) : null;
  const FINE_POINTER = window.matchMedia('(pointer: fine)').matches;

  // Within-chapter drift multiplier (camera breathing). Transitions stay scroll-linked.
  const DRIFT = REDUCED ? 0 : 1;

  // ---------------------------------------------------------------------------
  // Timeline (scroll progress p in 0..1)
  // ---------------------------------------------------------------------------
  const T1 = [0.16, 0.24]; // cover -> harbour : lateral pan right past the mooring post
  const T2 = [0.42, 0.5]; // harbour -> lantern room : camera rises up the tower
  const T3 = [0.68, 0.76]; // lantern room -> dawn : lateral pan right past the window wall

  const OVERSCAN = 1.08;

  // Layer-local landmarks measured with inspect-alpha / alpha profiles
  const S2_POST_SPINE = 0.039; // s2-near opaque post spans x 0..7.8%
  const S3_BAND_SPINE = 0.898; // s3-near opaque sill band spans y 79.6..100%
  const S3_WALL_SPINE = 0.932; // s3-near opaque right wall spans x 86.5..100%

  // Per-scene horizontal focus (fraction of the 16:9 plate kept at viewport centre)
  const FOCUS_DESKTOP = { 1: 0.5, 2: 0.5, 3: 0.5, 4: 0.5 };
  const FOCUS_PORTRAIT = { 1: 0.71, 2: 0.62, 3: 0.36, 4: 0.66 };

  // Layer transform origins (fractions of the plate)
  const ORIGINS = {
    's1-scene': [0.7, 0.6],
    's1-mid': [0, 1],
    's1-near': [0.5, 0],
    's2-scene': [0.7, 0.6],
    's2-mid': [1, 1],
    's2-near': [0, 0.5],
    's3-scene': [0.6, 0.45],
    's3-mid': [0.5, 1],
    's3-near': [0.5, 0.47],
    's4-scene': [0.75, 0.65],
    's4-mid': [0.5, 1],
    's4-near': [1, 0],
  };

  const Z = {
    's1-scene': 10, 's1-mid': 20, 's1-near': 30,
    's2-scene': 40, 's2-mid': 50, 's2-near': 60,
    's3-scene': 70, 's3-mid': 80, 's3-near': 90,
    's4-scene': 100, 's4-mid': 110, 's4-near': 120,
  };

  // Pointer parallax amplitude in px (opposing directions for mid / near)
  const POINTER_AMP = { scene: 0, mid: 4, near: -9 };

  // ---------------------------------------------------------------------------
  // DOM
  // ---------------------------------------------------------------------------
  const frame = document.getElementById('frame');
  const loader = document.getElementById('stage-loader');
  const topbar = document.getElementById('topbar');
  const coverText = document.getElementById('cover-text');
  const brand = topbar.querySelector('.brand');
  const beats = Array.from(document.querySelectorAll('.beat'));
  const layerEls = {};
  document.querySelectorAll('.layer').forEach((el) => {
    const key = el.dataset.layer;
    layerEls[key] = el;
    const [ox, oy] = ORIGINS[key];
    el.style.transformOrigin = `${ox * 100}% ${oy * 100}%`;
    el.style.zIndex = Z[key];
  });

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function seg(p, a, b) { return clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function fade(p, a, b, c, d) {
    if (p <= a || p >= d) return 0;
    if (p < b) return (p - a) / (b - a);
    if (p <= c) return 1;
    return (d - p) / (d - c);
  }

  // ---------------------------------------------------------------------------
  // Geometry
  // ---------------------------------------------------------------------------
  const G = { vw: 0, vh: 0, W: 0, H: 0, x0: 0, y0: 0, portrait: false };

  function measure() {
    G.vw = window.innerWidth;
    G.vh = window.innerHeight;
    G.W = Math.max(G.vw, (G.vh * 16) / 9) * OVERSCAN;
    G.H = (G.W * 9) / 16;
    G.x0 = (G.vw - G.W) / 2;
    G.y0 = (G.vh - G.H) / 2;
    G.portrait = G.vw / G.vh < 1;
    frame.style.width = `${G.W}px`;
    frame.style.height = `${G.H}px`;
    frame.style.left = `${G.x0}px`;
    frame.style.top = `${G.y0}px`;
    const root = document.documentElement.style;
    root.setProperty('--fx0', `${G.x0}px`);
    root.setProperty('--fy0', `${G.y0}px`);
    root.setProperty('--fw', `${G.W}px`);
    root.setProperty('--fh', `${G.H}px`);
    // cover text box = viewport rect, expressed in frame coordinates
    coverText.style.left = `${-G.x0}px`;
    coverText.style.top = `${-G.y0}px`;
    coverText.style.width = `${G.vw}px`;
    coverText.style.height = `${G.vh}px`;
  }

  // Horizontal pan (px) that keeps a scene's focus x near the viewport centre,
  // clamped so the plate always covers the viewport with a small safety margin.
  function panX(scene) {
    const fx = (G.portrait ? FOCUS_PORTRAIT : FOCUS_DESKTOP)[scene];
    const limit = Math.max(0, (G.W - G.vw) / 2 - 14);
    return clamp((0.5 - fx) * G.W, -limit, limit);
  }

  // Map a plate-local fraction to screen px for a given layer state
  function screenX(key, st, u) {
    const ox = ORIGINS[key][0] * G.W;
    return G.x0 + ox + (u * G.W - ox) * st.s + st.x;
  }
  function screenY(key, st, v) {
    const oy = ORIGINS[key][1] * G.H;
    return G.y0 + oy + (v * G.H - oy) * st.s + st.y;
  }
  // Inverse: screen px -> plate-local px (pre-transform), used for clip-path
  function localX(key, st, X) {
    const ox = ORIGINS[key][0] * G.W;
    return ox + (X - G.x0 - st.x - ox) / st.s;
  }
  function localY(key, st, Y) {
    const oy = ORIGINS[key][1] * G.H;
    return oy + (Y - G.y0 - st.y - oy) / st.s;
  }

  // ---------------------------------------------------------------------------
  // Scene state as a pure function of p
  // ---------------------------------------------------------------------------
  function computeStates(p) {
    const W = G.W;
    const H = G.H;
    const st = {};
    const clip = {};
    const live = {};
    const zOverride = {};

    const t1 = ease(seg(p, T1[0], T1[1]));
    const t2 = ease(seg(p, T2[0], T2[1]));
    const t3 = ease(seg(p, T3[0], T3[1]));

    // --- Scene 1: dusk cape (cover). Live until the post has swept across. ---
    if (p < T1[1]) {
      const u = seg(p, 0, T1[0]);
      const pan = panX(1);
      st['s1-scene'] = { x: pan - 0.15 * W * t1, y: 0, s: 1 + 0.03 * u * DRIFT };
      st['s1-mid'] = { x: pan - 0.02 * W * u * DRIFT - 0.3 * W * t1, y: 0.04 * H * u * DRIFT, s: 1 };
      st['s1-near'] = { x: pan - 0.4 * W * t1, y: -0.06 * H * u * DRIFT, s: 1 + 0.12 * u * DRIFT };
      live[1] = true;
    }

    // --- Scene 2: harbour. Enters strictly inside T1, leaves once the sill band lands. ---
    if (p >= T1[0] && p < T2[1]) {
      const u = seg(p, T1[1], T2[0]);
      const pan = panX(2);
      const rise = (k) => k * Math.max(0, t2 - 0.14);
      st['s2-scene'] = {
        x: pan + 0.4 * W * (1 - t1),
        y: (0.01 * u * DRIFT + rise(0.3)) * H,
        s: 1 + 0.025 * u * DRIFT,
      };
      st['s2-mid'] = { x: pan + 0.7 * W * (1 - t1), y: (0.04 * u * DRIFT + 0.6 * t2) * H, s: 1 };
      st['s2-near'] = { x: pan + 1.0 * W * (1 - t1), y: (0.02 * u * DRIFT + rise(0.8)) * H, s: 1 };
      live[2] = true;

      if (p < T1[1]) {
        // Incoming harbour plates are masked to the right of the post's opaque spine;
        // the post itself stays unclipped so the seam hides inside it.
        const X = screenX('s2-near', st['s2-near'], S2_POST_SPINE);
        clip['s2-scene'] = { left: localX('s2-scene', st['s2-scene'], X) };
        clip['s2-mid'] = { left: localX('s2-mid', st['s2-mid'], X) };
      }
    }

    // --- Scene 3: lantern room. Descends from above inside T2, exits left inside T3. ---
    if (p >= T2[0] && p < T3[1]) {
      const u = seg(p, T2[1], T3[0]);
      const pan = panX(3);
      st['s3-scene'] = { x: pan - 0.35 * W * t3, y: -0.5 * H * (1 - t2), s: 1 + 0.04 * u * DRIFT };
      st['s3-mid'] = { x: pan - 0.6 * W * t3, y: -0.75 * H * (1 - t2) + 0.015 * H * u * DRIFT, s: 1 };
      st['s3-near'] = { x: pan - 1.05 * W * t3, y: -1.0 * H * (1 - t2), s: 1 + 0.02 * u * DRIFT };
      live[3] = true;

      if (p < T2[1]) {
        // Mask the lantern-room plates above the centre line of the solid sill band.
        const Y = screenY('s3-near', st['s3-near'], S3_BAND_SPINE);
        clip['s3-scene'] = { bottom: G.H - localY('s3-scene', st['s3-scene'], Y) };
        clip['s3-mid'] = { bottom: G.H - localY('s3-mid', st['s3-mid'], Y) };
      }
      if (p >= T3[0]) {
        // The window wall rides above the incoming dawn plates while it sweeps out.
        zOverride['s3-near'] = 130;
      }
    }

    // --- Scene 4: dawn. Enters strictly inside T3, masked right of the wall spine. ---
    if (p >= T3[0]) {
      const u = seg(p, T3[1], 1);
      const pan = panX(4);
      st['s4-scene'] = { x: pan + 0.4 * W * (1 - t3), y: 0, s: 1 + 0.03 * u * DRIFT };
      st['s4-mid'] = { x: pan + 0.6 * W * (1 - t3), y: 0.03 * H * u * DRIFT, s: 1 };
      st['s4-near'] = {
        x: pan + 1.1 * W * (1 - t3) + 0.04 * W * u * DRIFT,
        y: -0.04 * H * u * DRIFT,
        s: 1,
      };
      live[4] = true;

      if (p < T3[1] && st['s3-near']) {
        const X = screenX('s3-near', st['s3-near'], S3_WALL_SPINE);
        for (const key of ['s4-scene', 's4-mid', 's4-near']) {
          clip[key] = { left: localX(key, st[key], X) };
        }
      }
    }

    return { st, clip, live, zOverride };
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let renderedP = -1;

  function planeOf(key) {
    if (key.endsWith('-near')) return 'near';
    if (key.endsWith('-mid')) return 'mid';
    return 'scene';
  }

  function render(p) {
    renderedP = p;
    const { st, clip, zOverride } = computeStates(p);

    for (const key of Object.keys(layerEls)) {
      const el = layerEls[key];
      const s = st[key];
      if (!s) {
        if (el.classList.contains('is-live')) {
          el.classList.remove('is-live');
          el.style.clipPath = 'none';
          el.style.filter = 'none';
        }
        continue;
      }
      const amp = POINTER_AMP[planeOf(key)];
      const px = s.x + pointer.x * amp;
      const py = s.y + pointer.y * amp * 0.6;
      el.classList.add('is-live');
      el.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) scale(${s.s.toFixed(5)})`;
      el.style.zIndex = zOverride[key] || Z[key];

      const c = clip[key];
      if (c && c.left !== undefined) {
        el.style.clipPath = `inset(0 0 0 ${Math.max(0, c.left).toFixed(2)}px)`;
      } else if (c && c.bottom !== undefined) {
        el.style.clipPath = `inset(0 0 ${Math.max(0, c.bottom).toFixed(2)}px 0)`;
      } else {
        el.style.clipPath = 'none';
      }
    }

    // Cover title: drifts at its own mid-depth speed and fades as the scroll begins.
    const uCover = seg(p, 0, T1[0]);
    const t1 = ease(seg(p, T1[0], T1[1]));
    const coverOpacity = 1 - seg(uCover, 0.25, 0.85);
    coverText.style.opacity = coverOpacity.toFixed(3);
    coverText.style.visibility = coverOpacity <= 0.001 ? 'hidden' : 'visible';
    coverText.style.transform =
      `translate3d(${(-0.25 * G.W * t1 + pointer.x * 2).toFixed(2)}px, ${(-0.1 * G.H * uCover * DRIFT).toFixed(2)}px, 0)`;

    // Story beats
    const beatOpacity = {
      2: fade(p, T1[1], T1[1] + 0.03, T2[0] - 0.02, T2[0]),
      3: fade(p, T2[1], T2[1] + 0.03, T3[0] - 0.02, T3[0]),
      4: p >= 0.999 ? 1 : fade(p, T3[1], T3[1] + 0.04, 2, 3),
    };
    for (const el of beats) {
      const n = Number(el.dataset.beat);
      const o = beatOpacity[n];
      const on = o > 0.001;
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translate3d(0, ${((1 - o) * 18 * DRIFT).toFixed(2)}px, 0)`;
      if (on !== el.classList.contains('is-on')) {
        el.classList.toggle('is-on', on);
        if (on) el.removeAttribute('inert');
        else el.setAttribute('inert', '');
      }
    }

    // Top chrome: hidden on the opening frame, corner anchors appear once scrolling starts.
    const navO = seg(p, 0.006, 0.03);
    topbar.style.opacity = navO.toFixed(3);
    const navOn = navO > 0.001;
    if (navOn === topbar.classList.contains('is-hidden')) {
      topbar.classList.toggle('is-hidden', !navOn);
      if (navOn) topbar.removeAttribute('inert');
      else topbar.setAttribute('inert', '');
    }
    // Wordmark ink flips to dark only once the dawn plate is actually behind it.
    let day = p >= T3[1];
    if (!day && p >= T3[0] && st['s3-near']) {
      const wallX = screenX('s3-near', st['s3-near'], S3_WALL_SPINE);
      day = wallX < brand.getBoundingClientRect().right + 24;
    }
    topbar.classList.toggle('is-day', day);
  }

  // ---------------------------------------------------------------------------
  // Scroll plumbing
  // ---------------------------------------------------------------------------
  function maxScroll() {
    return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }
  function scrollP() {
    return clamp(window.scrollY / maxScroll(), 0, 1);
  }

  let currentP = 0;
  let targetP = 0;
  let rafId = 0;
  const SMOOTH = !(SCREENSHOT || REDUCED);

  function loop() {
    rafId = 0;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    const pointerSettled =
      Math.abs(pointer.tx - pointer.x) < 0.002 && Math.abs(pointer.ty - pointer.y) < 0.002;
    if (SMOOTH) {
      currentP += (targetP - currentP) * 0.14;
      if (Math.abs(targetP - currentP) < 0.00005) currentP = targetP;
    } else {
      currentP = targetP;
    }
    render(currentP);
    if (currentP !== targetP || !pointerSettled) rafId = requestAnimationFrame(loop);
  }
  function kick() {
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function onScroll() {
    if (SCREENSHOT && P_PARAM !== null) return; // QA frames are locked to ?p=
    targetP = scrollP();
    kick();
  }

  function onResize() {
    measure();
    if (SCREENSHOT && P_PARAM !== null) {
      render(P_PARAM);
      return;
    }
    targetP = scrollP();
    currentP = targetP;
    render(currentP);
  }

  if (FINE_POINTER && !REDUCED && !SCREENSHOT) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / G.vw) * 2 - 1;
      pointer.ty = (e.clientY / G.vh) * 2 - 1;
      kick();
    }, { passive: true });
  }

  // ---------------------------------------------------------------------------
  // Buttons & dialogs
  // ---------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-dialog]');
    if (opener) {
      const dlg = document.getElementById(opener.dataset.dialog);
      const openDlg = opener.closest('dialog[open]');
      if (openDlg && openDlg !== dlg) openDlg.close();
      if (dlg && !dlg.open) dlg.showModal();
      e.preventDefault();
      return;
    }
    const topLink = e.target.closest('[data-action="top"]');
    if (topLink) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
    }
  });

  document.querySelectorAll('dialog').forEach((dlg) => {
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close(); // backdrop click
    });
  });

  // ---------------------------------------------------------------------------
  // QA text boxes (tight glyph-line boxes for every visible text element)
  // ---------------------------------------------------------------------------
  function effectiveOpacity(el) {
    let cur = el;
    let op = 1;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      op *= parseFloat(cs.opacity || '1');
      if (op <= 0) return 0;
      cur = cur.parentElement;
    }
    return op;
  }

  function collectTextBoxes() {
    const boxes = [];
    const range = document.createRange();
    document.querySelectorAll('[data-qa]').forEach((el) => {
      if (el.closest('dialog')) return;
      const op = effectiveOpacity(el);
      if (op < 0.25) return;
      // Element box (what a reader sees as the text block / control). For a
      // multi-line block, clamp it to the lines actually set so trailing
      // empty space below the last line is not counted.
      const box = el.getBoundingClientRect();
      range.selectNodeContents(el);
      let ty0 = Infinity, ty1 = -Infinity;
      for (const r of range.getClientRects()) {
        if (r.width < 1 || r.height < 1) continue;
        ty0 = Math.min(ty0, r.top); ty1 = Math.max(ty1, r.bottom);
      }
      if (!Number.isFinite(ty0)) return;
      let x0 = box.left, x1 = box.right;
      let y0 = Math.min(box.top, ty0), y1 = Math.max(box.bottom, ty1);
      x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0));
      x1 = Math.min(G.vw, Math.round(x1)); y1 = Math.min(G.vh, Math.round(y1));
      if (x1 - x0 < 4 || y1 - y0 < 4) return;
      const cs = getComputedStyle(el);
      boxes.push({
        label: el.dataset.qa,
        color: cs.color,
        opacity: op,
        fontSize: parseFloat(cs.fontSize),
        fontWeight: parseInt(cs.fontWeight, 10) || 400,
        x0, y0, x1, y1,
      });
    });
    return boxes;
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  function waitForImages(imgs, timeoutMs) {
    return Promise.all(imgs.map((img) => new Promise((resolve) => {
      if (img.complete && img.naturalWidth > 0) return resolve();
      const done = () => resolve();
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      setTimeout(done, timeoutMs);
    })));
  }

  const raf2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  async function boot() {
    measure();

    if (SCREENSHOT) loader.style.display = 'none';

    if (P_PARAM !== null) {
      window.scrollTo(0, P_PARAM * maxScroll());
      targetP = currentP = P_PARAM;
    } else {
      targetP = currentP = scrollP();
    }
    render(currentP);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const beat0 = ['s1-scene', 's1-mid', 's1-near'].map((k) => layerEls[k]);

    if (SCREENSHOT) {
      const visible = Object.values(layerEls).filter((el) => el.classList.contains('is-live'));
      await waitForImages(visible, 12000);
      try { await document.fonts.ready; } catch (_) { /* fonts optional */ }
      render(P_PARAM !== null ? P_PARAM : currentP);
      await raf2();
      window.__QA_TEXT_BOXES__ = collectTextBoxes();
      document.body.id = 'screenshot-ready';
      return;
    }

    await waitForImages(beat0, 8000);
    loader.classList.add('is-done');

    // Warm-decode the remaining 4K plates so later reveals never flash blank.
    Object.values(layerEls)
      .filter((el) => !beat0.includes(el))
      .forEach((el) => { if (el.decode) el.decode().catch(() => {}); });
  }

  boot();
})();
