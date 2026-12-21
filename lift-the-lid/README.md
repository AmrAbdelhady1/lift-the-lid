# Lift the Lid

The Mr. Biriyaniwala restaurant site as a Next.js app. It is the static site in the folder above, rebuilt with
React components and the same scroll-scrubbed hero, GSAP animations, Lenis smooth scroll and films.

## Run it

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build: the page is prerendered as static HTML
npm start
```

## Where things live

| What | Where |
| --- | --- |
| Phone, hours, time zone, address, map link, Instagram, currency | `SITE` in `lib/site.ts` |
| The eight hero dishes: words, colours, prices, and where the food sits in each clip | `DISHES` in `lib/site.ts` |
| The menu, vegetarian marks, and which dishes get a big row with a photo | `MENU` in `lib/site.ts` |
| The Dum, five steps, spices, house rules, counters | the other lists in `lib/site.ts` |
| Markup for each section | `components/` |
| Everything that moves: hero, scroll scenes, sparks, cursor, loader, films | `lib/motion/` |
| Styles | `app/globals.css` |
| Clips, films, posters and stills | `public/media/` |

The address, phone number and Instagram handle are placeholders. The phone number is from the range Australia
keeps for fiction, so it rings nowhere. Replace all three before launch, and keep the hero prices in step with `MENU`.

Anything that depends on the time (open now, the clock, today's hours, the year) renders in the browser, because the
page is prerendered once at build time.

## Media

The files in `public/media/` come from `scripts/process.sh` in the folder above. After rebuilding, copy `media/` over
`public/media/`. Keep two things:

- The hero clips have a keyframe every two frames, so scrubbing is instant. Do not re-encode them with longer gaps.
- The section films are 60 frames a second. In Chrome on Windows a playing film at 30 frames a second or fewer can hold
  the whole page's scrolling to that rate.

## Deploy

On Vercel, import the repository and set **Root Directory** to `lift-the-lid`. Everything else is detected.
