import { $$, type Env } from './env';

/** Films load when they come near the screen, play while on it, and pause when they leave.
    data-small: the 640px copy, for films shown small. The films are 60 frames a second on
    purpose: in Chrome on Windows a slower playing film can hold the page's scrolling to its rate. */
export function films(env: Env) {
  const all = $$<HTMLVideoElement>('video[data-film]');
  all.forEach(v => { v.muted = true; v.setAttribute('muted', ''); });
  const fill = (v: HTMLVideoElement) => {
    if (v.src) return;
    v.poster = `/media/v/${v.dataset.film}.jpg`;
    v.src = `/media/v/${v.dataset.film}${'small' in v.dataset ? '-s' : ''}.mp4`;
    load.unobserve(v);
  };
  const load = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    if (isIntersecting) fill(target as HTMLVideoElement);
  }), { rootMargin: '60% 0px' });
  const play = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    const v = target as HTMLVideoElement;
    // After a jump this can run before `load` does, and setting src later would cancel the play for good.
    if (isIntersecting) { fill(v); v.play().catch(() => {}); } else v.pause();
  }));
  all.forEach(v => { load.observe(v); if (!env.REDUCED) play.observe(v); });
}

const turns = new WeakMap<HTMLElement, number>();

/** Swap text for other text one letter at a time, through random letters from both. */
export function scramble(el: HTMLElement, to: string) {
  const seg = (s: string) => [...new Intl.Segmenter('hi').segment(s)].map(x => x.segment);
  const want = seg(to), pool = [...seg(el.dataset.en ?? ''), ...seg(el.dataset.hi ?? '')].filter(c => c.trim());
  const id = (turns.get(el) ?? 0) + 1, steps = 16;
  turns.set(el, id);
  let n = 0;
  (function frame() {
    if (turns.get(el) !== id) return;
    n++;
    el.textContent = want.map((c, i) => (c === ' ' || n > steps * (i + 1) / want.length) ? c : pool[Math.random() * pool.length | 0]).join('');
    if (n < steps) requestAnimationFrame(frame); else el.textContent = to;
  })();
}

/** Spice names turn into their Hindi names under the cursor. */
export function spiceHover() {
  if (!matchMedia('(hover: hover)').matches) return;
  $$('#spiceList b').forEach(b => {
    b.parentElement!.addEventListener('pointerenter', () => scramble(b, b.dataset.hi!));
    b.parentElement!.addEventListener('pointerleave', () => scramble(b, b.dataset.en!));
  });
}
