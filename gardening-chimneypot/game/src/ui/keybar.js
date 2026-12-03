// The thin strip along the bottom edge: key hints on the left, the game's scale (24 crops · 120 drawn
// stages · …) on the right. Scale items that do not fit the line are dropped whole, never cut.
import { esc } from './icons.js';

export const DEFAULT_KEYS = [
  { k: 'WASD', label: 'walk' }, { k: 'Click', label: 'a cell' }, { k: '1–4', label: 'tools' }, { k: 'Q/E', label: 'seed' },
  { k: 'R', label: 'refill can' }, { k: 'Enter', label: 'sleep' }, { k: 'J', label: 'almanac' }, { k: 'L', label: 'ledger' },
];

export function renderKeybar(keys, scale) {
  const hints = (keys?.length ? keys : DEFAULT_KEYS).map((k) => `<span><kbd>${esc(k.k)}</kbd>${esc(k.label)}</span>`).join('');
  const facts = (scale || []).map(([n, label]) => `<li><b>${esc(n)}</b>${esc(label)}</li>`).join('');
  return `<div class="keybar"><div class="keys">${hints}</div>${facts ? `<ul class="scale">${facts}</ul>` : ''}</div>`;
}
