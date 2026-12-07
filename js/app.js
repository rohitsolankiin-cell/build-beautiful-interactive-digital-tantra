import { initMandala, initWatermark } from './mandala.js';
import { Garden, SEEDS } from './garden.js';
import { Atmosphere } from './atmosphere.js';
import { Ambience } from './audio.js';

const $ = (sel, root = document) => root.querySelector(sel);
const html = document.documentElement;
const app = $('.app');
const stage = $('#stage');
const reticle = $('#reticle');
const statusEl = $('#status');
const soundBtn = $('#soundBtn');
const clearBtn = $('#clearBtn');

const mandala = initMandala($('#mandala'));
initWatermark($('#watermark'));
const garden = new Garden($('#garden'));
const sky = new Atmosphere($('#atmosphere'));
const audio = new Ambience();

const state = {
  weather: 'sun',
  seed: 'padma',
  pointer: { x: 500, y: 500, tx: 500, ty: 500, active: false },
  aura: { x: 500, y: 500, intensity: 0 },
  t: 0,
  statusUntil: 0,
  kbx: 500,
  kby: 660,
};

let stageRect = stage.getBoundingClientRect();

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ── seed the first garden ─────────────────────────────────── */
[
  [700, 430, 'padma', 1],
  [770, 600, 'tulsi', 0.92],
  [650, 720, 'kund', 0.78],
  [432, 730, 'padma', 0.66],
  [300, 600, 'kund', 0.52],
  [352, 452, 'tulsi', 0.4],
  [560, 790, 'padma', 0.85],
  [850, 470, 'kund', 0.6],
  [216, 700, 'padma', 0.45],
  [500, 664, 'tulsi', 0.55],
  [700, 840, 'kund', 0.32],
  [808, 700, 'tulsi', 0.62],
  [764, 528, 'padma', 0.95],
  [452, 612, 'tulsi', 0.82],
  [372, 806, 'kund', 0.7],
  [604, 552, 'padma', 0.28],
].forEach(([x, y, type, g]) => {
  garden.plant(type, x, y, g);
});
app.classList.add('has-plants');

/* ── status line ───────────────────────────────────────────── */
const weatherWord = { sun: 'Sunlight', rain: 'Rainfall' };

function baseStatus() {
  const total = garden.count;
  const blooms = garden.bloomCount;
  const w = weatherWord[state.weather];
  if (!total) {
    return state.weather === 'sun'
      ? 'A bare yantra · plant a seed to begin'
      : 'Rain on empty soil · plant a seed to begin';
  }
  if (!blooms) {
    return state.weather === 'sun'
      ? `${w} · seeds stirring under the soil`
      : `${w} · the rain is waking them`;
  }
  const noun = blooms === 1 ? 'bloom' : 'blooms';
  return state.weather === 'sun'
    ? `${w} · ${blooms} ${noun} drinking the light`
    : `${w} · ${blooms} ${noun} holding the rain`;
}

let statusTimer;
function setStatus(text, holdSeconds = 0) {
  if (holdSeconds) state.statusUntil = performance.now() + holdSeconds * 1000;
  if (text === statusEl.textContent) return;
  statusEl.classList.add('is-changing');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusEl.textContent = text;
    statusEl.classList.remove('is-changing');
  }, 200);
}

function refreshStatus(force = false) {
  if (!force && performance.now() < state.statusUntil) return;
  const text = baseStatus();
  if (text !== statusEl.textContent) setStatus(text);
}

/* ── planting ──────────────────────────────────────────────── */
function plantAt(x, y) {
  if (garden.count >= garden.limit) {
    setStatus('The yantra is full · clear a little space', 3);
    return;
  }
  const p = garden.plant(state.seed, x, y);
  if (!p) return;
  app.classList.add('has-plants');
  audio.pluck();
  refreshStatus(true);
}

/* ── pointer ───────────────────────────────────────────────── */
function toStage(clientX, clientY) {
  return {
    x: ((clientX - stageRect.left) / stageRect.width) * 1000,
    y: ((clientY - stageRect.top) / stageRect.height) * 1000,
  };
}

function moveReticle(clientX, clientY) {
  reticle.style.transform = `translate(${clientX - stageRect.left}px, ${clientY - stageRect.top}px)`;
}

function moveReticleStage(x, y) {
  reticle.style.transform = `translate(${(x / 1000) * stageRect.width}px, ${(y / 1000) * stageRect.height}px)`;
}

stage.addEventListener('pointerenter', () => {
  stageRect = stage.getBoundingClientRect();
});

stage.addEventListener('pointermove', (e) => {
  const p = toStage(e.clientX, e.clientY);
  state.pointer.tx = p.x;
  state.pointer.ty = p.y;
  state.pointer.active = true;
  stage.classList.add('is-pointing');
  moveReticle(e.clientX, e.clientY);
});

stage.addEventListener('pointerleave', () => {
  state.pointer.active = false;
  stage.classList.remove('is-pointing');
});

stage.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  stageRect = stage.getBoundingClientRect();
  const p = toStage(e.clientX, e.clientY);
  state.pointer.tx = p.x;
  state.pointer.ty = p.y;
  state.pointer.active = true;
  if (e.pointerType !== 'mouse') stage.classList.add('is-pointing');
  moveReticle(e.clientX, e.clientY);
  reticle.classList.add('is-planting');
  setTimeout(() => reticle.classList.remove('is-planting'), 200);
  plantAt(p.x, p.y);
});

stage.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 34 : 14;
  let acted = true;
  switch (e.key) {
    case 'ArrowLeft':
      state.kbx -= step;
      break;
    case 'ArrowRight':
      state.kbx += step;
      break;
    case 'ArrowUp':
      state.kby -= step;
      break;
    case 'ArrowDown':
      state.kby += step;
      break;
    case 'Enter':
    case ' ':
      plantAt(state.kbx, state.kby);
      break;
    default:
      acted = false;
  }
  if (!acted) return;
  e.preventDefault();
  state.kbx = clamp(state.kbx, 110, 890);
  state.kby = clamp(state.kby, 110, 890);
  state.pointer.tx = state.kbx;
  state.pointer.ty = state.kby;
  state.pointer.active = true;
  moveReticleStage(state.kbx, state.kby);
});

stage.addEventListener('focus', () => {
  stageRect = stage.getBoundingClientRect();
  moveReticleStage(state.kbx, state.kby);
  state.pointer.tx = state.kbx;
  state.pointer.ty = state.kby;
  state.pointer.active = true;
});

stage.addEventListener('blur', () => {
  state.pointer.active = false;
});

/* ── weather ───────────────────────────────────────────────── */
const weatherBtns = [...document.querySelectorAll('[data-weather-btn]')];

function setWeather(w) {
  if (w !== 'sun' && w !== 'rain') return;
  if (w === state.weather) return;
  state.weather = w;
  html.dataset.weather = w;
  weatherBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.weatherBtn === w)));
  garden.setWeather(w);
  sky.setWeather(w);
  audio.setWeather(w);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', w === 'sun' ? '#e6d5b5' : '#0e141c');
  refreshStatus(true);
}

weatherBtns.forEach((b) => b.addEventListener('click', () => setWeather(b.dataset.weatherBtn)));

const preset = new URLSearchParams(location.search).get('weather');
if (preset === 'rain' || preset === 'sun') setWeather(preset);

/* ── seeds ─────────────────────────────────────────────────── */
const seedBtns = [...document.querySelectorAll('[data-seed]')];

seedBtns.forEach((b) =>
  b.addEventListener('click', () => {
    state.seed = b.dataset.seed;
    seedBtns.forEach((s) => s.setAttribute('aria-pressed', String(s === b)));
    const cfg = SEEDS[state.seed];
    setStatus(`${cfg.name} · ${cfg.note}`, 2.8);
    refreshStatus();
  })
);

/* ── clear ─────────────────────────────────────────────────── */
clearBtn.addEventListener('click', () => {
  if (!garden.count) return;
  garden.clear();
  app.classList.remove('has-plants');
  setStatus(state.weather === 'sun' ? 'A bare yantra · plant a seed to begin' : 'Rain on empty soil · plant a seed to begin', 3);
});

/* ── sound ─────────────────────────────────────────────────── */
soundBtn.addEventListener('click', async () => {
  const on = await audio.toggle();
  if (on) audio.setWeather(state.weather);
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.setAttribute('aria-label', on ? 'Mute ambient sound' : 'Ambient sound');
  soundBtn.title = on ? 'Mute ambient sound' : 'Ambient sound';
});

/* ── loop ──────────────────────────────────────────────────── */
let last = performance.now();
let statusClock = 0;

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.t += dt;

  const p = state.pointer;
  if (!p.active) {
    p.tx = 500;
    p.ty = 500;
  }
  const ease = Math.min(1, dt * 9);
  p.x += (p.tx - p.x) * ease;
  p.y += (p.ty - p.y) * ease;

  const auraEase = Math.min(1, dt * 6);
  state.aura.x += (p.x - state.aura.x) * auraEase;
  state.aura.y += (p.y - state.aura.y) * auraEase;
  const auraTarget = p.active ? 1 : 0.25;
  state.aura.intensity += (auraTarget - state.aura.intensity) * auraEase;

  mandala.setAura(state.aura.x, state.aura.y, state.aura.intensity);
  garden.update(dt, state.t, { x: p.x, y: p.y, active: p.active });
  sky.update(dt, state.t, { x: p.x, y: p.y, active: p.active });
  sky.draw(state.t);

  statusClock += dt;
  if (statusClock > 1.2) {
    statusClock = 0;
    refreshStatus();
  }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

window.addEventListener('resize', () => {
  stageRect = stage.getBoundingClientRect();
});
if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    stageRect = stage.getBoundingClientRect();
  }).observe(stage);
}

refreshStatus(true);
