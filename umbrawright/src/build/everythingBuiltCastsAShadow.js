// THE RULE HALF OF THE IDEA. Every wall, rack and roof post (and every tree trunk near the fire) blocks the
// rays of a light. The renderer draws those shadows with its shadow map; this file answers the same question for
// the rules, so the dark wedge you see behind a wall is exactly the ground the creatures may walk.
import { BUILDABLE_PIECES, footprintOf } from './buildablePieces.js';
import { compassWord } from '../world/compassWords.js';

export function shadowCastersOf(world, extraPiece = null) {
  const segments = [];
  const posts = [];
  const pieces = extraPiece ? [...world.pieces, extraPiece] : world.pieces;
  for (const piece of pieces) {
    const kind = BUILDABLE_PIECES[piece.kind];
    if (piece.fallen) continue;
    if (kind.shadowHalfLength) segments.push({ ...footprintOf(piece), piece });
    if (kind.shadowPosts) {
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) posts.push({ x: piece.x + sx * kind.shadowPosts, z: piece.z + sz * kind.shadowPosts, r: 0.1, piece });
    }
  }
  for (const tree of world.trees) {
    if (!tree.felled && Math.hypot(tree.x - world.fire.x, tree.z - world.fire.z) < 13) posts.push({ x: tree.x, z: tree.z, r: 0.28, tree });
  }
  return { segments, posts };
}

/** How far a ray from (sx, sz) at `angle` gets before something built stops it, up to `maxReach`. */
export function rayReach(casters, sx, sz, angle, maxReach) {
  const dx = Math.cos(angle);
  const dz = Math.sin(angle);
  let reach = maxReach;
  for (const s of casters.segments) {
    const ex = s.bx - s.ax;
    const ez = s.bz - s.az;
    const cross = dx * ez - dz * ex;
    if (Math.abs(cross) < 1e-9) continue;
    const t = ((s.ax - sx) * ez - (s.az - sz) * ex) / cross;
    const u = ((s.ax - sx) * dz - (s.az - sz) * dx) / cross;
    if (t > 0.05 && t < reach && u >= 0 && u <= 1) reach = t;
  }
  for (const p of casters.posts) {
    const along = (p.x - sx) * dx + (p.z - sz) * dz;
    if (along <= p.r || along >= reach) continue;
    const off = Math.abs((p.x - sx) * dz - (p.z - sz) * dx);
    if (off < p.r) reach = along - Math.sqrt(p.r * p.r - off * off);
  }
  return reach;
}

/** True when something built stands between the light at (sx, sz) and the point (px, pz). */
export function shadowFallsOn(casters, sx, sz, px, pz) {
  const distance = Math.hypot(px - sx, pz - sz);
  if (distance < 0.05) return false;
  return rayReach(casters, sx, sz, Math.atan2(pz - sz, px - sx), distance) < distance - 0.02;
}

/** A wall is named for where it stands from the fire: THE NORTH WALL, THE SOUTH-EAST DRYING RACK. */
export function nameOfPiece(world, piece) {
  return `${compassWord(piece.x - world.fire.x, piece.z - world.fire.z)} ${BUILDABLE_PIECES[piece.kind].name}`;
}

/**
 * The shadow lane one piece opens in a light of the given radius: a wedge from the piece out to the edge of the
 * light. Returns null when the piece stands outside the light (no lane) or casts nothing.
 */
export function shadowLaneBehind(source, piece, radiusToward) {
  const kind = BUILDABLE_PIECES[piece.kind];
  if (!kind.shadowHalfLength && !kind.shadowPosts) return null;
  const half = kind.shadowHalfLength ?? kind.shadowPosts;
  const f = kind.shadowHalfLength ? footprintOf(piece) : { ax: piece.x - half, az: piece.z - half, bx: piece.x + half, bz: piece.z + half };
  const distance = Math.hypot(piece.x - source.x, piece.z - source.z);
  const midAngle = Math.atan2(piece.z - source.z, piece.x - source.x);
  const edge = radiusToward(source, midAngle);
  if (distance >= edge - 0.3 || distance < 0.2) return null;
  const angleA = Math.atan2(f.az - source.z, f.ax - source.x);
  const angleB = Math.atan2(f.bz - source.z, f.bx - source.x);
  const reachA = radiusToward(source, angleA);
  const reachB = radiusToward(source, angleB);
  return {
    piece,
    from: compassWord(piece.x - source.x, piece.z - source.z),
    length: edge - distance,
    width: Math.hypot(f.bx - f.ax, f.bz - f.az) * (edge / Math.max(0.5, distance)),
    reachesToFire: distance,
    // Where a creature coming down the lane ends up: just behind the piece.
    innerX: piece.x + Math.cos(midAngle) * 0.7,
    innerZ: piece.z + Math.sin(midAngle) * 0.7,
    outerX: source.x + Math.cos(midAngle) * edge,
    outerZ: source.z + Math.sin(midAngle) * edge,
    corners: [
      { x: f.ax, z: f.az },
      { x: f.bx, z: f.bz },
      { x: source.x + Math.cos(angleB) * reachB, z: source.z + Math.sin(angleB) * reachB },
      { x: source.x + Math.cos(midAngle) * edge, z: source.z + Math.sin(midAngle) * edge },
      { x: source.x + Math.cos(angleA) * reachA, z: source.z + Math.sin(angleA) * reachA },
    ],
  };
}
