// The chart of the flats: what is drained, wading or drowned at any hour, what is cut off on foot, and the road by punt.
import { make, hang } from '../../hud/dom/make.js';
import { html } from '../../hud/dom/keep.js';
import { sheet } from '../frame/sheet.js';
import { dayOf } from '../../clock/dayClock.js';
import { PLACES, placeById } from '../../world/places.js';
import { levelOn } from '../../hud/read/tideRead.js';
import { metres } from '../../hud/dom/figures.js';
import { inkChart } from './inkChart.js';
import { compass } from './compass.js';
import { wayLine } from './wayLine.js';
import { placeMarks } from './placeMarks.js';
import { hourSlider } from './hourSlider.js';
import { placeNote } from './placeNote.js';
import { walkSum } from './walkSum.js';
import { waterRoad, poleMetres } from './waterRoad.js';

const POLE_SPEED = 5.2;
const KEY = '<i class="k1"></i>drained <i class="k2"></i>wading <i class="k5"></i>by punt <i class="k4"></i>cut off';

export function createChart({ hooks, stack }) {
  const s = sheet('map', { title: 'THE HOLLIN FLATS', mark: 'M', seed: 91, w: 1200, h: 740, onClose: () => stack.back() });
  const canvas = make('canvas', 'chart-ink');
  const way = make('div', 'way-wrap');
  const marks = placeMarks((id) => { chosen = id; draw(); });
  const slider = hourSlider(() => draw());
  const note = placeNote();
  const level = make('b', 'chart-level');
  const frame = hang(make('div', 'chart'), canvas, way, marks.el, make('div', '', compass()));
  hang(s.body, hang(make('div', 'chart-col'), frame, hang(make('div', 'chart-foot'), slider.el, level)), hang(make('div', 'note-col'), note.el, make('div', 'chart-key', KEY)));
  let chosen = 'wreck';
  let shown = '';
  let road = null;

  function draw() {
    const run = hooks.getRun();
    if (!run) return;
    const day = dayOf(run.t);
    const lv = levelOn(run, day, slider.value);
    const k = day + '|' + slider.value.toFixed(1) + '|' + (run.punt ? Math.round(run.punt.x) + ',' + Math.round(run.punt.z) : '');
    if (k !== shown) { shown = k; road = waterRoad(lv, run.punt); inkChart(canvas, lv, road); }
    const place = placeById[chosen];
    const sum = walkSum(run, place, day, slider.value);
    const m = poleMetres(road, place);
    const under = {};
    for (const p of PLACES) under[p.id] = lv - p.top > 0.8;
    html(way, chosen === 'hollin' ? '' : wayLine(place, sum.spare < 0));
    marks.update(run, chosen, under);
    note.set(place, sum, lv, slider.value, { seconds: m === null ? null : m / POLE_SPEED, owned: !!run.punt });
    level.textContent = 'SEA ' + (lv < -1.5 ? 'OUT' : (lv >= 0 ? '+' : '') + metres(lv));
  }

  return {
    el: s.el,
    open(data) {
      const run = hooks.getRun();
      shown = '';
      if (data && data.place && placeById[data.place]) chosen = data.place;
      slider.set(data && data.hour !== undefined ? data.hour : slider.now(run));
    },
    key(e) {
      if (e.key === 'ArrowRight') { slider.set(slider.value + 0.5); return true; }
      if (e.key === 'ArrowLeft') { slider.set(slider.value - 0.5); return true; }
      return false;
    },
  };
}
