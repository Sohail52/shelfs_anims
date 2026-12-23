// One soft hush of air as a book opens, and nothing else. Off until someone asks for it.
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
  // Called as a book moves between 0 (shelved) and 1 (open).
  follow(before, now) {
    if (before < .01 && now >= .01) this.hush();
  },
};
