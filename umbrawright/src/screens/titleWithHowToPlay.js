// The title: the name, the idea, how to play in eight lines, the sixteen creatures by name and deed, and the best
// run so far. It is drawn over the live world (the camp at dusk), not over a blank card.
import { KEY_HELP } from '../controls/keysToIntents.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { CHALK, FIRELIGHT, chalkWords, plank } from '../hud/charcoalAndChalkInk.js';
import { bestNights } from '../score/nightsSurvived.js';
import { GAME_NAME, IDEA_FIRST, IDEA_SECOND, trueFactsLine } from './ideaBannerWithTrueFacts.js';

export function drawTitle(ctx, time) {
  ctx.clearRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(14, 10, 26, 0.6)';
  ctx.fillRect(0, 0, 1280, 800);
  chalkWords(ctx, GAME_NAME, 640, 92, 118, { align: 'center', colour: FIRELIGHT, spacing: 8 });
  chalkWords(ctx, `${IDEA_FIRST} ${IDEA_SECOND}`, 640, 176, 38, { align: 'center' });
  chalkWords(ctx, trueFactsLine(), 640, 218, 20, { align: 'center', colour: '#d9cfe8' });

  plank(ctx, 70, 252, 560, 392, { fill: '#3d2a1e', round: 12, alpha: 0.93 });
  chalkWords(ctx, 'HOW TO LIVE TILL DAWN', 92, 282, 26, { colour: FIRELIGHT });
  KEY_HELP.forEach(([keys, does], i) => {
    chalkWords(ctx, keys, 92, 316 + i * 30, 19, { colour: FIRELIGHT });
    chalkWords(ctx, does, 222, 316 + i * 30, 16, { colour: CHALK, outlineWidth: 3 });
  });

  plank(ctx, 650, 252, 560, 392, { fill: '#3d2a1e', round: 12, alpha: 0.93 });
  chalkWords(ctx, 'WHAT COMES OUT OF THE TREES', 672, 282, 26, { colour: FIRELIGHT });
  Object.values(CREATURE_KINDS).forEach((kind, i) => {
    const x = 672 + (i % 2) * 268;
    const y = 316 + Math.floor(i / 2) * 31;
    chalkWords(ctx, kind.name, x, y, 17.5, { colour: kind.ink });
    chalkWords(ctx, kind.does, x, y + 14, 10.8, { colour: '#e3d3b0', outlineWidth: 2.5 });
  });
  wrapWords(ctx, 'At night only lit ground is safe. A wall stops wind and claws, and throws a shadow lane they can walk. The same wood is fuel.', 672, 578, 516, 18, FIRELIGHT);

  const best = bestNights();
  if (best > 0) chalkWords(ctx, `BEST RUN: ${best} ${best === 1 ? 'NIGHT' : 'NIGHTS'} SURVIVED`, 640, 676, 24, { align: 'center', colour: '#d9cfe8' });
  chalkWords(ctx, 'PRESS ENTER TO MAKE CAMP', 640, 728, 40, { align: 'center', colour: CHALK, alpha: 0.7 + Math.sin(time * 4) * 0.3 });
}

export function wrapWords(ctx, text, x, y, width, size, colour = '#e3d3b0') {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length * size * 0.47 > width) {
      chalkWords(ctx, line, x, lineY, size, { colour, outlineWidth: 3 });
      line = word;
      lineY += size + 5;
    } else line = next;
  }
  if (line) chalkWords(ctx, line, x, lineY, size, { colour, outlineWidth: 3 });
  return lineY;
}
