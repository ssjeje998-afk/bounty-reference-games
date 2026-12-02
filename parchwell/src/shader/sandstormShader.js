import * as THREE from '../../vendor/three.module.min.js';

export function createSandstormMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.4 },
      uTint: { value: new THREE.Color('#c98d56') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uIntensity;
      uniform vec3 uTint;
      varying vec2 vUv;
      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      void main() {
        vec2 flowA = vUv * vec2(8.0, 3.5) + vec2(uTime * 0.55, sin(uTime * 0.7) * 0.12);
        vec2 flowB = vUv * vec2(14.0, 5.0) + vec2(uTime * 0.92, -0.15);
        float streakA = sin(flowA.x * 3.1 + hash21(floor(flowA)) * 2.0) * 0.5 + 0.5;
        float streakB = cos(flowB.x * 2.6 + hash21(floor(flowB)) * 3.0) * 0.5 + 0.5;
        float veil = (streakA * 0.55 + streakB * 0.45) * (1.0 - abs(vUv.y - 0.5) * 1.4);
        float alpha = clamp(veil * uIntensity * 0.36, 0.0, 0.48);
        gl_FragColor = vec4(uTint, alpha);
      }
    `,
  });
}

export function updateSandstormUniforms(material, time, intensity = 0.4, tintHex = null) {
  if (!material?.uniforms) return;
  material.uniforms.uTime.value = time;
  material.uniforms.uIntensity.value = Math.max(0, Math.min(1, intensity));
  if (tintHex) material.uniforms.uTint.value.set(tintHex);
}

export function resetSandstormUniforms(material) {
  if (!material?.uniforms) return;
  material.uniforms.uTime.value = 0;
  material.uniforms.uIntensity.value = 0.15;
  material.uniforms.uTint.value.set('#c98d56');
}

export function getSandstormTintForPhase(isNight) {
  return isNight ? '#5f4645' : '#d6a46d';
}

export function createSandstormVeilMesh(width = 48, height = 14) {
  const geo = new THREE.PlaneGeometry(width, height, 1, 1);
  const mat = createSandstormMaterial();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'sandstorm_veil';
  return mesh;
}
