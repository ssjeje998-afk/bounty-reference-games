import * as THREE from '../../vendor/three.module.min.js';

export function createSkyDomeMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uTopColor: { value: new THREE.Color('#131b36') },
      uHorizonColor: { value: new THREE.Color('#354a78') },
      uMoonDir: { value: new THREE.Vector3(-0.35, 0.62, -0.68).normalize() },
      uMoonColor: { value: new THREE.Color('#dfe8ff') },
      uStarStrength: { value: 0.75 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uMoonDir;
      uniform vec3 uMoonColor;
      uniform float uStarStrength;
      varying vec3 vDir;
      float starHash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      void main() {
        float h = clamp(vDir.y * 0.85 + 0.15, 0.0, 1.0);
        vec3 sky = mix(uHorizonColor, uTopColor, pow(h, 0.72));
        float moonDot = max(dot(normalize(vDir), normalize(uMoonDir)), 0.0);
        float disc = smoothstep(0.9965, 0.9985, moonDot);
        float halo = pow(moonDot, 16.0) * 0.28;
        sky += uMoonColor * (disc * 0.9 + halo) * clamp(uStarStrength + 0.25, 0.0, 1.0);
        if (uStarStrength > 0.05 && vDir.y > 0.08) {
          vec3 grid = floor(vDir * 90.0);
          float s = starHash(grid);
          if (s > 0.988) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.5 + s * 60.0);
            sky += uMoonColor * twinkle * uStarStrength * 0.65;
          }
        }
        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

export function updateSkyDomeUniforms(material, params = {}) {
  if (!material?.uniforms) return;
  if (typeof params.time === 'number') material.uniforms.uTime.value = params.time;
  if (params.topColor) material.uniforms.uTopColor.value.set(params.topColor);
  if (params.horizonColor) material.uniforms.uHorizonColor.value.set(params.horizonColor);
  if (params.moonDir) material.uniforms.uMoonDir.value.copy(params.moonDir).normalize();
  if (typeof params.starStrength === 'number') {
    material.uniforms.uStarStrength.value = Math.max(0, Math.min(1, params.starStrength));
  }
}
