import * as THREE from '../../vendor/three.module.min.js';

export function createSteamPlumeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.78 },
      uCoreColor: { value: new THREE.Color('#6df2e3') },
      uEdgeColor: { value: new THREE.Color('#e8faf7') },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vPulse;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float billow = sin(uv.x * 12.0 - uTime * 7.0) * 0.12 * uv.y;
        pos.y += billow;
        pos.x += cos(uv.y * 8.0 + uTime * 5.0) * 0.08;
        vPulse = sin(uTime * 6.0 + uv.x * 8.0) * 0.5 + 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uCoreColor;
      uniform vec3 uEdgeColor;
      varying vec2 vUv;
      varying float vPulse;
      void main() {
        float edgeFade = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159);
        float verticalFade = 1.0 - smoothstep(0.55, 1.0, vUv.y);
        float wisps = sin(vUv.x * 16.0 - uTime * 8.5) * cos(vUv.y * 10.0 - uTime * 4.5);
        float density = clamp((0.58 + wisps * 0.28 + vPulse * 0.14) * edgeFade * verticalFade, 0.0, 1.0);
        vec3 col = mix(uCoreColor, uEdgeColor, clamp(vUv.y * 0.7 + wisps * 0.25, 0.0, 1.0));
        gl_FragColor = vec4(col, density * uOpacity);
      }
    `,
  });
}

export function updateSteamPlumeUniforms(material, time, opacity = 0.78) {
  if (!material?.uniforms) return;
  material.uniforms.uTime.value = time;
  material.uniforms.uOpacity.value = Math.max(0, Math.min(1, opacity));
}

export function setSteamPlumePalette(material, coreHex, edgeHex) {
  if (!material?.uniforms) return;
  if (coreHex) material.uniforms.uCoreColor.value.set(coreHex);
  if (edgeHex) material.uniforms.uEdgeColor.value.set(edgeHex);
}

export function resetSteamPlumeMaterial(material) {
  if (!material?.uniforms) return;
  material.uniforms.uOpacity.value = 0.78;
  material.uniforms.uCoreColor.value.set('#6df2e3');
  material.uniforms.uEdgeColor.value.set('#e8faf7');
}
