import type Lenis from 'lenis';
import type { ScrollTrigger } from 'gsap/ScrollTrigger';

// Handles for debugging and the browser tests.
declare global {
  interface Window { lenisRef?: Lenis; ScrollTrigger?: typeof ScrollTrigger }
}

export const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => [...el.querySelectorAll(s)] as T[];
export const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/** Resolves once the page's first paint is on screen, or after a second if the browser never reports one. */
export const firstPaint = () => new Promise<void>(res => {
  setTimeout(res, 1000);
  try {
    new PerformanceObserver((list, self) => {
      if (list.getEntriesByName('first-contentful-paint').length) { self.disconnect(); res(); }
    }).observe({ type: 'paint', buffered: true });
  } catch { res(); }
});

/** Resolves on the first `ok` event, rejects on a media error, and gives up quietly after `ms`. */
export const once = (el: EventTarget, ok: string, ms?: number) => new Promise<void>((res, rej) => {
  const t = ms ? setTimeout(res, ms) : 0;
  el.addEventListener(ok, () => { clearTimeout(t); res(); }, { once: true });
  el.addEventListener('error', () => { clearTimeout(t); rej(new Error('media error')); }, { once: true });
});

/** What this visitor's device and settings allow. Read in the browser only. */
export function makeEnv() {
  return {
    root: document.documentElement,
    REDUCED: matchMedia('(prefers-reduced-motion: reduce)').matches,
    SMALL: matchMedia('(max-width: 900px)'),
    FINE: matchMedia('(hover: hover) and (pointer: fine)').matches,
    lenis: null as Lenis | null,
    // next/font gives the fonts generated family names: canvas text and font loading need the real ones.
    font: (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || 'serif'
  };
}
export type Env = ReturnType<typeof makeEnv>;
