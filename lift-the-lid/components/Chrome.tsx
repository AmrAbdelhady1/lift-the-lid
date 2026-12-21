import { SITE } from '@/lib/site';
import { OpenStatus } from './Live';

const LINKS = [['#dum', 'The Dum'], ['#spices', 'Spices'], ['#menu', 'Menu'], ['#tandoor', 'Tandoor'], ['#visit', 'Visit']];

/** The handi mark, drawn once and reused with <use href="#handi">. */
export function HandiSymbol() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <symbol id="handi" viewBox="0 0 64 64">
        <circle cx="32" cy="9" r="3.6" />
        <path d="M12 27c2-9 10-14 20-14s18 5 20 14z" />
        <path d="M10.500 29.500h43a2.500 2.500 0 0 1 0 5h-43a2.500 2.500 0 0 1 0-5z" />
        <path d="M15 38h34c5 4.500 6.500 9 4.500 13.500C51.700 56 47 59 41.500 59h-19C17 59 12.300 56 10.500 51.500 8.500 47 10 42.500 15 38z" />
      </symbol>
    </svg>
  );
}

/** 0. Loader: the lid leaves with the top half, the pot with the bottom. */
export function Loader() {
  return (
    <div className="loader" id="loader">
      <div className="loader__half loader__half--top">
        <svg className="loader__steam" viewBox="0 0 120 90" aria-hidden="true">
          <path d="M30 88c-14-16 14-28 0-44s12-26 2-42" />
          <path d="M60 88c-14-18 14-30 0-46s12-26 2-40" />
          <path d="M90 88c-14-16 14-28 0-44s12-26 2-42" />
        </svg>
        <svg className="loader__lid" viewBox="0 0 220 74" aria-hidden="true">
          <circle cx="110" cy="10" r="8" />
          <path d="M36 72c6-34 36-52 74-52s68 18 74 52z" />
          <path className="loader__dent" d="M66 58c6-14 18-22 32-25M124 32c18 3 32 12 38 26" />
        </svg>
      </div>
      <div className="loader__half loader__half--bottom">
        <svg className="loader__pot" viewBox="0 0 220 122" aria-hidden="true">
          <path className="loader__dough" d="M28 2h164c9 0 9 14 0 14H28c-9 0-9-14 0-14z" />
          <path d="M44 22h132c26 18 32 40 22 62-9 20-30 34-54 34H76c-24 0-45-14-54-34-10-22-4-44 22-62z" />
          <path className="loader__dent" d="M40 52c-6 14-4 28 6 40M180 52c6 14 4 28-6 40" />
        </svg>
        <div className="loader__read">
          <p className="loader__msg" id="loaderMsg" role="status">Sealing the handi with dough</p>
          <div className="loader__bar" aria-hidden="true"><i id="loaderBar" /></div>
          <p className="loader__num" id="loaderNum" aria-hidden="true">000</p>
        </div>
      </div>
    </div>
  );
}

/** 1. Nav, and the full-screen menu it opens on smaller screens. */
export function Nav() {
  return (
    <>
      <a className="skip" href="#top">Skip to content</a>
      <header className="nav" id="nav">
        <a className="brand" href="#top" aria-label={`${SITE.name}, back to top`}>
          <svg className="brand__mark" aria-hidden="true"><use href="#handi" /></svg>
          <span className="brand__name">Mr.<b>Biriyaniwala</b></span>
        </a>
        <nav className="nav__links" aria-label="Main">
          {LINKS.map(([href, text]) => <a key={href} className="roll" href={href}><span data-text={text}>{text}</span></a>)}
        </nav>
        <div className="nav__side">
          <OpenStatus />
          <a className="btn" data-magnetic href={SITE.phone.href}><span>Call to order</span></a>
          <button className="burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="overlay"><i /><i /></button>
        </div>
      </header>
      <div className="overlay" id="overlay" inert>
        <nav className="overlay__links" aria-label="Menu">
          {LINKS.map(([href, text]) => <a key={href} href={href}>{text}</a>)}
        </nav>
        <div className="overlay__foot">
          <OpenStatus />
          <a href={SITE.phone.href}><span>{SITE.phone.label}</span></a>
        </div>
      </div>
    </>
  );
}

export function Grain() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="cursor" id="cursor" aria-hidden="true"><i className="cursor__dot" /><span className="cursor__ring"><b /></span></div>
    </>
  );
}

/** A headline line that rises through its own mask. */
export function Line({ children }: { children: React.ReactNode }) {
  return <span className="line"><span>{children}</span></span>;
}

/** A looping film. It loads when near the screen and plays while on it (see lib/motion/films.ts).
    small: use the 640px copy, for films shown small. */
export function Film({ name, small }: { name: string; small?: boolean }) {
  return <video data-film={name} data-small={small ? '' : undefined} muted loop playsInline preload="none" width={1280} height={720} aria-hidden="true" tabIndex={-1} />;
}
