// Fetches the outside sources, trims them to what the cards show,
// and keeps the result in the edge cache. Used by /api/feeds and by the
// HTML injection on "/", so both always return the same shape.

const SOURCES = {
  status: 'https://status.cafe/users/lok.atom',
  blog: 'https://l3on.site/feed/',
  journal: 'https://journal.lok.computer/latest.json?n=5',
  listens: 'https://api.listenbrainz.org/1/user/lok/listens?count=4',
  playing: 'https://api.listenbrainz.org/1/user/lok/playing-now',
};

const CACHE_KEY = 'https://leonwong.xyz/__cache/feeds/v3';
const FRESH_MS = 5 * 60 * 1000; // after this, serve the cached copy and refresh in the background
const KEEP_S = 7 * 24 * 60 * 60; // how long the edge keeps a copy at all
const TIMEOUT_MS = 4000;
const SLOW_TIMEOUT_MS = 15000; // ListenBrainz often takes 5–30 s to answer
const COLD_WAIT_MS = 3000; // with nothing cached, the page waits at most this long; the rest arrives later
const UA = 'Mozilla/5.0 (compatible; leonwong.xyz-feeds/1.0)';

export async function getFeeds(ctx) {
  const cache = caches.default;
  const hit = await cache.match(CACHE_KEY);
  if (hit) {
    const data = await hit.json();
    if (Date.now() - data.fetchedAt > FRESH_MS) ctx.waitUntil(refresh(cache, data).done);
    return data;
  }
  // Nothing cached (first visit, or the edge dropped it): don't let a slow
  // source hold the page. Answer with whatever is in after COLD_WAIT_MS; the
  // rest keeps loading in the background and goes into the cache.
  const run = refresh(cache, null);
  ctx.waitUntil(run.done);
  return Promise.race([run.done, new Promise((r) => setTimeout(() => r({ ...run.data }), COLD_WAIT_MS))]);
}

// Each source fills its field as soon as it answers, so a partial answer is
// possible; `done` resolves once all have finished and the cache is written.
function refresh(cache, previous) {
  const data = { fetchedAt: Date.now(), status: null, blog: null, journal: null, music: null };
  const jobs = {
    status: () => load(SOURCES.status, 'text').then(parseStatus),
    blog: () => load(SOURCES.blog, 'text').then(parseBlog),
    journal: () => load(SOURCES.journal, 'json').then(parseJournal),
    music: () => loadMusic(previous?.music),
  };
  const done = Promise.all(
    Object.entries(jobs).map(([key, job]) =>
      job().then(
        (value) => (data[key] = value),
        // A source that fails keeps its last good value instead of emptying its card.
        () => (data[key] = previous?.[key] ?? null),
      ),
    ),
  ).then(async () => {
    await cache.put(
      CACHE_KEY,
      new Response(JSON.stringify(data), {
        headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${KEEP_S}` },
      }),
    );
    return data;
  });
  return { data, done };
}

async function load(url, as, timeout = TIMEOUT_MS) {
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return as === 'json' ? res.json() : res.text();
}

// --- parsers: every source becomes plain fields the cards can print ---

function parseStatus(xml) {
  const entry = entries(xml)[0];
  if (!entry) return null;
  const text = stripTags(decode(tag(entry, 'content')));
  const title = decode(tag(entry, 'title'));
  // status.cafe titles read "<user> <face> <text>"; the face is the emoji between.
  const face = title.replace(/^\S+\s*/, '').replace(text, '').trim();
  return { face, text, date: tag(entry, 'published'), url: link(entry) || 'https://status.cafe/users/lok' };
}

function parseBlog(xml) {
  return entries(xml)
    .slice(0, 4)
    .map((entry) => ({ title: decode(tag(entry, 'title')), date: tag(entry, 'published'), url: link(entry) }));
}

function parseJournal(json) {
  return {
    total: json.total,
    items: (json.items || []).slice(0, 3).map((item) => ({
      type: item.type,
      title: item.title,
      excerpt: item.text || item.description || '',
      thumb: item.thumb,
      date: item.datetime,
      url: `https://journal.lok.computer/#${item.id}`,
    })),
  };
}

// ListenBrainz: what's playing now (if anything) and the last few listens.
// Covers come from Cover Art Archive when MusicBrainz knows the release,
// otherwise from Spotify's oEmbed (most listens are scrobbled from Spotify).
async function loadMusic(previous) {
  const [recent, now] = await Promise.all([
    load(SOURCES.listens, 'json', SLOW_TIMEOUT_MS),
    load(SOURCES.playing, 'json', SLOW_TIMEOUT_MS).catch(() => null), // nice to have; the recent list is enough
  ]);
  const playing = now?.payload?.listens?.[0];
  const tracks = [
    ...(playing ? [toTrack(playing, true)] : []),
    ...(recent?.payload?.listens || []).map((l) => toTrack(l, false)),
  ]
    // the track playing now is usually also the newest listen
    .filter((t, i, all) => all.findIndex((u) => u.name === t.name && u.artist === t.artist) === i)
    .slice(0, 4);
  if (!tracks.length) throw new Error('no listens');

  // Reuse covers found last time, so Spotify is only asked about new tracks.
  const known = new Map((previous?.tracks || []).map((t) => [t.url, t.cover]));
  await Promise.all(
    tracks.map(async (t) => {
      t.cover ||= known.get(t.url) || (await spotifyCover(t.url));
    }),
  );
  return { user: 'lok', tracks };
}

function toTrack(listen, playing) {
  const m = listen.track_metadata || {};
  const caa = m.mbid_mapping;
  return {
    name: m.track_name || '',
    artist: m.artist_name || '',
    date: playing ? null : new Date(listen.listened_at * 1000).toISOString(),
    playing,
    url: m.additional_info?.origin_url || 'https://listenbrainz.org/user/lok/',
    cover:
      caa?.caa_release_mbid && caa?.caa_id
        ? `https://archive.org/download/mbid-${caa.caa_release_mbid}/mbid-${caa.caa_release_mbid}-${caa.caa_id}_thumb250.jpg`
        : '',
  };
}

async function spotifyCover(url) {
  if (!/^https:\/\/open\.spotify\.com\/track\//.test(url)) return '';
  try {
    const d = await load(`https://open.spotify.com/oembed?url=${encodeURIComponent(url)}`, 'json');
    return d?.thumbnail_url || '';
  } catch {
    return '';
  }
}

// --- tiny Atom helpers; the feeds are simple enough not to need an XML library ---

function entries(xml) {
  return [...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/g)].map((m) => m[0]);
}

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : '';
}

function link(xml) {
  const m = xml.match(/<link[^>]*rel="alternate"[^>]*>/) || xml.match(/<link[^>]*>/);
  const href = m && m[0].match(/href="([^"]+)"/);
  return href ? decode(href[1]) : '';
}

function decode(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function stripTags(s) {
  return s.replace(/<[^>]*>/g, '').trim();
}
