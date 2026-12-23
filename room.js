// What surrounds the books: sunlight on the wall, a plant and a clock that keeps real time.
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
  build(room, scene) {
    const make = (cls, html, parent) => {
      const el = document.createElement('div');
      el.className = cls; el.innerHTML = html; el.setAttribute('aria-hidden', 'true');
      parent.append(el);
      return el;
    };
    const light = make('light', `<div class="sun">${SUN}</div><div class="branch">${BRANCH}</div>`, room);
    room.prepend(light);
    this.cast = make('cast', '', scene);
    this.pots = make('foot', '', scene);
    this.feet = make('foot', '', scene);
    this.clock = make('thing clock', CLOCK, scene);
    this.plant = make('thing plant', '<canvas></canvas>'.repeat(4), scene);
    this.strands = STRANDS.map((s, i) => make('thing strand s' + i, '<div class="swing"><canvas></canvas><canvas></canvas></div>', scene));
    const hand = c => this.clock.querySelector('.' + c);
    const tick = () => {
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60;
      hand('hour').setAttribute('transform', `rotate(${(d.getHours() % 12 + m / 60) * 30} 60 63)`);
      hand('minute').setAttribute('transform', `rotate(${m * 6} 60 63)`);
      hand('second').setAttribute('transform', `rotate(${s * 6} 60 63)`);
    };
    tick();
    setInterval(() => { if (!document.hidden && !room.classList.contains('reading')) tick(); }, 1000);
  },
  // u: pixels per drawing unit. side: free shelf on each side of the books.
  place({ u, side, left, right, floor, front, depth, shelfH }) {
    const show = side > 205 * u;
    [this.clock, this.plant, this.pots, this.feet, ...this.strands].forEach(el => { el.hidden = !show; });
    const px = n => n.toFixed(1) + 'px';
    const put = (el, x, y, z, w, h) => Object.assign(el.style, { width: px(w), height: px(h), transform: `translate3d(${px(x)},${px(y)},${px(z)})` });
    put(this.cast, left + shelfH * .1, floor - shelfH * .86, front - depth + 1, right - left, shelfH * .86);
    if (!show) return;
    const cx = left - side * .5, x = right + side * .5 - 100 * u;
    put(this.clock, cx - 60 * u, floor - 130 * u, front - 60, 120 * u, 130 * u);
    put(this.plant, x, floor - 209 * u, front - 34, 200 * u, 210 * u);
    PLANT.forEach((svg, i) => paint(this.plant.children[i], svg, 200 * u, 210 * u));
    STRANDS.forEach((s, i) => [0, 1].forEach(layer =>
      paint(this.strands[i].firstElementChild.children[layer], strand(s.length, s.side, s.seed, layer), 120 * u, (s.length + 60) * u)));
    this.strands.forEach((el, i) => put(el, x + STRANDS[i].x * u - 20 * u, floor - 116 * u, front + 2 + i, 120 * u, (STRANDS[i].length + 60) * u));
    const lay = (el, l, w) => Object.assign(el.style, { width: px(w), height: px(56), transform: `translate3d(${px(l)},${px(floor - .5)},${px(front - 14)}) rotateX(-90deg)` });
    lay(this.pots, x + 56 * u, 112 * u);
    lay(this.feet, cx - 44 * u, 104 * u);
  },
};
