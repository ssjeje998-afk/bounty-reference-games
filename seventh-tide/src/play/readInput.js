// One step's input for the rules, from the keys, the mouse and the camera.
import { moveVector } from './moveVector.js';

/** readInput({ keys, pointer, aim, yaw, busy }) */
export function readInput({ keys, pointer, aim, yaw, busy }) {
  const down = busy ? () => false : keys.down;
  const { mx, mz } = moveVector(down, yaw);
  return {
    mx, mz, aimX: aim.x, aimZ: aim.z,
    attack: !busy && pointer.left, throw: !!down('KeyF'), use: !!down('KeyE'), dodge: !!down('Space'),
    sprint: !!(down('ShiftLeft') || down('ShiftRight')), quiet: !!down('ControlLeft'),
  };
}
