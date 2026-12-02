// Lays the whole HUD over the 3D view in a fixed order, panels aligned to the edges so the centre stays the
// scene: the run dial and the four tally sticks down the left, the forecast, the creature watch list and the
// choice panel down the right, the belt and the build strip along the bottom, the banner across the top.
import { drawIdeaBanner, drawNightBanner } from '../screens/ideaBannerWithTrueFacts.js';
import { drawThreatMarkers } from '../threat/edgeMarkerWithDistanceAndSeconds.js';
import { BELT_WIDTH, drawBelt, drawPouch } from './beltDrawnAsSixWoodenSlots.js';
import { drawBuildStrip } from './buildStripCostAndWhatItAnswers.js';
import { chalkWords } from './charcoalAndChalkInk.js';
import { drawChoicePanel, CHOICE_PANEL_HEIGHT } from './choicePanelSpendOneToSaveAnother.js';
import { drawCreatureWatchList } from './creatureWatchList.js';
import { drawDayNightDial } from './dayNightDial.js';
import { drawForecast } from './forecastLineDrawn.js';
import { drawPinnedLabels } from './labelsPinnedToTheWorld.js';
import { drawTallySticks } from './tallyStickReadouts.js';

/** The frame every HUD file agrees on: the scene keeps everything between the two columns and above the strip. */
export const HUD = { margin: 12, top: 88, left: 300, right: 318, stripTop: 716 };

export function drawHud(ctx, world, stage, time) {
  ctx.clearRect(0, 0, 1280, 800);
  drawHurtVignette(ctx, world);
  drawPinnedLabels(ctx, world, stage, time);
  drawThreatMarkers(ctx, world, stage, time);

  const leftX = HUD.margin;
  let y = HUD.top;
  y += drawTallySticks(ctx, world, leftX, y, HUD.left, time) + 8;
  y += drawDayNightDial(ctx, world, leftX, y, HUD.left, time) + 8;
  if (!world.craftOpen || world.light.darkness < 0.5) drawForecast(ctx, world, leftX, y, HUD.left, time);

  const rightX = 1280 - HUD.margin - HUD.right;
  y = HUD.top;
  drawCreatureWatchList(ctx, world, rightX, y, HUD.right, time);
  drawChoicePanel(ctx, world, rightX, (world.craftOpen ? HUD.stripTop - 30 : 792) - CHOICE_PANEL_HEIGHT, HUD.right, time);

  drawBelt(ctx, world, HUD.margin, HUD.stripTop);
  drawPouch(ctx, world, HUD.margin, HUD.stripTop - 24);
  const stripX = HUD.margin + BELT_WIDTH + 12;
  // The craft strip is put away until [C] wakes it, so the ground in front of you stays clear.
  if (world.craftOpen) drawBuildStrip(ctx, world, stripX, HUD.stripTop, 1280 - HUD.margin - stripX, time);
  else chalkWords(ctx, '[C] CRAFT   [N] BESTIARY   [SPACE] THRUST   [F] FEED FIRE', stripX + 4, HUD.stripTop + 60, 15.5, { colour: '#d9c9a8', outlineWidth: 3 });

  if (world.banner?.idea) drawIdeaBanner(ctx, Math.min(1, world.banner.age * 2, (world.banner.lasts ?? 7) - world.banner.age));
  else if (world.banner) drawNightBanner(ctx, world.banner);
  else chalkWords(ctx, '[N] FIELD NOTES   [P] PAUSE   [M] SOUND', 640, 22, 16, { align: 'center', colour: '#d9c9a8', alpha: 0.8, outlineWidth: 3 });
}

function drawHurtVignette(ctx, world) {
  const low = world.player.health < 30 ? 0.25 : 0;
  const hurt = Math.max(world.player.hurt * 0.6, low);
  if (hurt <= 0.01) return;
  const rim = ctx.createRadialGradient(640, 400, 260, 640, 400, 760);
  rim.addColorStop(0, 'rgba(160, 20, 10, 0)');
  rim.addColorStop(1, `rgba(190, 30, 14, ${hurt})`);
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, 1280, 800);
}
