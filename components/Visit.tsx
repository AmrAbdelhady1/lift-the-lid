import { COUNTERS, SITE } from '@/lib/site';
import { Film, Line } from './Chrome';
import { Clock, Hours, OpenStatus, Year } from './Live';

/** 12. Visit: storefront film, counters, live local time, details and three big buttons. */
export function Visit() {
  return (
    <section className="visit" id="visit" aria-labelledby="visitTitle">
      <div className="visit__film" aria-hidden="true"><Film name="storefront" /></div>
      <div className="wrap">
        <p className="eyebrow"><span>07</span> Visit</p>
        <h2 className="title title--big" id="visitTitle"><Line>Come lift</Line> <Line>the <em>lid.</em></Line></h2>
        <dl className="counters">
          {COUNTERS.map(c => <div key={c.label}><dt>{c.label}</dt><dd><b data-count={c.value}>{c.value}</b>{c.unit}</dd></div>)}
        </dl>
        <div className="visit__info">
          <div className="visit__now">
            <p className="visit__clock"><Clock /></p>
            <p>in {SITE.city}</p>
            <OpenStatus />
          </div>
          <div>
            <h3>Find us</h3>
            <p>{SITE.address.lines.map((l, i) => <span key={l}>{i > 0 && <br />}{l}</span>)}</p>
            <p>
              <a className="under" href={SITE.phone.href}><span>{SITE.phone.label}</span></a><br />
              <a className="under" href={SITE.instagram.href} target="_blank" rel="noopener">{SITE.instagram.label}</a>
            </p>
          </div>
          <div><h3>Hours</h3><Hours /></div>
        </div>
        <div className="ctas">
          <a href={SITE.phone.href}><span>Call to order</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z" /></svg></a>
          <a href="#menu"><span>Read the menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14M5 12h14M5 19h9" /></svg></a>
          <a href={SITE.address.maps} target="_blank" rel="noopener"><span>Get directions</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z" /></svg></a>
        </div>
      </div>
    </section>
  );
}

/** 13. Footer: the wordmark rises letter by letter from the middle out. */
export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__top">
        <p className="foot__ask"><em>Ek plate aur?</em><span>One more plate? The answer is yes.</span></p>
        <a className="btn" href="#top" data-magnetic><span>Back to the first dish</span></a>
      </div>
      <p className="foot__mark" id="mark" role="img" aria-label="Biriyaniwala">
        {[...'BIRIYANIWALA'].map((c, i) => <span key={i} aria-hidden="true">{c}</span>)}
      </p>
      <div className="wrap foot__end"><p>© <Year /> {SITE.name}, {SITE.city}</p><p>Leftovers are a compliment.</p></div>
    </footer>
  );
}
