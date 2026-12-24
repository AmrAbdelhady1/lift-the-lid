'use client';

import { useEffect } from 'react';
import { startMotion } from '@/lib/motion';
import { firstPaint } from '@/lib/motion/env';

// One page, no client navigation: start once and never tear down.
// The flag also stops React's development double-run from starting it twice.
let started = false;

export function Motion() {
  useEffect(() => {
    if (started) return;
    started = true;
    // Pinning moves the hero in the page and the first clip is a big download: both wait until the loader is on screen.
    firstPaint().then(startMotion);
  }, []);
  return null;
}
