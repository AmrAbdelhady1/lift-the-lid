import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, type Env } from './env';

type Letter = { c: string; x: number; base: number; w: number };

/** 6. A canvas with the letters cut out over the film. The letters rise in, then the
    camera zooms through the stem of the first I until the screen is all film. */
export function buildLid(env: Env, still: boolean) {
  const sec = $('#lid'), cv = $<HTMLCanvasElement>('canvas', sec), ctx = cv.getContext('2d')!, film = $('.lid__film', sec), tint = $('.lid__tint', sec);
  const caption = $$('.lid__caption .line > span', sec);
  const family = env.font('--font-fraunces');
  const font = (s: number) => `700 ${s}px ${family}, Georgia, serif`;
  let W = 0, H = 0, d = 1, fs = 100, capH = 0, letters: Letter[] = [], ax = 0, ay = 0, S = 1, rise = still ? 1 : 0, zoom = 0, dirty = true;

  function measure() {
    W = sec.clientWidth; H = sec.clientHeight; d = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    const word = sec.dataset.word!, half = Math.ceil(word.length / 2), rows = W / H < .8 ? [word.slice(0, half), word.slice(half)] : [word];
    ctx.font = font(100);
    const track = -2, cap = ctx.measureText('I').actualBoundingBoxAscent, gap = 10;
    const widths = rows.map(r => [...r].reduce((a, c) => a + ctx.measureText(c).width + track, -track));
    fs = 100 * Math.min(W * .9 / Math.max(...widths), H * .62 / (rows.length * cap + (rows.length - 1) * gap));
    const k = fs / 100; capH = cap * k; ctx.font = font(fs);
    const total = rows.length * capH + (rows.length - 1) * gap * k;
    letters = [];
    rows.forEach((r, ri) => {
      let x = (W - widths[ri] * k) / 2; const base = (H - total) / 2 + capH + ri * (capH + gap * k);
      [...r].forEach(c => { const w = ctx.measureText(c).width; letters.push({ c, x, base, w }); x += w + track * k; });
    });
    const I = letters.find(l => l.c === 'I') || letters[0];
    ax = I.x + I.w / 2; ay = I.base - capH * .5;
    // how wide the stem is, so the zoom knows when the screen is all film
    const probe = document.createElement('canvas'), pc = probe.getContext('2d', { willReadFrequently: true })!; probe.width = 400; probe.height = 400;
    pc.font = font(300); pc.fillText(I.c, 50, 320);
    const row = pc.getImageData(0, 320 - pc.measureText(I.c).actualBoundingBoxAscent / 2 | 0, 400, 1).data;
    let stem = 0; for (let i = 3; i < row.length; i += 4) if (row[i] > 128) stem++;
    S = Math.max(W / (stem / 300 * fs), H / (capH * .62)) * 1.2;
    dirty = true;
  }
  function draw() {
    if (!dirty) return; dirty = false;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (zoom >= 1) { ctx.clearRect(0, 0, W, H); return; }
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#0a0706'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; ctx.font = font(fs);
    const e = zoom * zoom * (3 - 2 * zoom), s = Math.pow(S, zoom);
    ctx.translate(ax + (W / 2 - ax) * e, ay + (H / 2 - ay) * e); ctx.scale(s, s); ctx.translate(-ax, -ay);
    const n = letters.length;
    letters.forEach((l, i) => {
      const p = gsap.utils.clamp(0, 1, rise * (1 + n * .18) - i * .18), off = (1 - p) * (1 - p) * capH * 1.2;
      if (off <= .5) { ctx.fillText(l.c, l.x, l.base); return; }
      ctx.save(); ctx.beginPath(); ctx.rect(l.x - capH, l.base - capH * 1.4, l.w + capH * 2, capH * 1.6); ctx.clip();
      ctx.fillText(l.c, l.x, l.base + off); ctx.restore();
    });
  }
  function apply() {
    gsap.set(film, { scale: 1.75 - .75 * Math.min(1, zoom * 1.25) });
    gsap.set(tint, { opacity: gsap.utils.clamp(0, 1, 1 - (zoom - .25) / .5) });
    dirty = true; draw();
  }
  measure(); apply();
  addEventListener('resize', () => { measure(); apply(); });
  document.fonts.ready.then(() => { measure(); apply(); });
  if (still) { gsap.set(caption, { yPercent: 0 }); return; }

  gsap.set(caption, { yPercent: 112 });
  let shown = false;
  ScrollTrigger.create({ trigger: sec, start: 'top 80%', end: 'top 5%', scrub: true, onUpdate: s => { rise = s.progress; apply(); } });
  ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=230%', pin: true, scrub: true, anticipatePin: 1,
    onUpdate: s => {
      zoom = gsap.utils.clamp(0, 1, (s.progress - .1) / .65); apply();
      const want = s.progress > .8;
      if (want !== shown) { shown = want; gsap.to(caption, { yPercent: want ? 0 : 112, duration: want ? 1.1 : .5, ease: want ? 'expo.out' : 'power3.in', stagger: .08, overwrite: true }); }
    } });
}
