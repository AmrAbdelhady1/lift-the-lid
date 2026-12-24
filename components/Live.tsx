'use client';

// Anything that depends on the time. It renders a neutral text on the server
// (the page is prerendered once at build time) and the real value in the browser.

import { useEffect, useState } from 'react';
import { SITE, hoursRows, openStatus } from '@/lib/site';

function useNow(every: number) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const t = setInterval(tick, every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}

export function OpenStatus() {
  const now = useNow(30000), s = now && openStatus(now);
  return (
    <span className={'pill' + (s?.open ? ' is-open' : '')}>
      <i aria-hidden="true" />
      <span>{s ? s.text : `Open daily from ${SITE.hours.Mon[0]?.[0] ?? ''}`}</span>
    </span>
  );
}

const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dayFmt = new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, weekday: 'short' });

/** The restaurant's own time, wherever the visitor is. */
export function Clock() {
  const now = useNow(10000);
  return <time id="clock">{now ? clockFmt.format(now) : '--:--'}</time>;
}

/** Opening hours, with today's row picked out. */
export function Hours() {
  const now = useNow(60000), today = now && dayFmt.format(now);
  return (
    <table className="hours" id="hours">
      <tbody>
        {hoursRows().map(r => (
          <tr key={r.label} className={today && r.days.includes(today as never) ? 'is-today' : undefined}>
            <th scope="row">{r.label}</th><td>{r.text}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Year() {
  const now = useNow(3600000);
  return <span>{now ? now.getFullYear() : ''}</span>;
}
