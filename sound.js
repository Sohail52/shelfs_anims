// A soft hush as a book opens, a kitten's mew and a breaking pot. Off until someone asks for it.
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
    this.fetch();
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
  // A real kitten, fetched only once sound is wanted. Each touch gets the next of its four mews.
  kitten: null,
  fetch() {
    this.kitten ??= [1, 2, 3, 4].map(n => Object.assign(new Audio(`sounds/meow-${n}.wav`), { preload: 'auto' }));
  },
  meow(turn) {
    if (!this.on) return;
    this.fetch();
    this.kitten.forEach(a => a.pause());
    const mew = this.kitten[turn % this.kitten.length];
    mew.currentTime = 0;
    mew.play().catch(() => {});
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
