# Mr. Biriyaniwala

A restaurant website, in two versions that look and move the same:

| Folder | What it is |
| --- | --- |
| this folder (`index.html`, `css/`, `js/`, `media/`) | The static site. No build step. |
| [`lift-the-lid/`](lift-the-lid/) | The same site as a Next.js app, ready for Vercel. See its own README. |

The rest of this file is about the static site. `assets/`, `scripts/process.sh` and `docs/` serve both: after rebuilding media, copy `media/` into `lift-the-lid/public/media/`.

All thirteen parts of the page are built: loader, nav, the eight-dish hero, marquee, The Dum, five steps, the BIRIYANI zoom, spices, menu, tandoor, pour, house rules, visit and footer.

> All eight dishes, the five loops and the two photos are finished renders. The films were made from 640x360 GIFs, so they are a little soft on large screens. To sharpen one, put an MP4 with the same code in `assets/` and rebuild it: MP4s are used before GIFs.
>
> When you swap a dish, check `data-box` on its `<article>` in `index.html`. It says where the food sits in the clip, and the page uses it to keep the dish off the text.

## Run it

```
npx serve .
```

Open it through a server, not by double-clicking `index.html`: the hero loads its clips with `fetch`.

## Change the details

| What | Where |
| --- | --- |
| Phone, opening hours, time zone, address, map link, Instagram, currency | `SITE` at the top of `js/main.js` |
| The menu: tabs, dishes, prices, vegetarian marks, and which dishes get a big row with a photo | `MENU` at the top of `js/main.js` |
| Dish names, descriptions, prices, giant words, accent colours | the `<article class="dish">` blocks in `index.html` |
| Restaurant name | plain text in `index.html`: the `<title>`, description, `.brand`, the hidden `<h1>`, the ring badge, the BIRIYANI zoom (`data-word`) and the footer wordmark |
| Words on the page: The Dum, the steps, spices, house rules | plain text in `index.html`. Add or remove a house rule and the dots follow. |
| Colours and fonts | the custom properties at the top of `css/style.css` |

No name or logo appears in any image or video, so renaming never needs new renders.

The address (42 Saffron Lane), phone number and Instagram handle are placeholders. The phone number is from the range Australia keeps for fiction, so it rings nowhere. Replace all three before launch, and check the hero prices match `MENU`.

## Use your own renders

1. Install ffmpeg (with ffprobe) and make sure both are on your PATH. On Windows: `winget install --id Gyan.FFmpeg -e`, then restart the terminal.
2. Make the images and films from `docs/ASSET-PROMPTS.md`.
3. Put them in `assets/`, each name starting with its code: `F01-biryani.mp4`, `S01-handi.png`. Films can also be GIFs, which are smoothed to 30 frames a second. Each film is slowed to 0.8 speed, smoothed to 60 frames a second, built twice (1280 and 640 px wide) and made to loop: most play forward then back, and the pour, falling ingredients and steam dissolve their end into their start.
4. If your renders have a visible sparkle mark, run `scripts/process.sh measure`, look in `assets/measure/`, and set `MARK` and `MARK_WIDE` at the top of the script so the boxes cover it. Skip this if there is no mark.
5. Run `scripts/process.sh`, or one dish at a time with `scripts/process.sh F01 S01`. On Windows, use Git Bash.

The script skips anything without a source, so you can replace one dish at a time. Always build a dish's film and still together, or the picture jumps when the clip loads. `assets/` is for raw downloads: do not ship it.

The hero clips have a keyframe every two frames. That makes the files larger and the scrubbing instant. Do not raise `keyint`.

The section films are 60 frames a second on purpose. In Chrome on Windows a playing film at 30 frames a second or fewer can hold the whole page's scrolling to that rate. Keep them at 60 and play them at normal speed.
