// What surrounds the books: sunlight on the wall, a plant, a sleeping cat and a clock that keeps real time.
const LEAF = 'M0 0C-9-7-17 3-13 13-10 22-3 26 0 33 3 26 10 22 13 13 17 3 9-7 0 0Z';
const GREENS = ['#3d6a49', '#4e8058', '#2f5540', '#5f9164'];
const leaf = (x, y, turn, size, n) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${size})"><path d="${LEAF}" fill="${GREENS[n % 4]}"/><path d="M0 2V25" stroke="#fff" stroke-opacity=".22" stroke-width="1.200"/></g>`;

// A trailing stem: arcs over the rim, then hangs, with leaves on alternate sides.
// Its leaves are split over two layers that move out of step, so they flutter against each other.
function strand(length, side, seed, layer) {
  const at = t => [60 + side * (26 * Math.min(1, t * 5) + Math.sin(t * 5 + seed) * 7 * t), 16 + length * t - 12 * Math.sin(Math.min(1, t * 6) * Math.PI)];
  const pts = Array.from({ length: 25 }, (_, i) => at(i / 24));
  const count = Math.round(length / 19);
  let leaves = '';
  for (let i = 1; i <= count; i++) {
    if (i % 2 !== layer) continue;
    const t = i / count, [x, y] = at(t), dir = i % 2 ? 1 : -1;
    leaves += leaf(x, y, i === count ? 0 : -dir * (48 + (i * 17 + seed * 9) % 22), .92 - t * .38, i + seed);
  }
  const stem = layer ? '' : `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#48684a" stroke-width="2"/>`;
  return `<svg viewBox="0 0 120 ${length + 60}">${stem}${leaves}</svg>`;
}

const STRANDS = [{ length: 232, side: 1, x: 92, seed: 1 }, { length: 150, side: -1, x: 34, seed: 2 }, { length: 104, side: 1, x: 64, seed: 4 }];

// Three clumps of leaves, then the pot in front of them.
const PLANT = (() => {
  const crown = [[-78, 40, 1], [-56, 58, 1.15], [-34, 66, 1.05], [-14, 78, 1.25], [10, 70, 1.1], [30, 76, 1.2], [52, 60, 1.1], [74, 44, 1], [-62, 30, 1.1], [-22, 44, 1.2], [18, 42, 1.25], [58, 30, 1.1], [0, 24, 1.2]];
  const foliage = crown.map(([a, r, s], i) => {
    const k = a * Math.PI / 180, x = 100 + Math.sin(k) * r, y = 112 - Math.cos(k) * r;
    return `<path d="M100 118Q${(100 + Math.sin(k) * r * .3).toFixed(1)} ${(112 - r * .7).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#48684a" stroke-width="2"/>` + leaf(x, y, a * .9 + (i % 2 ? 24 : -20) + (Math.abs(a) < 30 ? 160 : a > 0 ? -20 : 20), s, i);
  });
  const clump = n => `<svg viewBox="0 0 200 210">${foliage.filter((_, i) => i % 3 === n).join('')}</svg>`;
  return [clump(0), clump(1), clump(2), `<svg viewBox="0 0 200 210">
    <defs><linearGradient id="glaze"><stop stop-color="#f6f0e3"/><stop offset=".45" stop-color="#e6dcc8"/><stop offset="1" stop-color="#a99b82"/></linearGradient></defs>
    <path d="M52 116H148L139 196a14 14 0 0 1-14 13H75a14 14 0 0 1-14-13z" fill="url(#glaze)"/>
    <path d="M55.500 146H144.500L141.500 172H58.500z" fill="#7a8f7a" fill-opacity=".5"/>
    <rect x="47" y="108" width="106" height="15" rx="5" fill="url(#glaze)"/><path d="M52 124H148" stroke="#6b5d45" stroke-opacity=".35" stroke-width="3"/></svg>`];
})();

const CLOCK = `<svg viewBox="0 0 120 130">
  <defs><linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d898"/><stop offset=".5" stop-color="#bd8f45"/><stop offset="1" stop-color="#7d5a26"/></linearGradient></defs>
  <path d="M34 106 24 128M86 106l10 22" stroke="#8a662e" stroke-width="7" stroke-linecap="round"/>
  <circle cx="60" cy="62" r="56" fill="url(#brass)"/><circle cx="60" cy="62" r="48" fill="#8a662e"/><circle cx="60" cy="63" r="46.500" fill="#fbf6e9"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M60 ${i % 3 ? 23 : 22}V${i % 3 ? 27 : 32}" stroke="#33291c" stroke-width="${i % 3 ? 1.5 : 3}" transform="rotate(${i * 30} 60 63)"/>`).join('')}
  <path class="hour" d="M60 68V41" stroke="#33291c" stroke-width="5" stroke-linecap="round"/>
  <path class="minute" d="M60 70V29" stroke="#33291c" stroke-width="3" stroke-linecap="round"/>
  <path class="second" d="M60 74V27" stroke="#c93408" stroke-width="1.300"/><circle cx="60" cy="63" r="3.500" fill="#c93408"/></svg>`;

// Asleep on the shelf (its floor is y=100) with its tail over the edge. Body, tail and head are
// separate pictures so each can move on its own.
const CAT = (() => {
  const svg = (cls, inner) => `<svg class="${cls}" viewBox="0 0 176 170">${inner}</svg>`;
  const ear = (cls, d, inner) => `<g class="${cls}"><path d="${d}" fill="#cf8440"/><path d="${inner}" fill="#e9b49a"/></g>`;
  return svg('cat-body', `
    <defs><linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e9a45c"/><stop offset="1" stop-color="#c97a35"/></linearGradient>
      <clipPath id="back"><path d="M8 100C0 66 26 33 76 31c50-2 86 24 88 69z"/></clipPath></defs>
    <path d="M8 100C0 66 26 33 76 31c50-2 86 24 88 69z" fill="url(#fur)"/>
    <g clip-path="url(#back)" fill="none" stroke="#a95f26" stroke-width="6" stroke-linecap="round" opacity=".75"><path d="M40 28c-4 8-5 15-3 22M59 24c-4 9-5 18-2 27M79 22c-3 9-3 18 0 26M99 25c-1 8 0 14 4 20"/><path d="M2 70c7-1 12 1 17 5M4 84c7-2 11-1 16 2"/></g>
    <path d="M26 100C16 76 36 60 57 67c18 6 24 20 22 33" fill="#dd9449"/><path d="M27 97C19 76 37 61 57 67c16 5 23 17 22 29" fill="none" stroke="#a95f26" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
    <path d="M50 100c0-7 6-10 14-10h16c7 0 11 4 11 10z" fill="#f8e6cd"/>`)
  + svg('cat-tail', `<path d="M20 88C6 92 3 104 8 118c4 12 11 17 9 29" fill="none" stroke="#cf8440" stroke-width="12" stroke-linecap="round"/><path d="M17 138c1 3 1 6 0 9" fill="none" stroke="#f8e6cd" stroke-width="12" stroke-linecap="round"/><path d="M1 107l12-3M4 121l11-5" stroke="#a95f26" stroke-width="4" opacity=".7"/>`)
  + svg('cat-head', `
    <path d="M88 100c0-6 5-9 12-9h42c8 0 12 4 12 9z" fill="#f8e6cd"/><path d="M108 100v-4M116 100v-4M134 100v-4M142 100v-4" stroke="#c99f74" stroke-width="1.500" stroke-linecap="round"/>
    ${ear('ear', 'M98 62 97 36c0-3 3-4 5-2l18 15z', 'M102 57l-1-14 11 9z')}${ear('ear far', 'M152 62l1-26c0-3-3-4-5-2l-18 15z', 'M148 57l1-14-11 9z')}
    <path d="M125 44c20 0 33 12 33 28 0 15-14 24-33 24s-33-9-33-24c0-16 13-28 33-28z" fill="#e39c53"/>
    <path d="M125 44v11M115 46l2 8M135 46l-2 8M93 71l9 1M94 79l8-1M157 71l-9 1M156 79l-8-1" stroke="#a95f26" stroke-width="3" stroke-linecap="round" opacity=".75"/>
    <path d="M125 74c5 0 7 3 12 5 6 3 4 16-12 16s-18-13-12-16c5-2 7-5 12-5z" fill="#f8e6cd"/>
    <path d="M121.500 78.500h7c1 0 1 1 .5 1.800l-3 3a1.400 1.400 0 0 1-2 0l-3-3c-.5-.8-.5-1.800.5-1.800z" fill="#c96f5e"/>
    <path class="tongue" d="M121 86.500h8v5.500a4 4 0 0 1-8 0z" fill="#e8808a"/>
    <path d="M125 83.500c0 4-5 5-8 3M125 83.500c0 4 5 5 8 3" fill="none" stroke="#6d3d1c" stroke-width="1.600" stroke-linecap="round"/>
    <path d="M104 83 86 80M104 87l-17 3M146 83l18-3M146 87l17 3" stroke="#fff6e6" stroke-width="1" stroke-linecap="round" opacity=".85"/>
    <path d="M104 70c3 4 9 4 12 0" fill="none" stroke="#6d3d1c" stroke-width="2.200" stroke-linecap="round"/>
    <path class="lid" d="M134 70c3 4 9 4 12 0" fill="none" stroke="#6d3d1c" stroke-width="2.200" stroke-linecap="round"/>
    <g class="eye"><ellipse cx="140" cy="70" rx="7" ry="6" fill="#dfe58a" stroke="#6d3d1c" stroke-width="1.600"/><ellipse cx="142" cy="70" rx="1.900" ry="4.800" fill="#22160c"/><circle cx="143.500" cy="67.800" r="1.200" fill="#fff"/></g>`);
})();

// Sun through a paned window, with a branch moving outside it.
const SUN = `<svg viewBox="0 0 900 700" preserveAspectRatio="none"><defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <g fill="#fff6d8" filter="url(#soft)">${[0, 1, 2].map(c => [0, 1].map(r => `<path d="M${150 + c * 196 + r * 88} ${40 + r * 300}h178l84 282h-178z"/>`).join('')).join('')}</g></svg>`;
const BRANCH = (() => {
  let s = '';
  for (let b = 0; b < 3; b++) for (let i = 0; i < 9; i++) {
    const x = 90 + i * 52 + b * 60, y = 50 + b * 150 + Math.sin(i * .7 + b) * 26 + i * 12;
    s += `<g transform="translate(${x} ${y}) rotate(${(i % 2 ? 150 : 15) + i * 7 - b * 12}) scale(${1.5 + (i % 3) * .3} ${2.5 + (i % 2) * .5})"><path d="M0 0C-9 8-8 22 0 34 8 22 9 8 0 0z"/></g>`;
  }
  return `<svg viewBox="0 0 700 620"><defs><filter id="softer" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs><g fill="#7f8f78" filter="url(#softer)">${s}${[0, 1, 2].map(b => `<path d="M${40 + b * 60} ${40 + b * 150}Q${300 + b * 60} ${40 + b * 150} ${540 + b * 60} ${160 + b * 150}" fill="none" stroke="#7f8f78" stroke-width="7"/>`).join('')}</g></svg>`;
})();

// Draws an SVG into a canvas once per size, so hundreds of leaves move as a single picture.
function paint(canvas, svg, w, h) {
  const scale = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * scale), H = Math.round(h * scale);
  if (canvas.dataset.size === W + 'x' + H) return;
  canvas.dataset.size = W + 'x' + H;
  const img = new Image();
  img.onload = () => {
    if (canvas.dataset.size !== W + 'x' + H) return;
    canvas.width = W; canvas.height = H;
    canvas.getContext('2d').drawImage(img, 0, 0, W, H);
  };
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `));
}

const Room = {
  build(room, shelf) {
    const make = (cls, html, parent) => {
      const el = document.createElement('div');
      el.className = cls; el.innerHTML = html; el.setAttribute('aria-hidden', 'true');
      parent.append(el);
      return el;
    };
    const light = make('light', `<div class="sun">${SUN}</div><div class="branch">${BRANCH}</div>`, room);
    room.prepend(light);
    this.cast = make('cast', '', shelf);
    this.pots = make('foot', '', shelf);
    this.feet = make('foot', '', shelf);
    this.bed = make('foot', '', shelf);
    this.cat = make('thing cat', CAT + '<button class="hit" type="button" aria-label="Pet the cat"></button>', shelf);
    this.clock = make('thing clock', CLOCK, shelf);
    this.plant = make('thing plant', '<canvas></canvas>'.repeat(4) + '<button class="hit" type="button" aria-label="Knock the plant pot off the shelf"></button>', shelf);
    [this.cat, this.plant].forEach(el => el.removeAttribute('aria-hidden'));
    this.strands = STRANDS.map((s, i) => make('thing strand s' + i, '<div class="swing"><canvas></canvas><canvas></canvas></div>', shelf));
    this.shelf = shelf;
    const hand = c => this.clock.querySelector('.' + c);
    const tick = () => {
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60;
      hand('hour').setAttribute('transform', `rotate(${(d.getHours() % 12 + m / 60) * 30} 60 63)`);
      hand('minute').setAttribute('transform', `rotate(${m * 6} 60 63)`);
      hand('second').setAttribute('transform', `rotate(${s * 6} 60 63)`);
    };
    tick();
    // Now and then an ear twitches in its sleep.
    const dream = () => {
      this.twitch();
      setTimeout(dream, 6000 + Math.random() * 9000);
    };
    setTimeout(dream, 5000);
    setInterval(() => { if (!document.hidden && !room.classList.contains('reading')) tick(); }, 1000);
  },
  twitch() {
    this.cat.classList.remove('twitch');
    void this.cat.offsetWidth;
    this.cat.classList.add('twitch');
  },
  // One eye opens as a book leaves, and stays on it until it has been back a moment.
  stir() {
    clearTimeout(this.nap);
    this.cat.classList.add('awake');
    this.twitch();
  },
  settle() {
    clearTimeout(this.nap);
    this.nap = setTimeout(() => this.cat.classList.remove('awake'), 1500);
  },
  // Touched: it winks, sticks its tongue out, and drops off again.
  tease() {
    this.stir();
    this.cat.classList.remove('tease');
    void this.cat.offsetWidth;
    this.cat.classList.add('tease');
    clearTimeout(this.cheek);
    this.cheek = setTimeout(() => this.cat.classList.remove('tease'), 1300);
    if (!this.shelf.inert) this.settle();
  },
  // The pot wobbles, drops off the shelf and breaks on the floor; a while later a new one grows.
  async drop(onBreak, still) {
    if (this.fallen) return;
    this.fallen = true;
    const parts = [this.plant, ...this.strands], pot = this.plant.children[3];
    const run = (els, frames, options) => Promise.all(els.map(el => el.animate(frames, { fill: 'forwards', ...options }).finished));
    const { x, floor, u } = this.pot, box = this.plant.getBoundingClientRect();
    const fall = (innerHeight - 5 - box.bottom) * this.plant.offsetWidth / box.width;
    parts.forEach(el => { el.style.transformOrigin = `${x}px ${floor}px`; });
    if (still) {
      onBreak();
      await run([...parts, this.pots], { opacity: [1, 0] }, { duration: 200 });
    } else {
      await run(parts, [
        { rotate: '0deg', translate: '0 0' }, { rotate: '-7deg', translate: '0 0' }, { rotate: '8deg', translate: '0 0' },
        { rotate: '-5deg', translate: '0 0' }, { rotate: '13deg', translate: `${5 * u}px ${-9 * u}px` }], { duration: 640, easing: 'ease-in-out' });
      parts.forEach(el => el.classList.add('falling'));
      run([this.pots], { opacity: [1, 0] }, { duration: 160 });
      await run(parts, [{ rotate: '13deg', translate: `${5 * u}px ${-9 * u}px` }, { rotate: '34deg', translate: `${16 * u}px ${fall}px` }],
        { duration: 130 + Math.sqrt(Math.max(fall, 1)) * 21, easing: 'cubic-bezier(.5,0,.95,.6)' });
      onBreak();
      const bits = this.shatter(pot, x + 16 * u, u, 34);
      pot.style.visibility = 'hidden';
      await run(parts, [{ rotate: '34deg' }, { rotate: '86deg', offset: .6 }, { rotate: '80deg', offset: .8 }, { rotate: '84deg' }], { duration: 520, easing: 'ease-in' });
      await run([...parts, ...bits], { opacity: [1, 0] }, { delay: 2100, duration: 600 });
      bits.forEach(el => el.remove());
    }
    await new Promise(r => setTimeout(r, 500));
    pot.style.visibility = '';
    const all = [...parts, this.pots];
    all.forEach(el => { el.classList.remove('falling'); el.getAnimations().forEach(a => a.cancel()); });
    parts.forEach(el => { el.style.transformOrigin = `${this.pot.x}px ${this.pot.floor}px`; });
    run([this.pots], { opacity: [0, 1] }, { duration: 500, fill: 'none' });
    await run(parts, still ? { opacity: [0, 1] } : [{ scale: .1, opacity: 0 }, { opacity: 1, offset: .3 }, { scale: 1.05, offset: .7 }, { scale: 1 }], { duration: still ? 300 : 900, easing: 'ease-out', fill: 'none' });
    this.fallen = false;
  },
  // Cuts the drawn pot into pieces and throws them, with its soil, across the floor.
  shatter(pot, cx, u, tilt) {
    const k = pot.width / (200 * u), N = 3, X = 47, Y = 108, W = 106, H = 101, rand = (a, b) => a + Math.random() * (b - a);
    const grid = Array.from({ length: N + 1 }, (_, r) => Array.from({ length: N + 1 }, (_, c) => [
      X + W * (c + (c % N ? rand(-.25, .25) : 0)) / N, Y + H * (r + (r % N ? rand(-.25, .25) : 0)) / N]));
    const pieces = [], a = tilt * Math.PI / 180, ground = innerHeight - 5;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const q = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]];
      const xs = q.map(p => p[0]), ys = q.map(p => p[1]), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, h = Math.max(...ys) - t;
      const el = document.createElement('canvas'), g = el.getContext('2d');
      el.width = Math.ceil(w * k * u); el.height = Math.ceil(h * k * u);
      g.beginPath(); q.forEach(p => g.lineTo((p[0] - l) * k * u, (p[1] - t) * k * u)); g.clip();
      g.drawImage(pot, -l * k * u, -t * k * u);
      pieces.push({ el, w: w * u, h: h * u, dx: (l + w / 2 - 100) * u, dy: (t + h / 2 - 209) * u, turn: tilt });
    }
    for (let i = 0; i < 22; i++) {
      const el = document.createElement('i'), s = rand(3, 9) * u;
      el.style.background = ['#4a3224', '#3a261a', '#5d4030'][i % 3];
      pieces.push({ el, w: s, h: s * .8, dx: rand(-34, 34) * u, dy: rand(-85, -20) * u, turn: 0 });
    }
    return pieces.map(({ el, w, h, dx, dy, turn }) => {
      el.className = 'bit'; el.style.width = w + 'px'; el.style.height = h + 'px';
      let x = cx + dx * Math.cos(a) - dy * Math.sin(a), y = ground + dx * Math.sin(a) + dy * Math.cos(a);
      let vx = (x - cx) * 3.4 + rand(-130, 130), vy = rand(-430, -90), spin = rand(-420, 420);
      const low = ground - Math.min(w, h) * .42, frames = [];
      y = Math.min(y, low);
      for (let i = 0; i <= 60; i++) {
        frames.push({ transform: `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px) rotate(${turn.toFixed(1)}deg)` });
        vy += 1900 / 45; x += vx / 45; y += vy / 45; turn += spin / 45;
        if (y > low) { y = low; vy = vy > 90 ? -vy * .32 : 0; vx *= .55; spin *= .45; }
      }
      this.shelf.append(el);
      el.animate(frames, { duration: 1330, fill: 'forwards' });
      return el;
    });
  },
  // u: pixels per drawing unit. side: free shelf on each side of the books.
  // low: a second shelf for everything but the books, when there is no room beside them.
  place({ u, side, left, right, floor, front, depth, shelfH, low }) {
    const show = low || side > 205 * u, both = low || side > 318 * u;       // on a short shelf the cat gets the clock's place
    [this.clock, this.feet].forEach(el => { el.hidden = !both; });
    [this.plant, this.pots, this.cat, this.bed, ...this.strands].forEach(el => { el.hidden = !show; });
    const px = n => n.toFixed(1) + 'px';
    const put = (el, x, y, z, w, h) => Object.assign(el.style, { width: px(w), height: px(h), transform: `translate3d(${px(x)},${px(y)},${px(z)})` });
    put(this.cast, left + shelfH * .1, floor - shelfH * .86, front - depth + 1, right - left, shelfH * .86);
    if (!show) return;
    const gap = both ? (side - 292 * u) / 3 : (side - 172 * u) / 2;
    let cx = left - side + gap + 60 * u, catX = left - gap - 172 * u, x = right + side * .5 - 100 * u;
    if (low) {
      ({ u, floor } = low);
      const space = (low.w - 492 * u) / 4;
      cx = low.left + space + 60 * u; catX = low.left + space * 2 + 120 * u; x = low.left + space * 3 + 292 * u;
    }
    put(this.clock, cx - 60 * u, floor - 130 * u, front - 60, 120 * u, 130 * u);
    this.pot = { x: x + 100 * u, floor, u };
    put(this.plant, x, floor - 209 * u, front - 34, 200 * u, 210 * u);
    PLANT.forEach((svg, i) => paint(this.plant.children[i], svg, 200 * u, 210 * u));
    STRANDS.forEach((s, i) => [0, 1].forEach(layer =>
      paint(this.strands[i].firstElementChild.children[layer], strand(s.length, s.side, s.seed, layer), 120 * u, (s.length + 60) * u)));
    this.strands.forEach((el, i) => put(el, x + STRANDS[i].x * u - 20 * u, floor - 116 * u, front + 2 + i, 120 * u, (STRANDS[i].length + 60) * u));
    const lay = (el, l, w) => Object.assign(el.style, { width: px(w), height: px(56), transform: `translate3d(${px(l)},${px(floor - .5)},${px(front - 14)}) rotateX(-90deg)` });
    lay(this.pots, x + 56 * u, 112 * u);
    lay(this.feet, cx - 44 * u, 104 * u);
    lay(this.bed, catX + 6 * u, 162 * u);
    put(this.cat, catX, floor - 100 * u, front + 2, 176 * u, 170 * u);
  },
};
