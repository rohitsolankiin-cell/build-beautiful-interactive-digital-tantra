/* The living garden: seeds planted on the yantra disc grow into
   lotuses, jasmine and tulsi, lean toward the aura, and answer
   the weather. */

const NS = 'http://www.w3.org/2000/svg';
const C = 500;
const MIN_R = 148;
const MAX_R = 398;
const LIMIT = 58;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

export const SEEDS = {
  padma: {
    name: 'Padma',
    sa: 'पद्म',
    note: 'golden lotus · opens for the sun',
    h: [76, 108],
    rate: 0.06,
    sun: 1.3,
    rain: 0.78,
  },
  kund: {
    name: 'Kund',
    sa: 'कुन्द',
    note: 'moon jasmine · opens for both skies',
    h: [66, 96],
    rate: 0.07,
    sun: 1,
    rain: 1,
  },
  tulsi: {
    name: 'Tulsi',
    sa: 'तुलसी',
    note: 'holy basil · thirsty for rain',
    h: [70, 100],
    rate: 0.078,
    sun: 0.8,
    rain: 1.32,
  },
};

function leafShape(len, w) {
  return `M0 0 C${w} ${-len * 0.28} ${w * 0.86} ${-len * 0.72} 0 ${-len} C${-w * 0.86} ${-len * 0.72} ${-w} ${-len * 0.28} 0 0 Z`;
}

function leafNode({ x, y, rot, len, w, at }) {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
  g.innerHTML = `
    <path class="plant__leaf" d="${leafShape(len, w)}"/>
    <path class="plant__leaf-line" d="M0 ${-len * 0.06} L0 ${-len * 0.9}"/>
    <circle class="plant__dew" cx="0" cy="${-len * 0.78}" r="1.5"/>`;
  const leaf = g.querySelector('.plant__leaf');
  const line = g.querySelector('.plant__leaf-line');
  leaf.dataset.at = at;
  line.dataset.at = at;
  return { g, leaf, line, at };
}

function padmaBloom() {
  let outer = '';
  for (let i = 0; i < 8; i++) {
    const fill = i % 2 ? '#e89a72' : '#f3bb92';
    outer += `<path class="plant__petal" d="M0 -3 C-9 -11 -8 -24 0 -32 C8 -24 9 -11 0 -3 Z" fill="${fill}" transform="rotate(${i * 45})"/>`;
  }
  let inner = '';
  for (let i = 0; i < 6; i++) {
    inner += `<path class="plant__petal" d="M0 -2 C-6 -9 -5.2 -18 0 -24 C5.2 -18 6 -9 0 -2 Z" fill="#fbe9cd" transform="rotate(${i * 60 + 30})"/>`;
  }
  let dots = '';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    dots += `<circle cx="${(Math.cos(a) * 4).toFixed(2)}" cy="${(Math.sin(a) * 4).toFixed(2)}" r="1.1" fill="#e3b269"/>`;
  }
  return `
    <circle class="plant__halo" cx="0" cy="-6" r="48"/>
    ${outer}${inner}
    <circle class="plant__heart" cx="0" cy="-4" r="3.4"/>
    ${dots}
    <circle class="plant__spark" cx="-16" cy="-24" r="1.3"/>
    <circle class="plant__spark" cx="14" cy="-30" r="1"/>
    <circle class="plant__spark" cx="20" cy="-16" r="1.2"/>`;
}

function jasmine(x, y, s, rot) {
  let petals = '';
  for (let i = 0; i < 5; i++) {
    petals += `<path class="plant__petal" d="M0 0 C-3.1 -3.6 -3 -7.6 0 -9.6 C3 -7.6 3.1 -3.6 0 0 Z" fill="#f8f1dd" transform="rotate(${i * 72})"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    ${petals}<circle cx="0" cy="0" r="1.6" fill="#dcb46c"/>
  </g>`;
}

function kundBloom() {
  return `
    <circle class="plant__halo" cx="0" cy="-6" r="32"/>
    <path class="plant__twig" d="M0 10 C-2 2 -7 -3 -13 -9"/>
    <path class="plant__twig" d="M0 8 C3 1 7 -3 12 -7"/>
    ${jasmine(0, 0, 1, 0)}
    ${jasmine(-13, -9, 0.82, -18)}
    ${jasmine(12, -7, 0.72, 14)}
    <circle class="plant__spark" cx="-4" cy="-16" r="1.2"/>
    <circle class="plant__spark" cx="10" cy="-18" r="1"/>`;
}

function tulsiBloom() {
  let beads = '';
  for (let i = 0; i < 9; i++) {
    const yy = -i * 3.6 - 2;
    const spread = Math.max(0, 3.2 - i * 0.28);
    beads += `<circle cx="${(Math.sin(i * 2.1) * spread).toFixed(2)}" cy="${yy.toFixed(2)}" r="${(1.9 - i * 0.1).toFixed(2)}" fill="${i % 2 ? '#dcc184' : '#c9b06f'}"/>`;
  }
  return `
    <circle class="plant__halo" cx="0" cy="-10" r="26"/>
    <path class="plant__twig" d="M0 2 L0 -20"/>
    ${beads}
    <circle class="plant__spark" cx="-8" cy="-16" r="1.1"/>
    <circle class="plant__spark" cx="7" cy="-21" r="1"/>`;
}

const BLOOMS = { padma: padmaBloom, kund: kundBloom, tulsi: tulsiBloom };

function stemPath(type, h) {
  if (type === 'padma') return `M0 0 C${-h * 0.1} ${-h * 0.3} ${h * 0.09} ${-h * 0.62} ${h * 0.02} ${-h * 0.94}`;
  if (type === 'kund') return `M0 0 C${-h * 0.06} ${-h * 0.34} ${h * 0.06} ${-h * 0.68} 0 ${-h}`;
  return `M0 0 C${h * 0.04} ${-h * 0.28} ${-h * 0.04} ${-h * 0.64} 0 ${-h}`;
}

export class Garden {
  constructor(svg) {
    this.svg = svg;
    this.plants = [];
    this.weather = 'sun';
    this.limit = LIMIT;
    this.svg.dataset.weather = 'sun';
    this.svg.insertAdjacentHTML(
      'afterbegin',
      `<defs>
        <radialGradient id="plantHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffe0b0" stop-opacity="0.7"/>
          <stop offset="0.5" stop-color="#ffbe74" stop-opacity="0.22"/>
          <stop offset="1" stop-color="#ffbe74" stop-opacity="0"/>
        </radialGradient>
      </defs>`
    );
  }

  get count() {
    return this.plants.length;
  }

  get bloomCount() {
    return this.plants.filter((p) => p.growth > 0.6).length;
  }

  setWeather(w) {
    this.weather = w;
    this.svg.dataset.weather = w;
  }

  findSpot(x, y) {
    let dx = clamp(x, 20, 980) - C;
    let dy = clamp(y, 300, 900) - C;
    let r = Math.hypot(dx, dy) || 1;
    const a0 = Math.atan2(dy, dx);
    if (r < MIN_R) r = MIN_R;
    if (r > MAX_R) r = MAX_R;
    const baseX = C + Math.cos(a0) * r;
    const baseY = Math.min(898, Math.max(318, C + Math.sin(a0) * r));
    const free = (px, py) => !this.plants.some((p) => Math.hypot(p.x - px, p.y - py) < 46);
    if (free(baseX, baseY)) return [baseX, baseY];
    for (let i = 1; i <= 14; i++) {
      const dir = i % 2 ? 1 : -1;
      const step = Math.ceil(i / 2);
      const a = a0 + dir * step * 0.16;
      const rr = clamp(r + (i % 3) * 12, MIN_R, MAX_R);
      const px = C + Math.cos(a) * rr;
      const py = C + Math.sin(a) * rr;
      if (free(px, py)) return [px, py];
    }
    return [baseX, baseY];
  }

  plant(type, x, y, growth = 0) {
    if (this.plants.length >= this.limit) return null;
    const cfg = SEEDS[type] || SEEDS.padma;
    const [px, py] = this.findSpot(x, y);
    const h = cfg.h[0] + Math.random() * (cfg.h[1] - cfg.h[0]);
    const hh = h.toFixed(1);
    const scale = 0.92 + Math.random() * 0.26;
    const bloomK = 0.94 + h / 300;
    const tilt = clamp((px - C) * 0.014, -8, 8) + (Math.random() * 4 - 2);

    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', `plant plant--${type}`);
    g.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${tilt.toFixed(2)}) scale(${scale.toFixed(3)})`);

    const sway = document.createElementNS(NS, 'g');
    sway.setAttribute('class', 'plant__sway');

    const stem = document.createElementNS(NS, 'path');
    stem.setAttribute('class', 'plant__stem');
    stem.setAttribute('d', stemPath(type, h));
    stem.setAttribute('pathLength', '1');
    stem.style.strokeDasharray = '1';
    stem.style.strokeDashoffset = '1';
    sway.appendChild(stem);

    const leaves = [];
    const addLeaf = (opts) => {
      const leaf = leafNode(opts);
      sway.appendChild(leaf.g);
      leaves.push(leaf);
    };

    if (type === 'padma') {
      addLeaf({ x: 0, y: -5, rot: -64, len: h * 0.58, w: h * 0.11, at: 0.12 });
      addLeaf({ x: 0, y: -5, rot: 60, len: h * 0.5, w: h * 0.1, at: 0.2 });
      addLeaf({ x: h * 0.03, y: -h * 0.55, rot: -38, len: h * 0.24, w: h * 0.055, at: 0.4 });
      addLeaf({ x: h * 0.03, y: -h * 0.66, rot: 40, len: h * 0.2, w: h * 0.05, at: 0.46 });
    } else if (type === 'kund') {
      addLeaf({ x: 0, y: -h * 0.34, rot: -52, len: h * 0.28, w: h * 0.055, at: 0.22 });
      addLeaf({ x: 0, y: -h * 0.44, rot: 54, len: h * 0.26, w: h * 0.052, at: 0.32 });
      addLeaf({ x: 0, y: -h * 0.2, rot: -30, len: h * 0.2, w: h * 0.045, at: 0.16 });
    } else {
      const ys = [0.3, 0.55, 0.78];
      ys.forEach((f, i) => {
        const side = i % 2 ? -1 : 1;
        addLeaf({ x: 0, y: -h * f, rot: side * 62, len: h * (0.34 - i * 0.04), w: h * 0.075, at: 0.14 + i * 0.1 });
        addLeaf({ x: 0, y: -h * f, rot: -side * 50, len: h * (0.26 - i * 0.03), w: h * 0.065, at: 0.2 + i * 0.1 });
      });
    }

    const bloom = document.createElementNS(NS, 'g');
    bloom.setAttribute('class', 'plant__bloom');
    const bx = type === 'padma' ? h * 0.02 : 0;
    const by = type === 'padma' ? -h * 0.95 : -h;
    bloom.setAttribute('transform', `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(0.001)`);
    bloom.innerHTML = BLOOMS[type]();
    sway.appendChild(bloom);

    const soil = document.createElementNS(NS, 'circle');
    soil.setAttribute('class', 'plant__soil');
    soil.setAttribute('r', '2.6');
    soil.setAttribute('opacity', '0');
    const mound = document.createElementNS(NS, 'path');
    mound.setAttribute('class', 'plant__mound');
    mound.setAttribute('d', 'M-9 1.5 Q0 6 9 1.5');
    mound.setAttribute('opacity', '0');
    g.appendChild(soil);
    g.appendChild(mound);
    g.appendChild(sway);
    this.svg.appendChild(g);

    const sprout = document.createElementNS(NS, 'circle');
    sprout.setAttribute('class', 'sprout-ring');
    sprout.setAttribute('cx', px.toFixed(1));
    sprout.setAttribute('cy', py.toFixed(1));
    sprout.setAttribute('r', '9');
    this.svg.appendChild(sprout);
    sprout.addEventListener('animationend', () => sprout.remove(), { once: true });

    const p = {
      type,
      cfg,
      x: px,
      y: py,
      g,
      sway,
      stem,
      bloom,
      bx,
      by,
      bloomK,
      leaves,
      soil,
      mound,
      growth: clamp(growth, 0, 1),
      bend: 0,
      near: 0,
      phase: Math.random() * Math.PI * 2,
      vigor: 0.85 + Math.random() * 0.3,
      bloomScale: 0,
    };
    this.plants.push(p);
    this.applyGrowth(p);
    return p;
  }

  applyGrowth(p) {
    const g = p.growth;
    const stemP = smooth(clamp(g / 0.52, 0, 1));
    p.stem.style.strokeDashoffset = String(1 - stemP);
    p.soil.setAttribute('opacity', String(clamp(g * 6, 0, 0.85)));
    p.mound.setAttribute('opacity', String(clamp(g * 5, 0, 0.5)));
    for (const leaf of p.leaves) {
      const t = smooth(clamp((g - leaf.at) / 0.22, 0, 1));
      leaf.leaf.style.opacity = String(t);
      leaf.leaf.style.transform = `scale(${(0.35 + 0.65 * t).toFixed(3)})`;
      leaf.leaf.style.transformOrigin = '0 0';
      leaf.line.style.opacity = String(t * 0.5);
    }
    if (g > 0.5 && !p.g.classList.contains('plant--grown')) p.g.classList.add('plant--grown');
    if (g > 0.62 && !p.g.classList.contains('plant--mature')) p.g.classList.add('plant--mature');
  }

  update(dt, t, pointer) {
    const rain = this.weather === 'rain';
    for (const p of this.plants) {
      if (p.growth < 1) {
        const boost = rain ? p.cfg.rain : p.cfg.sun;
        p.growth = Math.min(1, p.growth + dt * p.cfg.rate * boost * p.vigor);
        this.applyGrowth(p);
      }

      let target = 0;
      if (pointer.active) {
        const dx = pointer.x - p.x;
        const dy = pointer.y - p.y;
        const d = Math.hypot(dx, dy);
        const infl = Math.max(0, 1 - d / 300);
        target = clamp(dx * 0.055, -16, 16) * infl;
        p.near = infl;
      } else {
        p.near *= 0.94;
      }
      p.bend += (target - p.bend) * (1 - Math.exp(-dt * 4.5));
      const idle = Math.sin(t * 0.7 + p.phase) * (rain ? 1.7 : 0.9);
      p.sway.setAttribute('transform', `rotate(${(p.bend + idle).toFixed(2)})`);

      if (p.growth > 0.5) {
        const open = smooth((p.growth - 0.5) / 0.5);
        const wobble = 1 + Math.sin(t * 1.1 + p.phase) * 0.016;
        const near = 1 + p.near * 0.07;
        p.bloomScale = Math.max(0.001, open * p.bloomK * (rain ? 0.9 : 1) * wobble * near);
        p.bloom.setAttribute(
          'transform',
          `translate(${p.bx.toFixed(2)} ${p.by.toFixed(2)}) scale(${p.bloomScale.toFixed(3)})`
        );
      }
    }
  }

  clear() {
    const old = this.plants;
    this.plants = [];
    old.forEach((p, i) => {
      p.g.style.transition = 'opacity .45s ease';
      p.g.style.opacity = '0';
      setTimeout(() => p.g.remove(), 500 + i * 8);
    });
  }
}
