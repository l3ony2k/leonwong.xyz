// Dragging cards. A mouse drag starts after the pointer moves a few px, so a
// plain click still opens links. On touch, a card has to be held for a moment
// first; a quick swipe scrolls the page as usual.
//
// Anything that interrupts a drag (Escape, switching windows, the browser
// taking the pointer away) puts the card back where it was picked up.

const START_PX = 4;
const HOLD_MS = 300;
const HOLD_SLOP_PX = 8;

export function enableDrag(el, desk) {
  let s = null; // the current press

  // The browser's own drag-and-drop would pick up a link or an image (or the
  // backdrop) as a ghost picture. Nothing on this page is meant to be dropped
  // anywhere, so turn it off everywhere.
  document.addEventListener('dragstart', (e) => e.preventDefault());

  el.addEventListener('pointerdown', (e) => {
    if (s || !e.isPrimary || e.button !== 0 || !desk.isFree()) return;
    // Cmd/Ctrl/Shift-click is "open in a new tab" (or a right click on a Mac): leave it to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const card = e.target.closest('.card');
    if (!card) return;
    const [ox, oy] = desk.posOf(card);
    s = { card, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox, oy, x: ox, y: oy, held: e.pointerType === 'mouse', moving: false };
    desk.front(card);
    if (!s.held) {
      s.timer = setTimeout(() => {
        if (!s) return;
        s.held = true;
        begin();
        navigator.vibrate?.(8);
      }, HOLD_MS);
    }
  });

  el.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (!s.held) {
      if (Math.hypot(dx, dy) > HOLD_SLOP_PX) reset(); // moved before the hold: it's a scroll
      return;
    }
    if (!s.moving) {
      if (Math.hypot(dx, dy) < START_PX) return;
      begin();
    }
    s.x = s.ox + dx;
    s.y = s.oy + dy;
    s.card.style.transform = `translate(${s.x}px, ${s.y}px) scale(1.02)`;
    desk.showGhost(s.card, ...desk.target(s.card, s.x, s.y));
  });

  el.addEventListener('pointerup', (e) => s && e.pointerId === s.id && end(true));
  // The browser took the pointer (a scroll, a system gesture): not a drop.
  el.addEventListener('pointercancel', (e) => s && e.pointerId === s.id && end(false));
  el.addEventListener('lostpointercapture', (e) => s?.moving && e.pointerId === s.id && end(false));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && s && end(false));
  window.addEventListener('blur', () => s && end(false));
  document.addEventListener('visibilitychange', () => document.hidden && s && end(false));

  // Once a touch drag has started, stop the page from scrolling under it.
  el.addEventListener('touchmove', (e) => s?.moving && e.cancelable && e.preventDefault(), { passive: false });
  // A long press on touch would otherwise open the link/image menu.
  el.addEventListener('contextmenu', (e) => {
    if (s) e.preventDefault();
  });

  function begin() {
    if (s.moving) return;
    s.moving = true;
    try {
      s.card.setPointerCapture(s.id);
    } catch {}
    window.getSelection()?.removeAllRanges();
    el.dataset.dragging = '';
    document.documentElement.dataset.dragging = '';
    s.card.classList.add('is-dragging');
  }

  // dropped: true lands the card where it was let go; false puts it back.
  function end(dropped) {
    const { card, moving, ox, oy, x, y, id } = s;
    if (moving) {
      swallowNextClick(card);
      card.classList.remove('is-dragging');
      desk.hideGhost();
      if (dropped) desk.drop(card, x, y);
      else desk.putBack(card, ox, oy);
    }
    reset();
    try {
      if (card.hasPointerCapture(id)) card.releasePointerCapture(id);
    } catch {}
  }

  function reset() {
    clearTimeout(s?.timer);
    s = null;
    delete el.dataset.dragging;
    delete document.documentElement.dataset.dragging;
    desk.settle(); // catch up on a resize that happened mid-drag
  }
}

// The click that follows a drag must not open the link under the pointer.
function swallowNextClick(card) {
  const stop = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };
  card.addEventListener('click', stop, { capture: true, once: true });
  setTimeout(() => card.removeEventListener('click', stop, { capture: true }), 0);
}
