import { Grain, HandiSymbol, Loader, Nav } from '@/components/Chrome';
import { Hero } from '@/components/Hero';
import { Dum, Lid, Marquee, Spices, Steps } from '@/components/Story';
import { Menu } from '@/components/Menu';
import { Pour, Tandoor } from '@/components/Fire';
import { Rules } from '@/components/Rules';
import { Footer, Visit } from '@/components/Visit';
import { Motion } from '@/components/Motion';

export default function Home() {
  return (
    <>
      <HandiSymbol />
      <Loader />
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Dum />
        <Steps />
        <Lid />
        <Spices />
        <Menu />
        <Tandoor />
        <Pour />
        <Rules />
        <Visit />
      </main>
      <Footer />
      <Grain />
      {/* Scroll, the hero, every animation and the films: lib/motion */}
      <Motion />
    </>
  );
}
