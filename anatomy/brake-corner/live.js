const D = __DATA__;
const needleAt = __NEEDLE__;
const root = document.querySelector(".bc");
const stage = root.querySelector(".bc-stage");
const svg = stage.querySelector("svg");
const layer = svg.querySelector(".bc-parts");
const needle = svg.querySelector(".bc-needle");
const readout = root.querySelector("[data-readout]");
const live = root.querySelector("[data-live]");
const brakeButton = root.querySelector("[data-brake]");
const partButtons = [...root.querySelectorAll(".bc-part")];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const P = D.P;
const SP = D.spec;
const SPRING = D.spring;
const STEPS = D.steps;

const nodes = [...layer.querySelectorAll(".it")].map((el) => ({ el, piece: el.dataset.piece, key: Number(el.dataset.k), m: el.dataset.m.split(",").map(Number), c: el.dataset.c || "", shown: "" }));
for (const node of nodes) node.lift = node.m[0] * D.V[0] + node.m[1] * D.V[1] + node.m[2] * D.V[2];
let order = nodes.map((_, index) => index);

const IDS = Object.keys(D.pieces);
const piece = Object.fromEntries(IDS.map((id) => [id, { x: 0, v: 0, target: 0, pending: null }]));
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function brake(force) {
  const mpa = (force * SP.pedalRatio * SP.boost) / D.mcArea;
  const clampKn = (mpa * D.pistonArea) / 1000;
  return { bar: mpa * 10, clamp: clampKn, torque: 2 * SP.mu * clampKn * SP.rEff };
}

let clock = 0;
let step = 0;
let opening = true;
let selected = null;
let userBrake = false;
let tourBrake = false;
let level = 250;
const force = { x: 0, v: 0 };
let touring = !still.matches;
let tourClock = 0;
let tourIndex = 0;
let idleTimer = 0;
let visible = false;
let frame = 0;
let last = 0;

function say(text) {
  if (readout.textContent !== text) readout.textContent = text;
}

function describe() {
  const text = selected ? D.pieces[selected].say : step === 0 ? "조립 완료" : `분해 ${step}/6 단계 · ${D.pieces[STEPS[step - 1]].name} 분리`;
  if (stage.getAttribute("aria-valuetext") !== text) stage.setAttribute("aria-valuetext", text);
  stage.setAttribute("aria-valuenow", String(step));
}

function setStep(next) {
  next = clamp(next, 0, STEPS.length);
  if (next === step) return;
  opening = next > step;
  step = next;
  let index = 0;
  for (const id of opening ? STEPS : [...STEPS].reverse()) {
    const state = piece[id];
    const want = STEPS.indexOf(id) < step ? 1 : 0;
    const effective = state.pending ? state.pending.value : state.target;
    if (effective === want) continue;
    if (state.target === want) {
      state.pending = null;
      continue;
    }
    state.pending = { value: want, at: clock + (still.matches ? 0 : index++ * SPRING.stagger) };
  }
  describe();
  run();
}

function select(id) {
  if (id === "stand") id = null;
  if (selected === id) return;
  selected = id;
  for (const node of nodes) {
    if (id !== null && node.piece === id) node.el.setAttribute("data-on", "");
    else node.el.removeAttribute("data-on");
  }
  if (id) stage.setAttribute("data-focus", "");
  else stage.removeAttribute("data-focus");
  partButtons.forEach((button) => (button.dataset.part === id ? button.setAttribute("data-on", "") : button.removeAttribute("data-on")));
  describe();
  run();
}

function steerSpring(state, dt, calm) {
  if (state.pending && clock >= state.pending.at) {
    state.target = state.pending.value;
    state.pending = null;
  }
  if (calm) {
    state.x = state.target;
    state.v = 0;
    return state.pending !== null;
  }
  for (let index = 0; index < SPRING.substeps; index++) {
    const h = dt / SPRING.substeps;
    state.v += ((state.target - state.x) * SPRING.stiffness - state.v * SPRING.damping) * h;
    state.x += state.v * h;
  }
  if (Math.abs(state.target - state.x) < 2e-4 && Math.abs(state.v) < 2e-4) {
    state.x = state.target;
    state.v = 0;
    return state.pending !== null;
  }
  return true;
}

function settleTo(state, target, dt, seconds, calm) {
  if (calm) {
    state.x = target;
    state.v = 0;
    return false;
  }
  const w = 1 / seconds;
  for (let index = 0; index < 4; index++) {
    const h = dt / 4;
    state.v += (w * w * (target - state.x) - 2 * w * state.v) * h;
    state.x += state.v * h;
  }
  if (Math.abs(target - state.x) < 0.05 && Math.abs(state.v) < 0.05) {
    state.x = target;
    state.v = 0;
    return false;
  }
  return true;
}

const brakeParts = ["caliper", "bracket", "rotor", "hub"];
const caliperHome = () => brakeParts.every((id) => piece[id].x === 0 && piece[id].target === 0 && !piece[id].pending);
const wantsBrake = () => userBrake || tourBrake;

const [l00, l10] = D.EX;
const [l01, l11] = D.EZ;
const det = l00 * l11 - l01 * l10;
function armMatrix(angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const m00 = cos, m01 = sin, m10 = -sin, m11 = cos;
  const a00 = l00 * m00 + l01 * m10, a01 = l00 * m01 + l01 * m11;
  const a10 = l10 * m00 + l11 * m10, a11 = l10 * m01 + l11 * m11;
  const t00 = (a00 * l11 - a01 * l10) / det, t01 = (-a00 * l01 + a01 * l00) / det;
  const t10 = (a10 * l11 - a11 * l10) / det, t11 = (-a10 * l01 + a11 * l00) / det;
  const [px, py] = D.pivot;
  const e = px - (t00 * px + t01 * py);
  const f = py - (t10 * px + t11 * py);
  return `matrix(${t00.toFixed(4)} ${t10.toFixed(4)} ${t01.toFixed(4)} ${t11.toFixed(4)} ${e.toFixed(2)} ${f.toFixed(2)})`;
}

let lastBar = -1;
function place() {
  const b = brake(force.x);
  const grip = smoothstep(0, SP.touch, b.bar);
  const angle = 7.5 * (Math.PI / 180) * Math.pow(force.x / SP.pedalMax, 0.7);
  const rod = 76 * Math.sin(angle);
  const arm = angle > 1e-4 ? armMatrix(angle) : "";
  for (const node of nodes) {
    let text;
    if (node.c === "arm") text = arm;
    else {
      const share = piece[node.piece].x;
      let ox = node.m[0] * share;
      const oy = node.m[1] * share;
      const oz = node.m[2] * share;
      if (node.c === "body") ox -= D.gap * grip;
      else if (node.c === "pad") ox += D.gap * grip;
      else if (node.c === "rod") ox += rod;
      if (Math.abs(ox) + Math.abs(oy) + Math.abs(oz) < 1e-4) text = "";
      else {
        const tx = D.EX[0] * ox + D.EY[0] * oy + D.EZ[0] * oz;
        const ty = D.EX[1] * ox + D.EY[1] * oy + D.EZ[1] * oz;
        text = `translate(${tx.toFixed(2)} ${ty.toFixed(2)})`;
      }
    }
    if (text !== node.shown) {
      node.shown = text;
      if (text) node.el.setAttribute("transform", text);
      else node.el.removeAttribute("transform");
    }
  }
  const next = nodes.map((_, index) => index).sort((a, b2) => nodes[a].key + nodes[a].lift * piece[nodes[a].piece].x - (nodes[b2].key + nodes[b2].lift * piece[nodes[b2].piece].x));
  if (next.some((index, at) => index !== order[at])) {
    const fragment = document.createDocumentFragment();
    for (const index of next) fragment.appendChild(nodes[index].el);
    layer.appendChild(fragment);
    order = next;
  }
  const bar = Math.round(b.bar * 10) / 10;
  if (bar !== lastBar) {
    lastBar = bar;
    needle.setAttribute("d", needleAt(b.bar));
    stage.style.setProperty("--p", clamp(b.bar / 110, 0, 1).toFixed(3));
  }
}

function readoutText(moving, arming) {
  const b = brake(force.x);
  if (arming) return "캘리퍼 조립 중 · 제동 대기";
  if (force.x > 0.5) return `페달 ${Math.round(force.x)} N · ${b.bar.toFixed(0)} bar · 클램프 ${b.clamp.toFixed(1)} kN · ${b.torque.toFixed(2)} kN·m`;
  if (moving) return opening ? "분해 중" : "조립 중";
  if (selected) return D.pieces[selected].say;
  if (step === 0) return "조립 완료 · 페달 0 N";
  return `분해 ${step}/6 · ${D.pieces[STEPS[step - 1]].name} 분리`;
}

const TOUR = [
  [0, () => { tourBrake = false; setStep(0); }],
  [1.8, () => setStep(2)],
  [4.0, () => { tourBrake = true; }],
  [6.8, () => { tourBrake = false; }],
  [8.2, () => setStep(6)],
  [11.8, () => setStep(0)],
  [15.2, null],
];
function tour(dt) {
  tourClock += dt;
  while (tourIndex < TOUR.length && tourClock >= TOUR[tourIndex][0]) {
    const action = TOUR[tourIndex][1];
    tourIndex += 1;
    if (action) action();
    else {
      tourClock = 0;
      tourIndex = 0;
    }
  }
}

let announced = "";
function announce(text) {
  if (text === announced) return;
  announced = text;
  live.textContent = text;
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  clock += dt;
  const calm = still.matches;
  if (touring) tour(dt);
  let moving = false;
  for (const id of IDS) if (steerSpring(piece[id], dt, calm)) moving = true;
  let arming = false;
  let target = 0;
  if (wantsBrake()) {
    if (step > 2) setStep(2);
    if (caliperHome()) target = userBrake ? level : 250;
    else arming = true;
  }
  const pressing = settleTo(force, target, dt, 0.16, calm);
  if (brakeButton) brakeButton.toggleAttribute("data-on", force.x > 0.5);
  place();
  say(readoutText(moving, arming));
  if (arming) announce("캘리퍼 조립 중");
  else if (force.x > 0.5) announce("제동 중");
  else announce(step === 0 ? "조립 완료" : `분해 ${step}단계`);
  const busy = moving || pressing || touring || arming || wantsBrake();
  frame = visible && busy ? requestAnimationFrame(tick) : 0;
}

function run() {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

function takeOver() {
  touring = false;
  tourBrake = false;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (userBrake) return;
    touring = !still.matches;
    tourClock = 0;
    tourIndex = 0;
    run();
  }, 7000);
}

new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);

stage.addEventListener("pointermove", (event) => {
  const item = event.target.closest ? event.target.closest(".it") : null;
  select(item ? item.dataset.piece : null);
});
stage.addEventListener("pointerleave", () => select(null));
stage.addEventListener("click", () => {
  takeOver();
  setStep(step < STEPS.length ? STEPS.length : 0);
});
stage.addEventListener("keydown", (event) => {
  let handled = true;
  if (event.key === "ArrowRight") setStep(step + 1);
  else if (event.key === "ArrowLeft") setStep(step - 1);
  else if (event.key === "Home") setStep(0);
  else if (event.key === "End") setStep(STEPS.length);
  else if (event.key === "Enter") setStep(step < STEPS.length ? STEPS.length : 0);
  else if (event.key === " " || event.key === "b" || event.key === "B") userBrake = true;
  else if (event.key === "ArrowUp") level = clamp(level + 25, 50, SP.pedalMax);
  else if (event.key === "ArrowDown") level = clamp(level - 25, 50, SP.pedalMax);
  else if (event.key === "Escape") {
    userBrake = false;
    setStep(0);
  } else handled = false;
  if (!handled) return;
  event.preventDefault();
  takeOver();
  run();
});
stage.addEventListener("keyup", (event) => {
  if (event.key === " " || event.key === "b" || event.key === "B") {
    userBrake = false;
    run();
  }
});
const press = (on) => {
  userBrake = on;
  takeOver();
  run();
};
brakeButton.addEventListener("pointerdown", (event) => {
  brakeButton.setPointerCapture(event.pointerId);
  press(true);
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) brakeButton.addEventListener(type, () => press(false));
brakeButton.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    if (!event.repeat) press(true);
  }
});
brakeButton.addEventListener("keyup", (event) => {
  if (event.key === " " || event.key === "Enter") press(false);
});
partButtons.forEach((button) => {
  button.addEventListener("pointerenter", () => select(button.dataset.part));
  button.addEventListener("pointerleave", () => select(null));
  button.addEventListener("click", () => {
    takeOver();
    const id = button.dataset.part;
    select(id);
    const index = STEPS.indexOf(id);
    setStep(index >= 0 ? index + 1 : 0);
  });
});
if (still.matches) touring = false;
window.__bc = {
  step: (n) => { takeOver(); setStep(n); },
  brake: (on) => press(on),
  select,
  settled: () => IDS.every((id) => piece[id].x === piece[id].target && !piece[id].pending),
  force: () => force.x,
};
describe();
place();
