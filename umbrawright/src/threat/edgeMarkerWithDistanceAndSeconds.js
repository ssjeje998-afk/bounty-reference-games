// Draws each warning as a marker: pinned over the creature when it is on screen, or clamped to the screen edge
// with an arrow when it is not, so a threat is named and timed before it can be seen properly.
import { CHARCOAL, chalkWords, smudge, widthOfWords } from '../hud/charcoalAndChalkInk.js';
import { worldToScreen } from '../render3d/sceneAndRenderer.js';
import { warningWords } from './eyesInTheDarkWarnBeforeArrival.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';

export function drawThreatMarkers(ctx, world, stage, time) {
  const placed = [];
  const bodies = bodiesOnScreen(world, stage);
  world.warnings.slice(0, 3).forEach((warning, i) => {
    const at = worldToScreen(stage, warning.x, warning.height + 1.7, warning.z);
    const words = warningWords(warning);
    const urgent = warning.seconds < 4 || warning.windingUp || warning.urgent;
    const size = i === 0 ? 20 : 18;
    const width = widthOfWords(ctx, words, size) + 56;
    // Markers keep to the scene's part of the screen: between the two columns of panels, above the strip.
    let x = Math.max(324 + width / 2, Math.min(940 - width / 2, at.x));
    let y = Math.max(TOP_MARGIN + i * 4, Math.min(640, at.y - 14));
    // A creature standing under the left column is named just below the panels, beside its head.
    if (at.x < 300) y = Math.max(y, 372 + i * 4);
    // A marker never sits on top of you: it lifts clear of your head instead.
    const head = worldToScreen(stage, world.player.x, 2.9, world.player.z);
    const feet = worldToScreen(stage, world.player.x, 0, world.player.z);
    if (Math.abs(x - head.x) < width / 2 + 24 && y > head.y - size && y < feet.y + size) y = Math.max(TOP_MARGIN, head.y - size * 1.1);
    // A marker never covers a creature, you, the fire or anything built, nor another marker: it moves to the
    // nearest clear spot (up, down or aside) and points from there.
    ({ x, y } = clearSpot(bodies, placed, x, y, width, size));
    placed.push({ x, y, width, size });
    const offScreen = at.behind || at.x < 0 || at.x > 1280 || at.y < TOP_MARGIN - 30;
    const aside = Math.abs(at.x - x) > width / 2;
    const colour = COLOURS[warning.kind] ?? CREATURE_KINDS[warning.kind].ink;
    const pulse = urgent ? 0.75 + Math.sin(time * 12) * 0.25 : 1;
    smudge(ctx, x - width / 2, y - size * 0.75, width, size * 1.5, 0.85);
    ctx.save();
    ctx.strokeStyle = colour;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - size * 0.75, width, size * 1.5, 10);
    ctx.stroke();
    // A pair of eyes in the creature's own colour, set the way that creature's eyes are set.
    ctx.fillStyle = colour;
    const ex = x - width / 2 + 22;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      if (warning.kind === 'brunt') ctx.rect(ex - 12, y - 3, 24, 6);
      else ctx.arc(ex + side * (warning.kind === 'stilt' ? 10 : 5), y, warning.kind === 'stilt' ? 4.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // The pointer: down to the creature, or off the top edge toward it.
    ctx.beginPath();
    if (aside && !offScreen) {
      // The creature stands under a panel: the pointer leaves the marker's end toward it.
      const end = at.x < x ? x - width / 2 : x + width / 2;
      const way = at.x < x ? -1 : 1;
      ctx.moveTo(end, y - 8);
      ctx.lineTo(end + way * 13, y);
      ctx.lineTo(end, y + 8);
    } else if (offScreen) {
      ctx.moveTo(x - 9, y - size * 0.75);
      ctx.lineTo(x, y - size * 0.75 - 13);
      ctx.lineTo(x + 9, y - size * 0.75);
    } else {
      ctx.moveTo(x - 9, y + size * 0.75);
      ctx.lineTo(x, y + size * 0.75 + 13);
      ctx.lineTo(x + 9, y + size * 0.75);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    chalkWords(ctx, words, x + 18, y + 1, size, { align: 'center', colour, outline: CHARCOAL });
  });
}

/** The screen boxes of everything a marker must not cover: creatures, you, the fire, and standing pieces. */
function bodiesOnScreen(world, stage) {
  const boxes = [];
  const box = (x, z, tall, wide) => {
    const foot = worldToScreen(stage, x, 0, z);
    const top = worldToScreen(stage, x, tall, z);
    const side = worldToScreen(stage, x + wide, 0, z);
    if (foot.behind) return;
    boxes.push({ left: foot.x - (side.x - foot.x), right: side.x, top: top.y, bottom: foot.y });
  };
  for (const creature of world.creatures) if (!creature.gone && !creature.under) box(creature.x, creature.z, CREATURE_KINDS[creature.kind].eyeHeight * 1.5 + 0.9, CREATURE_KINDS[creature.kind].girth * 2 + 0.9);
  // The air just over your head is kept clear too, so no marker seems to name you.
  box(world.player.x, world.player.z, 4.4, 1.3);
  if (world.fire.lit) box(world.fire.x, world.fire.z, 2.0, 1.1);
  for (const piece of world.pieces) if (!piece.fallen && piece.kind !== 'snare') box(piece.x, piece.z, BUILDABLE_PIECES[piece.kind].height * 1.25, 1.2);
  return boxes;
}

function clearSpot(bodies, placed, x, y, width, size) {
  const half = size * 0.75 + 4;
  const free = (cx, cy) => !bodies.some((body) => cx + width / 2 > body.left && cx - width / 2 < body.right && cy + half > body.top && cy - half < body.bottom)
    && !placed.some((other) => Math.abs(other.x - cx) < (other.width + width) / 2 + 8 && Math.abs(other.y - cy) < (other.size + size) * 0.85);
  let best = null;
  for (let across = -8; across <= 8; across += 1) {
    const cx = x + across * 30;
    if (cx < 324 + width / 2 || cx > 940 - width / 2) continue;
    for (let up = -60; up <= 60; up += 1) {
      const cy = y + up * 6;
      if (cy < TOP_MARGIN || cy > 640) continue;
      const cost = Math.abs(across) * 30 * 0.7 + Math.abs(up) * 6;
      if ((!best || cost < best.cost) && free(cx, cy)) best = { x: cx, y: cy, cost };
    }
  }
  return best ?? { x, y };
}

const TOP_MARGIN = 108;
const COLOURS = { stilt: '#ffe6a0', runner: '#7dffd0', brunt: '#ff6a5a' };
