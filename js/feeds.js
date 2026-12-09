// Feed data on the page: first from <script id="feeds-data"> (written in by
// the Worker), then kept fresh from /api/feeds while the page stays open.

const REFRESH_MS = 5 * 60 * 1000;
const RETRY_MS = 20 * 1000; // a source missing from the page is usually still loading on the server
const SOURCES = ['status', 'blog', 'journal', 'music'];
const complete = (d) => Boolean(d) && SOURCES.every((k) => d[k]);

export function readInjected() {
  try {
    const text = document.getElementById('feeds-data')?.textContent.trim();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

async function fetchFeeds() {
  const res = await fetch('/api/feeds');
  if (!res.ok) throw new Error(`/api/feeds answered ${res.status}`);
  return res.json();
}

// Calls onData with fresh feeds: right away if nothing was injected, about
// 20 s later if a source was missing, then at most every five minutes while
// the tab is visible.
export function keepFresh(initial, onData) {
  let checkedAt = initial ? Date.now() : 0;
  const due = () => (complete(initial) ? REFRESH_MS : RETRY_MS);
  let busy = false;

  const check = async () => {
    if (busy || document.hidden || Date.now() - checkedAt < due()) return;
    busy = true;
    try {
      const data = await fetchFeeds();
      checkedAt = Date.now();
      if (data.fetchedAt !== initial?.fetchedAt) {
        initial = data;
        onData(data);
      }
    } catch {
      checkedAt = Date.now();
      if (!initial) onData({}); // show "couldn't load" instead of "loading…" forever
    } finally {
      busy = false;
    }
  };

  check();
  setInterval(check, 10 * 1000);
  document.addEventListener('visibilitychange', check);
}
