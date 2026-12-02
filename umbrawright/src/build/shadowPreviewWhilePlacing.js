// Before you pay for a piece you are shown the shadow it WILL cast tonight, with the fire fed to its full reach:
// the wedge is drawn on the ground and said in words ("THIS WALL OPENS A SHADOW LANE FROM THE NORTH"), together
// with what the piece buys you (a windbreak, a dry fire), so the choice is an informed one.
import { WIDEST_REACH } from '../fire/fireFuelAndRadius.js';
import { radiusToward } from '../light/fireLightIsTheSafeGround.js';
import { WINDBREAK_REACH, leanOfTheLight } from '../weather/windBendsTheLight.js';
import { BUILDABLE_PIECES } from './buildablePieces.js';
import { shadowLaneBehind } from './everythingBuiltCastsAShadow.js';

export function shadowPreviewFor(world, placing) {
  const kind = BUILDABLE_PIECES[placing.kind];
  const lean = leanOfTheLight(world);
  const tonight = { kind: 'fire', x: world.fire.x, z: world.fire.z, radius: WIDEST_REACH, lean: lean.amount, leanAngle: lean.angle };
  const lane = shadowLaneBehind(tonight, placing, radiusToward);
  const lines = [];
  if (lane) {
    lines.push(`THIS ${kind.name} OPENS A SHADOW LANE FROM THE ${lane.from}`);
    lines.push(`${lane.length.toFixed(0)} m LONG, ENDING ${lane.reachesToFire.toFixed(0)} m FROM THE FIRE`);
  } else if (kind.lightRadius) {
    lines.push(kind.needsFirelight ? `BOUNCES FIRELIGHT ${kind.lightRadius.toFixed(0)} m ROUND IT WHILE THE FIRE CAN SEE IT` : `A ${kind.name} LIGHTS ${kind.lightRadius.toFixed(0)} m AND CASTS NO SHADOW`);
  } else if (!kind.shadowHalfLength && !kind.shadowPosts) {
    lines.push(`A ${kind.name} CASTS NO SHADOW: IT OPENS NO LANE`);
  } else {
    lines.push(`OUTSIDE THE FIRELIGHT: THIS ${kind.name} OPENS NO LANE`);
  }
  const gain = whatItBuys(world, placing);
  if (gain) lines.push(gain);
  return { lane, lines, tonight };
}

function whatItBuys(world, placing) {
  const kind = BUILDABLE_PIECES[placing.kind];
  const dx = placing.x - world.fire.x;
  const dz = placing.z - world.fire.z;
  const distance = Math.hypot(dx, dz);
  const wind = world.weather.wind;
  if (kind.roofs) return distance < 1.3 ? 'OVER THE FIRE: RAIN CANNOT SHRINK IT' : 'A DRY PLACE TO STAND IN RAIN';
  if (placing.kind === 'wall' || placing.kind === 'rack') {
    const upwind = distance > 0.1 ? -(dx * wind.dx + dz * wind.dz) / distance : 0;
    if (distance < WINDBREAK_REACH && upwind > 0.6) return 'WINDBREAK: HALVES THE WIND ON THE FIRE';
    if (placing.kind === 'wall') return 'BLOCKS CLAWS, NOT THE WIND FROM HERE';
  }
  return '';
}
