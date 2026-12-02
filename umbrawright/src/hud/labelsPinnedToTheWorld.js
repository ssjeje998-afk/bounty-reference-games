// Words pinned to things in the 3D scene: the key prompt over what USE would work on, the burn offer over the
// wall beside you, the shadow preview over the piece you are placing, the numbers that float up from every hit
// and pickup, and the names of open shadow lanes at night.
import { POP_SECONDS } from '../feel/hitsAndPickupsReadInstantly.js';
import { drawItemIcon } from './itemIcons.js';
import { nameOfPiece } from '../build/everythingBuiltCastsAShadow.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { playerIsAtTheFire } from '../fire/fireFuelAndRadius.js';
import { nearestThingToUse } from '../gather/nearestThingToUse.js';
import { countOf } from '../inventory/beltOfSixSlots.js';
import { fireSource } from '../light/fireLightIsTheSafeGround.js';
import { worldToScreen } from '../render3d/sceneAndRenderer.js';
import { CHALK, FIRELIGHT, chalkWords, smudge, widthOfWords } from './charcoalAndChalkInk.js';

export function drawPinnedLabels(ctx, world, stage, time) {
  drawLaneNames(ctx, world, stage);
  drawFloats(ctx, world, stage);
  if (world.placing) {
    drawPlacingPreview(ctx, world, stage);
    return;
  }
  const thing = nearestThingToUse(world);
  if (thing && !world.player.work) {
    const at = worldToScreen(stage, thing.x, thing.kind === 'tree' ? 2.6 : 1.7, thing.z);
    tag(ctx, `[E] ${thing.label}`, at.x, at.y, 24, CHALK, 0.7);
  }
  if (playerIsAtTheFire(world) && (!world.fire.lit || world.fire.fuel < 60)) {
    const fire = world.fire;
    const at = worldToScreen(stage, fire.x, 0, fire.z);
    const words = fire.lit ? (countOf(world.belt, 'wood') ? '[F] FEED 1 WOOD: +13 s' : 'NO WOOD TO FEED IT') : '[F] LIGHT IT: 1 WOOD + 1 FLINT';
    tag(ctx, words, at.x, at.y + 34, 23, FIRELIGHT, 0.7);
  }
}

/** One line of words on a charcoal smudge, centred on a screen point and kept on screen. */
export function tag(ctx, text, x, y, size, colour, backing = 0.75) {
  const width = widthOfWords(ctx, text, size) + size * 0.9;
  // Words pinned to the world stay in the scene's part of the screen, clear of the panels at the edges.
  const cx = Math.max(Math.min(640, 322 + width / 2), Math.min(Math.max(640, 938 - width / 2), x));
  const cy = Math.max(96 + size, Math.min(684 - size, y));
  smudge(ctx, cx - width / 2, cy - size * 0.72, width, size * 1.44, backing);
  chalkWords(ctx, text, cx, cy + 1, size, { align: 'center', colour });
  return { x: cx, y: cy, width };
}

function drawPlacingPreview(ctx, world, stage) {
  const placing = world.placing;
  const at = worldToScreen(stage, placing.x, 2.9, placing.z);
  const lines = placing.preview.lines;
  const lane = Boolean(placing.preview.lane);
  let y = Math.max(130, at.y - lines.length * 32);
  const x = at.x;
  lines.forEach((line, i) => {
    tag(ctx, line, x, y, i === 0 ? 22 : 19, i === 0 ? (lane ? '#c9b8ff' : FIRELIGHT) : CHALK, 0.86);
    y += i === 0 ? 35 : 28;
  });
  const how = placing.ok ? `[SPACE] BUILD ${BUILDABLE_PIECES[placing.kind].name}   [R] TURN   [ESC] PUT AWAY` : placing.why;
  tag(ctx, how, 632, 664, 20, placing.ok ? CHALK : '#ff8a70', 0.8);
  if (lane) {
    const mid = worldToScreen(stage, (placing.preview.lane.innerX + placing.preview.lane.outerX) / 2, 0.1, (placing.preview.lane.innerZ + placing.preview.lane.outerZ) / 2);
    chalkWords(ctx, 'SHADOW TONIGHT', mid.x, mid.y, 24, { align: 'center', colour: '#c9b8ff' });
  }
}

function drawLaneNames(ctx, world, stage) {
  if (!world.light.dark || !fireSource(world)) return;
  const lanes = world.lanesNow ?? [];
  // Only the lane nearest you is named: that is the door to watch.
  const player = world.player;
  const nearest = [...lanes].sort((a, b) => Math.hypot(a.innerX - player.x, a.innerZ - player.z) - Math.hypot(b.innerX - player.x, b.innerZ - player.z)).slice(0, 1);
  nearest.forEach((lane) => {
    // The name sits on the lane's near outer corner, clear of whatever is coming down the middle of it.
    const corner = lane.corners[2].z > lane.corners[4].z ? lane.corners[2] : lane.corners[4];
    const at = worldToScreen(stage, lane.innerX * 0.2 + corner.x * 0.8, 0.1, lane.innerZ * 0.2 + corner.z * 0.8 - 0.1);
    const x = Math.max(400, Math.min(860, at.x + (world.camera.frame?.laneNameX ?? -30)));
    const y = Math.min(660, at.y + (world.camera.frame?.laneNameY ?? 0));
    chalkWords(ctx, 'SHADOW LANE', x, y, 30, { align: 'center', colour: '#d6c8ff' });
    chalkWords(ctx, `CAST BY YOUR ${nameOfPiece(world, lane.piece)}`, x, y + 27, 18, { align: 'center', colour: '#c9bcf8' });
  });
}

function drawFloats(ctx, world, stage) {
  for (const float of world.floats) {
    if (float.age < 0) continue;
    const at = worldToScreen(stage, float.x, (float.hit ? 1.5 : 2.2) + float.age * 1.3, float.z);
    const pop = float.age < POP_SECONDS ? 1 + (POP_SECONDS - float.age) * 5 : 1;
    const alpha = Math.min(1, (1.6 - float.age) * 2);
    const size = (float.hit ? 40 : float.item ? 30 : float.big ? 26 : 21) * pop;
    if (float.item) {
      // A pickup: the item's own icon beside the count, on a small charcoal smudge so it reads over anything.
      const width = widthOfWords(ctx, float.text, size);
      ctx.save();
      ctx.globalAlpha = alpha;
      smudge(ctx, at.x - width / 2 - size * 1.25, at.y - size * 0.7, width + size * 1.7, size * 1.4, 0.6);
      drawItemIcon(ctx, float.item, at.x - width / 2 - size * 0.5, at.y, size * 1.05);
      ctx.restore();
      chalkWords(ctx, float.text, at.x + size * 0.25, at.y + 1, size, { align: 'center', colour: float.colour, alpha });
    } else chalkWords(ctx, float.text, at.x, at.y, size, { align: 'center', colour: float.colour, alpha, outlineWidth: float.hit ? 9 : undefined });
  }
}
