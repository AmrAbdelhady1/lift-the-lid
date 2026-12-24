import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$, makeEnv, wait, type Env } from './env';
import { films, spiceHover } from './films';
import { buildHero } from './hero';
import { buildPage } from './page';

/** Starts everything that moves. Called once, in the browser, after the page has hydrated. */
export function startMotion() {
  const env = makeEnv();
  burger(env);
  spiceHover();
  films(env);
  boot(env);
}

/* -------------------------------------------------------- burger menu */
function burger(env: Env) {
  const btn = $<HTMLButtonElement>('#burger'), panel = $('#overlay'), main = $('#top');
  const set = (open: boolean) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    panel.classList.toggle('is-open', open);
    panel.inert = !open; main.inert = open;
    if (env.lenis) { if (open) env.lenis.stop(); else env.lenis.start(); }
    else document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', e => { if ((e.target as Element).closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.inert) { set(false); btn.focus(); } });
  matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches && !panel.inert) set(false); });
}

/* =================================================================== */
async function boot(env: Env) {
  const { REDUCED, FINE, root } = env;
  gsap.registerPlugin(ScrollTrigger);
  window.ScrollTrigger = ScrollTrigger;
  ScrollTrigger.config({ ignoreMobileResize: true });
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ---------------------------------------------------- smooth scroll */
  let lenis: Lenis | null = null;
  if (!REDUCED) {
    lenis = env.lenis = window.lenisRef = new Lenis({ lerp: .1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const nav = $('#nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - lastY) < 6) return;
    nav.classList.toggle('is-hidden', y > lastY && y > 120); lastY = y;
    nav.classList.toggle('is-solid', y > $('#hero').parentElement!.offsetHeight - 80);
  }, { passive: true });
  $$<HTMLAnchorElement>('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const to = $(a.getAttribute('href')!); if (!to || !lenis || a.classList.contains('skip')) return;
    e.preventDefault(); lenis.start(); lenis.scrollTo(to, { duration: 1.6 });
  }));

  // Built in steps, with a breath between them, so the browser can answer the visitor in the gaps.
  await wait(0);
  const hero = buildHero(env);
  const [display, body, mono, hindi] = ['--font-fraunces', '--font-instrument', '--font-dm-mono', '--font-tiro'].map(env.font);
  const faces: [string, string?][] = [[`600 40px ${display}`], [`italic 400 40px ${display}`], [`400 16px ${body}`], [`400 14px ${mono}`], [`400 16px ${hindi}`, 'बिरयानी']];
  const fonts = Promise.all(faces.map(([f, text]) => document.fonts.load(f, text))).then(() => {}, () => {});
  const built = (async () => {
    await Promise.race([fonts, wait(2500)]);   // with the real fonts in, each section is laid out once, not twice
    await lay();
    await buildPage(env);
    await wait(0); if (FINE && !REDUCED) buildPointer(env, hero.lean);
  })();

  /* ----------------------------------------------------------- loader */
  (async () => {
    const box = $('#loader'), num = $('#loaderNum'), bar = $('#loaderBar'), msg = $('#loaderMsg');
    const lines = ['Sealing the handi with dough', 'Slow-cooking on dum', 'Lifting the lid'];
    const s = { v: 0, fonts: 0, photo: 0, built: 0 };
    const paint = () => {
      num.textContent = String(Math.round(s.v)).padStart(3, '0');
      gsap.set(bar, { scaleX: s.v / 100 });
      const line = lines[s.v < 40 ? 0 : s.v < 85 ? 1 : 2]; if (msg.textContent !== line) msg.textContent = line;
    };
    const follow = () => { s.v += (s.fonts * 40 + s.photo * 30 + s.built * 26 - s.v) * .15; paint(); };
    gsap.ticker.add(follow);
    fonts.then(() => { s.fonts = 1; }); hero.photo.then(() => { s.photo = 1; }); built.then(() => { s.built = 1; });
    // Opens onto the first dish's photo. Its clip is still loading, and takes over from the same frame.
    await Promise.race([Promise.all([fonts, hero.photo]), wait(2500)]);
    await built;
    gsap.ticker.remove(follow);
    root.classList.remove('loading');
    ScrollTrigger.refresh();
    hero.start(); lenis?.start();
    if (REDUCED) { box.remove(); return; }
    gsap.timeline({ onComplete: () => box.remove() })
      .to(s, { v: 100, duration: .15, ease: 'none', onUpdate: paint })
      .to(['.loader__read', '.loader__steam'], { autoAlpha: 0, duration: .15 }, .1)
      .to('.loader__half--top', { yPercent: -101, duration: .5, ease: 'power2.inOut' }, 0)
      .to('.loader__half--bottom', { yPercent: 101, duration: .5, ease: 'power2.inOut' }, 0);
  })();
}

/** Bring in the sections below the hero, two per frame. globals.css hides them until then. */
async function lay() {
  const all = [...$$('main > :not(.hero, .pin-spacer)'), $('.foot')];
  while (all.length) {
    all.splice(0, 2).forEach(s => s.classList.add('is-laid'));
    await Promise.race([new Promise(r => requestAnimationFrame(() => setTimeout(r))), wait(50)]);   // hidden tabs get no frames
  }
}

/* ===================================================================
   Pointer: custom cursor, magnetic buttons, hero lean
   =================================================================== */
function buildPointer(env: Env, lean: ((nx: number, ny: number) => void) | null) {
  const box = $('#cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), word = $('b', ring);
  env.root.classList.add('has-cursor');
  const q = (t: Element, p: string, duration: number) => gsap.quickTo(t, p, { duration, ease: 'power3.out' });
  const dx = q(dot, 'x', .08), dy = q(dot, 'y', .08), rx = q(ring, 'x', .4), ry = q(ring, 'y', .4);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const { clientX: x, clientY: y } = e, target = e.target as Element;
    dx(x); dy(y); rx(x); ry(y); box.classList.add('is-on');
    const link = target.closest?.('a, button'), media = !link && target.closest?.<HTMLElement>('[data-cursor]');
    box.classList.toggle('is-link', !!link); box.classList.toggle('has-word', !!media);
    if (media) word.textContent = media.dataset.cursor!;
    if (lean && scrollY < $('#hero').parentElement!.offsetHeight) lean(x / innerWidth * 2 - 1, y / innerHeight * 2 - 1);
  }, { passive: true });
  env.root.addEventListener('pointerleave', () => box.classList.remove('is-on'));

  $$('[data-magnetic]').forEach(b => {
    const x = q(b, 'x', .5), y = q(b, 'y', .5);
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .25); y((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
