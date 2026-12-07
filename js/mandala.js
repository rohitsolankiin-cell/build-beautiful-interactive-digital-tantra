/* The Sri Yantra, drawn as gold linework on an indigo disc.
   Nine interlocking triangles inside two lotus rings, framed by an
   aged parchment leaf with Devanagari invocations. */

const C = 500;
const DISC = 424;

const rad = (deg) => ((deg - 90) * Math.PI) / 180;
const pt = (r, deg) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))];
const n = (v) => Math.round(v * 10) / 10;
const P = (p) => `${n(p[0])} ${n(p[1])}`;

function petalPath(rIn, rOut, deg, half) {
  const tip = pt(rOut, deg);
  const left = pt(rIn, deg - half);
  const right = pt(rIn, deg + half);
  const depth = rOut - rIn;
  const cl = pt(rOut - depth * 0.12, deg - half * 0.86);
  const cr = pt(rOut - depth * 0.12, deg + half * 0.86);
  const ml = pt(rIn + depth * 0.12, deg + half * 0.58);
  const mr = pt(rIn + depth * 0.12, deg - half * 0.58);
  return `M${P(left)} C${P(cl)} ${P(tip)} ${P(tip)} C${P(tip)} ${P(cr)} ${P(right)} C${P(ml)} ${P(mr)} ${P(left)} Z`;
}

function triangle(apexY, baseY, halfW, cls) {
  return `<path class="tri ${cls}" d="M${C} ${n(C + apexY)} L${n(C - halfW)} ${n(C + baseY)} L${n(C + halfW)} ${n(C + baseY)} Z"/>`;
}

/* 4 upward (shiva) and 5 downward (shakti) triangles, tuned so every
   vertex stays inside the inner circle. */
const UP = [
  [-222, 60, 214],
  [-150, 120, 190],
  [-76, 196, 112],
  [-16, 214, 76],
];
const DOWN = [
  [222, -60, 214],
  [150, -120, 190],
  [76, -196, 112],
  [16, -214, 76],
  [104, -104, 146],
];

const PETAL16 = ['हं', 'रं', 'यं', 'लं', 'वं', 'शं', 'षं', 'सं', 'दं', 'फं', 'बं', 'भं', 'मं', 'क्षं', 'त्रं', 'ज्ञं'];
const PETAL8 = ['ह्रीं', 'श्रीं', 'क्लीं', 'ऐं', 'सौः', 'हुं', 'फट्', 'ॐ'];

const defs = `
<defs>
  <linearGradient id="frameFill" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" style="stop-color:var(--frame-fill-1)"/>
    <stop offset="0.52" style="stop-color:var(--frame-fill-1)"/>
    <stop offset="1" style="stop-color:var(--frame-fill-2)"/>
  </linearGradient>
  <radialGradient id="frameWash" cx="24%" cy="14%" r="70%">
    <stop offset="0" style="stop-color:var(--frame-wash)"/>
    <stop offset="1" style="stop-color:var(--frame-wash); stop-opacity:0"/>
  </radialGradient>
  <radialGradient id="discFill" cx="46%" cy="34%" r="82%">
    <stop offset="0" style="stop-color:var(--disc-1)"/>
    <stop offset="0.58" style="stop-color:var(--disc-1)"/>
    <stop offset="1" style="stop-color:var(--disc-2)"/>
  </radialGradient>
  <radialGradient id="discGlow" cx="50%" cy="46%" r="62%">
    <stop offset="0" stop-color="#ffc884" stop-opacity="0.46"/>
    <stop offset="0.42" stop-color="#ffb463" stop-opacity="0.13"/>
    <stop offset="1" stop-color="#ffb463" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="discShadow" cx="50%" cy="50%" r="50%">
    <stop offset="0.58" stop-color="#000000" stop-opacity="0"/>
    <stop offset="0.86" stop-color="#000000" stop-opacity="0.18"/>
    <stop offset="1" stop-color="#000000" stop-opacity="0.52"/>
  </radialGradient>
  <radialGradient id="binduHalo" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#fff2d2" stop-opacity="0.72"/>
    <stop offset="0.4" stop-color="#ffd28a" stop-opacity="0.22"/>
    <stop offset="1" stop-color="#ffc06a" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="discSheen" cx="32%" cy="22%" r="72%">
    <stop offset="0" stop-color="#ffe6bf" stop-opacity="0.06"/>
    <stop offset="0.55" stop-color="#ffe6bf" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="auraGrad" gradientUnits="userSpaceOnUse" cx="500" cy="500" r="300">
    <stop offset="0" stop-color="#ffeccb" stop-opacity="0.4"/>
    <stop offset="0.36" stop-color="#ffc476" stop-opacity="0.14"/>
    <stop offset="1" stop-color="#ffb45c" stop-opacity="0"/>
  </radialGradient>
</defs>`;

function rings() {
  let s = '';
  s += `<circle class="ring" cx="${C}" cy="${C}" r="${DISC}" stroke-width="1.4" opacity="0.9"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="${DISC - 7}"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="390" opacity="0.4"/>`;
  s += `<circle class="ring ring--dotted" cx="${C}" cy="${C}" r="384"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="306" opacity="0.45"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="236" opacity="0.45"/>`;
  s += `<circle class="ring" cx="${C}" cy="${C}" r="228" opacity="0.25"/>`;
  return s;
}

function sunburst() {
  let s = '';
  for (let i = 0; i < 64; i++) {
    const a = i * 5.625;
    const [x1, y1] = pt(396, a);
    const [x2, y2] = pt(410, a);
    s += `<line class="tick" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"/>`;
  }
  for (let i = 0; i < 48; i++) {
    const a = i * 7.5 + 3.75;
    const [b1, b2] = [pt(386, a - 0.55), pt(386, a + 0.55)];
    const tip = pt(417, a);
    s += `<path class="crown" d="M${P(b1)} L${P(tip)} L${P(b2)} Z"/>`;
  }
  return s;
}

function starDust(count) {
  let seed = 47;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let s = '';
  for (let i = 0; i < count; i++) {
    const r = 38 + Math.sqrt(rnd()) * 378;
    const a = rnd() * 360;
    const [x, y] = pt(r, a);
    const size = 0.5 + rnd() * 1.2;
    s += `<circle class="speck" cx="${n(x)}" cy="${n(y)}" r="${size.toFixed(2)}" opacity="${(0.14 + rnd() * 0.3).toFixed(2)}"/>`;
  }
  return s;
}

function lotusRing(rIn, rOut, count, cls, glyphs, glyphR, glyphSize) {
  const half = (Math.PI / count) * (180 / Math.PI) * 0.92;
  let s = '';
  for (let i = 0; i < count; i++) {
    const a = (360 / count) * i;
    const d = petalPath(rIn, rOut, a, half);
    s += `<path class="petal ${cls}" d="${d}"/>`;
    const [dx, dy] = pt(rOut + 6, a);
    s += `<circle class="dot" cx="${n(dx)}" cy="${n(dy)}" r="1.4"/>`;
  }
  if (glyphs) {
    glyphs.forEach((g, i) => {
      const a = (360 / count) * i;
      const [gx, gy] = pt(glyphR, a);
      s += `<text class="petal-glyph" x="${n(gx)}" y="${n(gy)}" font-size="${glyphSize}" transform="rotate(${n(a)} ${n(gx)} ${n(gy)})" dominant-baseline="middle">${g}</text>`;
    });
  }
  return s;
}

function frame() {
  const corners = [[58, 58], [942, 58], [942, 942], [58, 942]];
  const ornaments = corners
    .map(([x, y]) => {
      let s = `<g transform="translate(${x} ${y})">`;
      for (let i = 0; i < 4; i++) {
        s += `<ellipse cx="0" cy="-16" rx="4.6" ry="9.5" class="frame-orn" transform="rotate(${i * 90})"/>`;
      }
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        s += `<circle cx="${n(Math.cos(a) * 9)}" cy="${n(Math.sin(a) * 9)}" r="1.3" style="fill:var(--frame-ink)"/>`;
      }
      s += `<circle cx="0" cy="0" r="2.2" style="fill:var(--frame-ink)"/>`;
      s += `</g>`;
      return s;
    })
    .join('');

  const brackets = [[96, 172, 96, 172], [828, 904, 96, 172], [96, 172, 828, 904], [828, 904, 828, 904]]
    .map(([x1, x2, y1, y2], i) => {
      const sx = i % 2 ? -1 : 1;
      const sy = i < 2 ? 1 : -1;
      return `<path class="frame-orn" opacity="0.55" d="M${x1} ${y1 + sy * 0} v${sy * 40} q0 ${sy * 22} ${sx * 22} ${sy * 22} h${sx * 34}"/>`;
    })
    .join('');

  const speckles = [
    [150, 420], [176, 470], [820, 330], [846, 382], [410, 150], [470, 196],
    [560, 860], [610, 902], [230, 760], [286, 800], [740, 780], [796, 722],
  ]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.6}" fill="rgba(96,64,24,0.18)"/>`)
    .join('');

  return `
  <g class="frame">
    <rect x="14" y="14" width="972" height="972" rx="4" class="frame-leaf"/>
    <rect x="14" y="14" width="972" height="972" rx="4" class="frame-wash"/>
    <rect x="14.5" y="14.5" width="971" height="971" rx="4" class="frame-line" opacity="0.9"/>
    <rect x="25" y="25" width="950" height="950" rx="2" class="frame-line frame-line--thin"/>
    <rect x="88" y="88" width="824" height="824" rx="1" class="frame-line" opacity="0.5"/>
    <rect x="96" y="96" width="808" height="808" rx="1" class="frame-line frame-line--thin" opacity="0.35"/>
    ${brackets}
    ${ornaments}
    ${speckles}
    <text class="frame-glyph" x="500" y="59" text-anchor="middle">तं त्र</text>
    <text class="frame-glyph" x="500" y="958" text-anchor="middle">श्रीं</text>
    <text class="frame-glyph" x="57" y="500" text-anchor="middle" transform="rotate(-90 57 500)">हं</text>
    <text class="frame-glyph" x="943" y="500" text-anchor="middle" transform="rotate(90 943 500)">रं</text>
    <path class="frame-orn" d="M26 300 l10 12 -10 12 10 12" opacity="0.4"/>
    <path class="frame-orn" d="M974 640 l-10 12 10 12 -10 12" opacity="0.4"/>
    <ellipse cx="120" cy="880" rx="70" ry="46" fill="rgba(122,84,34,0.055)"/>
    <ellipse cx="900" cy="140" rx="58" ry="38" fill="rgba(122,84,34,0.05)"/>
  </g>`;
}

/* A large, faint mandala in the page margins — the aura the shrine sits in. */
export function initWatermark(svg) {
  let s = '<g class="spin">';
  [496, 468, 438].forEach((r, i) => {
    s += `<circle cx="500" cy="500" r="${r}" fill="none" stroke="var(--page-muted)" stroke-width="${i === 0 ? 1 : 0.5}" opacity="${i === 0 ? 0.3 : 0.16}"/>`;
  });
  for (let i = 0; i < 32; i++) {
    const a = i * 11.25;
    s += `<path d="${petalPath(414, 500, a, 4.9)}" fill="none" stroke="var(--page-muted)" stroke-width="0.55" opacity="0.17"/>`;
  }
  for (let i = 0; i < 96; i++) {
    const a = i * 3.75;
    const [x1, y1] = pt(506, a);
    const [x2, y2] = pt(520, a);
    s += `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="var(--page-muted)" stroke-width="0.5" opacity="0.22"/>`;
  }
  s += `<circle cx="500" cy="500" r="388" fill="none" stroke="var(--page-muted)" stroke-width="0.5" opacity="0.1"/>`;
  s += '</g>';
  svg.innerHTML = s;
}

export function initMandala(svg) {
  const triangles = [
    ...UP.map(([a, b, w]) => triangle(a, b, w, 'tri--shiva')),
    ...DOWN.map(([a, b, w]) => triangle(a, b, w, 'tri--shakti')),
  ].join('');

  svg.innerHTML = `${defs}
  ${frame()}
  <circle class="disc" cx="${C}" cy="${C}" r="${DISC}"/>
  <circle cx="${C}" cy="${C}" r="${DISC}" fill="url(#discGlow)"/>
  <circle cx="${C}" cy="${C}" r="${DISC}" fill="url(#discSheen)"/>
  <circle class="disc-rim" cx="${C}" cy="${C}" r="${DISC}"/>
  <circle class="disc-rim disc-rim--inner" cx="${C}" cy="${C}" r="${DISC - 9}"/>
  <g>${starDust(76)}</g>
  ${sunburst()}
  <g class="rings">${rings()}</g>
  <g class="spin-slow">${lotusRing(306, 378, 16, '', PETAL16, 340, 13)}</g>
  <g class="spin-slow spin-slow--rev">${lotusRing(236, 306, 8, 'petal--inner', PETAL8, 270, 13)}</g>
  <g class="triangles">${triangles}</g>
  <g class="breathe">
    <circle class="bindu-halo" cx="${C}" cy="${C}" r="74"/>
    <circle class="bindu-ring" cx="${C}" cy="${C}" r="27"/>
    <circle class="bindu-ring" cx="${C}" cy="${C}" r="18" stroke-dasharray="1 5"/>
    <circle class="bindu-core" cx="${C}" cy="${C}" r="5.4"/>
  </g>
  <g class="aura-layer"><rect x="70" y="70" width="860" height="860" fill="url(#auraGrad)"/></g>
  <circle class="rain-veil" cx="${C}" cy="${C}" r="${DISC}" fill="#0a1824" pointer-events="none"/>
  <circle class="disc-shadow-veil" cx="${C}" cy="${C}" r="${DISC}" fill="url(#discShadow)" pointer-events="none"/>`;

  const aura = svg.querySelector('#auraGrad');
  const auraLayer = svg.querySelector('.aura-layer');
  auraLayer.style.opacity = '0.1';

  return {
    setAura(x, y, intensity) {
      aura.setAttribute('cx', n(x));
      aura.setAttribute('cy', n(y));
      auraLayer.style.opacity = String(0.08 + 0.34 * intensity);
    },
  };
}
