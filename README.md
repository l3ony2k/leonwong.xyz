# leonwong.xyz

Personal site: a desk of cards on a 20px dot grid. On wide screens the cards
can be dragged and snap to the dots; on phones they stack in one column.

## Layout of the code

- `index.html` – the page shell (backdrop video, empty `#desk`).
- `css/` – `tokens` (colors, grid), `base`, `card` (every card, on the grid), `desk` (free vs column).
- `js/config.js` – content: projects, links, letter options.
- `js/layouts.js` – where each card sits, per screen size, in grid cells.
- `js/cards.js` – turns config and feed data into cards.
- `js/desk.js`, `js/drag.js`, `js/store.js` – placing, dragging, remembering positions.
- `worker/` – the Worker: fetches status.cafe, l3on.site, journal and ListenBrainz,
  caches them at the edge, writes them into the home page and serves `/api/feeds`.

## Run and deploy

- Local: `npx wrangler dev`
- Deploy: push to `main`. Cloudflare Workers Builds runs `npx wrangler deploy`
  for the `leonwong-xyz` Worker, which serves leonwong.xyz.
