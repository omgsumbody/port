# Tools for checking /home-lab

Run them from a scratch folder, not from here: they write their pictures and data where they are run
(`node C:/Users/harsh/port/.claude/home-lab-tools/look.mjs out.png 2 0.3,1`). The dev server must be up on port 3000.
On the page itself, only while developing: the key **H** hits the name, **M** the next item of the menu.

**Before measuring anything in real time, close every other window that shows the page.** One more copy running on the same
graphics chip doubles the longest frame (31 instead of 11 ms), and it looks like a fault of whatever was changed last.

## Looking
- `look.mjs out.png which t,t,… [crop] [scale] [columns] [zoom]` – one material on the name (0 foil, 1 puffer, 2 jelly, 3 soap, the order in `skin.ts`; the knit and the kintsugi are on hold).
- `pop.mjs out.png t,t,…` – the name breaking, whole screens; `WHICH=0` to `3` says which material.
- `pills.mjs out.png` – every material on every item of the menu. `… 0.05,0.1,0.3 1536x730 2 1.25 all` – the whole menu hit at once, at those moments.
- `states.mjs out.png t t …` – the name at those moments after its first hit; `where.mjs t t …` – the whole page then.
- `falls.mjs [0 to 8 …]` – what people see with reduced motion, without WebGL, with pictures missing, with the graphics lost.

## Measuring
- `cost.mjs [slow|fast]` – what the graphics chip needs a frame for each material and each break-up. On the Intel chip at 1536x730: materials 1.1 to 2.5 ms, break-ups 3.5 at most, the four pills 0.35 together; a frame is 6.9 ms at 144 Hz.
- `loop-gaps.mjs [slow|fast] [hits] [seconds between] [limit]` – the name hit again and again in real time, all the way round, with every frame that took too long.
- `menu-cost.mjs [slow|fast]` – the same for the menu, alone and together with the name.
- `first-show.mjs [slow|fast] [burst] [kinds]` – the longest gap the very first time each thing shows.
- `pops.mjs [WxH] [hits]` – all break-ups by hand: does anything go astray, does all of it lie still, is all of it gone in the end.
- `register.mjs` – how far the name is drawn from where the page thinks it is. `REAL=1 HEADED=1` uses the screen's own scaling.
- `js.mjs`, then `rooms.mjs`, then `sim.mjs <size 0-7> <minutes> [seed] [push]` – lets the cube drift for hours: overlaps, getting stuck, how often the name is hit. Run several at once.
- `order.mjs slow idle,hit,hit` – gaps around chosen events.

`page.mjs` opens the real page frozen, `untilHit()` and `step(seconds)` move it on by hand; `chrome.mjs` starts the hidden Chrome. `film.mjs` and `encode-film.mjs` make videos (Harsha doesn't want any).

A canvas that has stopped drawing takes the hidden Chrome 50 to 280 ms to get going again, which is why the page's canvases go on drawing nothing every third frame at rest.

## Where the pictures come from
`../name-lettering/source/<material>/make.mjs` writes each material's picture, and with `--install` puts it on the page (`public/home-cube`); 5 to 15 seconds each, the foil a minute and a half. Run them from a scratch folder as well.

| What | How |
|---|---|
| the name | `node puffer/make.mjs --install`, the same for `knit`, `jelly`, `kintsugi`, `soap`, `foil` |
| the menu's pills | the same with `SHAPE=pills` in front; for soap and foil it is `pills.mjs` instead of `make.mjs` |
| the case study blocks, standing still | `../home-lab-tools/blocks-still.mjs --install`, after any change to how they look (`blocks.ts`, `roll.ts`) |
| what the gloss of the cube mirrors | `../home-lab-tools/light.mjs --install`, after any change to the room written down in there (makes `light.bin`) |
| what falls | `scraps/make.mjs`, `feathers`, `jelly/lumps.mjs`; `kintsugi/make.mjs` cuts its shards as well; `pen` traces the writing for the yarn |

The pills' widths are fixed in `shared/shape.mjs` and `src/components/home-cube/pills.ts`, for the words in the menu now. The page stretches the straight middle a little if they differ; for other words change both and run the pills again.

Since 2026-12-23 the site's page loader (`src/components/PageLoader.tsx`) plays over /home-lab on a hard load. `page.mjs` hides it. A script that uses `chrome.mjs` directly has to wait until the element with `z-[9999]` is gone (about 4 to 5 s) before it hovers or takes a picture.
