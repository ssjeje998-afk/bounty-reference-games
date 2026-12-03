// Optional "storybook ink" look (?ink=1): renders the scene, then a normals + depth pass, and draws fine warm-brown
// outlines on silhouettes and creases over gently posterised, paper-tinted colour, like an inked almanac plate.
import * as THREE from 'three';

const FS = `uniform sampler2D tColor, tNormal, tDepth; uniform vec2 texel; uniform float near, far; varying vec2 vUv;
float lin(vec2 uv){ float z = texture2D(tDepth, uv).x * 2. - 1.; return 2. * near * far / (far + near - z * (far - near)); }
vec3 nrm(vec2 uv){ return texture2D(tNormal, uv).xyz * 2. - 1.; }
void main(){
  vec3 c = texture2D(tColor, vUv).rgb;
  float d0 = lin(vUv), e = 0.;
  vec3 n0 = nrm(vUv);
  vec2 o[4]; o[0] = vec2(texel.x, 0.); o[1] = vec2(-texel.x, 0.); o[2] = vec2(0., texel.y); o[3] = vec2(0., -texel.y);
  for (int i = 0; i < 4; i++) {
    float d = lin(vUv + o[i]);
    e = max(e, smoothstep(0.018, 0.05, (d - d0) / d0));            // this pixel is the near side of a silhouette
    if (i == 0 || i == 2) e = max(e, 0.65 * smoothstep(0.3, 0.6, 1. - dot(n0, nrm(vUv + o[i])))); // creases, lighter, one side
  }
  e *= 1. - smoothstep(26., 70., d0);                                // the distant city stays soft
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(c, c * (floor(l * 6. + 0.5) / 6. + 0.04) / max(l, 1e-3), 0.28); // gentle posterise: flatter washes
  c = c * vec3(1.03, 1.0, 0.9) + vec3(0.018, 0.014, 0.006);            // warm paper
  gl_FragColor = vec4(mix(c, vec3(0.07, 0.04, 0.022), e * 0.82), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Returns { render(scene, camera), setSize(w, h) } drawing the inked frame to the screen. */
export function createInkPass(renderer) {
  const color = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const normal = new THREE.WebGLRenderTarget(1, 1, { depthTexture: new THREE.DepthTexture(1, 1) });
  const normalMat = new THREE.MeshNormalMaterial(), u = {
    tColor: { value: color.texture }, tNormal: { value: normal.texture }, tDepth: { value: normal.depthTexture },
    texel: { value: new THREE.Vector2() }, near: { value: 0.2 }, far: { value: 600 },
  };
  const post = new THREE.Scene(), cam = new THREE.Camera(), hidden = [];
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, fragmentShader: FS, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }' }));
  quad.frustumCulled = false;
  post.add(quad);

  function setSize(w, h) {
    color.setSize(w, h); normal.setSize(w, h);
    u.texel.value.set(1 / w, 1 / h);
  }
  function render(scene, camera) {
    const v = renderer.getDrawingBufferSize(new THREE.Vector2());
    if (v.x !== color.width || v.y !== color.height) setSize(v.x, v.y);
    renderer.setRenderTarget(color);
    renderer.render(scene, camera);
    // Normals + depth of the solid world only (no sky, glass, water, wires or soft shadow decals).
    scene.traverseVisible((o) => { if (o.material?.transparent || o.material?.isShaderMaterial || o.isLine) hidden.push(o); });
    hidden.forEach((o) => (o.visible = false));
    scene.overrideMaterial = normalMat;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(normal);
    renderer.render(scene, camera);
    renderer.shadowMap.autoUpdate = true;
    scene.overrideMaterial = null;
    hidden.forEach((o) => (o.visible = true));
    hidden.length = 0;
    u.near.value = camera.near; u.far.value = camera.far;
    renderer.setRenderTarget(null);
    renderer.render(post, cam);
  }
  return { render, setSize };
}
