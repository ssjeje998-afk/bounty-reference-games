import * as THREE from '../../vendor/three.module.min.js';

export function createCanyonToonMaterial(options = {}) {
  const baseHex = options.color || '#c96d44';
  const shadowHex = options.shadowColor || '#7c4128';
  const rimHex = options.rimColor || '#ffba49';
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseHex) },
      uShadowColor: { value: new THREE.Color(shadowHex) },
      uRimColor: { value: new THREE.Color(rimHex) },
      uSunDir: { value: new THREE.Vector3(0.55, 0.72, 0.42).normalize() },
      uRimStrength: { value: options.rimStrength ?? 0.42 },
      uAmbient: { value: options.ambient ?? 0.45 },
    },
    vertexShader: `
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uBaseColor;
      uniform vec3 uShadowColor;
      uniform vec3 uRimColor;
      uniform vec3 uSunDir;
      uniform float uRimStrength;
      uniform float uAmbient;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vec3 n = normalize(vNormalWorld);
        float ndotl = dot(n, normalize(uSunDir));
        float band = ndotl > 0.42 ? 1.0 : (ndotl > -0.05 ? 0.62 : 0.25);
        vec3 lit = mix(uShadowColor, uBaseColor, clamp(band + uAmbient * 0.35, 0.0, 1.0));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float rim = pow(clamp(1.0 - max(dot(n, viewDir), 0.0), 0.0, 1.0), 2.6);
        vec3 finalCol = lit + uRimColor * rim * uRimStrength;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

export function updateCanyonToonLight(material, sunDir, rimColorHex, ambient) {
  if (!material?.uniforms) return;
  if (sunDir) material.uniforms.uSunDir.value.copy(sunDir).normalize();
  if (rimColorHex) material.uniforms.uRimColor.value.set(rimColorHex);
  if (typeof ambient === 'number') material.uniforms.uAmbient.value = ambient;
}

export function setCanyonToonColors(material, baseHex, shadowHex) {
  if (!material?.uniforms) return;
  if (baseHex) material.uniforms.uBaseColor.value.set(baseHex);
  if (shadowHex) material.uniforms.uShadowColor.value.set(shadowHex);
}

export function createCanyonToonPalette(preset = 'terracotta') {
  if (preset === 'obsidian') return { color: '#2b2c3d', shadowColor: '#131522', rimColor: '#6df2e3' };
  if (preset === 'sand') return { color: '#e8c589', shadowColor: '#a87449', rimColor: '#fff2cf' };
  if (preset === 'turquoise') return { color: '#2ec4b6', shadowColor: '#146662', rimColor: '#b9fff6' };
  return { color: '#c96d44', shadowColor: '#7c4128', rimColor: '#ffba49' };
}
