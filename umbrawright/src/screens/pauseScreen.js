// Pause: the world holds still under a wash of charcoal, with the keys listed again.
import { KEY_HELP } from '../controls/keysToIntents.js';
import { CHALK, FIRELIGHT, chalkWords, plank } from '../hud/charcoalAndChalkInk.js';

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(14, 10, 26, 0.66)';
  ctx.fillRect(0, 0, 1280, 800);
  chalkWords(ctx, 'PAUSED', 640, 150, 86, { align: 'center', colour: FIRELIGHT, spacing: 6 });
  plank(ctx, 330, 220, 620, 380, { fill: '#3d2a1e', round: 12 });
  KEY_HELP.forEach(([keys, does], i) => {
    chalkWords(ctx, keys, 356, 250 + i * 31, 20, { colour: FIRELIGHT });
    chalkWords(ctx, does, 496, 250 + i * 31, 16, { colour: CHALK, outlineWidth: 3 });
  });
  chalkWords(ctx, 'P TO GO ON  ·  ENTER TO START A NEW CAMP', 640, 648, 26, { align: 'center' });
}
