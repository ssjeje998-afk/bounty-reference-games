// A fixed three-quarter camera that follows you, and pulls back and leans toward a threat as it approaches, so
// the danger is on screen before it reaches the light. It also pulls back while you place a piece, to show the
// whole shadow the piece will cast.
import { dangerNow } from '../threat/eyesInTheDarkWarnBeforeArrival.js';
import { lerp } from '../world/compassWords.js';

export function stepCamera(world, dt) {
  const camera = world.camera;
  const player = world.player;
  const danger = dangerNow(world);
  let wantDistance = lerp(CLOSE, FAR, danger);
  let focusX = player.x;
  let focusZ = player.z;
  const nearest = world.warnings[0];
  if (nearest) {
    // Lean a share of the way toward the nearest threat, more as it gets close.
    const share = 0.1 + danger * 0.18;
    focusX = lerp(player.x, nearest.x, share);
    focusZ = lerp(player.z, nearest.z, share);
  }
  if (world.placing) wantDistance = Math.max(wantDistance, 17);
  if (camera.frame) {
    wantDistance = camera.frame.distance;
    focusX = camera.frame.x ?? focusX;
    focusZ = camera.frame.z ?? focusZ;
  }
  const ease = Math.min(1, dt * 2.2);
  camera.danger = danger;
  camera.distance = lerp(camera.distance, wantDistance, ease);
  camera.focusX = lerp(camera.focusX, focusX, Math.min(1, dt * 5));
  camera.focusZ = lerp(camera.focusZ, focusZ, Math.min(1, dt * 5));
}

export const CLOSE = 12;
export const FAR = 18.5;
/** The camera sits this far above the horizon as seen from the focus (radians)... */
export const CAMERA_RISE = 0.6;
/** ...but looks along a flatter line, so the treeline and a band of sky stay in the top of the frame. */
export const CAMERA_PITCH = 0.454;

/** Where the camera sits for a given focus and distance (y up, looking north toward -z), and the point it looks at. */
export function cameraPlace(camera) {
  // A held frame (the photo-mode the screenshot scenes use) may sit lower and closer than the play camera.
  const rise = camera.frame?.rise ?? CAMERA_RISE;
  const pitch = camera.frame?.pitch ?? CAMERA_PITCH;
  const x = camera.focusX;
  const y = Math.sin(rise) * camera.distance;
  const z = camera.focusZ + Math.cos(rise) * camera.distance;
  return { x, y, z, lookX: x, lookY: y - Math.sin(pitch) * 10, lookZ: z - Math.cos(pitch) * 10 };
}
