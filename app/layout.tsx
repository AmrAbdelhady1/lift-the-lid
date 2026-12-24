import type { Metadata, Viewport } from 'next';
import { DM_Mono, Fraunces, Instrument_Sans, Tiro_Devanagari_Hindi } from 'next/font/google';
import './globals.css';

// Self-hosted by next/font. globals.css reads them through these four variables.
// Only the headline and body fonts are preloaded: the other two are for small text.
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['SOFT', 'WONK', 'opsz'], variable: '--font-fraunces' });
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument' });
const dmMono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], preload: false, variable: '--font-dm-mono' });
const tiro = Tiro_Devanagari_Hindi({ subsets: ['devanagari', 'latin'], weight: '400', preload: false, variable: '--font-tiro' });

export const metadata: Metadata = {
  title: 'Mr. Biriyaniwala | Hyderabadi dum biryani and charcoal tandoor, Adelaide',
  description: 'Hyderabadi dum biryani sealed under dough for ninety minutes, and a charcoal tandoor at 480°C. Opened at your table in Adelaide.'
};

export const viewport: Viewport = { themeColor: '#0a0706', viewportFit: 'cover' };

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // The script below adds "js loading" before first paint, so React must not fight over the class list.
    <html lang="en-AU" suppressHydrationWarning className={[fraunces.variable, instrument.variable, dmMono.variable, tiro.variable].join(' ')}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js','loading')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
