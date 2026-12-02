// Fog does not shrink the light; it hides where the light ends. The chalk edge fades, eyes in the dark are seen
// later, and so the warning arrives with fewer seconds on it. Three more things move the same numbers: an
// overcast sky and a duskflock overhead both take the starlight away, and a watch platform gives sight back.
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { starlightUnderTheFlock } from '../creatures/duskflockDimsTheStarlight.js';
import { starlightUnderOvercast } from './overcastHidesTheMoon.js';

export function fogOnTheEdge(world) {
  const fog = world.weather.fog;
  const starlight = starlightUnderTheFlock(world) * starlightUnderOvercast(world);
  const lookout = world.pieces.reduce((best, piece) => Math.max(best, piece.fallen ? 1 : BUILDABLE_PIECES[piece.kind].seesFurther ?? 1), 1);
  return {
    edgeInk: (1 - fog * 0.72) * (0.4 + starlight * 0.6),
    // How far away a pair of eyes can be seen (and a warning raised).
    eyesSeenWithin: EYES_SEEN_WITHIN * (1 - fog * 0.55) * starlight * lookout,
    viewDistance: 95 - fog * 62,
  };
}

export const EYES_SEEN_WITHIN = 30;
