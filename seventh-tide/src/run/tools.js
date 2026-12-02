// The tools: which exist, which are to hand, and taking one up.
import { supply } from '../craft/supplies.js';
import { nextSpear } from '../combat/spears.js';
import { push } from './events.js';

export const TOOLS = ['spear', 'gaff', 'sling', 'harpoon', 'brand', 'bolas', 'firepot', 'smokepot', 'decoy', 'whistle', 'hands'];
const COUNTED = new Set(['bolas', 'firepot', 'smokepot', 'decoy']);

/** Can this tool be taken up now? */
export function hasTool(run, tool) {
  if (tool === 'spear' || tool === 'hands') return true;
  if (tool === 'brand') return run.gear.brand && run.player.brandFuel > 0;
  if (COUNTED.has(tool)) return supply(run, tool) > 0;
  return !!run.gear[tool];
}

/** The tools that can be chosen now, in order. */
export const toolsHeld = (run) => TOOLS.filter((t) => hasTool(run, t));

/** Put a tool in the hand; taking up the spear again changes spears. */
export function selectTool(run, tool) {
  if (!TOOLS.includes(tool) || !hasTool(run, tool)) return false;
  if (tool === 'spear' && run.player.tool === 'spear' && nextSpear(run)) return true;
  run.player.tool = tool;
  push(run, { type: 'tool', tool });
  return true;
}

/** Put down a tool that has run out. */
export function checkTool(run) {
  if (!hasTool(run, run.player.tool)) selectTool(run, 'spear');
}
