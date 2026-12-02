// The bestiary: a woodcut plate of every creature, the ones not yet met as ink shadows, and the chosen one's rule and answer.
import { make, hang } from '../../hud/dom/make.js';
import { text } from '../../hud/dom/keep.js';
import { sheet } from '../frame/sheet.js';
import { CREATURES } from '../../hud/read/rosterRead.js';
import { metKinds } from '../../hud/read/metRead.js';
import { plate } from './plate.js';
import { beastNote } from './beastNote.js';

export function createBestiary({ hooks, stack }) {
  const s = sheet('bestiary', { title: 'BESTIARY', mark: 'N', seed: 161, w: 1240, h: 780, onClose: () => stack.back() });
  const tally = make('b', 'beast-count');
  s.title.after(tally);
  const plates = CREATURES.map((c) => plate(c, (id) => { chosen = id; draw(); }));
  const grid = hang(make('div', 'plates'), ...plates.map((p) => p.el));
  const note = beastNote();
  hang(s.body, grid, note.el);
  let chosen = CREATURES[0].id;
  let also = [];
  let wait = 0;

  function draw() {
    const run = hooks.getRun();
    if (!run) return;
    const met = metKinds(run, also);
    const portrait = (id) => (hooks.portrait ? hooks.portrait(id) : null);
    CREATURES.forEach((c, i) => plates[i].set(met.has(c.id), c.id === chosen, portrait(c.id)));
    const c = CREATURES.find((x) => x.id === chosen);
    note.set(c, met.has(c.id), portrait(c.id), ((run.stats.total && run.stats.total.kinds) || {})[c.id] || 0);
    text(tally, met.size >= CREATURES.length ? 'ALL ' + CREATURES.length + ' MET' : CREATURES.filter((x) => met.has(x.id)).length + ' OF ' + CREATURES.length + ' MET');
  }

  return {
    el: s.el,
    open(data) {
      also = (data && data.met) || [];
      if (data && data.kind) chosen = data.kind;
      draw();
    },
    update(dt) { wait -= dt; if (wait <= 0) { wait = 0.3; draw(); } },
    key(e) {
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4, d: 1, a: -1, s: 4, w: -4 }[e.key];
      if (!step) return false;
      const i = CREATURES.findIndex((c) => c.id === chosen);
      chosen = CREATURES[(i + step + CREATURES.length * 2) % CREATURES.length].id;
      draw();
      return true;
    },
  };
}
