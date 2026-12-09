import { site } from './config.js';
import { renderCards, updateLiveCards } from './cards.js';
import { createDesk } from './desk.js';
import { enableDrag } from './drag.js';
import { initTheme } from './theme.js';
import { readInjected, keepFresh } from './feeds.js';
import { store } from './store.js';
import { revealMail } from './mail.js';

const el = document.getElementById('desk');
const feeds = readInjected();

el.insertAdjacentHTML('beforeend', renderCards(site, feeds));
initTheme(el.querySelector('.card[data-id="theme"]'));

const desk = createDesk(el, store);
desk.relayout();
enableDrag(el, desk);
revealMail(el);

let pending = 0;
const relayoutSoon = () => {
  cancelAnimationFrame(pending);
  pending = requestAnimationFrame(desk.relayout);
};
window.addEventListener('resize', relayoutSoon);
document.fonts?.ready.then(relayoutSoon);
el.addEventListener('load', relayoutSoon, true); // a journal thumbnail finished loading

keepFresh(feeds, (data) => {
  updateLiveCards(el, data);
  relayoutSoon();
});

// Views and kudos in the About card.
const tiny = document.createElement('script');
tiny.src = site.tinylytics;
tiny.defer = true;
document.head.append(tiny);
