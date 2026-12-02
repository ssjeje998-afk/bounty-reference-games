// The three flat tones every surface is printed in.
import * as THREE from 'three';

let ramp = null;

/** A stepped tone ramp: shadow, half tone, light, highlight. */
export function toneRamp() {
  if (ramp) return ramp;
  const steps = new Uint8Array([74, 74, 148, 148, 226, 226, 226, 255]);
  ramp = new THREE.DataTexture(steps, steps.length, 1, THREE.RedFormat);
  ramp.minFilter = THREE.NearestFilter;
  ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  return ramp;
}
