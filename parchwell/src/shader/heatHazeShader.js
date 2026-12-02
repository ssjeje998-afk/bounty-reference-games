import * as THREE from '../../vendor/three.module.min.js';

export function createHeatHazeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uStrength: { value: 0.35 },
      uWarmColor: { value: new THREE.Color('#ffcf84') },
      uCoolColor: { value: new THREE.Color('#6df2e3') },
      uBoilMix: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.y += sin(pos.x * 2.0 + uTime * 3.0) * 0.04;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uStrength;
      uniform vec3 uWarmColor;
      uniform vec3 uCoolColor;
      uniform float uBoilMix;
      varying vec2 vUv;
      void main() {
        float waveA = sin(vUv.y * 22.0 - uTime * 4.2 + sin(vUv.x * 8.0) * 1.4);
        float waveB = cos(vUv.x * 14.0 + uTime * 2.6);
        float shimmer = (waveA * 0.6 + waveB * 0.4) * 0.5 + 0.5;
        float band = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        vec3 col = mix(uWarmColor, uCoolColor, clamp(uBoilMix, 0.0, 1.0));
        float alpha = shimmer * band * uStrength * 0.24;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function updateHeatHazeUniforms(material, time, strength = 0.35, boilMix = 0) {
  if (!material?.uniforms) return;
  material.uniforms.uTime.value = time;
  material.uniforms.uStrength.value = Math.max(0, Math.min(1, strength));
  material.uniforms.uBoilMix.value = Math.max(0, Math.min(1, boilMix));
}

export function resetHeatHazeDefaults(material) {
  if (!material?.uniforms) return;
  material.uniforms.uStrength.value = 0.25;
  material.uniforms.uBoilMix.value = 0;
}

export function setHeatHazeColors(material, warmHex, coolHex) {
  if (!material?.uniforms) return;
  if (warmHex) material.uniforms.uWarmColor.value.set(warmHex);
  if (coolHex) material.uniforms.uCoolColor.value.set(coolHex);
}

export function computeHeatHazeStrength(tempC, boilPulse = 0) {
  const heatPart = Math.max(0, (tempC - 34) / 14) * 0.65;
  return Math.min(1, Math.max(heatPart, boilPulse * 0.85));
}
