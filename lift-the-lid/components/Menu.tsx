import Image from 'next/image';
import { MENU, price } from '@/lib/site';
import { Line } from './Chrome';
import { MenuTabs } from './MenuTabs';

export const Veg = ({ on }: { on?: boolean }) => (on ? <i className="veg" role="img" aria-label="Vegetarian" /> : null);

/** 8. Menu: the dishes with a photo as eight big rows, then the full menu in tabs. */
export function Menu() {
  const stars = MENU.flatMap(g => g.items).filter(i => i.still);
  return (
    <>
      <section className="menu wrap" id="menu" aria-labelledby="menuTitle">
        <p className="eyebrow"><span>04</span> The Menu</p>
        <h2 className="title" id="menuTitle"><Line>Made for the</Line> <Line><em>whole</em> table.</Line></h2>
        <ul className="signature" id="signature">
          {stars.map((it, i) => (
            <li key={it.name} className="sig" data-still={it.still}>
              <span className="sig__no">{String(i + 1).padStart(2, '0')}</span>
              <h3>{it.name}<Veg on={it.veg} /></h3>
              <p>{it.text}</p>
              <b className="sig__price">{price(it.price)}</b>
              {/* shown on touch screens, where there is no cursor to follow */}
              <Image className="sig__img" src={`/media/img/${it.still}.webp`} alt="" width={1600} height={900} sizes="90vw" />
            </li>
          ))}
        </ul>
        <div className="card" id="card">
          <MenuTabs />
          <p className="card__note"><i className="veg" aria-hidden="true" /> Vegetarian. Tell us about allergies and we will tell you the truth.</p>
        </div>
      </section>
      {/* The photo that follows the cursor over the big rows. Sources are set when the list comes near. */}
      <div className="thumb" id="thumb" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain img: its src is set late, by hand */}
        {stars.map(it => <img key={it.name} alt="" width={1600} height={900} data-src={`/media/img/${it.still}.webp`} />)}
      </div>
    </>
  );
}
