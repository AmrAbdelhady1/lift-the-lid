'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { RULES } from '@/lib/site';

/** 11. House rules: one at a time, with arrows, dots, arrow keys and swipes. */
export function Rules() {
  const [state, setState] = useState({ i: 0, dir: 1 });
  const quotes = useRef<(HTMLQuoteElement | null)[]>([]);
  const prev = useRef(0), x0 = useRef<number | null>(null);
  const go = (to: number, dir: number) => setState({ i: (to + RULES.length) % RULES.length, dir });

  // Slide the old quote out and the new one in, from the side you asked for.
  useEffect(() => {
    const from = quotes.current[prev.current], to = quotes.current[state.i], all = quotes.current.filter(Boolean) as HTMLElement[];
    prev.current = state.i;
    // Hand every quote back to the stylesheet, which shows only the one marked is-on.
    const settle = () => { gsap.set(all, { clearProps: 'all' }); };
    gsap.killTweensOf(all);   // quick clicks: drop fades still running, so only one quote ends up showing
    if (!from || !to || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { settle(); return; }
    gsap.set(all.filter(q => q !== from && q !== to), { clearProps: 'all' });
    // The old quote leaves from wherever it is now, which may be half faded already.
    gsap.to(from, { autoAlpha: 0, x: -50 * state.dir, duration: .45, ease: 'power2.in' });
    gsap.fromTo(to, { autoAlpha: 0, x: 60 * state.dir }, { autoAlpha: 1, x: 0, duration: .9, ease: 'expo.out', delay: .2, onComplete: settle });
  }, [state]);

  return (
    <section className="rules wrap" id="rules" aria-roledescription="carousel" aria-labelledby="rulesTitle"
      onKeyDown={e => { if (e.key === 'ArrowRight') go(state.i + 1, 1); if (e.key === 'ArrowLeft') go(state.i - 1, -1); }}>
      <h2 className="eyebrow" id="rulesTitle"><span>06</span> House rules</h2>
      <div className="rules__stack" id="rulesStack" aria-live="polite"
        onPointerDown={e => { x0.current = e.clientX; }}
        onPointerUp={e => {
          const dx = x0.current === null ? 0 : e.clientX - x0.current; x0.current = null;
          if (Math.abs(dx) > 50) go(state.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }}>
        {RULES.map(([a, b], i) => (
          <blockquote key={a} ref={el => { quotes.current[i] = el; }} className={i === state.i ? 'is-on' : undefined}
            aria-roledescription="slide" aria-label={`${i + 1} of ${RULES.length}`}>
            {a} <em>{b}</em>
          </blockquote>
        ))}
      </div>
      <div className="rules__nav">
        <button type="button" id="rulePrev" aria-label="Previous rule" data-magnetic onClick={() => go(state.i - 1, -1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <div className="rules__dots" id="ruleDots">
          {RULES.map((_, i) => (
            <button key={i} type="button" aria-label={`Rule ${i + 1}`} aria-current={i === state.i} onClick={() => go(i, Math.sign(i - state.i) || 1)} />
          ))}
        </div>
        <button type="button" id="ruleNext" aria-label="Next rule" data-magnetic onClick={() => go(state.i + 1, 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
    </section>
  );
}
