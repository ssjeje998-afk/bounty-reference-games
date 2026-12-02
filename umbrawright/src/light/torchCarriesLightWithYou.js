// A torch is a small circle of safe ground that walks with you, and it burns down while it is in your hand at
// night. It is how you fetch wood after dark; when it gutters the dark closes in at once. A RESIN TORCH is a
// wider circle that lasts twice as long and does not mind rain; each kind of torch keeps its own burn time.
import { heldTool, selectedItem, takeFromBelt } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';

/** The torch in the hand: its item, its light and how long it burns. Only call when a torch is held. */
export function torchInHand(world) {
  const item = selectedItem(world.belt);
  return { item, ...ITEM_KINDS[item] };
}

export function burnTheTorchDown(world, dt) {
  const player = world.player;
  if (heldTool(world.belt) !== 'torch') return;
  if (!world.light.dark) return;
  const torch = torchInHand(world);
  player[torch.timer] -= dt * (torch.rainproof ? 1 : 1 + world.weather.rain * 0.6);
  if (player[torch.timer] <= 0) {
    takeFromBelt(world.belt, torch.item, 1);
    player[torch.timer] = torch.burnsFor;
    world.floats.push({ text: `${torch.name} BURNT OUT`, x: player.x, z: player.z, age: 0, colour: '#ff8a5c' });
    world.sounds.push('snuff');
  }
}

export const TORCH_SECONDS = 55;
