import Image from 'next/image';
import { MANIFESTO, MARQUEE, SPICES, STEPS } from '@/lib/site';
import { Film, Line } from './Chrome';

/** 3. Marquee: two rows. Each row holds its words twice so it can loop. */
export function Marquee() {
  return (
    <div className="marquee" id="marquee" aria-hidden="true">
      {MARQUEE.map((row, r) => {
        const words = row.flatMap((w, i) => [
          typeof w === 'string' ? w : <span key={i} lang="hi">{w.hi}</span>, ' ', <i key={'s' + i}>✦</i>, ' '
        ]);
        return (
          <div key={r} className={'marquee__row' + (r ? ' marquee__row--2' : '')}>
            <p>{words}</p><p>{words}</p>
          </div>
        );
      })}
    </div>
  );
}

/** 4. The Dum: each word lights up as it is read; {film} opens a small film between them. */
export function Dum() {
  const parts = MANIFESTO.split(/(\{[\w-]+\})/).flatMap((chunk, c) => {
    const film = chunk.match(/^\{([\w-]+)\}$/);
    if (film) return [<span key={c} className="inlay"><Film name={film[1]} small /></span>];
    return chunk.split(/(\s+)/).filter(Boolean).map((w, i) => (/^\s+$/.test(w) ? w : <span key={`${c}-${i}`} className="w">{w}</span>));
  });
  return (
    <section className="dum wrap" id="dum" aria-labelledby="dumTitle">
      <h2 className="eyebrow" id="dumTitle"><span>01</span> The Dum</h2>
      <p className="dum__text" id="manifesto">{parts}</p>
    </section>
  );
}

/** 5. Five steps, pinned and scrolled sideways. */
export function Steps() {
  return (
    <section className="steps" id="steps" aria-labelledby="stepsTitle">
      <div className="steps__track">
        <header className="steps__intro">
          <p className="eyebrow"><span>02</span> Five steps · One lid</p>
          <h2 className="title" id="stepsTitle"><Line>Ninety minutes</Line> <Line>you will <em>never</em></Line> <Line>see us skip.</Line></h2>
        </header>
        {STEPS.map((s, i) => (
          <article key={s.name} className={'step' + (i % 2 ? ' step--low' : '')}>
            <div className="step__media" data-cursor={s.cursor}>
              {s.film ? <Film name={s.film} small /> : <Image src={`/media/img/${s.image}.webp`} alt="" width={1600} height={900} sizes="(max-width: 900px) 72vw, 30vw" />}
            </div>
            <div className="step__copy"><h3>{s.name} <span lang="hi">{s.hi}</span></h3><p>{s.text}</p><b>{s.time}</b></div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** 6. The word opens onto the film. data-word is cut out of a canvas; the zoom goes through its first I. */
export function Lid() {
  return (
    <section className="lid" id="lid" data-word="BIRIYANI" aria-label="Biriyani, opened at the table">
      <div className="lid__film"><Film name="biryani" /></div>
      <div className="lid__tint" aria-hidden="true" />
      <canvas className="lid__mask" aria-hidden="true" />
      <p className="lid__caption title"><Line>Opened at the table.</Line> <Line><em>Never before.</em></Line></p>
    </section>
  );
}

/** 7. Spices. Each name turns into its Hindi name on hover. */
export function Spices() {
  return (
    <section className="spices" id="spices" aria-labelledby="spicesTitle">
      <div className="spices__film" data-cursor="Look">
        <Film name="spices" />
        <p className="spices__count" aria-hidden="true"><b id="spiceNow">01</b>/<span id="spiceAll">{String(SPICES.length).padStart(2, '0')}</span></p>
      </div>
      <div className="spices__side">
        <p className="eyebrow"><span>03</span> In the handi</p>
        <h2 className="title" id="spicesTitle"><Line>Eleven spices.</Line> <Line><em>Toasted</em> every</Line> <Line>morning.</Line></h2>
        <ul className="spices__list" id="spiceList">
          {SPICES.map(([en, hi, note]) => (
            <li key={en}>
              <span className="sr">{en}, <span lang="hi">{hi}</span></span>
              <b data-en={en} data-hi={hi} aria-hidden="true">{en}</b>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
