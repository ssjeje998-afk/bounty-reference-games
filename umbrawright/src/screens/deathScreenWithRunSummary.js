// The end of a run: what took you, how many nights you lasted, and a tally of the whole run cut into a plank
// (wood chopped, pieces built, lanes opened, what you burned for light), with the score and how to start again.
// Beside it stands the roster of what lives in the dark, the one that took you marked.
import { CHALK, CHARCOAL, FIRELIGHT, chalkWords, plank } from '../hud/charcoalAndChalkInk.js';
import { drawCreatureRoster } from '../hud/creatureRosterDrawn.js';
import { RUN_NIGHTS } from '../run/sevenNightsToTheLongestNight.js';
import { bestNights, runSummaryLines, scoreOfRun } from '../score/nightsSurvived.js';
import { FEATS, featsEarned } from '../feats/featsEarnedInThisRun.js';
import { wrapWords } from './titleWithHowToPlay.js';

export function drawDeathScreen(ctx, world, time) {
  const since = world.time - world.over.at;
  const stats = world.stats;
  ctx.fillStyle = `rgba(14, 10, 26, ${Math.min(0.5, since * 0.7)})`;
  ctx.fillRect(0, 0, 1280, 800);
  const won = Boolean(world.over.won);
  chalkWords(ctx, won ? 'SEVEN NIGHTS HELD' : 'THE DARK HAS YOU', 640, 84, 84, { align: 'center', colour: won ? FIRELIGHT : '#ff6a55', spacing: 5 });
  chalkWords(ctx, won ? 'THE LONGEST NIGHT IS OVER AND YOUR FIRE IS STILL LIT.' : `${CAUSES[world.over.cause] ?? `A ${world.over.cause} REACHED YOU FROM THE DARK.`}  (NIGHT ${Math.min(RUN_NIGHTS, stats.nights + 1)} OF ${RUN_NIGHTS})`, 640, 150, 26, { align: 'center' });

  drawCreatureRoster(ctx, 750, 186, 480, world.over.cause);
  ctx.save();
  ctx.translate(-250, 0);
  plank(ctx, 300, 190, 680, 470, { fill: '#3d2a1e', round: 14 });
  chalkWords(ctx, String(stats.nights), 420, 262, 120, { align: 'center', colour: FIRELIGHT });
  chalkWords(ctx, `OF ${RUN_NIGHTS} NIGHTS HELD`, 520, 246, 40, { colour: CHALK });
  // One tally mark for every night lived through, in fives.
  ctx.save();
  ctx.strokeStyle = FIRELIGHT;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < Math.min(30, stats.nights); i += 1) {
    const x = 524 + i * 13 + Math.floor(i / 5) * 12;
    ctx.beginPath();
    if (i % 5 === 4) { ctx.moveTo(x - 58, 300); ctx.lineTo(x - 2, 282); } else { ctx.moveTo(x, 280); ctx.lineTo(x, 302); }
    ctx.stroke();
  }
  ctx.restore();
  runSummaryLines(stats).slice(1).forEach(([name, value], i) => {
    const y = 334 + i * 25.5;
    chalkWords(ctx, name, 340, y, 20, { colour: '#e3d3b0', outlineWidth: 3 });
    chalkWords(ctx, String(value), 940, y, 24, { align: 'right', colour: FIRELIGHT });
    ctx.fillStyle = CHARCOAL;
    ctx.fillRect(340, y + 13, 600, 2);
  });
  const earned = featsEarned(stats);
  chalkWords(ctx, `SCORE ${scoreOfRun(stats)}  ·  FEATS ${earned.length} OF ${FEATS.length}  ·  BEST RUN ${Math.max(bestNights(), stats.nights)} NIGHTS`, 640, 634, 23, { align: 'center', colour: CHALK });
  // The feats this run earned, by name, under the plank.
  wrapWords(ctx, earned.length ? `FEATS: ${earned.map((feat) => feat.name).join(' · ')}` : 'NO FEATS THIS RUN: LIGHT THE FIRE, BUILD, AND LEARN WHAT STOPS EACH OF THEM.', 304, 682, 660, 14.5, FIRELIGHT);
  ctx.restore();
  chalkWords(ctx, 'PRESS ENTER TO MAKE A NEW CAMP', 640, 764, 34, { align: 'center', alpha: 0.7 + Math.sin(time * 4) * 0.3 });
}

const CAUSES = {
  HUNGER: 'YOU STARVED. RAW FOOD BARELY FEEDS: COOK IT OR DRY IT.',
  COLD: 'YOU FROZE. WARMTH ONLY COMES BACK INSIDE THE FIRELIGHT.',
  STILT: 'A STILT REACHED IN OVER THE EDGE OF YOUR SHRINKING LIGHT.',
  'LANE RUNNER': 'THE PACK CAME DOWN A SHADOW LANE YOU BUILT.',
  BRUNT: 'THE BRUNT BROKE THROUGH WHAT YOU BUILT.',
  STOCKSTILL: 'THE STOCKSTILL MOVED WHILE YOU LOOKED AWAY.',
  SOOTHOUND: 'THE SOOTHOUND WALKED UP YOUR OWN SMOKE.',
  DIMWALKER: 'THE DIMWALKER STOOD IN THE DIM RING OF YOUR LIGHT.',
  MIREBACK: 'THE MIREBACK CAME THROUGH WITH THE RAIN.',
  TINDERGRUB: 'YOU REACHED INTO A WOODPILE THE LIGHT DID NOT REACH.',
  GREASEMAW: 'THE GREASEMAW CAME FOR THE WARM FOOD ON YOUR BELT.',
};
