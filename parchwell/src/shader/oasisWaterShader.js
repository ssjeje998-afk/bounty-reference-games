import * as THREE from '../../vendor/three.module.min.js';

export function createOasisWaterMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uWellRatio: { value: 0.62 },
      uBoilPulse: { value: 0 },
      uDeepColor: { value: new THREE.Color('#137a76') },
      uSurfaceColor: { value: new THREE.Color('#2ec4b6') },
      uFoamColor: { value: new THREE.Color('#d9faf5') },
      uSteamColor: { value: new THREE.Color('#6df2e3') },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uBoilPulse;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float dist = length(uv - vec2(0.5)) * 2.0;
        float ripple = sin(dist * 16.0 - uTime * 3.2) * 0.028;
        float boil = sin(pos.x * 4.5 + uTime * 7.5) * cos(pos.z * 4.5 - uTime * 6.2) * 0.05 * uBoilPulse;
        pos.y += ripple + boil;
        vWave = ripple + boil;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uWellRatio;
      uniform float uBoilPulse;
      uniform vec3 uDeepColor;
      uniform vec3 uSurfaceColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSteamColor;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float radial = length(vUv - vec2(0.5)) * 2.0;
        if (radial > 1.0) discard;
        float ring = sin(radial * 20.0 - uTime * 3.4) * 0.5 + 0.5;
        vec3 base = mix(uDeepColor, uSurfaceColor, clamp(radial * 0.85 + ring * 0.18, 0.0, 1.0));
        float shore = smoothstep(0.84, 0.99, radial);
        vec3 col = mix(base, uFoamColor, shore * (0.45 + 0.25 * sin(uTime * 4.0 + radial * 12.0)));
        col = mix(col, uSteamColor, clamp(uBoilPulse * 0.65 + vWave * 3.0, 0.0, 0.75));
        float alpha = mix(0.92, 0.78, shore) * mix(0.75, 1.0, uWellRatio);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function updateOasisWaterUniforms(material, time, wellRatio, boilPulse = 0) {
  if (!material?.uniforms) return;
  material.uniforms.uTime.value = time;
  material.uniforms.uWellRatio.value = Math.max(0.05, Math.min(1, wellRatio));
  material.uniforms.uBoilPulse.value = Math.max(0, Math.min(1, boilPulse));
}
