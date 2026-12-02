// Standing by a watchtower: how far you can name what is out there.
import { fixtureNear } from './fixtureNear.js';

/** Is the player standing by a watchtower? */
export const onWatch = (run) => run.player.onDeck && !!run.placed.watchtower && fixtureNear(run, 'watchtower', 2.6) !== null;

/** How far threats are named now. */
export const namingReach = (run) => (run.gear.spyglass ? 110 : 62) * (onWatch(run) ? 2 : 1);
