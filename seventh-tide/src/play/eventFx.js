// Turn the rules' events into things seen: chips, splashes, camera shake, the thrust's stroke, lightning.
import { groundAt } from '../world/terrain.js';
import { DECK_Y } from '../build/grid.js';

const PLATED = { rakecrab: 'wood' };

/** createEventFx(view) -> play(run) : reads run.events, returns seconds of hitstop asked for */
export function createEventFx(view) {
  const at = (x, z) => groundAt(x, z);
  function play(run, settings) {
    let stop = 0;
    const p = run.player;
    const calm = settings && settings.reduceFlashes;
    for (const e of run.events) {
      if (e.type === 'hit') { view.sparks.burst(e.crit ? 'crit' : 'hit', e.x, e.y, e.z); view.follow.shake(e.crit ? 0.5 : 0.25); if ((run.waterNow ?? -2) > at(e.x, e.z) + 0.1) view.sparks.burst('splash', e.x, run.waterNow + 0.1, e.z, 0.8); }
      else if (e.type === 'block') view.sparks.burst(PLATED[e.kind] || 'hit', e.x, e.y, e.z, 0.7);
      else if (e.type === 'hurt') { view.follow.shake(calm ? 0.3 : 0.75); view.sparks.burst('hit', p.x, p.y + 1.2, p.z, 0.7); }
      else if (e.type === 'kill') view.sparks.burst('crit', e.x, e.y + 0.6, e.z, 1.3);
      else if (e.type === 'swing') view.swipe.fire(p.x, p.y + 1.15, p.z, p.yaw, 2.7, e.step === 2);
      else if (e.type === 'strike') { view.sparks.burst('splash', e.x, at(e.x, e.z) + 0.6, e.z, 1.3); view.follow.shake(0.4); }
      else if (e.type === 'pickup') view.sparks.burst('pick', e.x, (e.y || p.y) + 0.4, e.z);
      else if (e.type === 'splash') view.sparks.burst('splash', e.x, Math.max(at(e.x, e.z), run.waterNow ?? -1.7) + 0.1, e.z, e.big ? 1.5 : 0.7);
      else if (e.type === 'built' || e.type === 'repaired') view.sparks.burst('wood', e.gx * 2, (tileTop(run, e) ?? at(e.gx * 2, e.gz * 2)) + 0.4, e.gz * 2);
      else if (e.type === 'broke') { view.sparks.burst('wood', e.gx * 2, at(e.gx * 2, e.gz * 2) + 1.4, e.gz * 2, 1.4); view.follow.shake(0.6); }
      else if (e.type === 'light' || e.type === 'beacon') view.sparks.burst('ember', p.x, p.y + 2, p.z, 1.6);
      else if (e.type === 'lightning') { if (!calm) view.bolt.strike(e.x, e.z, Math.round(e.x * 31 + e.z * 17 + 1000)); view.sparks.burst('crit', e.x, (tileTop(run, { gx: Math.round(e.x / 2), gz: Math.round(e.z / 2) }) ?? at(e.x, e.z)) + 0.5, e.z, 1.4); view.follow.shake(0.6); }
      else if (e.type === 'firepot') view.sparks.burst('ember', e.x, at(e.x, e.z) + 0.6, e.z, 1.8);
      else if (e.type === 'sunk' || e.type === 'floated') view.sparks.burst('splash', e.x ?? p.x, (run.waterNow ?? 0) + 0.2, e.z ?? p.z, 1.6);
      else if (e.type === 'tangled') view.sparks.burst('wood', e.x ?? p.x, (e.y ?? p.y) + 1, e.z ?? p.z, 0.8);
      else if (e.type === 'notch' || e.type === 'gift') view.sparks.burst('ember', p.x, p.y + 1.8, p.z, 1.4);
      else if (e.type === 'hand' && e.what === 'home') view.sparks.burst('ember', p.x, p.y + 2, p.z, 1.2);
      else if (e.type === 'returned' || e.type === 'horn') view.sparks.burst('ember', p.x, p.y + 2, p.z, 1);
      else if (e.type === 'hitstop' && !calm) stop = Math.max(stop, e.s || 0.06);
    }
    return stop;
  }
  const tileTop = (run, e) => { const t = run.tiles[e.gx + ',' + e.gz]; return t && t.deck ? DECK_Y[t.deck] : null; };
  return { play };
}
