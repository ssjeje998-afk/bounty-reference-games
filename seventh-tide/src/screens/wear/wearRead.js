// Read what is worn and owned, and the words for each garment, from the rules.
import { recipeById } from '../../craft/book.js';
import { SLOTS, CARRIED } from './garments.js';

const owned = (run, id) => id === 'spear' || !!run.gear[id] || ((run.supplies || {})[id] || 0) > 0 || (run.belt || []).some((s) => s && s.id === id);

/** wearRead(run) -> { slots: [{ id, name, bare, worn, options: [{ id, name, answers, owned, worn }] }], carried: [{ id, name, owned }] } */
export function wearRead(run) {
  const worn = run.wear || {};
  return {
    slots: SLOTS.map((s) => ({ ...s, worn: worn[s.id] || null, options: s.options.filter((id) => recipeById[id]).map((id) => ({ id, name: recipeById[id].name, answers: recipeById[id].answers, owned: owned(run, id), worn: worn[s.id] === id })) })),
    carried: CARRIED.filter(([id]) => id === 'spear' || recipeById[id]).map(([id, name]) => ({ id, name, owned: owned(run, id) })),
  };
}
