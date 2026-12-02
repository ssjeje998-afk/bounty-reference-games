// How to play, on one sheet: the tide, the keys, the punt and thrown things, the creatures.
import { make, hang } from '../../hud/dom/make.js';
import { sheet } from '../frame/sheet.js';
import { tideRule } from './tideRule.js';
import { controlTable } from './controlList.js';
import { puntStrip } from './puntCard.js';
import { creatureCards } from './creatureCards.js';

export function createHelp({ stack }) {
  const s = sheet('help', { title: 'HOW THE FLATS WORK', mark: '?', seed: 71, w: 1224, h: 776, onClose: () => stack.back() });
  hang(s.body, hang(make('div', 'help-top'), make('div', '', tideRule()), make('div', 'help-keys', controlTable())), make('div', '', puntStrip()), make('div', 'help-foes', creatureCards()));
  return { el: s.el };
}
