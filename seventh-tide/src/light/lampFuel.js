// The lamp on the cane: tallow in, hours of light out; a waxed wick makes them longer.
import { take } from '../inventory/belt.js';
import { ITEMS } from '../inventory/items.js';
import { daylight } from '../clock/dayClock.js';
import { weatherNow } from '../weather/stepWeather.js';
import { push, warn } from '../run/events.js';
import { tally } from '../score/nightStats.js';

export const LAMP_MAX = 9;

/** Oil an hour by night: the wick steadies it, twin flames drink half as much again. */
const lampDrain = (run) => (run.gear.wick ? 0.65 : weatherNow(run).lampDrain) * (run.gear.twinlamp ? 1.5 : 1);

/** Hours of night the lamp still has. */
export const lampHours = (run) => run.player.lampFuel / lampDrain(run);

/** Burn the player's lamp and firebrand. */
export function stepLamp(run, hours) {
  const p = run.player;
  if (p.lampLit) burnLamp(run, p, hours);
  if (p.tool === 'brand' && p.brandFuel > 0) {
    p.brandFuel = Math.max(0, p.brandFuel - hours * (run.weather.rain > 0.5 ? 1.5 : 1));
    if (p.brandFuel <= 0) { run.gear.brand = false; p.tool = 'spear'; push(run, { type: 'warn', text: 'The firebrand has burned down' }); }
  }
}

function burnLamp(run, p, hours) {
  if (p.depth > 1.3) { p.lampLit = false; push(run, { type: 'warn', text: 'The water put your lamp out' }); }
  p.lampFuel = Math.max(0, p.lampFuel - hours * lampDrain(run) * (daylight(run.t) > 0.8 ? 0.4 : 1));
  tally(run, 'lampHours', hours);
  if (p.lampFuel <= 0) { p.lampLit = false; push(run, { type: 'warn', text: 'Your lamp is out: tallow refills it' }); }
  else if (p.lampFuel < 1) warn(run, 'lamp', 'Less than an hour of lamp left', 2);
}

/** Light or douse the lamp. */
export function toggleLamp(run) {
  const p = run.player;
  if (!p.lampLit && (p.lampFuel <= 0 || p.depth > 1.3)) return false;
  p.lampLit = !p.lampLit;
  push(run, { type: 'lamp', lit: p.lampLit });
  return true;
}

/** One tallow into the lamp. */
export function refuelLamp(run) {
  const p = run.player;
  if (p.lampFuel > LAMP_MAX - 1 || !take(run, 'tallow', 1)) return false;
  p.lampFuel = Math.min(LAMP_MAX, p.lampFuel + ITEMS.tallow.fuel);
  push(run, { type: 'fuel', n: ITEMS.tallow.fuel });
  return true;
}
