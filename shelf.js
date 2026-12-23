(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const room = $('#room'), scene = $('#scene'), shelf = $('#shelf'), stage = $('#stage'), scrim = $('#scrim'), bar = $('#bar');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const RATIO = 1.3, PERSPECTIVE = 2400, LEAVES = 3, CLEAR = .24, OPEN_MS = 2300, CLOSE_MS = 1700;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const inOut = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const out = t => 1 - (1 - t) ** 4;
  const span = (p, a, b) => inOut(clamp((p - a) / (b - a)));
  const px = n => n.toFixed(2) + 'px';

  /* ---------- Build ---------- */
  const add = (cls, parent = scene, tag = 'div') => {
    const el = document.createElement(tag);
    el.className = cls;
    parent.append(el);
    return el;
  };
  scene.style.perspective = stage.style.perspective = shelf.style.perspective = PERSPECTIVE + 'px';
  const wallShade = add('wall-shade', shelf), board = add('board', shelf), lip = add('lip', shelf);
  // Phones have no room beside the books, so the cat, clock and plant get a small shelf of their own.
  const low = { shade: add('wall-shade', shelf), board: add('board', shelf), lip: add('lip', shelf) };
  Room.build(room, shelf);

  const books = BOOKS.map((data, i) => {
    const shade = add('stand-shade', shelf);
    const el = add(data.blank ? 'book blank' : 'book');
    for (const k of ['cloth', 'foil', 'plate', 'accent', 'spine']) el.style.setProperty('--' + k, data[k]);
    el.style.setProperty('--title', data.font);
    const emblem = `<svg class="emblem" viewBox="0 0 24 24" aria-hidden="true">${data.emblem}</svg>`;
    const shadows = '<div class="face shadow"></div><div class="face verso shadow"></div>';
    const blank = '<div class="face recto sheet"></div><div class="face verso sheet"></div>';
    el.innerHTML = `
      <div class="drop"></div>
      <div class="back cloth"></div>
      <div class="rim cloth"></div>
      <div class="edge fore"></div><div class="edge flat top"></div>
      <button class="spine cloth" type="button" aria-label="Open ${data.title || 'the untitled book'}"><b>${data.title}</b><svg class="motif" viewBox="0 0 40 110" aria-hidden="true">${data.motif}</svg>${emblem}</button>
      <article class="text recto sheet" inert aria-label="${data.title || 'Untitled'}">${data.blank ? `<p>${data.line}</p>` : `
        <h2>${data.title}</h2>
        <p>${data.blurb}</p>
        <ol>${data.steps.map(s => `<li>${s[1]}</li>`).join('')}</ol>
        <p class="stack">${data.stack}</p>
        <div class="links">${data.live ? `<a href="${data.live}" target="_blank" rel="noopener">Visit site</a>` : ''}<a href="${data.repo}" target="_blank" rel="noopener">Source</a></div>`}
      </article>
      ${Array.from({ length: LEAVES }, (_, n) => `<div class="leaf">${n < LEAVES - 1 ? blank : '<div class="face recto sheet"></div><div class="face verso sheet plate"></div>'}${shadows}</div>`).join('')}
      <div class="cover"><div class="face front cloth"><b>${data.title}</b>${emblem}</div><div class="face verso cloth"></div><div class="face verso shadow"></div></div>`;
    const b = {
      data, i, el, shade, p: 0, hover: 0, wantHover: 0, enter: still.matches ? 1 : 0, film: null,
      spine: $('.spine', el), text: $('.text', el), plate: $('.plate', el), cover: $('.cover', el),
      leaves: [...el.querySelectorAll('.leaf')].map(leaf => ({ leaf, shadows: leaf.querySelectorAll('.shadow') })),
      coverShadow: $('.cover .shadow', el), drop: $('.drop', el), back: $('.back', el),
      fore: $('.fore', el), rim: $('.rim', el), top: $('.top', el), items: [...el.querySelectorAll('li')],
    };
    b.spine.addEventListener('click', e => { e.stopPropagation(); open(b); });
    b.spine.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { b.wantHover = 1; wake(); } });
    b.spine.addEventListener('pointerleave', () => { b.wantHover = 0; wake(); });
    b.spine.addEventListener('focus', () => { if (b.spine.matches(':focus-visible')) { b.wantHover = 1; wake(); } });
    b.spine.addEventListener('blur', () => { b.wantHover = 0; wake(); });
    return b;
  });

  /* ---------- Layout ---------- */
  let L = {};
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    const single = vw < 720 && vh > vw;                 // phones: one page at a time
    const compact = !single && vh < 480;                // phones held sideways
    const touch = single || compact;
    // Even whole numbers keep the open pages on the pixel grid, so text stays sharp.
    const H = Math.round((single ? Math.min(vh * .74, vw * .86 * RATIO) : Math.min(vh * (compact ? .88 : .8), vw * (compact ? .4 : .45) * RATIO, 760)) / 2) * 2;
    const W = Math.round(H / RATIO / 2) * 2;
    const shelfH = Math.min(vh * (single ? .42 : compact ? .6 : .5), vw * (vw < 720 && !compact ? .8 : .42), 460);
    const lipH = Math.max(18, shelfH * .06), lowU = Math.min(vw * .92 / 540, shelfH / 400), lowGap = lipH + 16 + 215 * lowU;
    const maxT = Math.max(...BOOKS.map(b => b.thick)) * W;
    const back = maxT + 60;                             // the shelf stands this far behind the open book
    const floor = single ? (vh - shelfH - lowGap - 75) / 2 + shelfH : vh * .5 + shelfH * .52;
    const eye = (floor - shelfH * .52) / vh * 100;      // seen from level with the books
    const depth = shelfH / RATIO + 26;
    L = { vw, vh, W, H, single, back, floor, eye, openX: Math.round(vw / 2), openY: Math.round(vh * (single ? .45 : compact ? .5 : .47)) };
    room.classList.toggle('single', single);
    room.classList.toggle('compact', compact);

    // Stand the books side by side; the last one leans on its neighbour.
    let x = 0;
    books.forEach((b, i) => {
      b.s = shelfH * b.data.tall / H;
      b.T = Math.max(b.data.thick * W, touch ? 31 / b.s : 0);   // wide enough for a finger
      const t = b.T * b.s, h = H * b.s;
      b.lean = 0;
      if (i === books.length - 1) {
        b.lean = -8;
        const a = b.lean * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
        b.x = x + 1 + (t / 2 * c - h / 2 * s);
        b.y = floor - (-t / 2 * s + h / 2 * c);
        x = b.x + t / 2 * c - h / 2 * s;
      } else {
        b.x = x + t / 2;
        b.y = floor - h / 2;
        x += t + 1.5;
      }
      size(b);
    });
    const shift = (vw - x) / 2;
    books.forEach(b => {
      b.x += shift;
      const t = b.T * b.s;
      css(b.shade, { width: px(t + 10), height: px(depth - 16) });
    });

    const w = Math.min(vw * .92, x + shelfH * 1.9), left = (vw - w) / 2, front = 22 - back;
    L.depth = depth;
    css(board, { width: px(w), height: px(depth), transform: `translate3d(${px(left)},${px(floor)},${px(front)}) rotateX(-90deg)` });
    Object.values(low).forEach(el => { el.hidden = !single; });
    if (single) {
      const at = floor + lowGap;
      css(low.board, { width: px(w), height: px(depth), transform: `translate3d(${px(left)},${px(at)},${px(front)}) rotateX(-90deg)` });
      css(low.lip, { width: px(w), height: px(lipH), transform: `translate3d(${px(left)},${px(at)},${px(front)})` });
      css(low.shade, { width: px(w * .96), height: px(shelfH * .16), transform: `translate3d(${px(left + w * .02)},${px(at + 34)},${px(front - depth)})` });
    }
    Room.place({ u: shelfH / 400, side: (w - x) / 2, left: shift, right: shift + x, floor, front, depth, shelfH, low: single && { u: lowU, left, w, floor: floor + lowGap } });
    css(lip, { width: px(w), height: px(lipH), transform: `translate3d(${px(left)},${px(floor)},${px(front)})` });
    css(wallShade, { width: px(w * .96), height: px(shelfH * .16), transform: `translate3d(${px(left + w * .02)},${px(floor + 34)},${px(front - depth)})` });
    books.forEach(b => { b.posed = ''; });
    draw();
  }

  const css = (el, o) => Object.assign(el.style, o);
  function size(b) {
    const { W, H } = L, T = b.T, inset = Math.round(W * .014);
    b.inset = inset;
    b.el.style.fontSize = px(W / 26);
    const box = (el, l, t, w, h, tr) => css(el, { left: px(l), top: px(t), width: px(w), height: px(h), transform: tr || '' });
    box(b.spine, -T / 2 - 1, -H / 2, T + 2, H, 'translateX(-1px) rotateY(-90deg)');
    box(b.back, 0, -H / 2, W, H, `translateZ(${px(-T / 2)}) rotateY(180deg)`);
    box(b.drop, -W, -H / 2, W * 2, H);
    box(b.rim, 0, -H / 2, W, H, `translateZ(${px(T / 2 - 10)})`);
    box(b.cover, 0, -H / 2, W, H);
    const pw = W - inset, ph = H - inset * 2;
    box(b.fore, pw - T / 2, -ph / 2, T - 4, ph, 'translateX(2px) rotateY(90deg)');
    box(b.top, 4, -ph / 2 - T / 2, pw - 4, T - 4, 'translateY(2px) rotateX(90deg)');
    box(b.text, 0, -ph / 2, pw, ph, `translateZ(${px(T / 2 - 5)})`);
    b.leaves.forEach(({ leaf }) => box(leaf, 0, -ph / 2, pw, ph));
  }

  /* ---------- Pose: everything is a function of b.p (0 on the shelf, 1 open) ---------- */
  let pan = 0, panNow = 0;                               // phones: 0 = left page, 1 = right page
  function pose(b) {
    const { W, H, back, openX, openY, single } = L, p = b.p;
    const now = `${p} ${b.hover} ${b.enter} ${p ? panNow : 0}`;
    if (b.posed === now) return;                         // nothing about this book changed
    b.posed = now;
    const pull = span(p, 0, .26), turn = span(p, .16, .52), lid = span(p, .46, .84);
    const inn = out(b.enter);
    const lean = b.lean * (still.matches ? 1 : clamp((b.enter - .75) / .25) ** 2);

    const restX = b.x + (1 - inn) * L.vw * 1.1;
    const targetX = single ? openX + mix(W / 2, -W / 2, panNow) : openX;
    const x = mix(restX, mix(openX - W / 2, targetX, lid), turn);
    const y = mix(b.y, openY, turn) - Math.sin(Math.PI * clamp(p / .52)) * H * .02;
    const outZ = -back + W * b.s + 30;
    const z = mix(mix(-back + b.hover * 34, outZ, pull), -(b.T / 2 - 5), span(p, .22, .56));
    const s = mix(b.s, 1, turn);
    b.el.style.transform = `translate3d(${px(x)},${px(y)},${px(z)}) rotateZ(${(lean * (1 - pull)).toFixed(3)}deg) rotateY(${(90 * (1 - turn)).toFixed(3)}deg) scale3d(${s.toFixed(4)},${s.toFixed(4)},${s.toFixed(4)})`;

    b.cover.style.transform = `translateZ(${px(mix(b.T / 2, b.T / 2 - 9, lid))}) rotateY(${(-180 * lid).toFixed(3)}deg)`;
    b.leaves.forEach(({ leaf, shadows }, i) => {
      const a = span(p, .54 + i * .055, .87 + i * .055 + (i === LEAVES - 1 ? .02 : 0));
      leaf.style.transform = `translateZ(${px(mix(b.T / 2 - 2 - i, b.T / 2 - 4 - LEAVES + i, a))}) rotateY(${(-180 * a).toFixed(3)}deg)`;
      for (const s of shadows) s.style.opacity = (Math.sin(Math.PI * a) * .3).toFixed(3);
    });
    b.coverShadow.style.opacity = (Math.sin(Math.PI * lid) * .3).toFixed(3);
    css(b.drop, { opacity: span(p, .3, .6).toFixed(3), transform: `translateZ(${px(-b.T / 2 - 1)}) scaleX(${((1 + lid) / 2).toFixed(4)})` });

    b.el.classList.toggle('shut', p < .02);
    b.el.classList.toggle('moving', p > 0 && p < 1);

    const gone = clamp(1 - pull * 1.4) * (b.enter > .02 ? 1 : 0);
    css(b.shade, {
      opacity: gone.toFixed(3),
      transform: `translate3d(${px(restX - b.T * b.s / 2 - 5)},${px(L.floor - .5)},${px(8 - back)}) rotateX(-90deg)`,
    });
  }

  // The viewpoint follows the mouse a little, and settles to the centre as a book opens.
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const NO_FILM = { playing: false, poster: 0, time: () => 0, play() {}, pause() {}, seek() {} };
  let active = null, last = null;
  // Once a book is clear of its neighbours it moves to the stage, in front of the dark sheet.
  function place(b) {
    const home = b.p > CLEAR ? stage : scene;
    if (b.el.parentNode === home) return;
    const next = home === scene ? books.slice(b.i + 1).find(o => o.el.parentNode === scene)?.el ?? null : null;
    const focused = b.el.contains(document.activeElement) && document.activeElement;
    if (home.moveBefore) home.moveBefore(b.el, next); else home.insertBefore(b.el, next);
    if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true, focusVisible: false });
  }
  function draw() {
    books.forEach(b => { place(b); pose(b); });
    Room.cast.style.opacity = (books.reduce((sum, b) => sum + b.enter, 0) / books.length).toFixed(3);
    const dim = Math.max(...books.map(b => span(b.p, CLEAR, .56)));
    shelf.style.perspectiveOrigin = stage.style.perspectiveOrigin = scene.style.perspectiveOrigin = `${(50 + look.x * 12 * (1 - dim)).toFixed(3)}% ${(mix(L.eye, 50, dim) + look.y * 9 * (1 - dim)).toFixed(3)}%`;
    scrim.style.opacity = (dim * .94).toFixed(3);
    if (last) scrim.style.background = last.data.room;
  }

  /* ---------- Loop: runs only while something moves ---------- */
  let raf = 0, then = 0;
  const wake = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick); } };
  function tick(now) {
    const dt = Math.min(50, now - then); then = now;
    let busy = false, moved = false;
    books.forEach((b, i) => {
      const goal = b === active ? 1 : 0;
      if (b.p !== goal) {
        const was = b.p;
        b.p = still.matches ? goal : clamp(b.p + (goal ? dt / OPEN_MS : -dt / CLOSE_MS));
        moved = true;
        if (!still.matches) Sound.follow(was, b.p);
        if (b.p === 0) shelved(b);
        if (b.p === 1) b.text.inert = false;
        if (goal && b.p > .82) play(b);
      }
      if (b.enter < 1) { b.wait = (b.wait ?? i * 90) - dt; if (b.wait <= 0) b.enter = clamp(b.enter + dt / 1100); moved = true; }
      const want = active ? 0 : b.wantHover;
      if (Math.abs(b.hover - want) > .002) { b.hover += (want - b.hover) * (1 - Math.exp(-dt / 70)); moved = true; } else b.hover = want;
    });
    if (Math.abs(panNow - pan) > .001) { panNow = still.matches ? pan : panNow + (pan - panNow) * (1 - Math.exp(-dt / 110)); moved = true; } else panNow = pan;
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > .002) {
      const k = 1 - Math.exp(-dt / 180);
      look.x += (look.tx - look.x) * k; look.y += (look.ty - look.y) * k; moved = true;
    }
    if (moved) { draw(); busy = true; }
    if (active && active.film) { follow(active); busy = busy || active.film.playing; }
    raf = busy ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- Open, close, play ---------- */
  const ready = b => { b.film ??= b.data.blank ? NO_FILM : createFilm(b.plate, b.data.id); };
  // Prepare the animations one by one while nothing is happening, so the first click doesn't have to.
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  const prepare = () => {
    const b = books.find(b => !b.film);
    if (!b) return;
    if (!raf) ready(b);
    setTimeout(() => idle(prepare), 120);
  };
  setTimeout(() => idle(prepare), 2000);

  function open(b) {
    if (active) return close();
    active = last = b;
    pan = panNow = b.data.blank ? 1 : 0;
    turnLabel();
    ready(b);
    room.classList.toggle('unwritten', !!b.data.blank);
    Sound.wake();
    Room.stir();
    b.started = false;
    b.film.seek(0);
    room.classList.add('reading');
    room.classList.remove('paused');
    $('#play').setAttribute('aria-label', 'Pause animation');
    scrim.classList.add('on');
    shelf.inert = true;
    bar.inert = false;
    books.forEach(o => { o.spine.inert = true; });
    $('#close').focus({ preventScroll: true });
    follow(b);
    wake();
  }
  function close() {
    if (!active) return;
    const b = active;
    active = null;
    b.film.pause();
    b.text.inert = true;
    room.classList.remove('reading');
    scrim.classList.remove('on');
    shelf.inert = false;
    bar.inert = true;
    books.forEach(o => { o.spine.inert = false; o.wantHover = 0; });
    b.spine.focus({ preventScroll: true, focusVisible: false });
    wake();
  }
  function shelved(b) { b.film?.seek(0); if (!active) Room.settle(); }
  function play(b) {
    if (b.started) return;
    b.started = true;
    if (still.matches) { b.film.seek(b.film.poster); room.classList.add('paused'); }
    else if (!room.classList.contains('paused')) b.film.play();
  }
  function follow(b) {
    const t = b.film.time();
    $('#track i').style.transform = `scaleX(${(t / 15).toFixed(4)})`;
    const steps = b.data.steps;
    let n = 0;
    while (n + 1 < steps.length && t >= steps[n + 1][0]) n++;
    if (b.step !== n) { b.step = n; b.items.forEach((li, i) => li.classList.toggle('now', i === n)); }
  }
  const turnLabel = () => { $('#turn').textContent = pan ? 'Watch' : 'Read'; };
  const turnTo = v => { pan = v; turnLabel(); wake(); };

  $('#play').addEventListener('click', () => {
    if (!active) return;
    const paused = room.classList.toggle('paused');
    $('#play').setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    if (paused) active.film.pause(); else { active.started = true; active.film.play(); }
    wake();
  });
  $('#close').addEventListener('click', close);
  $('#turn').addEventListener('click', () => turnTo(pan ? 0 : 1));

  const sound = $('#sound');
  const setSound = on => {
    Sound.on = on;
    sound.setAttribute('aria-pressed', on);
    sound.title = on ? 'Turn sound off' : 'Turn sound on';
  };
  sound.addEventListener('click', () => {
    setSound(!Sound.on);
    Sound.wake();
    Sound.hush();
    try { localStorage.setItem('shelf-sound', Sound.on ? 'on' : 'off'); } catch {}
  });
  try { setSound(localStorage.getItem('shelf-sound') === 'on'); } catch {}

  // The cat and the pot answer to a touch. With the sound off, the speaker nods to say there's more.
  const nudge = () => { if (!Sound.on) sound.animate({ scale: [1, 1.35, 1, 1.2, 1] }, { duration: 700, easing: 'ease-in-out' }); };
  let teased = 0;
  $('.hit', Room.cat).addEventListener('click', () => { Sound.wake(); Sound.meow(teased++); Room.tease(); nudge(); });
  $('.hit', Room.plant).addEventListener('click', () => {
    if (Room.fallen) return;
    Sound.wake();
    nudge();
    Room.drop(() => { Sound.smash(); if (!active) { Room.stir(); Room.settle(); } }, still.matches);
  });

  let downX = null;
  room.addEventListener('pointerdown', e => { downX = e.clientX; });
  room.addEventListener('click', e => {
    if (!active || e.target.closest('#bar, #sound, a')) return;
    if (!active.el.contains(e.target)) return close();
    if (!L.single) return;
    const dx = downX === null ? 0 : e.clientX - downX;
    if (Math.abs(dx) > 30) return turnTo(dx < 0 ? 1 : 0);
    turnTo(active.text.contains(e.target) ? 1 : 0);
  });
  // A touch swipe doesn't end in a click, so it is read here.
  room.addEventListener('touchend', e => {
    if (!active || !L.single || downX === null) return;
    const dx = e.changedTouches[0].clientX - downX;
    if (Math.abs(dx) > 40) turnTo(dx < 0 ? 1 : 0);
  }, { passive: true });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (active && L.single && e.key === 'ArrowRight') turnTo(1);
    if (active && L.single && e.key === 'ArrowLeft') turnTo(0);
  });

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || active || still.matches) return;
    look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1;
    wake();
  });
  addEventListener('resize', layout);
  layout();
  wake();
})();
