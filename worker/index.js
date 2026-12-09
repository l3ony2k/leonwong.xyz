// Entry point. Static files are served by the assets layer without running
// this code; only "/" (see run_worker_first) and /api/* reach it.
import { getFeeds } from './feeds.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/feeds') {
      const data = await getFeeds(ctx);
      return new Response(JSON.stringify(data), {
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=60' },
      });
    }

    if (url.pathname === '/') return home(request, env, ctx);

    return env.ASSETS.fetch(request);
  },
};

// Serve index.html with the latest feeds written into <script id="feeds-data">,
// so the cards have their content on first paint. If the feeds fail, the page
// still goes out and the browser fetches /api/feeds itself.
async function home(request, env, ctx) {
  const [page, data] = await Promise.all([env.ASSETS.fetch(request), getFeeds(ctx).catch(() => null)]);
  if (!data || !page.ok) return page;

  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const out = new HTMLRewriter()
    .on('script#feeds-data', { element: (el) => el.setInnerContent(json, { html: true }) })
    .transform(page);

  const res = new Response(out.body, out);
  res.headers.set('cache-control', 'no-cache');
  res.headers.delete('etag'); // the body now differs from the stored file
  return res;
}
