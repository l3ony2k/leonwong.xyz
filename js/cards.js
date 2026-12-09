// Turns config + feed data into card markup. Every card goes through card(),
// so the frame, header and body look the same everywhere.
import { THEMES } from './theme.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const href = (u) => (/^(https?:|mailto:)/.test(u || '') ? esc(u) : '#');
const out = (url, text, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${href(url)}">${text}</a>`;

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function shortDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.getFullYear() === new Date().getFullYear() ? `${MONTHS[d.getMonth()]} ${d.getDate()}` : String(d.getFullYear());
}

// "now", "12m", "3h", "2d": how long ago a track was played.
function ago(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (!(s >= 0)) return '';
  if (s < 60) return 'now';
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

function card({ id, kind = id, title = '', meta = '', body, cls = '' }) {
  const head = title
    ? `<header class="card-hd"><h2>${title}</h2><span class="card-meta" data-slot="meta">${meta}</span></header>`
    : '';
  return `<section class="card${cls ? ` ${cls}` : ''}" data-id="${id}" data-kind="${kind}">${head}<div class="card-body" data-slot="body">${body}</div></section>`;
}

// One handle in the Elsewhere directory: a header row, then its links in
// columns of DIR_ROWS, filled top to bottom like a phone book.
const DIR_ROWS = 6;
function dirGroup(g) {
  const cols = Math.ceil(g.links.length / DIR_ROWS);
  const rows = g.links.map((l) => `<li>${out(l.url, `<span>${esc(l.text)}</span><span class="dir-go" aria-hidden="true">↗</span>`)}</li>`).join('');
  return `<section class="dir-group" style="--cols:${cols};--rows:${DIR_ROWS};flex-grow:${cols}">
    <h3><span>${esc(g.handle)}</span><span class="dir-n">${g.links.length}</span></h3>
    <ul>${rows}</ul>
  </section>`;
}

// --- live cards: body and meta come from the feeds, and are re-rendered when they refresh ---
// feeds === null means "not loaded yet"; a null field means that source failed.

const waiting = (feeds) => `<p class="muted">${feeds ? "couldn't load right now" : 'loading…'}</p>`;

const JOURNAL_TAG = { text: 'txt', link: 'lnk', image: 'img' };

export const LIVE = {
  status: (feeds) => {
    const s = feeds?.status;
    if (!s) return { meta: '', body: waiting(feeds) };
    const face = s.face ? `<span class="status-face">${esc(s.face)}</span> ` : '';
    return { meta: shortDate(s.date), body: `<p class="status-text">${face}${esc(s.text)}</p>` };
  },

  writing: (feeds) => {
    const posts = feeds?.blog;
    if (!posts?.length) return { body: waiting(feeds) };
    const rows = posts
      .map((p) => `<li>${out(p.url, `<span class="muted date">${shortDate(p.date)}</span><span>${esc(p.title)}</span>`)}</li>`)
      .join('');
    return { body: `<ul class="rows">${rows}</ul>` };
  },

  music: (feeds) => {
    const tracks = feeds?.music?.tracks;
    if (!tracks?.length) return { meta: '', body: waiting(feeds) };
    const [latest, ...rest] = tracks;
    const cover = (t, cls) =>
      t.cover
        ? `<img class="${cls}" src="${href(t.cover)}" alt="" loading="lazy" draggable="false">`
        : `<span class="${cls}" aria-hidden="true"></span>`;
    const when = (t) => (t.playing ? 'now' : ago(t.date));
    const more = rest
      .slice(0, 3)
      .map((t) => `<li>${out(t.url, `<span class="muted date">${when(t)}</span><span>${esc(t.name)} <span class="muted">${esc(t.artist)}</span></span>`)}</li>`)
      .join('');
    return {
      meta: latest.playing ? '<span class="playing">playing</span>' : ago(latest.date),
      body:
        out(latest.url, `${cover(latest, 'cover')}<span class="music-text"><strong class="one-line">${esc(latest.name)}</strong><span class="one-line muted">${esc(latest.artist)}</span><span class="one-line muted small">${latest.playing ? 'listening now' : `${ago(latest.date)} ago`}</span></span>`, 'music-latest') +
        (more ? `<ul class="rows music-more">${more}</ul>` : ''),
    };
  },

  journal: (feeds) => {
    const j = feeds?.journal;
    if (!j?.items?.length) return { meta: '', body: waiting(feeds) };
    const [latest, ...rest] = j.items;
    const title = esc(latest.title || JOURNAL_TAG[latest.type] || latest.type);
    const thumb = latest.thumb ? `<img class="thumb" src="${href(latest.thumb)}" alt="" loading="lazy" draggable="false">` : '';
    const excerpt = latest.excerpt ? `<span class="clamp">${esc(latest.excerpt)}</span>` : '';
    const more = rest
      .slice(0, 2)
      .map((i) => {
        const tag = JOURNAL_TAG[i.type] || esc(String(i.type).slice(0, 3));
        return `<li>${out(i.url, `<span class="muted date">${tag}</span><span class="ellipsis">${esc(i.title || i.excerpt)}</span>`)}</li>`;
      })
      .join('');
    return {
      meta: esc(j.total ?? ''),
      body:
        out(latest.url, `<span class="journal-title"><span>${title}</span><span class="muted">${shortDate(latest.date)}</span></span>${thumb}${excerpt}`, 'journal-latest') +
        (more ? `<ul class="rows journal-more">${more}</ul>` : ''),
    };
  },
};

// --- all cards, in reading order (the phone column shows them in this order) ---

export function renderCards(site, feeds) {
  const live = (id, title, extra = {}) => card({ id, title, ...LIVE[id](feeds), ...extra });

  return [
    card({ id: 'name', cls: 'card--name', body: `<h1>${esc(site.domain)}</h1>` }),

    card({
      id: 'theme',
      cls: 'card--theme',
      body: `<div class="seg" role="group" aria-label="Theme">${THEMES.map(
        (t) => `<button type="button" data-theme="${t}" aria-pressed="false">${t}</button>`,
      ).join('')}</div>`,
    }),

    card({
      id: 'quote',
      cls: 'card--quote',
      body: `<blockquote>“${esc(site.quote.text)}”</blockquote>
        <p class="muted small">${esc(site.quote.author)} · ${out(site.quote.source, 'why ↗', 'muted')}</p>`,
    }),

    live('status', out(site.pages.status, 'status.cafe ↗')),

    live('music', out(site.pages.music, 'listenbrainz ↗'), { cls: 'card--music' }),

    card({
      id: 'about',
      title: 'About',
      meta: '<span class="tinylytics_hits">0</span> views',
      body: `${site.about.map((p) => `<p>${esc(p)}</p>`).join('')}
        <p><button type="button" class="btn tinylytics_kudos">👋</button></p>`,
    }),

    ...site.projects.map((p) =>
      card({
        id: p.id,
        kind: 'project',
        cls: 'card--project',
        title: out(p.url, esc(p.title)),
        meta: out(p.repo, 'repo ↗', 'muted'),
        body: `<img class="shot" src="${esc(p.image)}" alt="${esc(p.title)} screenshot" width="640" height="400" draggable="false">
          <p class="muted small">${esc(p.description)}</p>`,
      }),
    ),

    live('writing', 'Writing', { meta: out(site.pages.blog, 'l3on.site ↗', 'muted') }),

    live('journal', out(site.pages.journal, 'journal ↗'), { cls: 'card--journal' }),

    card({
      id: 'elsewhere',
      title: 'Elsewhere',
      meta: String(site.elsewhere.reduce((n, g) => n + g.links.length, 0)),
      cls: 'card--elsewhere',
      body: `<div class="dir">${site.elsewhere.map(dirGroup).join('')}</div>`,
    }),

    card({
      id: 'letter',
      cls: 'card--letter',
      title: 'Write me a letter',
      body: `<div class="seg seg--links">
        <a href="${href(site.letter.letterbird)}">letterbird ↗</a>
        <a href="#" data-mail="${esc(site.letter.email.join(' '))}">email ↗</a>
      </div>`,
    }),
  ].join('');
}

// Re-render only the live cards, keeping every card element (and its position) in place.
export function updateLiveCards(root, feeds) {
  for (const id of Object.keys(LIVE)) {
    const el = root.querySelector(`.card[data-id="${id}"]`);
    if (!el) continue;
    const { meta, body } = LIVE[id](feeds);
    if (meta !== undefined) {
      const slot = el.querySelector('[data-slot="meta"]');
      if (slot) slot.innerHTML = meta;
    }
    el.querySelector('[data-slot="body"]').innerHTML = body;
  }
}
