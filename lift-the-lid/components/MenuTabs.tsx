'use client';

import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MENU, price } from '@/lib/site';

/** The full menu: one tab per group. Arrow keys, Home and End move between tabs. */
export function MenuTabs() {
  const [tab, setTab] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    // The card changes height: everything pinned below it needs new positions.
    if (ScrollTrigger.getAll().length) ScrollTrigger.refresh();
  }, [tab]);

  const pick = (i: number, focus = false) => {
    const n = (i + MENU.length) % MENU.length;
    moved.current = true; setTab(n);
    if (focus) tabs.current[n]?.focus();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const to = ({ ArrowRight: tab + 1, ArrowLeft: tab - 1, Home: 0, End: MENU.length - 1 } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault(); pick(to, true);
  };

  return (
    <>
      <div className="card__tabs" id="tabs" role="tablist" aria-label="Full menu" onKeyDown={onKey}>
        {MENU.map((g, i) => (
          <button key={g.tab} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`tab${i}`} aria-controls={`panel${i}`}
            aria-selected={i === tab} tabIndex={i === tab ? 0 : -1} onClick={() => pick(i)}>{g.tab}</button>
        ))}
      </div>
      <div id="panels">
        {MENU.map((g, i) => (
          <div key={g.tab} className="panel" role="tabpanel" id={`panel${i}`} aria-labelledby={`tab${i}`} tabIndex={0} hidden={i !== tab}>
            {g.items.map(it => (
              <div key={it.name} className="item">
                <h3>{it.name}{it.veg && <i className="veg" role="img" aria-label="Vegetarian" />}</h3>
                <b>{price(it.price)}</b>
                <p>{it.text}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
