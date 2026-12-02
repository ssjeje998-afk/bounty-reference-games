// The screens: built when first opened, one shown at a time, all reading the run through the same hooks.
import { make } from '../hud/dom/make.js';
import { layGrain } from '../hud/dom/grain.js';
import { fitScreens } from './frame/fit.js';
import { createTitle } from './title/titleScreen.js';
import { createHelp } from './help/helpScreen.js';
import { createCraft } from './craft/craftScreen.js';
import { createChart } from './map/mapScreen.js';
import { createDawn } from './dawn/dawnScreen.js';
import { createEnd } from './end/endScreen.js';
import { createPause } from './pause/pauseScreen.js';
import { createSettings } from './settings/settingsScreen.js';
import { createStore } from './store/storeScreen.js';
import { createWear } from './wear/wearScreen.js';
import { createBestiary } from './bestiary/bestiaryScreen.js';
import { createWatch } from './watch/watchScreen.js';

const MAKERS = {
  title: createTitle, help: createHelp, craft: createCraft, map: createChart, dawn: createDawn, end: createEnd,
  pause: createPause, settings: createSettings, store: createStore, wear: createWear, bestiary: createBestiary, watch: createWatch,
};

/** Screens that hold the run still while they are open. */
export const HOLDS = new Set(['title', 'help', 'craft', 'map', 'dawn', 'end', 'pause', 'settings', 'store', 'wear', 'bestiary', 'watch']);

/**
 * createScreens(root, hooks) -> { open(name, data), close(), back(), toggle(name), key(event), update(dt), current }
 * hooks: getRun(), newRun(mode), continueRun(), hasSave(), resume(), quit(), pickPiece(id), act(name, ...args),
 * getSettings(), setSettings(patch), portrait(kind), changed(name or null)
 */
export function createScreens(root, hooks) {
  const el = make('div', 'screens');
  root.appendChild(el);
  layGrain(document.documentElement);
  fitScreens(el);
  window.addEventListener('resize', () => fitScreens(el));
  const built = {};
  const trail = [];
  let current = null;
  const stack = { open, close, back, toggle, key, update, get current() { return current; }, root: el };
  const ctx = { hooks, stack };

  function get(name) {
    if (!built[name]) {
      built[name] = MAKERS[name](ctx);
      el.appendChild(built[name].el);
      built[name].el.classList.add('off');
    }
    return built[name];
  }

  function put(name, data) {
    if (current) built[current].el.classList.add('off');
    current = name;
    el.dataset.open = name || '';
    if (name) {
      const s = get(name);
      if (s.open) s.open(data);
      s.el.classList.remove('off');
    }
    if (hooks.changed) hooks.changed(name);
  }

  function open(name, data) {
    if (!MAKERS[name]) return;
    if (current && current !== name) trail.push(current);
    put(name, data);
  }

  function close() {
    trail.length = 0;
    put(null);
  }

  function back() {
    const prev = trail.pop();
    if (prev) put(prev);
    else if (current !== 'title' && current !== 'end') put(null);
  }

  function toggle(name) {
    if (current === name) close();
    else { trail.length = 0; put(name); }
  }

  function key(e) {
    if (!current) return false;
    const s = built[current];
    if (e.key === 'Escape') { if (!s.holds || !s.holds()) back(); return true; }
    return !!(s.key && s.key(e));
  }

  function update(dt) {
    if (current && built[current].update) built[current].update(dt);
  }

  return stack;
}
