// Walking: the stick (WASD or arrows) is screen-relative because the camera never turns, speed answers at once
// with a short ease, and the body turns to face the way it goes. Trees, built pieces and the fire ring are solid.
import { pushOutOfPieces } from '../build/piecesBlockTheWay.js';
import { turnToward } from '../creatures/moveOnlyThroughShadow.js';
import { WORLD_RADIUS, isInStream } from '../world/biomes.js';
import { isWearing } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';

export function walkAndFace(world, moveX, moveZ, dt) {
  const player = world.player;
  const length = Math.hypot(moveX, moveZ);
  const wading = isInStream(player.x, player.z) ? 0.55 : 1;
  const hungry = player.hunger <= 0 ? 0.75 : 1;
  const want = length > 0.01 && !player.work ? 1 : 0;
  player.moving += (want - player.moving) * Math.min(1, dt * 14);
  if (want) {
    const heading = Math.atan2(moveZ, moveX);
    player.facing = turnToward(player.facing, heading, dt * 14);
    const booted = isWearing(world.belt, 'hideBoots') ? ITEM_KINDS.hideBoots.walksFaster : 1;
    const speed = WALK_SPEED * wading * hungry * booted * player.moving;
    player.x += (moveX / length) * speed * dt;
    player.z += (moveZ / length) * speed * dt;
    player.stride += speed * dt;
  }
  for (const tree of world.trees) pushOutOfCircle(player, tree.x, tree.z, tree.felled ? 0.5 : 0.62);
  for (const rock of world.rocks) pushOutOfCircle(player, rock.x, rock.z, rock.size * 0.8 + 0.3);
  pushOutOfCircle(player, world.fire.x, world.fire.z, 0.95);
  pushOutOfPieces(world, player, 0.36, true);
  const fromCentre = Math.hypot(player.x, player.z);
  if (fromCentre > WORLD_RADIUS) {
    player.x *= WORLD_RADIUS / fromCentre;
    player.z *= WORLD_RADIUS / fromCentre;
  }
}

export const WALK_SPEED = 5.2;

function pushOutOfCircle(body, cx, cz, radius) {
  const dx = body.x - cx;
  const dz = body.z - cz;
  const distance = Math.hypot(dx, dz);
  if (distance < radius && distance > 0.0001) {
    body.x = cx + (dx / distance) * radius;
    body.z = cz + (dz / distance) * radius;
  }
}
