// A soft hush as a book opens, a cheeky cat and a breaking pot, all made here. Off until someone asks for it.
const Sound = {
  on: false,
  ctx: null,
  // Deep, rounded noise: each sample drifts from the last, so there is no hiss.
  air(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < d.length; i++) {
      v = (v + (Math.random() * 2 - 1) * .03) / 1.01;
      d[i] = v * 3;
    }
    return b;
  },
  wake() {
    if (!this.on) return;
    this.ctx ??= new AudioContext();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  hush(ctx = this.ctx) {
    if (!this.on || !ctx) return;
    this.buffer ??= this.air(ctx);
    const t = ctx.currentTime + .02, length = 1.5;
    const src = ctx.createBufferSource(), soft = ctx.createBiquadFilter(), lift = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = this.buffer;
    soft.type = 'lowpass'; soft.Q.value = .2;
    lift.type = 'highpass'; lift.frequency.value = 240; lift.Q.value = .3;   // no rumble
    soft.frequency.setValueAtTime(500, t);
    soft.frequency.linearRampToValueAtTime(1500, t + length * .4);
    soft.frequency.linearRampToValueAtTime(400, t + length);
    // Swells in and fades away with no edges.
    const curve = Float32Array.from({ length: 64 }, (_, i) => .34 * Math.sin(Math.PI * (i / 63) ** .7) ** 2);
    gain.gain.setValueCurveAtTime(curve, t, length);
    src.connect(lift).connect(soft).connect(gain).connect(ctx.destination);
    src.start(t, Math.random() * 1.3, length);
  },
  // A cat's voice: a buzzing tone shaped by two moving resonances, the way a mouth opens and closes.
  // pitch, low, high: values spread evenly over the length. trill: how much it rolls its r.
  voice(ctx, t, length, { pitch, low, high, trill = 0, level = .5 }) {
    const osc = ctx.createOscillator(), out = ctx.createGain(), soft = ctx.createBiquadFilter();
    const glide = (param, values) => {
      param.setValueAtTime(values[0], t);
      values.slice(1).forEach((v, i) => param.linearRampToValueAtTime(v, t + length * (i + 1) / (values.length - 1)));
    };
    osc.type = 'sawtooth';
    glide(osc.frequency, pitch);
    soft.type = 'lowpass'; soft.frequency.value = 3800;
    [[low, 5, 1], [high, 7, .55]].forEach(([values, q, amount]) => {
      const mouth = ctx.createBiquadFilter(), g = ctx.createGain();
      mouth.type = 'bandpass'; mouth.Q.value = q; g.gain.value = amount;
      glide(mouth.frequency, values);
      osc.connect(mouth).connect(g).connect(soft);
    });
    const n = 96, curve = Float32Array.from({ length: n }, (_, i) => {
      const x = i / (n - 1), roll = 1 - trill * (.5 + .5 * Math.sin(x * length * 26 * 2 * Math.PI));
      return level * Math.min(1, x / .12) * Math.min(1, (1 - x) / .35) ** 1.5 * roll;
    });
    out.gain.setValueCurveAtTime(curve, t, length);
    soft.connect(out).connect(ctx.destination);
    osc.start(t); osc.stop(t + length + .02);
  },
  // Three ways to tease, in turn: "nya-nya-nyaah", "mrrp?" and a long "meow".
  meow(turn, ctx = this.ctx) {
    if (!this.on || !ctx) return;
    const t = ctx.currentTime + .02;
    const nya = (at, length, from, to) => this.voice(ctx, t + at, length, { pitch: [from * .9, from, to], low: [420, 950, 800], high: [2300, 1800, 1500] });
    if (turn % 3 === 0) { nya(0, .19, 640, 600); nya(.22, .19, 540, 500); nya(.44, .46, 680, 500); }
    if (turn % 3 === 1) this.voice(ctx, t, .42, { pitch: [360, 430, 760], low: [380, 600, 900], high: [1300, 1700, 2300], trill: .7 });
    if (turn % 3 === 2) this.voice(ctx, t, .85, { pitch: [440, 640, 690, 600, 420], low: [350, 750, 1000, 750, 420], high: [2300, 2100, 1700, 1200, 850] });
  },
  // Fired clay: a thump, a short crack, then pieces ringing as they settle.
  smash(ctx = this.ctx) {
    if (!this.on || !ctx) return;
    const t = ctx.currentTime + .005;
    const fade = (level, at, length) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level, at + .002);
      g.gain.exponentialRampToValueAtTime(.0004, at + length);
      g.connect(ctx.destination);
      return g;
    };
    const tone = (from, to, level, at, length) => {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(from, at);
      o.frequency.exponentialRampToValueAtTime(to, at + length);
      o.connect(fade(level, at, length));
      o.start(at); o.stop(at + length);
    };
    const crack = (level, at, length, pitch) => {
      const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(), body = ctx.createBiquadFilter();
      src.buffer = b;
      body.type = 'bandpass'; body.frequency.value = pitch; body.Q.value = .8;
      src.connect(body).connect(fade(level, at, length));
      src.start(at);
    };
    tone(170, 60, .3, t, .2);
    crack(.3, t, .16, 2100);
    for (let i = 0; i < 13; i++) {
      const at = t + (i < 5 ? i * .008 : .06 + Math.random() ** 1.5 * .6), pitch = 1100 + Math.random() * 2300, level = .07 * (1 - (at - t) * 1.1);
      tone(pitch, pitch * .985, level, at, .05 + Math.random() * .12);
      tone(pitch * 2.31, pitch * 2.28, level * .4, at, .04);
      if (i % 3 === 0) crack(level * .8, at, .03, 3000);
    }
  },
  // Called as a book moves between 0 (shelved) and 1 (open).
  follow(before, now) {
    if (before < .01 && now >= .01) this.hush();
  },
};
