// Places the cards. Picks a layout for the current width, centers it, rounds
// every card's height up to whole grid cells, and remembers where cards were
// dropped. Knows nothing about pointers: drag.js calls the methods it returns.
import { LAYOUTS, WIDTH } from './layouts.js';

export function createDesk(el, store) {
  const ghost = document.createElement('div');
  ghost.className = 'desk-ghost';
  ghost.hidden = true;
  ghost.innerHTML = '<span></span>';
  el.prepend(ghost); // before the cards, so the dragged card (same z) paints over it

  let layout = null;
  let saved = {}; // this layout's remembered cells: { id: [col, row, z] }
  let origin = [0, 0]; // where cell [0, 0] sits, in px
  let topZ = 0;

  const cell = () => parseFloat(getComputedStyle(el).getPropertyValue('--grid')) || 20;
  const cards = () => [...el.querySelectorAll('.card')];
  const posOf = (card) => [Number(card.dataset.x) || 0, Number(card.dataset.y) || 0];

  function place(card, x, y) {
    card.dataset.x = x;
    card.dataset.y = y;
    card.style.transform = `translate(${x}px, ${y}px)`;
  }

  // Height follows the content, rounded up to whole cells so the bottom edge lands on a dot.
  function fitHeight(card) {
    card.style.height = '';
    const h = Math.ceil(card.offsetHeight / cell()) * cell();
    card.style.height = `${h}px`;
    return h;
  }

  // Keep a card on screen horizontally and below the top; snap to the grid.
  function clamp(card, x, y) {
    const g = cell();
    const maxX = Math.max(0, Math.floor((el.clientWidth - card.offsetWidth) / g) * g);
    return [Math.min(Math.max(0, Math.round(x / g) * g), maxX), Math.max(0, Math.round(y / g) * g)];
  }

  function fitDesk() {
    const bottom = Math.max(0, ...cards().map((c) => posOf(c)[1] + c.offsetHeight));
    el.style.height = `${Math.max(window.innerHeight, bottom + 2 * cell())}px`;
  }

  function layoutFree() {
    const g = cell();
    const [cols, rows] = layout.size;
    origin = [
      Math.max(0, Math.floor((el.clientWidth - cols * g) / 2 / g) * g),
      Math.max(0, Math.floor((window.innerHeight - rows * g) / 2 / g) * g),
    ];

    let bottom = 0;
    const unplaced = [];
    topZ = 0;
    for (const card of cards()) {
      const id = card.dataset.id;
      card.style.width = `${(WIDTH[card.dataset.kind] ?? 15) * g}px`;
      const h = fitHeight(card);
      const at = saved[id] ?? layout.at[id];
      if (!at) {
        unplaced.push(card);
        continue;
      }
      const z = at[2] ?? layout.z?.[id] ?? 1;
      card.style.zIndex = z;
      topZ = Math.max(topZ, z);
      const [x, y] = clamp(card, origin[0] + at[0] * g, origin[1] + at[1] * g);
      place(card, x, y);
      bottom = Math.max(bottom, y + h);
    }
    // Cards no layout knows about yet go underneath, one after another.
    for (const card of unplaced) {
      place(card, origin[0] + 2 * g, bottom + g);
      card.style.zIndex = ++topZ;
      bottom += g + card.offsetHeight;
    }
    fitDesk();
  }

  function layoutColumn() {
    for (const card of cards()) {
      card.style.transform = card.style.zIndex = card.style.width = '';
      fitHeight(card);
    }
    el.style.height = '';
  }

  let missed = false; // the window changed while a card was being dragged

  function relayout() {
    if (el.dataset.dragging !== undefined) {
      missed = true;
      return;
    }
    missed = false;
    const next = LAYOUTS.find((l) => el.clientWidth >= l.min) ?? LAYOUTS.at(-1);
    if (next !== layout) {
      layout = next;
      saved = next.at ? store.load(next.id) : {};
    }
    el.classList.add('no-anim'); // moving because the window changed, not because of a drop
    el.dataset.layout = next.id;
    el.classList.toggle('is-free', Boolean(next.at));
    el.classList.toggle('is-column', !next.at);
    if (next.at) layoutFree();
    else layoutColumn();
    el.classList.add('is-ready');
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('no-anim')));
  }

  return {
    relayout,
    posOf,
    isFree: () => Boolean(layout?.at),

    front(card) {
      card.style.zIndex = ++topZ;
    },

    // Where a card would land if dropped at x, y.
    target: clamp,

    showGhost(card, x, y) {
      const g = cell();
      ghost.hidden = false;
      ghost.style.width = `${card.offsetWidth}px`;
      ghost.style.height = `${card.offsetHeight}px`;
      ghost.style.transform = `translate(${x}px, ${y}px)`;
      ghost.style.zIndex = card.style.zIndex;
      ghost.firstChild.textContent = `x ${(x - origin[0]) / g}, y ${(y - origin[1]) / g}`;
    },

    hideGhost() {
      ghost.hidden = true;
    },

    // A drag was interrupted: back to where the card was picked up, nothing saved.
    putBack(card, x, y) {
      place(card, x, y);
    },

    // Called when a press ends; runs a relayout the drag held back.
    settle() {
      if (missed) relayout();
    },

    drop(card, x, y) {
      const g = cell();
      const [sx, sy] = clamp(card, x, y);
      place(card, sx, sy);
      saved[card.dataset.id] = [(sx - origin[0]) / g, (sy - origin[1]) / g, Number(card.style.zIndex) || 1];
      store.save(layout.id, saved);
      fitDesk();
    },
  };
}
