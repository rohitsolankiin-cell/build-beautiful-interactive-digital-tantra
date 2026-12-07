/* Optional ambience: a low drone, rain hush, and a soft pluck
   each time a seed goes into the earth. Silent until asked. */

const SCALE = [196, 220, 246.94, 293.66, 329.63, 392, 440, 523.25];

export class Ambience {
  constructor() {
    this.ctx = null;
    this.on = false;
    this.weather = 'sun';
  }

  async toggle() {
    if (this.on) {
      this.disable();
      return false;
    }
    await this.enable();
    return true;
  }

  async enable() {
    if (!this.ctx) this.build();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), now);
    this.master.gain.setTargetAtTime(0.5, now, 0.8);
    this.on = true;
  }

  disable() {
    if (!this.ctx) return;
    this.on = false;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0.0001, now, 0.4);
  }

  setWeather(w) {
    this.weather = w;
    if (!this.ctx || !this.rainGain) return;
    this.rainGain.gain.setTargetAtTime(w === 'rain' ? 0.05 : 0, this.ctx.currentTime, 0.9);
  }

  build() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = (this.ctx = new Ctx());
    const master = (this.master = ctx.createGain());
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    const bus = ctx.createGain();
    bus.gain.value = 0.5;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 640;
    lp.Q.value = 0.5;
    bus.connect(lp);
    lp.connect(master);

    [110, 164.81, 220].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 1) * 5;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.03 : 0.055;
      o.connect(g);
      g.connect(bus);
      o.start();
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.045;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.16;
    lfo.connect(lfoGain);
    lfoGain.connect(bus.gain);
    lfo.start();

    const len = Math.floor(ctx.sampleRate * 3);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 0.45;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 500;
    const rg = (this.rainGain = ctx.createGain());
    rg.gain.value = 0;
    src.connect(bp);
    bp.connect(hp);
    hp.connect(rg);
    rg.connect(master);
    src.start();

    if (this.weather === 'rain') rg.gain.value = 0.05;
  }

  pluck() {
    if (!this.on || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const f = SCALE[Math.floor(Math.random() * SCALE.length)];
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.value = f;
    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = f * 2.005;
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;

    o1.connect(gain);
    o2.connect(g2);
    g2.connect(gain);
    gain.connect(filter);
    filter.connect(this.master);

    o1.start(now);
    o2.start(now);
    o1.stop(now + 2.5);
    o2.stop(now + 2.5);
  }
}
