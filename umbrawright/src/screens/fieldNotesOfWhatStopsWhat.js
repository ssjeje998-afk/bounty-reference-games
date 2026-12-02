// THE BESTIARY AND CODEX ([N] in a run): all sixteen creatures stood in the firelight (render3d/bestiaryLineUp.js
// draws the bodies), under each a charred board with its name, the one thing it does about light and shadow and
// the one crafted thing that stops it; and down the right the codex, a count of everything the game holds.
// Every word and number is read from the data the game runs on (creatures/creatureKinds.js, codexCounts below),
// so the page cannot drift from the rules.
import { BUILD_ORDER } from '../build/buildablePieces.js';
import { RECIPE_COUNT } from '../craft/recipes.js';
import { ALL_KINDS, CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { FEATS } from '../feats/featsEarnedInThisRun.js';
import { ALL_RESOURCES } from '../gather/gatherFromTheFarGrounds.js';
import { CHALK, FIRELIGHT, chalkWords, chalkWordsToFit, plank } from '../hud/charcoalAndChalkInk.js';
import { watchRows } from '../hud/creatureWatchList.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { LINE_UP, standOnScreen } from '../render3d/bestiaryLineUp.js';
import { RUN_NIGHTS } from '../run/sevenNightsToTheLongestNight.js';
import { WEATHER_KINDS } from '../weather/weatherFrontsByDay.js';
import { BIOMES } from '../world/biomes.js';

export function drawFieldNotes(ctx, world, time) {
  ctx.clearRect(0, 0, 1280, 800);
  const top = ctx.createLinearGradient(0, 0, 0, 70);
  top.addColorStop(0, 'rgba(14, 9, 24, 0.95)');
  top.addColorStop(1, 'rgba(14, 9, 24, 0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1280, 70);
  chalkWords(ctx, 'BESTIARY', 22, 30, 42, { colour: FIRELIGHT });
  chalkWords(ctx, `${ALL_KINDS.length} THINGS THAT LIVE IN SHADOW  ·  WHAT EACH DOES  ▸  WHAT STOPS IT`, 236, 32, 21, { colour: CHALK });
  const rows = new Map(watchRows(world, true).map((row) => [row.kind, row]));
  const width = LINE_UP.columnWidth - 8;
  ALL_KINDS.forEach((kind, i) => {
    const k = CREATURE_KINDS[kind];
    const at = standOnScreen(i);
    const x = at.x - width / 2;
    const y = at.y + 8;
    const row = rows.get(kind);
    const here = row && !row.absent;
    plank(ctx, x, y, width, 68, { fill: '#2a1c16', round: 8, alpha: 0.95, rim: 2.5, rimColour: k.ink });
    chalkWords(ctx, k.name, x + 9, y + 15, 22, { colour: k.ink });
    if (here) chalkWords(ctx, row.count > 1 ? `×${row.count} HERE` : 'HERE NOW', x + width - 8, y + 14, 12.5, { align: 'right', colour: row.urgent && Math.sin(time * 9) > 0 ? '#ff8a70' : CHALK, outlineWidth: 2.5 });
    chalkWordsToFit(ctx, k.does, x + 9, y + 36, 13.2, width - 18, { colour: CHALK, outlineWidth: 2.5 });
    chalkWordsToFit(ctx, `▸ ${k.counter}`, x + 9, y + 54, 13.6, width - 18, { colour: FIRELIGHT, outlineWidth: 2.5 });
  });
  drawCodex(ctx, world, LINE_UP.left + LINE_UP.columnWidth * LINE_UP.perRow + 6, 10);
}

/** The count of everything, each from the data it names: this is also where the facts line gets its numbers. */
export function codexCounts() {
  const count = (things) => Object.keys(things).length;
  return [
    { count: RUN_NIGHTS, of: 'NIGHTS', note: 'THE 7th IS THE LONGEST' },
    { count: count(CREATURE_KINDS), of: 'CREATURES', note: 'EACH WITH ONE COUNTER' },
    { count: RECIPE_COUNT, of: 'RECIPES', note: 'EACH MAKES A DIFFERENT THING' },
    { count: BUILD_ORDER.length, of: 'PIECES', note: 'WALLS LIGHTS ROOFS TRAPS' },
    { count: count(ITEM_KINDS), of: 'ITEMS', note: 'GATHERED AND CRAFTED' },
    { count: count(ALL_RESOURCES), of: 'RESOURCES', note: 'THINGS TO GATHER FROM' },
    { count: count(BIOMES), of: 'BIOMES', note: '4 NEAR, 4 FAR SOUTH' },
    { count: count(WEATHER_KINDS), of: 'WEATHERS', note: 'CLEAR + 6 THAT CHANGE THE NIGHT' },
    { count: FEATS.length, of: 'FEATS', note: 'TRACKED EVERY RUN' },
  ];
}

function drawCodex(ctx, world, x, y) {
  const width = 1280 - x - 10;
  const lines = codexCounts();
  const row = 78;
  plank(ctx, x, y, width, 780, { fill: '#241a2e', round: 12, alpha: 0.96, rim: 3, rimColour: FIRELIGHT });
  chalkWords(ctx, 'CODEX', x + width / 2, y + 26, 34, { align: 'center', colour: FIRELIGHT });
  chalkWords(ctx, `NIGHT ${Math.min(RUN_NIGHTS, world.stats.nights + 1)} OF ${RUN_NIGHTS}  ·  [N] BACK`, x + width / 2, y + 54, 14.5, { align: 'center', colour: '#d6c8ff', outlineWidth: 2.5 });
  lines.forEach((line, i) => {
    const top = y + 72 + i * row;
    plank(ctx, x + 8, top, width - 16, row - 6, { fill: i % 2 ? '#2e2238' : '#382a40', round: 8, rim: 1.5, alpha: 0.96, glow: false });
    chalkWords(ctx, String(line.count), x + 78, top + 31, 56, { align: 'right', colour: FIRELIGHT });
    chalkWords(ctx, line.of, x + 88, top + 24, 25, { colour: CHALK });
    chalkWordsToFit(ctx, line.note, x + 88, top + 50, 12.2, width - 16 - 88, { colour: '#d9c9a8', outlineWidth: 2.5 });
  });
}
