/* ===================================================================
   SITE: the business details. Edit these, then the plain text in
   index.html (dishes, prices, descriptions).
   =================================================================== */
const SITE = {
  timeZone: 'Australia/Adelaide',
  phone: { label: '(08) 7010 0142', href: 'tel:+61870100142' },
  // 24-hour opening times, one list per day. [] = closed.
  // A closing time earlier than the opening time runs past midnight.
  hours: {
    Mon: [['11:30', '22:00']],
    Tue: [['11:30', '22:00']],
    Wed: [['11:30', '22:00']],
    Thu: [['11:30', '22:00']],
    Fri: [['11:30', '23:00']],
    Sat: [['11:30', '23:00']],
    Sun: [['11:30', '22:00']]
  },
  address: { lines: ['42 Saffron Lane', 'Adelaide SA 5000'], maps: 'https://www.google.com/maps/search/?api=1&query=42+Saffron+Lane+Adelaide+SA+5000' },
  city: 'Adelaide',
  instagram: { label: '@mr.biriyaniwala', href: 'https://www.instagram.com/' },
  currency: '$'
};

/* ===================================================================
   MENU: one tab per group. veg: true marks a vegetarian dish.
   still: an image in media/img/ puts the dish in the eight big rows
   at the top of the menu, in this order.
   =================================================================== */
const MENU = [
  { tab: 'Biryani', items: [
    { name: 'Hyderabadi dum biriyani', text: 'Chicken on the bone, aged basmati, saffron milk. Sealed ninety minutes.', price: 24, still: 'handi-dum' },
    { name: 'Lamb dum biriyani', text: 'Slow lamb shoulder, fried onion, mint. For two, if you must.', price: 28 },
    { name: 'Subz dum biriyani', text: 'Seasonal vegetables, paneer and cashew under the same lid.', price: 21, veg: true },
    { name: 'The feast, for four', text: 'A family handi, tandoori chicken, seekh, naan and lassi all round.', price: 119, still: 'feast' }
  ] },
  { tab: 'Tandoor', items: [
    { name: 'Tandoori chicken', text: 'Twelve hours in yoghurt and Kashmiri chilli, then 480°C.', price: 19, still: 'tandoori' },
    { name: 'Lamb seekh', text: 'Minced twice, pressed by hand, brushed with ghee.', price: 18, still: 'seekh' },
    { name: 'Paneer tikka', text: 'House paneer, capsicum, red onion, orange marinade.', price: 17, veg: true, still: 'paneer' },
    { name: 'Malai prawns', text: 'Cream, cardamom, a kiss of charcoal.', price: 26 }
  ] },
  { tab: 'Curries', items: [
    { name: 'Old Delhi butter chicken', text: 'Tikka, tomatoes cooked down, white butter twice.', price: 23, still: 'butter-chicken' },
    { name: 'Dal makhani', text: 'Black lentils on the embers overnight.', price: 16, veg: true, still: 'dal' },
    { name: 'Mirchi ka salan', text: 'Green chillies in peanut and sesame. The biryani’s best friend.', price: 12, veg: true },
    { name: 'Lamb nihari', text: 'Bone marrow, ginger, a long night.', price: 27 }
  ] },
  { tab: 'Breads & sides', items: [
    { name: 'Garlic butter naan', text: 'Blistered on the clay wall, torn at the table.', price: 5.5, veg: true, still: 'naan' },
    { name: 'Butter roti', text: 'Whole wheat, straight from the tandoor.', price: 4, veg: true },
    { name: 'Burani raita', text: 'Yoghurt, burnt garlic, a little chilli.', price: 6, veg: true },
    { name: 'Onion and lemon', text: 'Free, forever, as it should be.', price: 0, veg: true }
  ] },
  { tab: 'Sweets & drinks', items: [
    { name: 'Kesar mango lassi', text: 'Kesar mango, pistachio, saffron.', price: 8, veg: true },
    { name: 'Double ka meetha', text: 'Hyderabad’s bread pudding, fried in ghee, soaked in saffron syrup.', price: 11, veg: true },
    { name: 'Irani chai', text: 'Slow-brewed, thick with milk. Comes with an Osmania biscuit.', price: 5, veg: true },
    { name: 'Rose sharbat', text: 'Cold, pink and very sweet.', price: 6, veg: true }
  ] }
];

/* ------------------------------------------------------------ helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = matchMedia('(max-width: 900px)');
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
const once = (el, ok, ms) => new Promise((res, rej) => {
  const t = ms && setTimeout(res, ms);
  el.addEventListener(ok, () => { clearTimeout(t); res(); }, { once: true });
  el.addEventListener('error', () => { clearTimeout(t); rej(new Error('media error')); }, { once: true });
});

/* --------------------------------------------- opening hours and phone */
function openStatus(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const mins = t => { const [h, m] = t.split(':'); return h * 60 + +m; };
  const today = days.indexOf(p.weekday), t = mins(p.hour + ':' + p.minute);
  for (const [a, b] of SITE.hours[days[today]]) {
    const from = mins(a), to = mins(b);
    if (t >= from && (t < to || to <= from)) return { open: true, text: 'Open now' };
  }
  for (const [a, b] of SITE.hours[days[(today + 6) % 7]]) if (mins(b) <= mins(a) && t < mins(b)) return { open: true, text: 'Open now' };
  for (let i = 0; i < 8; i++) {
    const day = days[(today + i) % 7], next = SITE.hours[day].find(([a]) => i || mins(a) > t);
    if (next) return { open: false, text: `Closed · opens ${i > 1 ? day + ' ' : ''}${next[0]}` };
  }
  return { open: false, text: 'Closed' };
}
function renderStatus() {
  const s = openStatus();
  $$('[data-open-status]').forEach(el => { el.classList.toggle('is-open', s.open); el.lastElementChild.textContent = s.text; });
}
renderStatus();
setInterval(renderStatus, 30000);
$$('[data-phone-link]').forEach(a => { a.href = SITE.phone.href; });
$$('[data-phone]').forEach(el => { el.textContent = SITE.phone.label; });

/* -------------------------------------------------------- burger menu */
(() => {
  const btn = $('#burger'), panel = $('#overlay'), main = $('#top');
  const set = open => {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.classList.toggle('is-open', open);
    panel.inert = !open; main.inert = open;
    if (window.lenisRef) open ? lenisRef.stop() : lenisRef.start();
    else document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.inert) { set(false); btn.focus(); } });
  matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches && !panel.inert) set(false); });
})();

buildStatic();
if (window.gsap && window.ScrollTrigger) boot();
else root.classList.remove('js', 'loading');   // CDN blocked: fall back to the plain page

/* =================================================================== */
function boot() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------------------------------------------------- smooth scroll */
  let lenis = null;
  if (!REDUCED && window.Lenis) {
    lenis = window.lenisRef = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const nav = $('#nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - lastY) < 6) return;
    nav.classList.toggle('is-hidden', y > lastY && y > 120); lastY = y;
    nav.classList.toggle('is-solid', y > $('#hero').parentElement.offsetHeight - 80);
  }, { passive: true });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const to = $(a.getAttribute('href')); if (!to || !lenis || a.classList.contains('skip')) return;
    e.preventDefault(); lenis.start(); lenis.scrollTo(to, { duration: 1.6 });
  }));

  const hero = buildHero(lenis);
  buildPage(lenis);
  if (FINE && !REDUCED) buildPointer(hero.lean);

  /* ----------------------------------------------------------- loader */
  (async () => {
    const box = $('#loader'), num = $('#loaderNum'), bar = $('#loaderBar'), msg = $('#loaderMsg');
    const lines = ['Sealing the handi with dough', 'Slow-cooking on dum', 'Lifting the lid'];
    const s = { v: 0, fonts: 0 };
    const paint = () => {
      num.textContent = String(Math.round(s.v)).padStart(3, '0');
      gsap.set(bar, { scaleX: s.v / 100 });
      const line = lines[s.v < 40 ? 0 : s.v < 85 ? 1 : 2]; if (msg.textContent !== line) msg.textContent = line;
    };
    const follow = () => { s.v += (Math.min(96, s.fonts * 20 + hero.firstProgress() * 80) - s.v) * .09; paint(); };
    gsap.ticker.add(follow);
    const fonts = Promise.all(['600 40px Fraunces', 'italic 400 40px Fraunces', '400 16px "Instrument Sans"', '400 14px "DM Mono"', ['400 16px "Tiro Devanagari Hindi"', 'बिरयानी']].map(f => document.fonts.load(...[].concat(f)))).catch(() => {}).then(() => { s.fonts = 1; });
    await Promise.race([Promise.all([fonts, hero.first]), wait(4500)]);
    gsap.ticker.remove(follow);
    if (!REDUCED) await gsap.to(s, { v: 100, duration: .6, ease: 'power2.inOut', onUpdate: paint });
    root.classList.remove('loading');
    ScrollTrigger.refresh();
    if (REDUCED) { box.remove(); hero.start(); return; }
    gsap.timeline({ onComplete: () => box.remove() })
      .to(['.loader__read', '.loader__steam'], { autoAlpha: 0, duration: .3 })
      .to('.loader__half--top', { yPercent: -101, duration: 1.1, ease: 'expo.inOut' }, .15)
      .to('.loader__half--bottom', { yPercent: 101, duration: 1.1, ease: 'expo.inOut' }, .15)
      .add(() => { hero.start(); if (lenis) lenis.start(); }, .7);
  })();
}

/* ===================================================================
   Hero: eight dishes, scrubbed by scroll
   =================================================================== */
function buildHero(lenis) {
  const el = $('#hero'), stage = $('#stage'), arch = $('#arch'), bar = $('#heroBar');
  const suffix = SMALL.matches ? '-m.mp4' : '.mp4';
  const button = (label, i, text) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; if (label !== text) b.setAttribute('aria-label', label); b.addEventListener('click', () => goTo(i)); return b; };

  const dishes = $$('.dish').map((node, i) => {
    const { clip, still, word, accent, box: food = '15 15 85 85', fade = '4 4' } = node.dataset, name = $('.dish__title', node).textContent.replace(/\s+/g, ' ').trim();
    const box = document.createElement('div'); box.className = 'clip';
    fade.split(' ').forEach((v, n) => box.style.setProperty(n ? '--fade-bottom' : '--fade-top', v + '%'));
    const img = new Image(1280, 720); img.alt = ''; img.src = `media/img/${still}.webp`;
    const video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, preload: 'auto', width: 1280, height: 720, tabIndex: -1 });
    video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
    box.append(img, video); stage.append(box);

    const w = document.createElement('div'); w.className = 'word';
    const letters = [...word].map(c => { const o = document.createElement('span'), s = document.createElement('span'); s.textContent = c; o.append(s); w.append(o); return s; });
    $('#words').append(w);

    const no = String(i + 1).padStart(2, '0');
    const link = button(name, i, $('em', node).textContent.replace(/^./, c => c.toUpperCase())), step = button(`${no}, ${name}`, i, no);
    $('#index').append(link); $('#strip').append(step);
    return { i, node, box, food: food.split(' ').map(v => v / 100), video, word: w, letters, accent, link, step, lines: $$('.line > *', node), soft: $$('.dish__cat, .dish__text, .dish__price', node),
      src: `media/hero/${clip}${suffix}`, state: 'idle', got: 0, dur: 0, time: 0, set: -1 };
  });
  const COUNT = dishes.length;
  let cur = -1, progress = 0, trigger = null, hold = null, started = false;

  /* ------------------------------------- loading: blobs, one at a time */
  async function load(d) {
    d.state = 'loading';
    try {
      const res = await fetch(d.src); if (!res.ok) throw new Error(res.status);
      const total = +res.headers.get('content-length') || 0, parts = []; let got = 0;
      for (const r = res.body.getReader(); ;) { const { done, value } = await r.read(); if (done) break; parts.push(value); got += value.length; if (total) d.got = Math.min(.95, got / total); }
      const v = d.video, data = once(v, 'loadeddata');
      v.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); v.load();
      await data;
      // iOS will not paint seeks until the element has played once
      await Promise.race([v.play().then(() => v.pause()), wait(800)]).catch(() => {});
      v.pause();
      d.dur = v.duration; d.time = target(d);
      const seeked = once(v, 'seeked', 1500); v.currentTime = d.set = d.time; await seeked;
      d.state = 'ready'; d.got = 1; d.box.classList.add('is-ready');
    } catch (e) { d.state = 'failed'; d.got = 1; }   // the still stays up in its place
  }
  // The dish on screen always goes first, then serving order.
  async function loadRest() {
    for (let d; (d = [dishes[Math.max(0, cur)], ...dishes].find(x => x.state === 'idle'));) await load(d);
  }
  const first = REDUCED ? Promise.resolve() : load(dishes[0]);
  if (!REDUCED) first.then(loadRest);

  /* ------------------------------------------------------------ scrub */
  function target(d) {
    if (hold !== null) return 0;
    return gsap.utils.clamp(0, 1, progress * COUNT - d.i) * Math.max(0, d.dur - .05);
  }
  function scrub() {
    if (!started || cur < 0) return;
    const d = dishes[cur]; if (d.state !== 'ready') return;
    d.time += (target(d) - d.time) * (1 - Math.pow(.8, gsap.ticker.deltaRatio(60)));   // 0.2 per 60fps frame
    // The word clears off as the food flies up through it, and returns as it settles.
    const seen = gsap.utils.clamp(0, 1, (.4 - d.time / d.dur) / .22).toFixed(2);
    if (seen !== d.seen) d.word.style.setProperty('--seen', d.seen = seen);
    if (Math.abs(d.time - d.set) > .008 && !d.video.seeking) d.video.currentTime = d.set = d.time;
  }

  /* ----------------------------------------------------- dish changes */
  const BIG = { scale: 1.18, yPercent: 11, xPercent: 2, filter: 'blur(16px)' }, SHRUNK = { scale: .86, yPercent: -8, xPercent: -3, filter: 'blur(14px)' };
  const parts = d => [d.box, d.word, d.node, ...d.letters, ...d.lines, ...d.soft];
  const hide = d => { gsap.killTweensOf(parts(d)); gsap.set([d.box, d.word, d.node], { autoAlpha: 0 }); };
  const isUp = n => +gsap.getProperty(n, 'opacity') > .04 && getComputedStyle(n).visibility !== 'hidden';

  // dir 1 = scrolling down. Scrolling up runs every move the other way round.
  function leave(d, dir) {
    gsap.killTweensOf(parts(d));
    gsap.to(d.box, { ...(dir > 0 ? SHRUNK : BIG), autoAlpha: 0, duration: .6, ease: 'power2.out' });
    gsap.to(d.letters, { yPercent: -112 * dir, duration: .55, ease: 'power3.in', stagger: { each: .025, from: dir > 0 ? 'start' : 'end' }, onComplete: () => gsap.set(d.word, { autoAlpha: 0 }) });
    if (dir < 0) gsap.to(d.word, { autoAlpha: 0, duration: .16 });   // the dish above comes in mid-burst: get out of its way
    gsap.to(d.lines, { yPercent: -125 * dir, duration: .45, ease: 'power3.in', stagger: .05 * dir });
    gsap.to(d.soft, { autoAlpha: 0, y: -14 * dir, duration: .3, ease: 'power2.in', onComplete: () => gsap.set(d.node, { autoAlpha: 0 }) });
  }
  function enter(d, dir) {
    const back = isUp(d.box);   // caught mid-exit: turn round from where it is
    gsap.killTweensOf(parts(d));
    if (d.state === 'ready') { d.time = target(d); d.video.currentTime = d.set = d.time; }
    if (!back) {
      gsap.set(d.box, { ...(dir > 0 ? BIG : SHRUNK), opacity: 0 });
      gsap.set(d.letters, { yPercent: 112 * dir }); gsap.set(d.lines, { yPercent: 125 * dir }); gsap.set(d.soft, { autoAlpha: 0, y: 18 * dir });
    }
    gsap.set([d.word, d.node], { autoAlpha: 1 });
    gsap.to(d.box, { scale: 1, xPercent: 0, yPercent: 0, filter: 'blur(0px)', autoAlpha: 1, duration: 1.15, ease: 'expo.out' });
    gsap.to(d.letters, { yPercent: 0, duration: 1, ease: 'expo.out', delay: .22, stagger: { each: .035, from: dir > 0 ? 'start' : 'end' } });
    gsap.to(d.lines, { yPercent: 0, duration: 1, ease: 'expo.out', delay: .3, stagger: dir > 0 ? .08 : -.08 });
    gsap.to(d.soft, { autoAlpha: 1, y: 0, duration: .7, ease: 'power3.out', delay: .42, stagger: .06 });
  }
  function show(i, dir = Math.sign(i - cur) || 1) {
    if (i === cur) return;
    const prev = dishes[cur], next = dishes[i]; cur = i;
    dishes.forEach(d => {
      if (d !== prev && d !== next) hide(d);
      for (const b of [d.link, d.step]) d === next ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
    });
    if (REDUCED) {
      if (prev) hide(prev);
      gsap.set([next.box, next.word, next.node], { autoAlpha: 1 }); el.style.setProperty('--accent', next.accent); gsap.set(bar, { scaleX: (i + 1) / COUNT });
      return;
    }
    if (prev) leave(prev, dir);
    enter(next, dir);
    gsap.to(el, { '--accent': next.accent, duration: .9, ease: 'power2.out', overwrite: 'auto' });
  }

  /* ------------------------------------------------------------ layout
     Fits every dish into the space the text leaves free: beside the copy on
     wide screens, above it on phones. The giant word sits clear above the food. */
  function layout() {
    const o = el.getBoundingClientRect(), W = o.width, copy = $('#dishes').getBoundingClientRect(), list = $('#index').getBoundingClientRect();
    const beside = copy.width < W * .6, gut = copy.left - o.left, range = document.createRange();
    const textRight = Math.max(copy.right, ...dishes.flatMap(d => d.lines.map(l => { range.selectNodeContents(l); return range.getBoundingClientRect().right; }))) - o.left;
    const x0 = beside ? textRight + 24 : 0, x1 = beside ? (list.width ? list.left - o.left - 20 : W - gut) : W;
    const y0 = $('#nav').offsetHeight, y1 = beside ? $('.hero__foot').offsetTop - 4 : copy.top - o.top - 12;
    const cx = (x0 + x1) / 2, wide = x1 - x0, high = y1 - y0;
    el.style.setProperty('--cx', cx + 'px');
    // Flying pieces fade out where they would cross text: right of x1, and left of x0 below the top of the copy.
    const top = copy.top - o.top;
    stage.style.maskImage = beside ? `linear-gradient(90deg, #000 ${x1 - 10}px, transparent ${x1 + 70}px), linear-gradient(90deg, transparent ${x0 - 50}px, #000 ${x0 + 10}px), linear-gradient(#000 ${top - 110}px, transparent ${top}px)` : 'none';
    stage.style.maskComposite = 'intersect, add, add';
    dishes.forEach(d => {
      const [l, t, r, b] = d.food;
      // A letter's top is .2em and its baseline .92em below the top of the word's box.
      d.word.style.fontSize = '100px';
      const em = Math.min((wide - (beside ? 0 : 32)) / (d.word.offsetWidth / 100), high * .36), tuck = em * (/[gjpqy]/.test(d.word.textContent) ? -.24 : -.02);   // room for a letter's tail
      const w = Math.min(wide * (beside ? 1 : .94) / (r - l), (high - em * .72 + tuck) / ((b - t) * .5625), o.height * 1.42);
      const top = y0 + (high - em * .72 + tuck - (b - t) * w * .5625) / 2;
      d.word.style.fontSize = em + 'px'; d.word.style.top = top - em * .2 + 'px';
      Object.assign(d.box.style, { width: w + 'px', left: cx - (l + r) / 2 * w + 'px', top: top + em * .72 - tuck - t * w * .5625 + 'px' });
    });
  }
  addEventListener('resize', layout);
  document.fonts.ready.then(() => { if (started) layout(); });

  /* ------------------------------------------------------- pin + index */
  function update(self) {
    progress = self.progress;
    gsap.set(bar, { scaleX: progress });
    if (started && hold === null) show(Math.min(COUNT - 1, Math.floor(progress * COUNT)));
  }
  function goTo(i) {
    if (!trigger) return show(i);
    const y = trigger.start + (trigger.end - trigger.start) * (i + .02) / COUNT;
    if (!lenis) return scrollTo(0, y);
    show(i); hold = i;   // skip the dishes in between
    lenis.scrollTo(y, { duration: 1.1, force: true, onComplete: release });
  }
  function release() { if (hold === null) return; hold = null; if (trigger) update(trigger); }
  for (const ev of ['wheel', 'touchmove', 'keydown']) addEventListener(ev, release, { passive: true });

  if (!REDUCED) {
    trigger = ScrollTrigger.create({
      trigger: el, start: 'top top', pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      end: () => '+=' + Math.round(innerHeight * (SMALL.matches ? .9 : 1.05) * COUNT),
      onUpdate: update, onRefresh: update
    });
    gsap.ticker.add(scrub);
  }

  /* ------------------------------------------------ lean to the cursor */
  let lean = null;
  if (FINE && !REDUCED) {
    gsap.set([stage, arch], { transformPerspective: 1100, transformOrigin: '50% 60%' });
    const q = (t, p) => gsap.quickTo(t, p, { duration: .9, ease: 'power3.out' });
    const to = [q(stage, 'rotationX'), q(stage, 'rotationY'), q(arch, 'rotationX'), q(arch, 'rotationY')];
    lean = (nx, ny) => { to[0](-ny * 5); to[1](nx * 7); to[2](-ny * 9); to[3](nx * 13); };
  }

  layout();
  return { first, lean, firstProgress: () => (REDUCED ? 1 : dishes[0].got), start() { started = true; layout(); trigger ? update(trigger) : show(0); } };
}

/* ===================================================================
   Pointer: custom cursor, magnetic buttons, hero lean
   =================================================================== */
function buildPointer(lean) {
  const box = $('#cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), word = $('b', ring);
  root.classList.add('has-cursor');
  const q = (t, p, duration) => gsap.quickTo(t, p, { duration, ease: 'power3.out' });
  const dx = q(dot, 'x', .08), dy = q(dot, 'y', .08), rx = q(ring, 'x', .4), ry = q(ring, 'y', .4);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const { clientX: x, clientY: y } = e;
    dx(x); dy(y); rx(x); ry(y); box.classList.add('is-on');
    const link = e.target.closest?.('a, button'), media = !link && e.target.closest?.('[data-cursor]');
    box.classList.toggle('is-link', !!link); box.classList.toggle('has-word', !!media);
    if (media) word.textContent = media.dataset.cursor;
    if (lean && scrollY < $('#hero').parentElement.offsetHeight) lean(x / innerWidth * 2 - 1, y / innerHeight * 2 - 1);
  }, { passive: true });
  root.addEventListener('pointerleave', () => box.classList.remove('is-on'));

  $$('[data-magnetic]').forEach(b => {
    const x = q(b, 'x', .5), y = q(b, 'y', .5);
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* ===================================================================
   Sections 3 to 13: the parts that need no animation library
   =================================================================== */
function price(n) { return n === 0 ? 'Free' : SITE.currency + (Number.isInteger(n) ? n : n.toFixed(2)); }

function buildStatic() {
  // business details
  $$('[data-address]').forEach(el => { el.innerHTML = SITE.address.lines.join('<br>'); });
  $$('[data-directions]').forEach(a => { a.href = SITE.address.maps; });
  $$('[data-instagram]').forEach(a => { a.href = SITE.instagram.href; a.textContent = SITE.instagram.label; });
  $$('[data-city]').forEach(el => { el.textContent = SITE.city; });
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // opening hours, consecutive days with the same hours on one row
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], rows = [];
  const say = h => h.length ? h.map(([a, b]) => `${a} – ${b}`).join(', ') : 'Closed';
  days.forEach(d => { const t = say(SITE.hours[d]), last = rows.at(-1); last && last.t === t ? last.days.push(d) : rows.push({ t, days: [d] }); });
  const today = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, weekday: 'short' }).format(new Date());
  $('#hours tbody').innerHTML = rows.map(r => `<tr${r.days.includes(today) ? ' class="is-today"' : ''}><th scope="row">${r.days.length > 1 ? r.days[0] + ' – ' + r.days.at(-1) : r.days[0]}</th><td>${r.t}</td></tr>`).join('');

  // the restaurant's own clock
  const clock = $('#clock'), fmt = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const tick = () => { clock.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 10000);

  // menu: eight big rows, then the tabbed card
  const veg = v => v ? '<i class="veg" role="img" aria-label="Vegetarian"></i>' : '';
  const stars = MENU.flatMap(g => g.items).filter(i => i.still);
  $('#signature').innerHTML = stars.map((it, i) => `<li class="sig" data-still="${it.still}"><span class="sig__no">${String(i + 1).padStart(2, '0')}</span><h3>${it.name}${veg(it.veg)}</h3><p>${it.text}</p><b class="sig__price">${price(it.price)}</b><img class="sig__img" alt="" width="1600" height="900" loading="lazy" src="media/img/${it.still}.webp"></li>`).join('');
  const tabs = $('#tabs'), panels = $('#panels');
  MENU.forEach((g, i) => {
    tabs.insertAdjacentHTML('beforeend', `<button type="button" role="tab" id="tab${i}" aria-controls="panel${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${g.tab}</button>`);
    panels.insertAdjacentHTML('beforeend', `<div class="panel" role="tabpanel" id="panel${i}" aria-labelledby="tab${i}" tabindex="0"${i ? ' hidden' : ''}>${g.items.map(it => `<div class="item"><h3>${it.name}${veg(it.veg)}</h3><b>${price(it.price)}</b><p>${it.text}</p></div>`).join('')}</div>`);
  });
  const pick = (i, focus) => {
    $$('[role="tab"]', tabs).forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; if (n === i && focus) b.focus(); });
    $$('.panel', panels).forEach((p, n) => { p.hidden = n !== i; });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b) pick([...tabs.children].indexOf(b)); });
  tabs.addEventListener('keydown', e => {
    const n = MENU.length, i = [...tabs.children].indexOf(document.activeElement);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined || i < 0) return; e.preventDefault(); pick((to + n) % n, true);
  });

  // spice names: English and Hindi, for screen readers once
  $$('#spiceList b').forEach(b => {
    b.dataset.en = b.textContent; b.setAttribute('aria-hidden', 'true');
    b.insertAdjacentHTML('beforebegin', `<span class="sr">${b.textContent}, <span lang="hi">${b.dataset.hi}</span></span>`);
    if (matchMedia('(hover: hover)').matches) {
      b.parentElement.addEventListener('pointerenter', () => scramble(b, b.dataset.hi));
      b.parentElement.addEventListener('pointerleave', () => scramble(b, b.dataset.en));
    }
  });

  // house rules
  const quotes = $$('#rulesStack blockquote'), dots = $('#ruleDots'); let rule = 0;
  quotes.forEach((q, i) => {
    q.setAttribute('aria-roledescription', 'slide'); q.setAttribute('aria-label', `${i + 1} of ${quotes.length}`);
    dots.insertAdjacentHTML('beforeend', `<button type="button" aria-label="Rule ${i + 1}"></button>`);
  });
  const showRule = (i, dir) => {
    i = (i + quotes.length) % quotes.length; const from = rule; rule = i;
    quotes.forEach((q, n) => q.classList.toggle('is-on', n === i));
    $$('button', dots).forEach((d, n) => d.setAttribute('aria-current', n === i));
    if (from !== i && buildStatic.ruleMoved) buildStatic.ruleMoved(quotes[from], quotes[i], dir);
  };
  showRule(0);
  $('#rulePrev').addEventListener('click', () => showRule(rule - 1, -1));
  $('#ruleNext').addEventListener('click', () => showRule(rule + 1, 1));
  dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { const i = [...dots.children].indexOf(b); showRule(i, Math.sign(i - rule) || 1); } });
  let x0 = null; const stack = $('#rulesStack');
  stack.addEventListener('pointerdown', e => { x0 = e.clientX; });
  stack.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) showRule(rule + (e.clientX < x0 ? 1 : -1), e.clientX < x0 ? 1 : -1); x0 = null; });

  films();
}

// Films load when they come near the screen, play while on it, and pause when they leave.
function films() {
  $$('.inlay[data-film]').forEach(s => { const v = document.createElement('video'); v.dataset.film = s.dataset.film; v.dataset.small = ''; s.append(v); });
  const all = $$('video[data-film]');
  all.forEach(v => {
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', width: 1280, height: 720 });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
  });
  // data-small: a 640px copy, for films shown small. Loading starts ahead; playing only on screen.
  const load = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => {
    if (!on || v.src) return;
    v.poster = `media/v/${v.dataset.film}.jpg`; v.src = `media/v/${v.dataset.film}${'small' in v.dataset ? '-s' : ''}.mp4`; load.unobserve(v);
  }), { rootMargin: '60% 0px' });
  const play = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting: on }) => { if (on) v.play().catch(() => {}); else v.pause(); }));
  all.forEach(v => { load.observe(v); if (!REDUCED) play.observe(v); });
}

// Swap text for other text one letter at a time, through random letters from both.
function scramble(el, to) {
  const seg = s => [...new Intl.Segmenter('hi').segment(s)].map(x => x.segment);
  const want = seg(to), pool = [...seg(el.dataset.en), ...seg(el.dataset.hi)].filter(c => c.trim());
  const id = (el._s = (el._s || 0) + 1), steps = 16;
  let n = 0;
  (function frame() {
    if (el._s !== id) return;
    n++;
    el.textContent = want.map((c, i) => (c === ' ' || n > steps * (i + 1) / want.length) ? c : pool[Math.random() * pool.length | 0]).join('');
    if (n < steps) requestAnimationFrame(frame); else el.textContent = to;
  })();
}

/* ===================================================================
   Sections 3 to 13: motion
   =================================================================== */
function buildPage(lenis) {
  if (REDUCED) { root.classList.add('still'); return buildLid(true); }

  // headlines rise in through their line masks
  $$('.title').forEach(t => {
    if (t.closest('.lid')) return;
    gsap.from($$('.line > span', t), { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
  });
  $$('[data-count]').forEach(b => {
    const n = { v: 0 }, end = +b.dataset.count;
    b.textContent = '0';
    gsap.to(n, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(n.v); }, scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });

  /* ---- 3 marquee: drifts, and runs with the scroll, faster and leaning */
  (() => {
    const rows = $$('.marquee__row'), live = { on: false };
    rows.forEach(r => r.append(r.firstElementChild.cloneNode(true)));
    const st = rows.map((r, i) => ({ r, x: 0, dir: i ? 1 : -1, skew: 0, w: () => r.firstElementChild.offsetWidth }));
    ScrollTrigger.create({ trigger: '#marquee', start: 'top bottom', end: 'bottom top', onToggle: s => { live.on = s.isActive; } });
    gsap.ticker.add((t, dt) => {
      if (!live.on) return;
      const v = lenis ? lenis.velocity : 0, sign = v < -.5 ? -1 : 1;
      st.forEach(s => {
        const w = s.w(); s.x += s.dir * sign * (dt / 1000) * (55 + Math.min(1600, Math.abs(v) * 90));
        s.x = gsap.utils.wrap(-w, 0, s.x);
        s.skew += (gsap.utils.clamp(-10, 10, -v * .45) - s.skew) * .1;
        gsap.set(s.r, { x: s.x, skewX: s.skew });
      });
    });
  })();

  /* ---- 4 the dum: words light up in reading order, films open between them */
  (() => {
    const p = $('#manifesto'), items = [];
    [...p.childNodes].forEach(node => {
      if (node.nodeType !== 3) { items.push(node); return; }
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.append(w); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); items.push(s);
      });
      node.replaceWith(frag);
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 72%', end: 'bottom 45%', scrub: true } });
    items.forEach((el, i) => {
      if (el.classList.contains('inlay')) tl.to(el, { clipPath: 'inset(0 0% round 99px)', duration: 4, ease: 'power2.out' }, Math.max(0, i - 2));
      else tl.to(el, { opacity: 1, duration: 1.5, ease: 'none' }, i);
    });
  })();

  /* ---- 5 five steps: pinned, sideways */
  (() => {
    const track = $('.steps__track'), far = () => Math.max(0, track.scrollWidth - innerWidth);
    const move = gsap.to(track, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top top', end: () => '+=' + far(), pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true } });
    $$('.step').forEach(s => gsap.fromTo($('.step__media > *', s), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: s, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }));
  })();

  buildLid(false);

  /* ---- 7 spices: the counter follows the list */
  (() => {
    const now = $('#spiceNow'), items = $$('#spiceList li'), touch = !matchMedia('(hover: hover)').matches;
    $('#spiceAll').textContent = String(items.length).padStart(2, '0');
    items.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: 'top 58%', end: 'bottom 58%', onToggle: s => {
      li.classList.toggle('is-on', s.isActive);
      if (s.isActive) now.textContent = String(i + 1).padStart(2, '0');
      if (touch) { const b = $('b', li); scramble(b, s.isActive ? b.dataset.hi : b.dataset.en); }
    } }));
  })();

  /* ---- 8 menu: a photo follows the cursor over the big rows */
  if (FINE) (() => {
    const box = $('#thumb'), list = $('#signature'), rows = $$('.sig', list);
    rows.forEach(r => box.insertAdjacentHTML('beforeend', `<img alt="" width="1600" height="900" data-src="media/img/${r.dataset.still}.webp">`));
    const imgs = $$('img', box);
    ScrollTrigger.create({ trigger: list, start: 'top bottom+=60%', once: true, onEnter: () => imgs.forEach(i => { i.src = i.dataset.src; }) });
    const x = gsap.quickTo(box, 'x', { duration: .55, ease: 'power3.out' }), y = gsap.quickTo(box, 'y', { duration: .55, ease: 'power3.out' }), rot = gsap.quickTo(box, 'rotation', { duration: .8, ease: 'power3.out' });
    let lx = 0;
    list.addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); rot(gsap.utils.clamp(-9, 9, (e.clientX - lx) * .6)); lx = e.clientX; });
    list.addEventListener('pointerenter', e => { gsap.set(box, { x: e.clientX, y: e.clientY }); lx = e.clientX; gsap.to(box, { autoAlpha: 1, scale: 1, duration: .35, ease: 'power3.out' }); });
    list.addEventListener('pointerleave', () => gsap.to(box, { autoAlpha: 0, scale: .85, duration: .3 }));
    rows.forEach((r, i) => r.addEventListener('pointerenter', () => imgs.forEach((im, n) => im.classList.toggle('is-on', n === i))));
    gsap.set(box, { scale: .85 });
  })();

  /* ---- 9 tandoor: sparks, and cards that lean to the cursor */
  (() => {
    const cv = $('#sparks'), ctx = cv.getContext('2d'), N = SMALL.matches ? 70 : 160, P = [];
    let W = 0, H = 0, on = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const spawn = (p, fresh) => Object.assign(p, { x: Math.random() * W, y: fresh ? Math.random() * H : H + 10, vx: (Math.random() - .5) * 18, vy: -(28 + Math.random() * 70), r: .6 + Math.random() * 1.8, life: 1, fade: .08 + Math.random() * .22, wob: Math.random() * 6 });
    ScrollTrigger.create({ trigger: '#tandoor', start: 'top bottom', end: 'bottom top', onToggle: s => { on = s.isActive; if (on && !W) { size(); for (let i = 0; i < N; i++) P.push(spawn({}, true)); } }, onRefresh: () => { if (W) size(); } });
    gsap.ticker.add((t, dt) => {
      if (!on) return;
      const k = Math.min(dt, 50) / 1000;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.life -= p.fade * k; p.x += (p.vx + Math.sin(t * 2 + p.wob) * 14) * k; p.y += p.vy * k;
        if (p.life <= 0 || p.y < -10) spawn(p);
        ctx.fillStyle = `rgba(255,${150 + p.r * 30 | 0},60,${p.life * .85})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    });
    if (FINE) $$('.tilt').forEach(c => {
      const rx = gsap.quickTo(c, 'rotationX', { duration: .6, ease: 'power3.out' }), ry = gsap.quickTo(c, 'rotationY', { duration: .6, ease: 'power3.out' });
      const vx = gsap.quickTo($('video', c), 'xPercent', { duration: .8, ease: 'power3.out' }), vy = gsap.quickTo($('video', c), 'yPercent', { duration: .8, ease: 'power3.out' });
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; ry(nx * 14); rx(-ny * 10); vx(-nx * 6); vy(-ny * 6); });
      c.addEventListener('pointerleave', () => { rx(0); ry(0); vx(0); vy(0); });
    });
  })();

  /* ---- 10 pour: three words slide in from alternate sides */
  (() => {
    const words = $$('.pour__words > span');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#pour', start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.fromTo('.pour__film', { scale: 1.2 }, { scale: 1, ease: 'none', duration: 3 }, 0);
    words.forEach((w, i) => tl.from(w, { xPercent: i % 2 ? 130 : -130, opacity: 0, ease: 'power3.out', duration: .8 }, i * .85));
    $$('.dishes figure').forEach((f, i) => gsap.from(f, { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', delay: i * .08, scrollTrigger: { trigger: '.dishes', start: 'top 85%', once: true } }));
  })();

  /* ---- 11 rules: slide in from the side you asked for */
  buildStatic.ruleMoved = (from, to, dir) => {
    const all = $$('#rulesStack blockquote');
    gsap.killTweensOf(all);   // quick clicks: drop fades still running, so only one quote ends up showing
    gsap.set(all.filter(q => q !== from && q !== to), { clearProps: 'all' });
    // The old quote leaves from wherever it is now; at the end every quote goes back to the stylesheet.
    gsap.to(from, { autoAlpha: 0, x: -50 * dir, duration: .45, ease: 'power2.in' });
    gsap.fromTo(to, { autoAlpha: 0, x: 60 * dir }, { autoAlpha: 1, x: 0, duration: .9, ease: 'expo.out', delay: .2, onComplete: () => { gsap.set(all, { clearProps: 'all' }); } });
  };

  /* ---- 13 footer: the wordmark rises from the middle out */
  (() => {
    const mark = $('#mark'), letters = [...mark.textContent].map(c => { const s = document.createElement('span'); s.textContent = c; return s; });
    mark.replaceChildren(...letters);
    gsap.from(letters, { yPercent: 105, ease: 'none', stagger: { each: .06, from: 'center' }, scrollTrigger: { trigger: mark, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  })();

  ScrollTrigger.sort();   // refresh in page order, whatever order they were made in
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* ---- 6 the word that opens onto the film: a canvas with the letters cut out */
function buildLid(still) {
  const sec = $('#lid'), cv = $('canvas', sec), ctx = cv.getContext('2d'), film = $('.lid__film', sec), tint = $('.lid__tint', sec);
  const caption = $$('.lid__caption .line > span', sec);
  const font = s => `700 ${s}px Fraunces, Georgia, serif`;
  let W, H, d, fs, capH, letters = [], ax, ay, S, rise = still ? 1 : 0, zoom = 0, dirty = true;

  function measure() {
    W = sec.clientWidth; H = sec.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    const word = sec.dataset.word, half = Math.ceil(word.length / 2), rows = W / H < .8 ? [word.slice(0, half), word.slice(half)] : [word];
    ctx.font = font(100);
    const track = -2, cap = ctx.measureText('I').actualBoundingBoxAscent, gap = 10;
    const widths = rows.map(r => [...r].reduce((a, c) => a + ctx.measureText(c).width + track, -track));
    fs = 100 * Math.min(W * .9 / Math.max(...widths), H * .62 / (rows.length * cap + (rows.length - 1) * gap));
    const k = fs / 100; capH = cap * k; ctx.font = font(fs);
    const total = rows.length * capH + (rows.length - 1) * gap * k;
    letters = [];
    rows.forEach((r, ri) => {
      let x = (W - widths[ri] * k) / 2; const base = (H - total) / 2 + capH + ri * (capH + gap * k);
      [...r].forEach(c => { const w = ctx.measureText(c).width; letters.push({ c, x, base, w }); x += w + track * k; });
    });
    const I = letters.find(l => l.c === 'I') || letters[0];
    ax = I.x + I.w / 2; ay = I.base - capH * .5;
    // how wide the stem is, so the zoom knows when the screen is all film
    const probe = document.createElement('canvas'), pc = probe.getContext('2d'); probe.width = 400; probe.height = 400;
    pc.font = font(300); pc.fillText(I.c, 50, 320);
    const row = pc.getImageData(0, 320 - pc.measureText(I.c).actualBoundingBoxAscent / 2 | 0, 400, 1).data;
    let stem = 0; for (let i = 3; i < row.length; i += 4) if (row[i] > 128) stem++;
    S = Math.max(W / (stem / 300 * fs), H / (capH * .62)) * 1.2;
    dirty = true;
  }
  function draw() {
    if (!dirty) return; dirty = false;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (zoom >= 1) { ctx.clearRect(0, 0, W, H); return; }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#0a0706'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.font = font(fs);
    const e = zoom * zoom * (3 - 2 * zoom), s = Math.pow(S, zoom);
    ctx.translate(ax + (W / 2 - ax) * e, ay + (H / 2 - ay) * e); ctx.scale(s, s); ctx.translate(-ax, -ay);
    const n = letters.length;
    letters.forEach((l, i) => {
      const p = gsap.utils.clamp(0, 1, rise * (1 + n * .18) - i * .18), off = (1 - p) * (1 - p) * capH * 1.2;
      if (off <= .5) { ctx.fillText(l.c, l.x, l.base); return; }
      ctx.save(); ctx.beginPath(); ctx.rect(l.x - capH, l.base - capH * 1.4, l.w + capH * 2, capH * 1.6); ctx.clip();
      ctx.fillText(l.c, l.x, l.base + off); ctx.restore();
    });
  }
  function apply() {
    gsap.set(film, { scale: 1.75 - .75 * Math.min(1, zoom * 1.25) });
    gsap.set(tint, { opacity: gsap.utils.clamp(0, 1, 1 - (zoom - .25) / .5) });
    dirty = true; draw();
  }
  measure(); apply();
  addEventListener('resize', () => { measure(); apply(); });
  document.fonts.ready.then(() => { measure(); apply(); });
  if (still) { gsap.set(caption, { yPercent: 0 }); return; }

  gsap.set(caption, { yPercent: 112 });
  let shown = false;
  ScrollTrigger.create({ trigger: sec, start: 'top 80%', end: 'top 5%', scrub: true, onUpdate: s => { rise = s.progress; apply(); } });
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=230%', pin: true, scrub: true, anticipatePin: 1,
    onUpdate: s => {
      zoom = gsap.utils.clamp(0, 1, (s.progress - .1) / .65); apply();
      const want = s.progress > .8;
      if (want !== shown) { shown = want; gsap.to(caption, { yPercent: want ? 0 : 112, duration: want ? 1.1 : .5, ease: want ? 'expo.out' : 'power3.in', stagger: .08, overwrite: true }); }
    } });
}
