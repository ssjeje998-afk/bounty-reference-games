// The one idea of the game in one line, with a thin line of facts under it counted from the game's own data.
// It is shown on the title and across the top of the screen as each night falls.
import { CHALK, FIRELIGHT, chalkWords, widthOfWords } from '../hud/charcoalAndChalkInk.js';
import { codexCounts } from './fieldNotesOfWhatStopsWhat.js';

export function drawIdeaBanner(ctx, alpha = 1, y = 0) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const shade = ctx.createLinearGradient(0, y, 0, y + 100);
  shade.addColorStop(0, 'rgba(14, 10, 26, 0.72)');
  shade.addColorStop(0.75, 'rgba(14, 10, 26, 0.55)');
  shade.addColorStop(1, 'rgba(14, 10, 26, 0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, y, 1280, 100);
  const size = 40;
  const first = widthOfWords(ctx, IDEA_FIRST, size);
  const left = 640 - (first + 16 + widthOfWords(ctx, IDEA_SECOND, size)) / 2;
  chalkWords(ctx, IDEA_FIRST, left, y + 28, size, { colour: CHALK });
  chalkWords(ctx, IDEA_SECOND, left + first + 16, y + 28, size, { colour: FIRELIGHT });
  // One line, whatever the counts come to: it is drawn a size smaller if it would not fit the screen.
  const facts = trueFactsLine();
  const factSize = Math.min(19, (19 * 1236) / Math.max(1, widthOfWords(ctx, facts, 19)));
  chalkWords(ctx, facts, 640, y + 64, factSize, { align: 'center', colour: '#e6dcf4', spacing: factSize < 19 ? 0 : 1 });
  ctx.restore();
}

export const GAME_NAME = 'UMBRAWRIGHT';
export const IDEA_FIRST = 'THEY LIVE IN SHADOW.';
export const IDEA_SECOND = 'EVERYTHING YOU BUILD CASTS ONE.';

/** Counted from the data the game runs on, so the line cannot drift from the truth. */
export function trueFactsLine() {
  const said = { CREATURES: 'CREATURES EACH WITH A COUNTER', PIECES: 'BUILDABLE PIECES' };
  return codexCounts().filter((line) => line.of !== 'RESOURCES').map((line) => `${line.count} ${said[line.of] ?? line.of}`).join(' · ');
}

export function drawNightBanner(ctx, banner) {
  const alpha = Math.min(1, banner.age * 2, 5 - banner.age);
  chalkWords(ctx, banner.text, 640, 30, 40, { align: 'center', colour: FIRELIGHT, alpha });
  chalkWords(ctx, banner.sub, 640, 66, 20, { align: 'center', colour: CHALK, alpha });
}
