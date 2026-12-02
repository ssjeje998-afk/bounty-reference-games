// The Almanac: every recipe and every piece, ordered by the danger it answers.
import { make, hang } from '../../hud/dom/make.js';
import { html } from '../../hud/dom/keep.js';
import { picture } from '../../hud/icons/picture.js';
import { sheet } from '../frame/sheet.js';
import { copyOf } from '../bestiary/plate.js';
import { DANGERS } from './dangers.js';
import { countLine } from './countLine.js';
import { dangerList } from './dangerList.js';
import { pageRead } from './pageRead.js';
import { pageCard } from './pageCard.js';
import { pager } from './pager.js';

const LEAF = 3;

/** How many answers a danger's pages hold, and how many of them can be made now. */
function countsOf(run) {
  return Object.fromEntries(DANGERS.map((g) => {
    const pages = g.pages.map((id) => pageRead(run, id)).filter(Boolean);
    return [g.id, { all: pages.length, ready: pages.filter((p) => !p.block).length }];
  }));
}

export function createCraft({ hooks, stack }) {
  const s = sheet('craft', { title: 'THE ALMANAC', mark: 'C', seed: 81, w: 1224, h: 776, onClose: () => stack.back() });
  let at = 'brinehound';
  let leaf = 0;
  let shown = '';
  const pick = (id) => { at = id; leaf = 0; shown = ''; draw(); };
  const list = dangerList(DANGERS, pick);
  const art = make('span', 'alm-art');
  const head = make('div', 'alm-head');
  const name = make('h3');
  const line = make('p');
  const turn = pager((d) => { leaf += d; shown = ''; draw(); });
  const pages = make('div', 'pages');
  hang(head, art, hang(make('div', 'alm-words'), name, line), turn.el);
  hang(s.body, countLine(), hang(make('div', 'alm-row'), list.el, hang(make('div', 'alm'), head, pages)));

  function act(page) {
    if (page.kind === 'build') { stack.close(); if (hooks.pickPiece) hooks.pickPiece(page.id); return; }
    hooks.act('craft', page.id);
    shown = '';
    draw();
  }

  /** The beast itself beside its heading: the printed plate once it is ready, its small picture until then. */
  function portrait(d) {
    const plate = d.pic === d.id && hooks.portrait ? hooks.portrait(d.pic) : null;
    art.classList.toggle('cut', !!plate);
    if (plate) art.replaceChildren(copyOf(plate));
    else art.innerHTML = picture(d.pic);
    return !!plate;
  }

  function draw() {
    const run = hooks.getRun();
    if (!run) return;
    const d = DANGERS.find((x) => x.id === at) || DANGERS[0];
    const cards = d.pages.map((id) => pageRead(run, id)).filter(Boolean);
    const leaves = Math.max(1, Math.ceil(cards.length / LEAF));
    leaf = (leaf + leaves) % leaves;
    const counts = countsOf(run);
    const key = JSON.stringify([at, leaf, cards, counts, !!(hooks.portrait && d.pic === d.id && hooks.portrait(d.pic))]);
    if (key === shown) return;
    shown = key;
    list.mark(at, counts);
    html(name, d.name);
    html(line, d.line);
    portrait(d);
    turn.set(leaf * LEAF + 1, Math.min(cards.length, leaf * LEAF + LEAF), cards.length);
    pages.replaceChildren(...cards.slice(leaf * LEAF, leaf * LEAF + LEAF).map((c) => pageCard(c, act)));
  }

  return {
    el: s.el,
    open(data) { if (data && data.danger) { at = data.danger; leaf = data.leaf || 0; } shown = ''; draw(); requestAnimationFrame(() => { shown = ''; draw(); }); },
    update: draw,
    key(e) {
      const i = DANGERS.findIndex((d) => d.id === at);
      const n = DANGERS.length;
      if (e.key === 'ArrowDown' || e.key === 's') pick(DANGERS[(i + 1) % n].id);
      else if (e.key === 'ArrowUp' || e.key === 'w') pick(DANGERS[(i + n - 1) % n].id);
      else if (e.key === 'ArrowRight' || e.key === 'd') { leaf += 1; shown = ''; draw(); }
      else if (e.key === 'ArrowLeft' || e.key === 'a') { leaf -= 1; shown = ''; draw(); }
      else return false;
      return true;
    },
  };
}
