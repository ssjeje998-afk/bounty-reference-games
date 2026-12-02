// Looking after the body and the lamp: eat, bind, fill, light, and the right tool in the hand.
import * as cmd from '../run/commands.js';
import { hourOfDay } from '../clock/dayClock.js';

const near = (run, kind, r) => run.creatures.some((c) => c.kind === kind && c.mode !== 'dead' && Math.hypot(c.x - run.player.x, c.z - run.player.z) < r);

/** Everything that needs no walking. */
export function tend(run) {
  const p = run.player;
  if (p.hunger < 55) eatSomething(run);
  if (p.hunger < 18) cmd.eat(run, 'tallow');
  if (p.health < 62) cmd.heal(run);
  if (p.lampFuel < 2) cmd.refuelLamp(run);
  const h = hourOfDay(run.t);
  const dark = h > 17.5 || h < 6;
  if (dark !== p.lampLit) cmd.toggleLamp(run);
  dress(run, dark);
  const tool = dark && run.gear.brand && p.brandFuel > 0 && near(run, 'brinehound', 13) && !near(run, 'rakecrab', 5) ? 'brand' : 'spear';
  if (p.tool !== tool) cmd.selectTool(run, tool);
}

/** Gloves for the day's work, the shield for the night's. */
function dress(run, dark) {
  const coat = run.weather.rain > 0.4 && run.gear.waxcoat ? 'waxcoat' : 'oilskin';
  if (run.gear[coat] && !cmd.worn(run, coat)) cmd.wear(run, coat);
  const want = dark ? 'shield' : 'gloves';
  if (run.gear[want] && !cmd.worn(run, want)) cmd.wear(run, want);
}

function eatSomething(run) {
  const id = cmd.bestFood(run);
  if (id) { cmd.eat(run, id); return; }
  if (!cmd.atHome(run)) return;
  for (const food of ['broth', 'kalesoup', 'crabcake', 'saltfish', 'smoked', 'eel', 'crabmeat', 'clam', 'egg', 'kale', 'kelp', 'dulse']) if (cmd.fetchItem(run, food, 3)) return;
}
