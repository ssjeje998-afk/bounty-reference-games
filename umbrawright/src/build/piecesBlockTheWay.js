// Walls and racks are solid: neither you nor a creature walks through one, and a lunge cannot pass one. A piece
// that is rammed loses strength and, at zero, comes down.
import { BUILDABLE_PIECES, footprintOf } from './buildablePieces.js';

export function pushOutOfPieces(world, body, radius, isYou = false) {
  for (const piece of world.pieces) {
    if (piece.fallen || !BUILDABLE_PIECES[piece.kind].blocksWalking) continue;
    // A gate opens for the hand that built it and for nothing else.
    if (isYou && BUILDABLE_PIECES[piece.kind].opensForYou) continue;
    const f = footprintOf(piece);
    const ex = f.bx - f.ax;
    const ez = f.bz - f.az;
    const along = Math.max(0, Math.min(1, ((body.x - f.ax) * ex + (body.z - f.az) * ez) / (ex * ex + ez * ez)));
    const nearX = f.ax + ex * along;
    const nearZ = f.az + ez * along;
    const dx = body.x - nearX;
    const dz = body.z - nearZ;
    const distance = Math.hypot(dx, dz);
    const gap = radius + 0.12;
    if (distance < gap && distance > 0.0001) {
      body.x = nearX + (dx / distance) * gap;
      body.z = nearZ + (dz / distance) * gap;
    }
  }
}

/** True when a solid piece stands on the straight line between two ground points. */
export function pieceStandsBetween(world, ax, az, bx, bz) {
  for (const piece of world.pieces) {
    if (piece.fallen || !BUILDABLE_PIECES[piece.kind].blocksWalking) continue;
    const f = footprintOf(piece);
    if (segmentsCross(ax, az, bx, bz, f.ax, f.az, f.bx, f.bz)) return true;
  }
  return false;
}

function segmentsCross(ax, az, bx, bz, cx, cz, dx, dz) {
  const side = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
  const d1 = side(cx, cz, dx, dz, ax, az);
  const d2 = side(cx, cz, dx, dz, bx, bz);
  const d3 = side(ax, az, bx, bz, cx, cz);
  const d4 = side(ax, az, bx, bz, dx, dz);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

export function ramPiece(world, piece, force) {
  piece.strength -= force;
  piece.wobble = 1;
  world.shake = Math.max(world.shake, 0.35);
  world.sounds.push('ram');
  world.puffs.push({ kind: 'chips', x: piece.x, z: piece.z, y: 1, age: 0 });
  if (piece.strength <= 0) {
    world.pieces.splice(world.pieces.indexOf(piece), 1);
    world.stats.piecesKnockedDown += 1;
    world.puffs.push({ kind: 'dust', x: piece.x, z: piece.z, y: 0.3, age: 0 });
    world.floats.push({ text: `${BUILDABLE_PIECES[piece.kind].name} KNOCKED DOWN`, x: piece.x, z: piece.z, age: 0, colour: '#ff8a5c', big: true });
    world.sounds.push('fall');
    return true;
  }
  return false;
}
