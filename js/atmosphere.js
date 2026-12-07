/* Weather inside the yantra disc: incense smoke, sunlight motes,
   glints, rain and the ripples it leaves on the jewel. */

const C = 500;
const R = 424;
const TAU = Math.PI * 2;

const rand = (a, b) => a + Math.random() * (b - a);

function softSprite(r, g, b) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `rgba(${r},${g},${b},0.55)`);
  grad.addColorStop(0.42, `rgba(${r},${g},${b},0.16)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export class Atmosphere {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = 0;
    this.h = 0;
    this.sun = 1;
    this.sunTarget = 1;
    this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.warm = softSprite(255, 232, 198);
    this.cool = softSprite(206, 228, 242);

    this.smoke = [];
    this.motes = [];
    this.drops = [];
    this.ripples = [];
    this.glints = [];

    this.resize();
    this.build();

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => this.resize()).observe(canvas);
    } else {
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.w = Math.max(1, rect.width);
    this.h = Math.max(1, rect.height);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
  }

  setWeather(w) {
    this.sunTarget = w === 'rain' ? 0 : 1;
  }

  build() {
    const nSmoke = this.reduce ? 10 : 26;
    for (let i = 0; i < nSmoke; i++) this.smoke.push(this.makeSmoke(true));

    const nMotes = this.reduce ? 12 : 56;
    for (let i = 0; i < nMotes; i++) {
      const [x, y] = this.randomDisc(390);
      this.motes.push({
        x,
        y,
        r: rand(0.8, 2.6),
        vx: rand(-6, 6),
        vy: rand(-14, -4),
        ph: rand(0, TAU),
        sp: rand(0.4, 1.1),
      });
    }

    const nDrops = this.reduce ? 60 : 230;
    for (let i = 0; i < nDrops; i++) {
      this.drops.push({
        x: rand(40, 960),
        y: rand(-60, 900),
        v: rand(620, 1080),
        len: rand(12, 34),
        a: rand(0.34, 0.8),
        w: rand(0.9, 1.6),
      });
    }

    for (let i = 0; i < (this.reduce ? 5 : 12); i++) this.glints.push(this.makeGlint());
  }

  randomDisc(maxR = 400) {
    const a = Math.random() * TAU;
    const r = Math.sqrt(Math.random()) * maxR;
    return [C + Math.cos(a) * r, C + Math.sin(a) * r];
  }

  makeSmoke(seed) {
    return {
      x: rand(440, 560),
      y: seed ? rand(640, 980) : rand(900, 1020),
      r: rand(9, 22),
      vy: rand(9, 22),
      ph: rand(0, TAU),
      sw: rand(0.35, 0.75),
      amp: rand(10, 34),
      life: 0,
      max: rand(7, 14),
      a: rand(0.35, 0.85),
    };
  }

  makeGlint() {
    const [x, y] = this.randomDisc(360);
    return { x, y, t: rand(0, 1), speed: rand(0.12, 0.3), size: rand(4, 11) };
  }

  update(dt, t, pointer) {
    const sun = this.sunTarget;
    this.sun += (sun - this.sun) * Math.min(1, dt * 1.1);
    if (Math.abs(sun - this.sun) < 0.001) this.sun = sun;

    for (const s of this.smoke) {
      s.life += dt;
      s.y -= s.vy * dt * (this.reduce ? 0.4 : 1);
      s.r += dt * 5.5;
      s.x += Math.sin(t * s.sw + s.ph) * s.amp * dt;
      if (s.life > s.max || s.y < 250) Object.assign(s, this.makeSmoke(false));
    }

    for (const m of this.motes) {
      m.ph += dt * m.sp;
      m.x += (m.vx + Math.sin(m.ph) * 7) * dt;
      m.y += m.vy * dt;
      if (pointer.active) {
        const dx = m.x - pointer.x;
        const dy = m.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120 && d2 > 1) {
          const d = Math.sqrt(d2);
          const push = (1 - d / 120) * 26 * dt;
          m.x += (dx / d) * push;
          m.y += (dy / d) * push;
        }
      }
      if (m.y < 70 || Math.hypot(m.x - C, m.y - C) > 410) {
        const [x, y] = this.randomDisc(370);
        m.x = x;
        m.y = y + 120;
      }
    }

    const rainAmt = 1 - this.sun;
    if (rainAmt > 0.02) {
      for (const d of this.drops) {
        d.y += d.v * dt;
        d.x -= d.v * 0.14 * dt;
        if (d.y > 920 || d.x < 30) {
          d.y = rand(-140, -10);
          d.x = rand(60, 980);
        }
      }
      if (!this.reduce) {
        this.rippleClock = (this.rippleClock || 0) + dt;
        while (this.rippleClock > 0.085) {
          this.rippleClock -= 0.085;
          const [x, y] = this.randomDisc(400);
          this.ripples.push({ x, y, r: rand(1, 4), life: 0, max: rand(1.1, 1.9), a: rand(0.3, 0.55) });
        }
      }
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.life += dt;
      rp.r += dt * 21;
      if (rp.life > rp.max) this.ripples.splice(i, 1);
    }
    if (this.ripples.length > 90) this.ripples.splice(0, this.ripples.length - 90);

    for (const g of this.glints) {
      g.t += dt * g.speed;
      if (g.t > 1) {
        Object.assign(g, this.makeGlint());
        g.t = 0;
      }
    }
  }

  draw(t) {
    const { ctx } = this;
    const S = this.w / 1000;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);

    ctx.save();
    ctx.beginPath();
    ctx.arc(C * S, C * S, (R - 2) * S, 0, TAU);
    ctx.clip();

    const sun = this.sun;
    const rain = 1 - sun;

    // incense smoke
    ctx.globalCompositeOperation = 'lighter';
    for (const s of this.smoke) {
      const p = s.life / s.max;
      const fade = Math.sin(clamp01(p) * Math.PI);
      const alpha = s.a * fade * 0.16;
      if (alpha <= 0.001) continue;
      ctx.globalAlpha = alpha;
      const sprite = sun > 0.5 ? this.warm : this.cool;
      const size = s.r * 2 * S * 3.4;
      ctx.drawImage(sprite, s.x * S - size / 2, s.y * S - size / 2, size, size);
    }

    // sunlight motes
    if (sun > 0.02) {
      for (const m of this.motes) {
        const tw = 0.55 + 0.45 * Math.sin(m.ph * 1.7);
        ctx.globalAlpha = sun * tw * 0.5;
        const size = m.r * 2 * S * 3;
        ctx.drawImage(this.warm, m.x * S - size / 2, m.y * S - size / 2, size, size);
      }
    }

    // glints on the jewel
    if (sun > 0.05) {
      ctx.globalCompositeOperation = 'lighter';
      for (const g of this.glints) {
        const a = Math.max(0, Math.sin(g.t * Math.PI)) * 0.5 * sun;
        if (a <= 0.01) continue;
        const x = g.x * S;
        const y = g.y * S;
        const len = g.size * S;
        ctx.globalAlpha = a;
        const grad = ctx.createLinearGradient(x - len, y, x + len, y);
        grad.addColorStop(0, 'rgba(255,240,205,0)');
        grad.addColorStop(0.5, 'rgba(255,246,220,0.95)');
        grad.addColorStop(1, 'rgba(255,240,205,0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(x - len, y);
        ctx.lineTo(x + len, y);
        ctx.moveTo(x, y - len);
        ctx.lineTo(x, y + len);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;

    // rain
    if (rain > 0.02) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (const d of this.drops) {
        if (d.y < 60) continue;
        ctx.globalAlpha = d.a * rain;
        ctx.strokeStyle = 'rgba(216,236,246,1)';
        ctx.lineWidth = d.w;
        ctx.beginPath();
        ctx.moveTo(d.x * S, d.y * S);
        ctx.lineTo((d.x - d.len * 0.16) * S, (d.y - d.len) * S);
        ctx.stroke();
      }

      for (const rp of this.ripples) {
        const p = rp.life / rp.max;
        const a = (1 - p) * rp.a * rain;
        if (a <= 0.01) continue;
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(222,240,250,1)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.arc(rp.x * S, rp.y * S, rp.r * S, 0, TAU);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
