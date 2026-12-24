import { DISHES, SITE, price } from '@/lib/site';

/** 2. Hero: eight dishes, scrubbed by scroll. The clips, giant words and the
    index are added by lib/motion/hero.ts, which also fits them around the text. */
export function Hero() {
  const still = `/media/img/${DISHES[0].still}`;
  return (
    <section className="hero" id="hero" aria-label="Eight dishes from the kitchen">
      {/* React moves these into the head: the first dish's photo is what the loader opens onto, so ask for it first. */}
      <link rel="preload" as="image" href={still + '-m.webp'} media="(max-width: 900px)" fetchPriority="high" />
      <link rel="preload" as="image" href={still + '.webp'} media="(min-width: 900.02px)" fetchPriority="high" />

      <h1 className="sr">{SITE.name}, Hyderabadi dum biryani and charcoal tandoor in {SITE.city}</h1>

      <div className="hero__glow" aria-hidden="true" />

      <svg className="hero__arch" id="arch" viewBox="0 0 600 760" aria-hidden="true">
        <path d="M40 760V330C40 214 128 168 206 118 250 90 284 58 300 14c16 44 50 76 94 104 78 50 166 96 166 212v430" />
        <path d="M66 760V336C66 232 146 190 220 142c40-26 66-52 80-84 14 32 40 58 80 84 74 48 154 90 154 194v424" />
      </svg>

      <div className="hero__words" id="words" aria-hidden="true" />
      <div className="hero__stage" id="stage" aria-hidden="true">
        <div className="clip clip--first">
          {/* A plain file, not next/image: it is already the right size, and the optimizer would delay it. */}
          <picture>
            <source media="(max-width: 900px)" srcSet={still + '-m.webp'} />
            <img src={still + '.webp'} alt="" width={1600} height={900} fetchPriority="high" decoding="sync" />
          </picture>
        </div>
      </div>

      <div className="hero__copy" id="dishes">
        {DISHES.map(d => (
          <article key={d.clip} className="dish" data-clip={d.clip} data-box={d.box} data-fade={d.fade} data-still={d.still} data-word={d.word} data-accent={d.accent}>
            <p className="dish__cat">{d.cat} <span lang="hi">{d.hi}</span></p>
            <h2 className="dish__title"><span className="line"><span>{d.lead}</span></span> <span className="line"><em>{d.name}</em></span></h2>
            <p className="dish__text">{d.text}</p>
            <p className="dish__price">{price(d.price)}</p>
          </article>
        ))}
      </div>

      <nav className="hero__index" id="index" aria-label="Dishes" />

      <div className="badge" aria-hidden="true">
        <svg className="badge__ring" viewBox="0 0 200 200">
          <defs><path id="ringPath" d="M100 100m-80 0a80 80 0 1 1 160 0a80 80 0 1 1-160 0" /></defs>
          <text><textPath href="#ringPath" textLength="496" lengthAdjust="spacing">MR. BIRIYANIWALA ✦ HYDERABADI DUM BIRYANI ✦ ADELAIDE ✦</textPath></text>
        </svg>
        <svg className="badge__mark"><use href="#handi" /></svg>
      </div>

      <div className="hero__foot">
        <div className="strip" id="strip" role="group" aria-label="Jump to a dish" />
        <div className="hero__bar" aria-hidden="true"><i id="heroBar" /></div>
      </div>
    </section>
  );
}
