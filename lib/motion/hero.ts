import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, once, wait, type Env } from './env';

type HeroDish = {
  i: number; node: HTMLElement; box: HTMLElement; food: number[]; video: HTMLVideoElement; word: HTMLElement;
  letters: HTMLElement[]; accent: string; link: HTMLButtonElement; step: HTMLButtonElement; lines: HTMLElement[]; soft: HTMLElement[];
  src: string; state: 'idle' | 'loading' | 'ready' | 'failed'; got: number; dur: number; time: number; set: number; seen?: string;
};

/** Hero: eight dishes, scrubbed by scroll. Each clip is fetched whole into a blob so seeking is instant. */
export function buildHero(env: Env) {
  const { REDUCED, SMALL, FINE, lenis } = env;
  const el = $('#hero'), stage = $('#stage'), arch = $('#arch'), bar = $('#heroBar');
  const suffix = SMALL.matches ? '-m.mp4' : '.mp4';
  const button = (label: string, i: number, text: string) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    if (label !== text) b.setAttribute('aria-label', label);
    b.addEventListener('click', () => goTo(i)); return b;
  };

  const dishes: HeroDish[] = $$('.dish').map((node, i) => {
    const { clip, still, word = '', accent = '', box: food = '15 15 85 85', fade = '4 4' } = node.dataset;
    const name = $('.dish__title', node).textContent!.replace(/\s+/g, ' ').trim();
    // The first dish's box and photo come with the page. Its clip starts on the same frame and takes over when it arrives.
    const box = i ? document.createElement('div') : $('.clip--first'); box.classList.add('clip');
    fade.split(' ').forEach((v, n) => box.style.setProperty(n ? '--fade-bottom' : '--fade-top', v + '%'));
    const video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, preload: 'auto', width: 1280, height: 720, tabIndex: -1 });
    video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
    if (i) {
      const img = new Image(1280, 720); img.alt = ''; box.append(img); stage.append(box);
      if (REDUCED) img.src = `/media/img/${still}.webp`; else img.dataset.src = `/media/img/${still}.webp`;
    }
    box.append(video);

    const w = document.createElement('div'); w.className = 'word';
    const letters = [...word].map(c => { const o = document.createElement('span'), s = document.createElement('span'); s.textContent = c; o.append(s); w.append(o); return s; });
    $('#words').append(w);

    const no = String(i + 1).padStart(2, '0');
    const link = button(name, i, $('em', node).textContent!.replace(/^./, c => c.toUpperCase())), step = button(`${no}, ${name}`, i, no);
    $('#index').append(link); $('#strip').append(step);
    return { i, node, box, food: food.split(' ').map(v => +v / 100), video, word: w, letters, accent, link, step,
      lines: $$('.line > *', node), soft: $$('.dish__cat, .dish__text, .dish__price', node),
      src: `/media/hero/${clip}${suffix}`, state: 'idle', got: 0, dur: 0, time: 0, set: -1 };
  });
  const COUNT = dishes.length;
  let cur = -1, progress = 0, trigger: ScrollTrigger | null = null, hold: number | null = null, started = false;

  /* ------------------------------------- loading: blobs, one at a time */
  async function load(d: HeroDish) {
    d.state = 'loading';
    try {
      const res = await fetch(d.src); if (!res.ok || !res.body) throw new Error(String(res.status));
      const total = +(res.headers.get('content-length') ?? 0), parts: Uint8Array<ArrayBuffer>[] = []; let got = 0;
      for (const r = res.body.getReader(); ;) {
        const { done, value } = await r.read(); if (done) break;
        parts.push(value as Uint8Array<ArrayBuffer>); got += value.length; if (total) d.got = Math.min(.95, got / total);
      }
      const v = d.video, data = once(v, 'loadeddata');
      v.src = URL.createObjectURL(new Blob(parts, { type: 'video/mp4' })); v.load();
      await data;
      // iOS will not paint seeks until the element has played once
      await Promise.race([v.play().then(() => v.pause()), wait(800)]).catch(() => {});
      v.pause();
      d.dur = v.duration; d.time = target(d);
      const seeked = once(v, 'seeked', 1500); v.currentTime = d.set = d.time; await seeked;
      d.state = 'ready'; d.got = 1; d.box.classList.add('is-ready');
    } catch { d.state = 'failed'; d.got = 1; }   // the still stays up in its place
  }
  // The dish on screen always goes first, then serving order.
  async function loadRest() {
    for (let d; (d = [dishes[Math.max(0, cur)], ...dishes].find(x => x.state === 'idle'));) await load(d);
  }
  if (!REDUCED) load(dishes[0]).then(loadRest);
  // The other photos are asked for as the loader opens, ahead of the clips, so an early scroll never meets an empty stage.
  const photos = () => $$<HTMLImageElement>('img[data-src]', stage).forEach(img => { img.fetchPriority = 'high'; img.src = img.dataset.src!; });

  /* ------------------------------------------------------------ scrub */
  function target(d: HeroDish) {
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
  const parts = (d: HeroDish) => [d.box, d.word, d.node, ...d.letters, ...d.lines, ...d.soft];
  const hide = (d: HeroDish) => { gsap.killTweensOf(parts(d)); gsap.set([d.box, d.word, d.node], { autoAlpha: 0 }); };
  const isUp = (n: HTMLElement) => +gsap.getProperty(n, 'opacity') > .04 && getComputedStyle(n).visibility !== 'hidden';

  // dir 1 = scrolling down. Scrolling up runs every move the other way round.
  function leave(d: HeroDish, dir: number) {
    gsap.killTweensOf(parts(d));
    gsap.to(d.box, { ...(dir > 0 ? SHRUNK : BIG), autoAlpha: 0, duration: .6, ease: 'power2.out' });
    gsap.to(d.letters, { yPercent: -112 * dir, duration: .55, ease: 'power3.in', stagger: { each: .025, from: dir > 0 ? 'start' : 'end' }, onComplete: () => { gsap.set(d.word, { autoAlpha: 0 }); } });
    if (dir < 0) gsap.to(d.word, { autoAlpha: 0, duration: .16 });   // the dish above comes in mid-burst: get out of its way
    gsap.to(d.lines, { yPercent: -125 * dir, duration: .45, ease: 'power3.in', stagger: .05 * dir });
    gsap.to(d.soft, { autoAlpha: 0, y: -14 * dir, duration: .3, ease: 'power2.in', onComplete: () => { gsap.set(d.node, { autoAlpha: 0 }); } });
  }
  function enter(d: HeroDish, dir: number) {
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
  function show(i: number, dir = Math.sign(i - cur) || 1) {
    if (i === cur) return;
    const prev = dishes[cur], next = dishes[i]; cur = i;
    dishes.forEach(d => {
      if (d !== prev && d !== next) hide(d);
      for (const b of [d.link, d.step]) { if (d === next) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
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
    // Set every word to 100px, then measure them all: one reflow instead of eight.
    dishes.forEach(d => { d.word.style.fontSize = '100px'; });
    const widths = dishes.map(d => d.word.offsetWidth / 100), heroHeight = o.height;
    dishes.forEach(d => {
      const [l, t, r, b] = d.food;
      // A letter's top is .2em and its baseline .92em below the top of the word's box.
      const em = Math.min((wide - (beside ? 0 : 32)) / widths[d.i], high * .36), tuck = em * (/[gjpqy]/.test(d.word.textContent ?? '') ? -.24 : -.02);   // room for a letter's tail
      const w = Math.min(wide * (beside ? 1 : .94) / (r - l), (high - em * .72 + tuck) / ((b - t) * .5625), heroHeight * 1.42);
      const top = y0 + (high - em * .72 + tuck - (b - t) * w * .5625) / 2;
      d.word.style.fontSize = em + 'px'; d.word.style.top = top - em * .2 + 'px';
      Object.assign(d.box.style, { width: w + 'px', left: cx - (l + r) / 2 * w + 'px', top: top + em * .72 - tuck - t * w * .5625 + 'px' });
    });
  }
  addEventListener('resize', layout);
  document.fonts.ready.then(() => { if (started) layout(); });

  /* ------------------------------------------------------- pin + index */
  function update(self: ScrollTrigger) {
    progress = self.progress;
    gsap.set(bar, { scaleX: progress });
    if (started && hold === null) show(Math.min(COUNT - 1, Math.floor(progress * COUNT)));
  }
  function goTo(i: number) {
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
  let lean: ((nx: number, ny: number) => void) | null = null;
  if (FINE && !REDUCED) {
    gsap.set([stage, arch], { transformPerspective: 1100, transformOrigin: '50% 60%' });
    const q = (t: Element, p: string) => gsap.quickTo(t, p, { duration: .9, ease: 'power3.out' });
    const to = [q(stage, 'rotationX'), q(stage, 'rotationY'), q(arch, 'rotationX'), q(arch, 'rotationY')];
    lean = (nx, ny) => { to[0](-ny * 5); to[1](nx * 7); to[2](-ny * 9); to[3](nx * 13); };
  }

  return {
    lean,
    photo: $<HTMLImageElement>('img', dishes[0].box).decode().catch(() => {}),
    /** The first dish is already in place as the loader opens. Its name and price rise in around it. */
    start() {
      started = true; layout(); photos();
      if (trigger) update(trigger); else show(0);
      const { box } = dishes[0];
      gsap.killTweensOf(box); gsap.set(box, { scale: 1, xPercent: 0, yPercent: 0, filter: 'blur(0px)', autoAlpha: 1 });
      gsap.getTweensOf(parts(dishes[0])).forEach(t => t.timeScale(1.6));   // in step with the lid, quicker than between dishes
    }
  };
}
export type Hero = ReturnType<typeof buildHero>;
