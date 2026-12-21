'use client';

import { useEffect } from 'react';
import { startMotion } from '@/lib/motion';

// One page, no client navigation: start once and never tear down.
// The flag also stops React's development double-run from starting it twice.
let started = false;

export function Motion() {
  useEffect(() => {
    if (started) return;
    started = true;
    startMotion();
  }, []);
  return null;
}
