import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, wait, type Env } from './env';
import { scramble } from './films';
import { buildLid } from './lid';

/** Sections 3 to 13: everything that moves below the hero.
    Pauses between sections, so building them never holds up the page. The loader waits for it to finish. */
export async function buildPage(env: Env) {
  const { REDUCED, SMALL, FINE, lenis, root } = env;
  if (REDUCED) { root.classList.add('still'); buildLid(env, true); return; }

  // headlines rise in through their line masks
  $$('.title').forEach(t => {
    if (t.closest('.lid')) return;
    gsap.from($$('.line > span', t), { yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: t, start: 'top 88%', once: true } });
  });
  $$('[data-count]').forEach(b => {
    const n = { v: 0 }, end = +b.dataset.count!;
    b.textContent = '0';
    gsap.to(n, { v: end, duration: 2.2, ease: 'power3.out', onUpdate: () => { b.textContent = String(Math.round(n.v)); }, scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });

  await wait(0);
  /* ---- 3 marquee: drifts, and runs with the scroll, faster and leaning */
  {
    const live = { on: false };
    const rows = $$('.marquee__row').map((r, i) => ({ r, x: 0, dir: i ? 1 : -1, skew: 0, w: () => (r.firstElementChild as HTMLElement).offsetWidth }));
    ScrollTrigger.create({ trigger: '#marquee', start: 'top bottom', end: 'bottom top', onToggle: s => { live.on = s.isActive; } });
    gsap.ticker.add((_t, dt) => {
      if (!live.on) return;
      const v = lenis ? lenis.velocity : 0, sign = v < -.5 ? -1 : 1;
      rows.forEach(s => {
        const w = s.w(); s.x += s.dir * sign * (dt / 1000) * (55 + Math.min(1600, Math.abs(v) * 90));
        s.x = gsap.utils.wrap(-w, 0, s.x);
        s.skew += (gsap.utils.clamp(-10, 10, -v * .45) - s.skew) * .1;
        gsap.set(s.r, { x: s.x, skewX: s.skew });
      });
    });
  }

  /* ---- 4 the dum: words light up in reading order, films open between them */
  {
    const p = $('#manifesto'), items = $$(':scope > .w, :scope > .inlay', p);
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 72%', end: 'bottom 45%', scrub: true } });
    items.forEach((el, i) => {
      if (el.classList.contains('inlay')) tl.to(el, { clipPath: 'inset(0 0% round 99px)', duration: 4, ease: 'power2.out' }, Math.max(0, i - 2));
      else tl.to(el, { opacity: 1, duration: 1.5, ease: 'none' }, i);
    });
  }

  await wait(0);
  /* ---- 5 five steps: pinned, sideways */
  {
    const track = $('.steps__track'), far = () => Math.max(0, track.scrollWidth - innerWidth);
    const move = gsap.to(track, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: '#steps', start: 'top top', end: () => '+=' + far(), pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true } });
    $$('.step').forEach(s => gsap.fromTo($('.step__media > *', s), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: s, containerAnimation: move, start: 'left right', end: 'right left', scrub: true } }));
  }

  await wait(0);
  /* ---- 6 the word that opens onto the film */
  buildLid(env, false);

  await wait(0);
  /* ---- 7 spices: the counter follows the list */
  {
    const now = $('#spiceNow'), touch = !matchMedia('(hover: hover)').matches;
    $$('#spiceList li').forEach((li, i) => ScrollTrigger.create({ trigger: li, start: 'top 58%', end: 'bottom 58%', onToggle: s => {
      li.classList.toggle('is-on', s.isActive);
      if (s.isActive) now.textContent = String(i + 1).padStart(2, '0');
      if (touch) { const b = $('b', li); scramble(b, (s.isActive ? b.dataset.hi : b.dataset.en)!); }
    } }));
  }

  await wait(0);
  /* ---- 8 menu: a photo follows the cursor over the big rows */
  if (FINE) {
    const box = $('#thumb'), list = $('#signature'), rows = $$('.sig', list), imgs = $$<HTMLImageElement>('img', box);
    ScrollTrigger.create({ trigger: list, start: 'top bottom+=60%', once: true, onEnter: () => imgs.forEach(i => { i.src = i.dataset.src!; }) });
    const x = gsap.quickTo(box, 'x', { duration: .55, ease: 'power3.out' }), y = gsap.quickTo(box, 'y', { duration: .55, ease: 'power3.out' }), rot = gsap.quickTo(box, 'rotation', { duration: .8, ease: 'power3.out' });
    let lx = 0;
    list.addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); rot(gsap.utils.clamp(-9, 9, (e.clientX - lx) * .6)); lx = e.clientX; });
    list.addEventListener('pointerenter', e => { gsap.set(box, { x: e.clientX, y: e.clientY }); lx = e.clientX; gsap.to(box, { autoAlpha: 1, scale: 1, duration: .35, ease: 'power3.out' }); });
    list.addEventListener('pointerleave', () => { gsap.to(box, { autoAlpha: 0, scale: .85, duration: .3 }); });
    rows.forEach((r, i) => r.addEventListener('pointerenter', () => imgs.forEach((im, n) => im.classList.toggle('is-on', n === i))));
    gsap.set(box, { scale: .85 });
  }

  await wait(0);
  /* ---- 9 tandoor: sparks, and cards that lean to the cursor */
  {
    const cv = $<HTMLCanvasElement>('#sparks'), ctx = cv.getContext('2d')!, N = SMALL.matches ? 70 : 160;
    type Spark = { x: number; y: number; vx: number; vy: number; r: number; life: number; fade: number; wob: number };
    const P: Spark[] = [];
    let W = 0, H = 0, on = false;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const spawn = (p: Partial<Spark>, fresh?: boolean) => Object.assign(p, { x: Math.random() * W, y: fresh ? Math.random() * H : H + 10, vx: (Math.random() - .5) * 18, vy: -(28 + Math.random() * 70), r: .6 + Math.random() * 1.8, life: 1, fade: .08 + Math.random() * .22, wob: Math.random() * 6 }) as Spark;
    ScrollTrigger.create({ trigger: '#tandoor', start: 'top bottom', end: 'bottom top',
      onToggle: s => { on = s.isActive; if (on && !W) { size(); for (let i = 0; i < N; i++) P.push(spawn({}, true)); } },
      onRefresh: () => { if (W) size(); } });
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
  }

  await wait(0);
  /* ---- 10 pour: three words slide in from alternate sides */
  {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#pour', start: 'top top', end: 'bottom bottom', scrub: true } });
    tl.fromTo('.pour__film', { scale: 1.2 }, { scale: 1, ease: 'none', duration: 3 }, 0);
    $$('.pour__words > span').forEach((w, i) => tl.from(w, { xPercent: i % 2 ? 130 : -130, opacity: 0, ease: 'power3.out', duration: .8 }, i * .85));
    $$('.dishes figure').forEach((f, i) => gsap.from(f, { y: 80, opacity: 0, duration: 1.1, ease: 'expo.out', delay: i * .08, scrollTrigger: { trigger: '.dishes', start: 'top 85%', once: true } }));
  }

  await wait(0);
  /* ---- 13 footer: the wordmark rises from the middle out */
  gsap.from($$('#mark > span'), { yPercent: 105, ease: 'none', stagger: { each: .06, from: 'center' }, scrollTrigger: { trigger: '#mark', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  ScrollTrigger.sort();   // refresh in page order, whatever order they were made in
  // Fonts that arrive after the loader has gone can move things. Before that, the loader refreshes by itself.
  document.fonts.ready.then(() => { if (!root.classList.contains('loading')) ScrollTrigger.refresh(); });
}
