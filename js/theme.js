// The theme card. The choice is stored as "theme" (system | light | dark),
// the same key the old site used. <head> repeats applyTheme in one line so
// the right colors are there before the first paint.

export const THEMES = ['system', 'light', 'dark'];
const KEY = 'theme';
const media = matchMedia('(prefers-color-scheme: dark)');

function readTheme() {
  try {
    const t = localStorage.getItem(KEY);
    return THEMES.includes(t) ? t : 'system';
  } catch {
    return 'system';
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.scheme = theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
}

export function initTheme(cardEl) {
  let theme = readTheme();
  const show = () =>
    cardEl.querySelectorAll('button[data-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === theme)));

  cardEl.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-theme]');
    if (!button) return;
    theme = button.dataset.theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {}
    applyTheme(theme);
    show();
  });
  media.addEventListener('change', () => applyTheme(theme));

  applyTheme(theme);
  show();
}
