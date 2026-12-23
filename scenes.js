/*
  Six 15-second scenes, drawn as SVG on a 400 x 520 page.

  Each scene is { poster, art, moves }. `art` is SVG markup; `moves(m, q)` animates it:
    m(target, start, [from, to, props, ease], ...)
  Times are in seconds. Props: x, y, r (degrees), s / sx / sy (scale), o (opacity),
  d (how much of a pathLength=1 stroke is drawn; 1..2 erases it from the start), fill.
  Anything not mentioned in a move holds its value.
*/
const LOOP = 15;
const EASE = 'cubic-bezier(.65,0,.2,1)', POP = 'cubic-bezier(.3,1.6,.5,1)', OUT = 'cubic-bezier(.15,.8,.2,1)', LIN = 'linear';

function createFilm(host, id) {
  const scene = SCENES[id];
  host.innerHTML = `<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="all">${scene.art}</g></svg>`;
  const anims = [];
  const q = s => [...host.querySelectorAll(s)];

  const frame = v => {
    const f = {};
    if ('o' in v) f.opacity = v.o;
    if ('fo' in v) f.fillOpacity = v.fo;
    if ('fill' in v) f.fill = v.fill;
    if ('d' in v) f.strokeDashoffset = 1 - v.d;
    if (['x', 'y', 'r', 's', 'sx', 'sy'].some(k => k in v)) {
      const { x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1 } = v;
      f.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s * sx},${s * sy})`;
    }
    return f;
  };
  // Position, opacity, stroke and colour run as separate tracks, so their moves may overlap.
  const TRACKS = [['x', 'y', 'r', 's', 'sx', 'sy'], ['o'], ['fo'], ['d'], ['fill']];
  const REST = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1, fo: 1, d: 1 };
  const pick = (v, keys) => Object.fromEntries(keys.filter(k => k in v).map(k => [k, v[k]]));
  const m = (target, start, ...moves) => {
    const els = typeof target === 'string' ? q(target) : [target];
    els.forEach(el => el.classList.add('k'));
    for (const keys of TRACKS) {
      const mine = moves.map(([a, b, p, ease = EASE]) => [a, b, pick(p, keys), ease]).filter(v => Object.keys(v[2]).length);
      let now = pick(start, keys);
      if (!mine.length && !Object.keys(now).length) continue;
      mine.forEach(v => Object.keys(v[2]).forEach(k => { if (!(k in now)) now[k] = REST[k]; }));
      const frames = [{ offset: 0, ...frame(now), easing: LIN }];
      let end = 0;
      for (const [a, b, props, ease] of mine) {
        frames.push({ offset: Math.max(a, end) / LOOP, ...frame(now), easing: ease });
        now = { ...now, ...props };
        end = b;
        frames.push({ offset: b / LOOP, ...frame(now), easing: LIN });
      }
      frames.push({ offset: 1, ...frame(now) });
      for (const el of els) {
        if ('d' in now) { el.setAttribute('pathLength', 1); el.style.strokeDasharray = '1 1'; }
        const anim = el.animate(frames, { duration: LOOP * 1000, iterations: Infinity });
        anim.pause();
        anims.push(anim);
      }
    }
  };
  // Types out a <text>, one character at a time.
  m.type = (sel, from, to) => {
    const el = q(sel)[0], chars = [...el.textContent];
    el.innerHTML = chars.map(c => `<tspan>${c}</tspan>`).join('');
    [...el.children].forEach((c, i) => {
      const t = from + (to - from) * i / chars.length;
      m(c, { fo: 0 }, [t, t + .01, { fo: 1 }]);
    });
  };
  m.frames = (sel, frames) => q(sel).forEach(el => {
    el.classList.add('k');
    const anim = el.animate(frames, { duration: LOOP * 1000, iterations: Infinity });
    anim.pause(); anims.push(anim);
  });

  m('.all', { o: 0 }, [0, .35, { o: 1 }, OUT], [14.5, 15, { o: 0 }]);
  scene.moves(m, q);

  const clock = anims[0];
  return {
    poster: scene.poster,
    get playing() { return clock.playState === 'running'; },
    time: () => (clock.currentTime ?? 0) / 1000 % LOOP,
    play: () => anims.forEach(a => a.play()),
    pause: () => anims.forEach(a => a.pause()),
    seek: t => anims.forEach(a => { a.pause(); a.currentTime = t * 1000; }),
  };
}

const at = (x, y, inner, cls = '') => `<g transform="translate(${x},${y})"><g class="${cls}">${inner}</g></g>`;
const box = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const label = (x, y, size, fill, text, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${text}</text>`;

const SCENES = {
  /* ------------------------------------------------ NexTask: a board clears itself */
  nextask: {
    poster: 9.2,
    art: `
      ${label(40, 84, 23, '#f8fafc', 'Launch the site', 'class="title" font-weight="600"')}
      ${[0, 1, 2, 3].map(n => label(360, 84, 14, '#94a3b8', n + ' of 3', `class="n${n}" text-anchor="end"`)).join('')}
      <path d="M40 106H360" stroke="#fff" stroke-opacity=".13" stroke-width="3"/>
      <path class="total" d="M40 106H360" stroke="#34d399" stroke-width="3"/>
      ${['To do', 'In progress', 'Done'].map((t, i) => at(40 + i * 110, 140,
        box(0, 24, 100, 268, 8, 'rgba(255,255,255,.055)') + label(0, 10, 13, '#a9b6c8', t), 'col c' + i)).join('')}
      ${[['Design', '#f59e0b'], ['Build', '#f87171'], ['Publish', '#60a5fa']].map(([t, c], i) => at(47, 171,
        box(0, 0, 86, 74, 6, '#fff') + label(11, 24, 14, '#1b2230', t, 'font-weight="500"') +
        `<circle cx="15" cy="55" r="4" fill="${c}"/>` + box(25, 53, 22, 4, 2, '#d9dfe7') +
        `<g class="ok"><circle cx="69" cy="55" r="9" fill="#10b981"/><path class="tick" d="M64.500 55.300l3.200 3.200 5.800-6.500" fill="none" stroke="#fff" stroke-width="2"/></g>`,
        'card t' + i)).join('')}`,
    moves(m, q) {
      m.type('.title', .4, 1.4);
      [0, 1, 2].forEach(i => m('.c' + i, { o: 0, y: 14 }, [1 + i * .15, 1.6 + i * .15, { o: 1, y: 0 }, OUT]));
      const step = 82, col = 110, go = [[4.2, 6.2], [6.4, 8.4], [8.6, 10.6]];
      go.forEach(([a, b], i) => {
        const moves = [[2 + i * .3, 2.6 + i * .3, { o: 1, y: i * step }, OUT]];
        // The queue shuffles up each time the card above it leaves.
        for (let k = 0; k < i; k++) moves.push([go[k][0] + .35, go[k][0] + .85, { y: (i - k - 1) * step }]);
        moves.push(
          [a, a + .35, { x: col / 2, y: -8, r: 4, s: 1.05 }], [a + .35, a + .75, { x: col, y: 0, r: 0, s: 1 }, OUT],
          [b, b + .4, { x: col * 1.5, y: i * step / 2 - 8, r: 4, s: 1.05 }], [b + .4, b + .85, { x: col * 2, y: i * step, r: 0, s: 1 }, OUT]);
        m('.t' + i, { o: 0, y: i * step - 40, x: 0, r: 0, s: 1 }, ...moves);
        m(q('.ok')[i], { s: 0, o: 0 }, [b + .8, b + 1.15, { s: 1, o: 1 }, POP]);
        m(q('.tick')[i], { d: 0 }, [b + .95, b + 1.3, { d: 1 }]);
      });
      const done = go.map(g => g[1] + .9);
      m('.total', { d: 0 }, ...done.map((t, i) => [t, t + .6, { d: (i + 1) / 3 }]));
      [0, 1, 2, 3].forEach(n => {
        const mv = [];
        if (n) mv.push([done[n - 1], done[n - 1] + .25, { o: 1, y: 0 }, OUT]); else mv.push([1.4, 1.7, { o: 1, y: 0 }]);
        if (n < 3) mv.push([done[n] - .1, done[n] + .1, { o: 0, y: -8 }]);
        m('.n' + n, { o: 0, y: n ? 8 : 0 }, ...mv);
      });
    },
  },

  /* ------------------------------------------------ DocBot: page -> vectors -> answer */
  docbot: (() => {
    const pts = [[78, 116], [146, 82], [250, 100], [318, 146], [118, 210], [282, 226]];
    const dust = [[58, 172], [104, 70], [186, 60], [214, 142], [296, 76], [344, 98], [340, 204], [232, 262], [168, 254], [66, 246], [154, 142], [330, 262]];
    const ask = [206, 178], near = [2, 4, 5];
    return {
      poster: 12.6,
      art: `
        ${dust.map(([x, y]) => `<circle class="dust" cx="${x}" cy="${y}" r="3.500" fill="#4338ca" fill-opacity=".22"/>`).join('')}
        ${near.map(i => `<path class="ray" d="M${ask}L${pts[i]}" stroke="#4338ca" stroke-width="1.5"/>`).join('')}
        <g class="page">${box(120, 60, 160, 226, 4, '#fff')}</g>
        ${pts.map((_, i) => at(138, 82 + i * 32, box(-5, -5, 134, 27, 3, '#4338ca', 'class="mark"') + box(0, 0, 124, 5, 2.500, '#8f8bb8') + box(0, 11, 78 + (i * 37) % 40, 5, 2.500, '#8f8bb8'), 'chunk h' + i)).join('')}
        <path class="scan" d="M112 74H288" stroke="#4338ca" stroke-width="2"/>
        ${pts.map(([x, y], i) => `<circle class="dot p${i}" cx="${x}" cy="${y}" r="7" fill="#4338ca"/>`).join('')}
        ${near.map((i, n) => `<circle class="drip r${n}" cx="${pts[i][0]}" cy="${pts[i][1]}" r="5" fill="#4338ca"/>`).join('')}
        <g class="ask">${box(134, 322, 226, 44, 14, '#4338ca')}${label(152, 349, 15, '#fff', 'What’s the notice period?', 'class="qtext"')}</g>
        <circle class="seek" cx="${ask[0]}" cy="${ask[1]}" r="8" fill="#e4572e"/>
        <g class="ans">${box(40, 384, 236, 82, 14, '#fff')}
          ${label(60, 419, 16, '#23204d', 'Thirty days, in writing,', 'class="a1"')}
          ${label(60, 443, 16, '#23204d', 'from either side.', 'class="a2"')}</g>`,
      moves(m, q) {
        m('.page', { y: -60, o: 0, r: -5 }, [.2, 1, { y: 0, o: 1, r: 0 }, OUT], [3.6, 4.3, { o: 0, s: .94 }]);
        m('.scan', { o: 0, y: 0 }, [1.4, 1.6, { o: 1 }], [1.6, 3, { y: 196 }, LIN], [3, 3.2, { o: 0 }]);
        pts.forEach(([x, y], i) => {
          const t = 3.2 + i * .2;
          m('.h' + i, { y: -60, o: 0 }, [.2, 1, { y: 0, o: 1 }, OUT],
            [t, t + .9, { x: x - 200, y: y - (82 + i * 32) - 8, s: .1 }], [t + .8, t + .95, { o: 0 }]);
          m(q('.mark')[i], { o: 0 }, [1.7 + i * .22, 2 + i * .22, { o: .2 }]);
          m('.p' + i, { s: 0 }, [t + .75, t + 1.15, { s: 1 }, POP],
            ...(near.includes(i) ? [[8.7, 9.1, { s: 1.6 }, POP]] : [[8.5, 9, { o: .35 }]]));
        });
        q('.dust').forEach((e, i) => m(e, { s: 0 }, [3.8 + i * .1, 4.3 + i * .1, { s: 1 }, POP]));
        m('.ask', { o: 0, y: 16 }, [6, 6.4, { o: 1, y: 0 }, OUT]);
        m.type('.qtext', 6.3, 7.3);
        m('.seek', { o: 0, s: .4, x: 40, y: 150 }, [7.4, 7.5, { o: 1 }], [7.5, 8.3, { x: 0, y: 0, s: 1 }, OUT]);
        q('.ray').forEach((e, i) => m(e, { d: 0 }, [8.3 + i * .1, 8.8 + i * .1, { d: 1 }]));
        near.forEach((p, n) => m('.r' + n, { o: 0 }, [9.1 + n * .12, 9.15 + n * .12, { o: 1 }],
          [9.15 + n * .12, 9.85 + n * .12, { x: 90 - pts[p][0], y: 410 - pts[p][1] }], [9.85 + n * .12, 9.95 + n * .12, { o: 0 }]));
        m('.ans', { o: 0, y: 14 }, [9.6, 10, { o: 1, y: 0 }, OUT]);
        m.type('.a1', 10.2, 11.3);
        m.type('.a2', 11.3, 12.1);
      },
    };
  })(),

  /* ------------------------------------------------ MasyncAI: a sentence becomes a site */
  masyncai: (() => {
    const code = [[0, 46, 90], [14, 60, 40], [28, 34, 110], [28, 70, 52], [28, 50, 84], [14, 38, 0], [14, 82, 60], [28, 44, 96], [14, 30, 0], [0, 40, 0]];
    const tone = ['#6ea8ff', '#8b8efa', '#35c6de'];
    const pots = ['M-13-22h26l-4 9c9 7 11 22 3 33h-24c-8-11-6-26 3-33z', 'M-7-24h14v12c14 6 16 24 6 32h-26c-10-8-8-26 6-32z', 'M-20-8h40c0 16-6 28-12 28h-16c-6 0-12-12-12-28z'];
    return {
      poster: 9.6,
      art: `
        ${box(40, 52, 320, 58, 10, '#121a30', 'stroke="#2b3860"')}
        ${label(58, 87, 16, '#e8edf8', 'A site for my pottery studio', 'class="prompt"')}
        ${at(333, 81, '<circle r="15" fill="#0066ff"/><path d="M-5.500 0H5.500M1-4.500 5.500 0 1 4.500" fill="none" stroke="#fff" stroke-width="1.8"/>', 'send')}
        <g class="zip">
          <path d="M172 402h40l18 18v52a5 5 0 0 1-5 5h-53a5 5 0 0 1-5-5v-65a5 5 0 0 1 5-5z" fill="#1c2747" stroke="#4d61a0"/>
          <path d="M190 402v44" stroke="#8fa3dd" stroke-width="5" stroke-dasharray="4 4"/>
          ${label(200, 498, 14, '#c4cee8', 'source.zip', 'text-anchor="middle"')}
        </g>
        <g class="win">
          ${box(40, 134, 320, 318, 10, '#121a30', 'stroke="#2b3860"')}
          ${label(60, 161, 14, '#e8edf8', 'Code')}${label(118, 161, 14, '#e8edf8', 'Preview')}
          <path class="tab" d="M60 174H94" stroke="#4d94ff" stroke-width="2"/>
          <path d="M40 175.500H360" stroke="#2b3860"/>
          <g class="code">${code.map(([ind, a, b], i) => {
            const y = 204 + i * 24, x = 60 + ind;
            return `<path class="ln" d="M${x} ${y}h${a}" stroke="${tone[i % 3]}" stroke-width="6"/>` + (b ? `<path class="ln" d="M${x + a + 8} ${y}h${b}" stroke="#46557f" stroke-width="6"/>` : '');
          }).join('')}</g>
          <g class="site">
            <path d="M41 176H359V442a9 9 0 0 1-9 9H50a9 9 0 0 1-9-9z" fill="#f7f8fb"/>
            <g class="b0">${box(58, 191, 40, 7, 3.500, '#1c2747')}${box(270, 192, 18, 5, 2.500, '#b7bfd2')}${box(296, 192, 18, 5, 2.500, '#b7bfd2')}${box(322, 192, 20, 5, 2.500, '#b7bfd2')}</g>
            <g class="b1"><rect class="hero" x="58" y="212" width="284" height="116" rx="6" fill="#2f6df0"/>
              ${label(76, 262, 21, '#fff', 'Thrown by hand', 'font-weight="600"')}${box(76, 278, 112, 5, 2.500, 'rgba(255,255,255,.6)')}${box(76, 294, 52, 16, 8, '#fff')}
              <path d="${pots[0]}" transform="translate(290,278) scale(1.7)" fill="#fff" fill-opacity=".9"/></g>
            ${pots.map((p, i) => `<g class="b${i + 2}">${box(58 + i * 97, 342, 90, 92, 6, '#e6eaf3')}<path class="pot" d="${p}" transform="translate(${103 + i * 97},390)" fill="#2f6df0"/></g>`).join('')}
          </g>
        </g>`,
      moves(m, q) {
        m.type('.prompt', .4, 2.1);
        m('.send', { s: 0 }, [2, 2.3, { s: 1 }, POP], [2.5, 2.65, { s: .8 }], [2.65, 2.9, { s: 1 }, POP]);
        m('.win', { o: 0, y: 24, s: 1 }, [2.7, 3.2, { o: 1, y: 0 }, OUT],
          [11.6, 12.5, { s: .1, y: 142, x: 0 }], [12.4, 12.5, { o: 0 }]);
        const lines = q('.ln');
        lines.forEach((e, i) => { const t = 3.3 + i * (3 / lines.length); m(e, { d: 0 }, [t, t + .22, { d: 1 }, LIN]); });
        m('.tab', { x: 0, sx: 1 }, [6.7, 7.1, { x: 67, sx: 1.55 }]);
        m('.code', { o: 1 }, [6.7, 6.95, { o: 0 }]);
        m('.site', { o: 0 }, [6.8, 7.1, { o: 1 }]);
        [0, 1, 2, 3, 4].forEach(i => m('.b' + i, { o: 0, y: 16 }, [7.2 + i * .32, 7.7 + i * .32, { o: 1, y: 0 }, OUT]));
        // The live edit: one colour changes everywhere at once.
        m('.hero', { fill: '#2f6df0' }, [10, 10.5, { fill: '#c4623a' }]);
        m('.pot', { fill: '#2f6df0' }, [10, 10.5, { fill: '#c4623a' }]);
        m('.zip', { o: 0, y: -24, s: 1 }, [11.5, 12, { o: 1 }], [12.4, 12.65, { s: 1.14 }], [12.65, 13, { s: 1 }, POP], [13, 13.6, { y: -130, s: 1.5 }]);
      },
    };
  })(),

  /* ------------------------------------------------ Valeo: waiting for the drop */
  valeo: (() => {
    const line = [[40, 296], [92, 296], [122, 318], [184, 318], [216, 280], [264, 280], [296, 382], [360, 382]];
    const when = x => 3.4 + (x - 40) / 320 * 6;
    const prices = [['₹3,499', .9], ['₹3,299', when(110)], ['₹3,649', when(203)], ['₹1,999', when(284)]];
    return {
      poster: 11.4,
      art: `
        ${box(40, 48, 320, 44, 22, '#fff', 'stroke="#ecd9b0"')}
        ${label(62, 75, 15, '#5b4630', 'amazon.in/dp/headphones', 'class="link"')}
        ${at(98, 172, `
          <path d="M-38 14V2a38 38 0 0 1 76 0v12" fill="none" stroke="#3a2a18" stroke-width="7"/>
          ${box(-48, 6, 20, 38, 9, '#bc6c25')}${box(28, 6, 20, 38, 9, '#bc6c25')}`, 'item')}
        ${label(178, 164, 14, '#75603f', 'Price today', 'class="cap"')}
        ${prices.map(([p], i) => label(177, 201, 36, i === 3 ? '#2f7a35' : '#3a2a18', p, `class="pr v${i}" font-weight="600" letter-spacing="-1"`)).join('')}
        <path class="goal" d="M40 354H360" stroke="#3e9242" stroke-width="1.5" stroke-dasharray="3 5"/>
        ${label(40, 346, 13, '#2f7a35', '40% off', 'class="goal"')}
        <path class="plot" d="M${line.map(p => p.join(' ')).join('L')}" fill="none" stroke="#bc6c25" stroke-width="3" stroke-linejoin="round"/>
        <circle class="ring" cx="40" cy="296" r="8" fill="none" stroke="#3e9242" stroke-width="2"/>
        <circle class="now" cx="40" cy="296" r="6.500" fill="#bc6c25"/>
        <g class="mail">${box(40, 410, 320, 68, 12, '#fff', 'stroke="#ecd9b0"')}
          <rect x="60" y="429" width="42" height="30" rx="3" fill="#3e9242"/><path class="flap" d="M61 431l20 16 20-16" fill="none" stroke="#fff" stroke-width="2"/>
          ${label(120, 441, 16, '#3a2a18', 'Your headphones dropped', 'font-weight="500"')}${label(120, 462, 14, '#75603f', 'Now 43% off')}</g>`,
      moves(m, q) {
        m.type('.link', .4, 1.7);
        m('.item', { o: 0, s: .7 }, [1.8, 2.4, { o: 1, s: 1 }, POP], [9.1, 9.25, { r: -7 }], [9.25, 9.4, { r: 6 }], [9.4, 9.7, { r: 0 }, POP]);
        m('.cap', { o: 0 }, [2.1, 2.5, { o: 1 }]);
        prices.forEach(([, t], i) => {
          const a = i ? t : 2.2, mv = [[a, a + .35, { o: 1, y: 0 }, OUT]];
          if (prices[i + 1]) mv.push([prices[i + 1][1] - .1, prices[i + 1][1] + .15, { o: 0, y: -14 }]);
          m('.v' + i, { o: 0, y: 14 }, ...mv);
        });
        m('.goal', { o: 0 }, [2.8, 3.3, { o: 1 }]);
        // The dot and the line share the same clock: x moves at a constant rate.
        const len = [0];
        line.slice(1).forEach((p, i) => len.push(len[i] + Math.hypot(p[0] - line[i][0], p[1] - line[i][1])));
        const total = len.at(-1);
        m('.plot', { d: 0 }, ...line.slice(1).map((p, i) => [when(line[i][0]), when(p[0]), { d: len[i + 1] / total }, LIN]));
        m('.now', { o: 0, x: 0, y: 0 }, [3.2, 3.4, { o: 1 }], ...line.slice(1).map((p, i) => [when(line[i][0]), when(p[0]), { x: p[0] - 40, y: p[1] - 296 }, LIN]));
        m('.ring', { o: 0, x: 256, y: 86, s: 1 }, [8.2, 8.25, { o: 1 }], [8.25, 9.1, { o: 0, s: 4 }, OUT]);
        m('.mail', { o: 0, y: 50 }, [10, 10.6, { o: 1, y: 0 }, POP]);
        m('.flap', { d: 0 }, [10.5, 11, { d: 1 }]);
      },
    };
  })(),

  /* ------------------------------------------------ Twiggy Genie: craving to doorstep */
  twiggy: (() => {
    const dishes = [['Mysore Masala Dosa', '₹343'], ['Satay Noodles', '₹310'], ['Chettinad Chicken', '₹286']];
    const road = 'M70 420C70 330 170 372 196 300S130 196 214 166s116 34 116-46';
    return {
      poster: 6.9,
      art: `
        <g class="talk">
          <g class="u1">${box(124, 46, 236, 46, 16, '#3a1220')}${label(143, 74, 15, '#fff', 'Something spicy under ₹400', 'class="say"')}</g>
          ${dishes.map(([n, p], i) => at(40, 116 + i * 70,
            box(0, 0, 320, 60, 12, '#fff', i === 0 ? 'class="pick" stroke="#c93408" stroke-width="0"' : '') +
            label(20, 36, 16, '#2b1118', n, 'font-weight="500"') + label(300, 36, 16, '#75606a', p, `text-anchor="end" ${i === 1 ? 'class="cost"' : ''}`) +
            (i === 1 ? `<path class="cut" d="M18 31H128" stroke="#c93408" stroke-width="2.500"/>` + `<g class="why">${label(300, 36, 14, '#b92f07', 'Has peanut', 'text-anchor="end" font-weight="500"')}</g>` : ''), 'dish f' + i)).join('')}
          <g class="g1">${box(40, 346, 224, 46, 16, '#fff')}${label(60, 374, 15, '#2b1118', 'Shall I order it for ₹343?')}</g>
          <g class="u2">${box(272, 408, 88, 46, 16, '#3a1220')}${label(316, 436, 15, '#fff', 'Yes', 'text-anchor="middle"')}</g>
        </g>
        <g class="map">
          <path class="road0" d="${road}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="12" stroke-linecap="round"/>
          <path class="road" d="${road}" fill="none" stroke="#c93408" stroke-width="4"/>
          ${at(70, 446, '<path d="M-22 0h44v34h-44z" fill="#3a1220"/><path d="M-26-14h52l4 16h-60z" fill="#c93408"/><path d="M-13-14l-2 16M0-14v16M13-14l2 16" stroke="#ffb627" stroke-width="3"/>', 'shop')}
          ${at(330, 84, '<path d="M0-30 34 0h-9v30h-50V0h-9z" fill="#3a1220"/><path class="door" d="M-7 30V11H7v19z" fill="#ffb627"/>', 'home')}
          <g class="ride"><g class="bike">
            <circle cx="-15" cy="8" r="6.500" fill="#3a1220"/><circle cx="17" cy="8" r="6.500" fill="#3a1220"/>
            <path d="M-19 1h20c3 0 4 4 7 4 5 0 5-14 2-23h-5" fill="none" stroke="#c93408" stroke-width="5" stroke-linejoin="round"/>
            <rect x="-26" y="-20" width="18" height="17" rx="2.500" fill="#fff"/>
            <path d="M-3-2c-1-9 0-13 3-17l7 7" fill="none" stroke="#3a1220" stroke-width="5" stroke-linejoin="round"/><circle cx="1" cy="-27" r="6.500" fill="#3a1220"/>
          </g></g>
          ${label(200, 484, 17, '#3a1220', 'Dinner’s here', 'class="here" font-weight="600"')}
        </g>`,
      moves(m, q) {
        m('.u1', { o: 0, y: 14 }, [.3, .7, { o: 1, y: 0 }, OUT]);
        m.type('.say', .5, 1.5);
        m('.f0', { o: 0, y: 20 }, [1.9, 2.4, { o: 1, y: 0 }, OUT], [5.2, 5.5, { s: 1.04 }, POP]);
        m('.f1', { o: 0, y: 20 }, [2.05, 2.55, { o: 1, y: 0 }, OUT], [4.6, 5, { o: .55 }]);
        m('.f2', { o: 0, y: 20 }, [2.2, 2.7, { o: 1, y: 0 }, OUT], [5.2, 5.5, { o: .55 }]);
        m('.cut', { d: 0 }, [3.4, 3.8, { d: 1 }]);
        m('.cost', { o: 1 }, [3.6, 3.8, { o: 0 }]);
        m('.why', { o: 0, x: 8 }, [3.8, 4.1, { o: 1, x: 0 }, OUT]);
        m.frames('.pick', [0, 5.2, 5.5, 15].map((t, i) => ({ offset: t / LOOP, strokeWidth: i > 1 ? '3px' : '0px' })));
        m('.g1', { o: 0, y: 14 }, [6, 6.4, { o: 1, y: 0 }, OUT]);
        m('.u2', { o: 0, y: 14 }, [7.4, 7.7, { o: 1, y: 0 }, POP]);
        m('.talk', { o: 1, y: 0 }, [8.3, 8.8, { o: 0, y: -40 }]);
        m('.map', { o: 0 }, [8.6, 9, { o: 1 }]);
        m('.shop', { s: 0 }, [8.7, 9.1, { s: 1 }, POP]);
        m('.home', { s: 0 }, [8.9, 9.3, { s: 1 }, POP], [12.8, 13, { s: 1.14 }], [13, 13.4, { s: 1 }, POP]);
        m('.road', { d: 0 }, [9.3, 12.8, { d: 1 }, LIN]);
        // Sample the road so the scooter follows it in every browser.
        const path = q('.road0')[0], len = path.getTotalLength(), n = 48, f = [];
        const pos = k => { const p = path.getPointAtLength(len * k); return `translate(${p.x.toFixed(1)}px,${(p.y - 14).toFixed(1)}px)`; };
        f.push({ offset: 0, transform: pos(0), easing: LIN });
        for (let i = 0; i <= n; i++) f.push({ offset: (9.3 + 3.5 * i / n) / LOOP, transform: pos(i / n), easing: LIN });
        f.push({ offset: 1, transform: pos(1) });
        m.frames('.ride', f);
        m('.bike', { s: 0, y: 0 }, [9, 9.3, { s: 1 }, POP],
          ...Array.from({ length: 14 }, (_, i) => [9.3 + i * .25, 9.55 + i * .25, { y: i % 2 ? 0 : -2.5 }]), [12.8, 13.1, { s: 0 }]);
        m('.door', { fill: '#ffb627' }, [13, 13.3, { fill: '#fff3cf' }]);
        m('.here', { o: 0, y: 10 }, [13, 13.4, { o: 1, y: 0 }, OUT]);
      },
    };
  })(),

  /* ------------------------------------------------ URL Shortener: reeling it in */
  url: (() => {
    const snake = 'M40 62H338a22 22 0 0 1 0 44H62a22 22 0 0 0 0 44H338a22 22 0 0 1 0 44H62a22 22 0 0 0 0 44H178a22 22 0 0 1 22 22V290';
    const long = 'https://shop.example.com/collections/winter/2025/boots?utm_source=newsletter&amp;utm_medium=email&amp;utm_campaign=first-snow&amp;ref=9f27c1&amp;size=42&amp;colour=chestnut&amp;sort=price_asc&amp;page=3&amp;session=b81f0e6d2a';
    const rows = [['TWpGaE5E', 'maps.example.com/…'], ['ZjNhNGIw', 'shop.example.com/…'], ['OGQxZTdj', 'docs.example.com/…']];
    return {
      poster: 9.4,
      art: `
        <defs><path id="snake" d="${snake}"/><mask id="reel" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="520"><path class="worm" d="${snake}" fill="none" stroke="#fff" stroke-width="30"/></mask></defs>
        <g mask="url(#reel)">
          <path d="${snake}" fill="none" stroke="#fff" stroke-opacity=".17" stroke-width="28"/>
          <text font-size="12.500" fill="#fff" font-family="Geist Mono, monospace" dy="4.200"><textPath href="#snake" startOffset="12">${long}</textPath></text>
        </g>
        <path class="wire" d="M200 114V248" stroke="#fff" stroke-width="2"/>
        <path class="wire2" d="M200 288V366" stroke="#fff" stroke-width="2"/>
        <g class="table">
          ${rows.map(([k, u], i) => at(40, 200 + i * 48, box(0, 0, 320, 40, 8, '#6d54a5') +
            (i === 1 ? `<g class="hit">${box(0, 0, 320, 40, 8, '#fff')}</g>` : '') +
            `<g class="cells${i}" font-family="Geist Mono, monospace">${label(16, 25, 13.5, '#fff', k, i === 1 ? 'class="ink"' : '')}${label(118, 25, 13.5, '#d8ccf2', u, i === 1 ? 'class="ink"' : '')}</g>`, 'row w' + i)).join('')}
        </g>
        <g class="pill">${box(104, 266, 192, 52, 26, '#fff')}
          <text class="key" x="200" y="299" text-anchor="middle" font-size="21" font-weight="500" fill="#4b3285" font-family="Geist Mono, monospace">/ZjNhNGIw</text></g>
        <circle class="tap" cx="200" cy="292" r="16" fill="none" stroke="#fff" stroke-width="2.500"/>
        <g class="site2">${box(60, 366, 280, 114, 10, '#fff')}
          <g class="s1">${box(76, 382, 92, 82, 5, '#e9e2f8')}<path d="M104 402h20v22c0 4 24 4 26 14v6h-46z" fill="#5a3f96"/></g>
          <g class="s2">${label(184, 402, 16, '#2c1f4a', 'Winter boots', 'font-weight="600"')}</g>
          <g class="s3">${box(184, 414, 128, 5, 2.500, '#cfc5e4')}${box(184, 426, 98, 5, 2.500, '#cfc5e4')}${box(184, 444, 58, 20, 10, '#5a3f96')}</g></g>`,
      moves(m) {
        m('.worm', { d: 0 }, [.3, 3.2, { d: 1 }], [4, 5.5, { d: 2 }, 'cubic-bezier(.6,0,.6,1)']);
        m('.pill', { o: 0, s: .3, y: 0 }, [4.4, 4.9, { o: 1, s: 1 }, POP], [5.4, 5.55, { s: 1.12 }], [5.55, 5.9, { s: 1 }, POP],
          [6.9, 7.5, { y: -204 }], [7.9, 8.02, { s: .92 }], [8.02, 8.3, { s: 1 }, POP]);
        m.type('.key', 5.5, 6.3);
        m('.tap', { o: 0, y: -204, s: .5 }, [7.85, 7.9, { o: 1 }], [7.9, 8.5, { o: 0, s: 4 }, OUT]);
        [0, 1, 2].forEach(i => m('.w' + i, { o: 0, y: 18 }, [7.1 + i * .12, 7.6 + i * .12, { o: 1, y: 0 }, OUT]));
        m('.cells0', { o: 1 }, [9, 9.4, { o: .5 }]);
        m('.cells2', { o: 1 }, [9, 9.4, { o: .5 }]);
        m('.wire', { d: 0, o: 1 }, [8.2, 8.8, { d: 1 }], [9.4, 9.9, { d: 2 }]);
        m('.hit', { o: 0 }, [8.8, 9, { o: 1 }]);
        m('.ink', { fill: '#ffffff' }, [8.8, 9, { fill: '#4b3285' }]);
        m('.wire2', { d: 0 }, [9.7, 10.2, { d: 1 }]);
        m('.site2', { o: 0, y: 20, s: .92 }, [10.1, 10.6, { o: 1, y: 0, s: 1 }, POP]);
        [1, 2, 3].forEach(i => m('.s' + i, { o: 0, y: 8 }, [10.5 + i * .2, 10.9 + i * .2, { o: 1, y: 0 }, OUT]));
      },
    };
  })(),
};
