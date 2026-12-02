// Placing mode: the piece floats one stride ahead of you, snapped to a half-metre grid; R turns it 45 degrees; the ground
// shows the shadow it will cast tonight before any wood is spent. Confirm pays the cost and stands it up.
import { canPay, pay } from '../inventory/beltOfSixSlots.js';
import { noteBuilt } from '../score/nightsSurvived.js';
import { isInStream } from '../world/biomes.js';
import { BUILDABLE_PIECES, TURNS } from './buildablePieces.js';
import { shadowPreviewFor } from './shadowPreviewWhilePlacing.js';

export function startPlacing(world, kind) {
  world.placing = { kind, rot: 0, x: 0, z: 0, ok: false, why: '', preview: null };
  aimThePiece(world);
}

/** Pieces snap to a half-metre grid, fine enough for diagonal walls to meet end to end. */
export const GRID = 0.5;

/** Keeps the ghost piece in front of the player and refreshes its shadow preview. */
export function aimThePiece(world) {
  const placing = world.placing;
  if (!placing) return;
  const player = world.player;
  const reach = BUILDABLE_PIECES[placing.kind].roofs ? 1.4 : 2;
  placing.x = Math.round((player.x + Math.cos(player.facing) * reach) / GRID) * GRID;
  placing.z = Math.round((player.z + Math.sin(player.facing) * reach) / GRID) * GRID;
  const onFire = Math.hypot(placing.x - world.fire.x, placing.z - world.fire.z) < 0.9;
  const taken = world.pieces.some((piece) => Math.hypot(piece.x - placing.x, piece.z - placing.z) < 0.9 && (piece.rot === placing.rot || piece.kind !== 'wall' || placing.kind !== 'wall'));
  const tree = world.trees.some((t) => !t.felled && Math.hypot(t.x - placing.x, t.z - placing.z) < 1);
  placing.why = '';
  const ring = BUILDABLE_PIECES[placing.kind].ringsTheFire;
  if (ring) {
    // A hearth ring goes on the fire itself, wherever you stand to lay it, and a fire has one ring.
    placing.x = world.fire.x;
    placing.z = world.fire.z;
  }
  if (ring && world.pieces.some((piece) => piece.kind === placing.kind)) placing.why = 'THE FIRE HAS ITS RING';
  else if (ring && Math.hypot(player.x - world.fire.x, player.z - world.fire.z) > 3.2) placing.why = 'STAND AT THE FIRE TO LAY IT';
  else if (ring) placing.why = canPay(world.belt, BUILDABLE_PIECES[placing.kind].cost) ? '' : 'NOT ENOUGH ON THE BELT';
  else if (onFire && !BUILDABLE_PIECES[placing.kind].roofs) placing.why = 'NOT ON THE FIRE';
  else if (taken) placing.why = 'SOMETHING STANDS THERE';
  else if (tree) placing.why = 'A TREE STANDS THERE';
  else if (isInStream(placing.x, placing.z)) placing.why = 'NOT IN THE STREAM';
  else if (!canPay(world.belt, BUILDABLE_PIECES[placing.kind].cost)) placing.why = 'NOT ENOUGH ON THE BELT';
  placing.ok = placing.why === '';
  placing.preview = shadowPreviewFor(world, placing);
}

export function turnThePiece(world) {
  if (!world.placing) return;
  world.placing.rot = (world.placing.rot + 1) % TURNS;
  world.sounds.push('tick');
}

export function confirmPlacing(world) {
  const placing = world.placing;
  if (!placing) return false;
  aimThePiece(world);
  if (!placing.ok) {
    world.sounds.push('no');
    world.floats.push({ text: placing.why, x: placing.x, z: placing.z, age: 0, colour: '#ff9c7a' });
    return false;
  }
  pay(world.belt, BUILDABLE_PIECES[placing.kind].cost);
  world.pieces.push(newPiece(placing.kind, placing.x, placing.z, placing.rot, world.time));
  world.stats.piecesBuilt += 1;
  noteBuilt(world, placing.kind);
  if (placing.preview.lane) world.stats.lanesOpened += 1;
  world.sounds.push('build');
  world.puffs.push({ kind: 'dust', x: placing.x, z: placing.z, y: 0.2, age: 0 });
  world.floats.push({ text: `${BUILDABLE_PIECES[placing.kind].name} BUILT`, x: placing.x, z: placing.z, age: 0, colour: '#ffe2a0' });
  // Keep placing while the belt can pay for another of the same kind: walls go up in rows.
  if (!canPay(world.belt, BUILDABLE_PIECES[placing.kind].cost)) world.placing = null;
  return true;
}

export function newPiece(kind, x, z, rot = 0, builtAt = 0) {
  return { kind, x, z, rot, strength: BUILDABLE_PIECES[kind].strength, hung: [], caught: null, usesLeft: BUILDABLE_PIECES[kind].snares?.uses ?? 0, fallen: false, wobble: 0, builtAt };
}
