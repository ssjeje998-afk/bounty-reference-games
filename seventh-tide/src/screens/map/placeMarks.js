// The places, the beacons, the keeper and the punt marked on the chart.
import { PLACES } from '../../world/places.js';
import { picture } from '../../hud/icons/picture.js';
import { SPAN } from './heights.js';

const pct = (v) => ((v / SPAN + 0.5) * 100).toFixed(2) + '%';
const ME = '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="15" fill="var(--red)" stroke="var(--ink)" stroke-width="3"/><path d="M20 9 L27 26 L20 22 L13 26 Z" fill="var(--paper)"/></svg>';
const SAID = { wreck: 'Corrie Wreck' };

function mark(p, onPick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mark mark-' + p.id + (p.x > 120 ? ' left' : '');
  b.style.left = pct(p.x);
  b.style.top = pct(p.z);
  b.innerHTML = '<i></i><b>' + (SAID[p.id] || p.name.replace(/^The /, '')) + '</b>';
  b.addEventListener('click', () => onPick(p.id));
  return b;
}

/** placeMarks(onPick) -> { el, update(run, chosen, underById) } */
export function placeMarks(onPick) {
  const el = document.createElement('div');
  el.className = 'marks';
  const marks = PLACES.map((p) => mark(p, onPick));
  const me = document.createElement('span');
  const boat = document.createElement('span');
  me.className = 'me';
  me.innerHTML = ME;
  boat.className = 'boat';
  boat.innerHTML = picture('punt');
  el.append(...marks, boat, me);
  return {
    el,
    update(run, chosen, under) {
      marks.forEach((b, i) => {
        const p = PLACES[i];
        b.classList.toggle('on', p.id === chosen);
        b.classList.toggle('under', !!under[p.id]);
        b.classList.toggle('lit', !!run.beacons && run.beacons[p.id] === true);
      });
      me.style.left = pct(run.player.x);
      me.style.top = pct(run.player.z);
      me.style.transform = 'translate(-50%,-50%) rotate(' + (180 - (run.player.yaw * 180) / Math.PI).toFixed(0) + 'deg)';
      boat.style.display = run.punt ? '' : 'none';
      if (run.punt) { boat.style.left = pct(run.punt.x); boat.style.top = pct(run.punt.z); }
    },
  };
}
