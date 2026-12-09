(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('.scene')];
  const dots = [...document.querySelectorAll('[data-dot]')];
  const dotNav = document.querySelector('.dots');
  const cue = document.querySelector('.cue');

  const pair = (value, fallback) => {
    if (!value) return fallback;
    const [a, b] = value.split(',').map(Number);
    return [a, b];
  };
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = ([a, b], t) => a + (b - a) * t;
  // 시작과 끝을 부드럽게
  const ease = (t) => t * t * (3 - 2 * t);

  const model = scenes.map((section, index) => ({
    section,
    index,
    stage: section.querySelector('.stage'),
    veil: section.querySelector('.veil'),
    copy: section.querySelector('.copy'),
    copyIn: Number(section.querySelector('.copy')?.dataset.in ?? 0),
    copyOut: Number(section.querySelector('.copy')?.dataset.out ?? 2),
    layers: [...section.querySelectorAll('.layer')].map((el) => {
      if (el.dataset.origin) el.style.transformOrigin = el.dataset.origin;
      return {
        el,
        x: pair(el.dataset.x, [0, 0]),
        y: pair(el.dataset.y, [0, 0]),
        s: pair(el.dataset.s, [1, 1]),
      };
    }),
  }));

  let ticking = false;

  function update() {
    ticking = false;
    const vh = window.innerHeight;
    const stageH = model[0].stage.clientHeight || vh;
    const vw = document.documentElement.clientWidth;
    const still = reduceMotion.matches;
    let current = 0;

    for (const scene of model) {
      const rect = scene.section.getBoundingClientRect();
      const height = rect.height;

      // 장면이 화면 아래에서 올라오기 시작할 때 0, 다음 장면에 완전히 덮일 때 1
      const start = scene.index === 0 ? 0 : stageH;
      const span = start + height - stageH;
      const p = clamp((start - rect.top) / span);
      const visible = rect.top < vh && rect.bottom > 0;

      if (visible && !still) {
        const t = ease(p);
        for (const layer of scene.layers) {
          const x = (lerp(layer.x, t) * vw) / 100;
          const y = (lerp(layer.y, t) * stageH) / 100;
          const s = lerp(layer.s, t);
          layer.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
        }
      }

      // 다음 장면이 덮어 올라오는 동안 살짝 어둡게
      if (scene.veil) {
        const cover = clamp((-rect.top - (height - 2 * stageH)) / stageH);
        scene.veil.style.opacity = (cover * 0.6).toFixed(3);
      }

      if (scene.copy) {
        const on = p >= scene.copyIn && p <= scene.copyOut;
        scene.copy.classList.toggle('is-on', on);
      }

      if (rect.top <= vh * 0.5) current = scene.index;
    }

    // 요약 구간이 반 이상 올라오면 마지막 점 유지
    dots.forEach((dot, i) => dot.classList.toggle('is-current', i === current));
    if (dotNav) dotNav.classList.toggle('on-light', current === 3);
    if (cue) cue.classList.toggle('is-hidden', window.scrollY > vh * 0.15);
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) model.forEach((s) => s.layers.forEach((l) => (l.el.style.transform = '')));
    requestUpdate();
  });
  update();

  // 신청 안내 dialog
  const dialog = document.getElementById('apply');
  let opener = null;
  document.querySelectorAll('[data-open-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      opener = btn;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    });
  });
  // 바깥(배경)을 누르면 닫기
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    opener?.focus({ preventScroll: true });
  });
})();
