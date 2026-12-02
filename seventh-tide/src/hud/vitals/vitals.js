// Top left: health, hunger, warmth, stamina and the lantern on one slim slip.
import { slip } from '../dom/slip.js';
import { hang } from '../dom/make.js';
import { whole } from '../dom/figures.js';
import { vitalRow } from './vitalRow.js';
import { isLampHour } from '../../clock/lampHours.js';

const LAMP_FULL = 8;

export function createVitals() {
  const { el, body } = slip('vitals', { w: 252, h: 178, seed: 4 });
  const health = vitalRow('health', 'HEALTH', 'var(--ink)');
  const hunger = vitalRow('hunger', 'HUNGER', 'var(--ink)');
  const warmth = vitalRow('warmth', 'WARMTH', 'var(--ink)');
  const stamina = vitalRow('stamina', 'STAMINA', 'var(--ink)');
  const lamp = vitalRow('lamp', 'LANTERN', 'var(--amber)');
  hang(body, health.el, hunger.el, warmth.el, stamina.el, lamp.el);
  return {
    el,
    update(run) {
      const p = run.player;
      health.set(p.health / 100, whole(p.health), p.health < 35);
      hunger.set(p.hunger / 100, whole(p.hunger), p.hunger < 30);
      warmth.set(p.warmth / 100, whole(p.warmth), p.warmth < 30);
      stamina.set(p.stamina / 100, whole(p.stamina), p.stamina < 25);
      const dark = isLampHour(run.t);
      lamp.set(p.lampFuel / LAMP_FULL, dark && !p.lampLit ? 'OUT' : p.lampFuel.toFixed(1) + ' h', (dark && !p.lampLit) || p.lampFuel < 1);
    },
  };
}
