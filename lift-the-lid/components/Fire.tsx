import Image from 'next/image';
import { POUR_DISHES, TILTS } from '@/lib/site';
import { Film, Line } from './Chrome';

/** 9. Tandoor: embers, rising sparks, a heat counter and three cards that lean to the cursor. */
export function Tandoor() {
  return (
    <section className="tandoor" id="tandoor" aria-labelledby="tandoorTitle">
      <div className="tandoor__bg" aria-hidden="true"><Image src="/media/img/embers.webp" alt="" width={1600} height={900} sizes="100vw" /></div>
      <canvas className="tandoor__sparks" id="sparks" aria-hidden="true" />
      <div className="wrap">
        <p className="eyebrow"><span>05</span> From the tandoor</p>
        <div className="tandoor__head">
          <h2 className="title" id="tandoorTitle"><Line>Fire does</Line> <Line>the <em>talking.</em></Line></h2>
          <p className="tandoor__heat"><b data-count="480">480</b>°C</p>
        </div>
        <p className="tandoor__text">Live charcoal, clay walls, no dial. Our tandoor chef reads the heat with the back of his hand, which is why he also chooses the music.</p>
        <div className="tilts">
          {TILTS.map(t => (
            <article key={t.name} className="tilt" data-cursor="Fire"><Film name={t.film} small /><div><h3>{t.name}</h3><p>{t.text}</p></div></article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** 10. Pour: a sticky film behind three words, then a row of four dishes. */
export function Pour() {
  return (
    <>
      <section className="pour" id="pour" aria-label="Butter, ghee, patience">
        <div className="pour__stick">
          <div className="pour__film"><Film name="gravy-pour" /></div>
          <p className="pour__words"><span>Butter.</span> <span><em>Ghee.</em></span> <span>Patience.</span></p>
        </div>
      </section>
      <div className="dishes wrap">
        {POUR_DISHES.map(d => (
          <figure key={d.film} data-cursor="Taste"><div><Film name={d.film} small /></div><figcaption>{d.name}</figcaption></figure>
        ))}
      </div>
    </>
  );
}
