// The HUD: lays out every card around the edges of the screen (the beds keep the middle), and re-renders a
// card only when its slice of the view changes, so render(view) is cheap to call every frame.
import { renderCalendar } from './calendarStrip.js';
import { renderTools, renderSeedPouch, renderHarvestCrate } from './pouch.js';
import { renderTitleBlock, renderAdvisor, renderDiary, renderOrders, renderInspector, renderRainButts } from './panels.js';
import { renderBanner } from './banner.js';
import { renderKeybar } from './keybar.js';
import { renderTags, renderToasts } from './tags.js';
import { renderAlmanac, renderLedger, renderTitle } from './screens.js';

const LAYOUT = `
  <div class="hud-title" data-s="title"></div>
  <div class="hud-cal" data-s="cal"></div>
  <div class="hud-banner" data-s="banner"></div>
  <aside class="hud-left"><div data-s="advisor"></div></aside>
  <aside class="hud-right"><div data-s="diary"></div><div data-s="orders"></div><div data-s="inspector"></div><div data-s="butts"></div></aside>
  <footer class="hud-bottom"><div class="strip"><div data-s="tools"></div><div data-s="seeds"></div><div data-s="crate"></div></div><div class="hud-keys" data-s="keys"></div></footer>`;

const hourOf = (time) => { const [h, m] = String(time || '').split(':').map(Number); return Number.isFinite(h) ? h + (m || 0) / 60 : null; };

// Each card: which slice of the view it reads, and how that slice becomes markup (null hides the card).
const CARDS = {
  title: (v) => [v.title, v.coins, v.ribbons, v.energy],
  cal: (v) => v.clock && [v.clock, v.calendar],
  banner: (v) => v.banner && [v.banner],
  advisor: (v) => v.advisor && [v.advisor],
  diary: (v) => v.diary && [v.diary],
  orders: (v) => v.orders && [v.orders, !!v.diary], // with a diary above, orders shrink to their title lines
  // The rain butts ride inside the inspector as one line; on their own only when nothing is inspected.
  inspector: (v) => v.inspector && [v.inspector, hourOf(v.clock?.time), v.tank],
  butts: (v) => !v.inspector && v.tank && [v.tank],
  tools: (v) => [v.tools, v.inHand],
  seeds: (v) => [v.seeds, v.planHint],
  crate: (v) => [v.harvest, v.harvestValue],
  keys: (v) => [v.keys, v.scale],
};
const PAINT = {
  title: renderTitleBlock, cal: renderCalendar, banner: renderBanner, advisor: renderAdvisor, diary: renderDiary, orders: renderOrders,
  inspector: renderInspector, butts: renderRainButts, tools: renderTools, seeds: renderSeedPouch, crate: renderHarvestCrate, keys: renderKeybar,
};
const SCREENS = { almanac: (v) => renderAlmanac(v.almanac), ledger: (v) => renderLedger(v.ledger), title: (v) => renderTitle(v.title) };

/** Change-detection key for a slice; long thumbnail data URLs are reduced to length + tail. */
const signature = (slice) => JSON.stringify(slice, (k, x) => (typeof x === 'string' && x.length > 64 ? x.length + x.slice(-16) : x));

export function createHud(root, tagsRoot = document.getElementById('tags'), screenRoot = document.getElementById('screen')) {
  root.classList.add('hud');
  root.innerHTML = LAYOUT;
  const slots = {};
  root.querySelectorAll('[data-s]').forEach((el) => { slots[el.dataset.s] = { el, key: '' }; });
  let screenKey = '', area = null;
  addEventListener('resize', () => { area = null; });
  document.fonts?.addEventListener?.('loadingdone', () => { area = null; });

  function paintCard(name, view) {
    const slot = slots[name];
    const slice = CARDS[name](view);
    const key = slice ? signature(slice) : '';
    if (key === slot.key) return;
    slot.key = key;
    slot.el.innerHTML = slice ? PAINT[name](...slice) : '';
    slot.el.hidden = !slice;
    area = null;
  }

  /** The part of the screen the cards leave free for the beds (and their tags), in CSS px. */
  function freeArea() {
    const rect = (sel) => root.querySelector(sel)?.getBoundingClientRect();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
    const left = rect('.hud-left'), right = rect('.hud-right'), cal = rect('.hud-cal'), ban = rect('.hud-banner .banner'), bottom = rect('.hud-bottom');
    // Between the side cards (when shown), below the calendar's hanging day tags and the banner, above the strip.
    return {
      left: (left?.height ? left.right : 0) + 0.6 * rem,
      right: (root.querySelector('.hud-right > div:not([hidden])') ? right.left : innerWidth) - 0.6 * rem,
      top: Math.max((cal?.bottom || 0) + 1.9 * rem, (ban?.bottom || 0) + 4),
      bottom: (bottom?.top ?? innerHeight) - 4,
    };
  }

  return {
    render(view) {
      const mode = view.mode || 'play';
      if (root.dataset.mode !== mode) { root.dataset.mode = mode; if (screenRoot) screenRoot.dataset.mode = mode; }
      if (mode === 'play') for (const name in CARDS) paintCard(name, view);
      if (tagsRoot) {
        if (mode === 'play') area ??= freeArea();
        const avoid = renderToasts(tagsRoot, mode === 'play' ? view.toasts || [] : [], area);
        renderTags(tagsRoot, mode === 'play' ? view.tags || [] : [], area, avoid);
      }
      if (screenRoot) {
        const make = SCREENS[mode];
        const key = make ? mode + signature(view[mode] ?? null) : '';
        if (key !== screenKey) { screenKey = key; screenRoot.innerHTML = make ? make(view) : ''; }
      }
    },
  };
}
