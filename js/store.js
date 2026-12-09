// Remembers where a visitor left the cards: one entry per layout,
// { cardId: [column, row, z] }. Bump the version if layouts change shape.

const PREFIX = 'leonwong.desk.v1.';

export const store = {
  load(layoutId) {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + layoutId)) || {};
    } catch {
      return {};
    }
  },
  save(layoutId, cells) {
    try {
      localStorage.setItem(PREFIX + layoutId, JSON.stringify(cells));
    } catch {}
  },
};
