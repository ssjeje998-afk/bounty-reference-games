// Settings: volume, text size, how far the camera leans to a threat, fewer flashes.
import { hang } from '../../hud/dom/make.js';
import { sheet } from '../frame/sheet.js';
import { button } from '../frame/button.js';
import { rangeRow, switchRow } from './settingRow.js';

export function createSettings({ hooks, stack }) {
  const s = sheet('settings', { title: 'SETTINGS', mark: 'S', seed: 131, w: 620, h: 520, onClose: () => stack.back() });
  const get = (k) => () => hooks.getSettings()[k];
  const set = (k) => (v) => hooks.setSettings({ [k]: v });
  const rows = [
    rangeRow('Volume', {}, get('volume'), set('volume')),
    rangeRow('Text size', { min: 0.85, max: 1.3 }, get('textSize'), set('textSize')),
    rangeRow('Camera lean to threats', {}, get('lean'), set('lean')),
    switchRow('Reduce flashes', get('calmFlash'), set('calmFlash')),
  ];
  hang(s.body, ...rows.map((r) => r.el), button('DONE', () => stack.back(), 'big'));
  return { el: s.el, open() { for (const r of rows) r.refresh(); } };
}
