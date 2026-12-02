// Push a solid out of true with value noise: rocks, shells, barnacled hides.
const hash = (x, y, z, seed) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.1) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a, b, k) => a + (b - a) * k * k * (3 - 2 * k);

function noise3(x, y, z, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const at = (a, b, c) => hash(ix + a, iy + b, iz + c, seed);
  const low = mix(mix(at(0, 0, 0), at(1, 0, 0), fx), mix(at(0, 1, 0), at(1, 1, 0), fx), fy);
  const high = mix(mix(at(0, 0, 1), at(1, 0, 1), fx), mix(at(0, 1, 1), at(1, 1, 1), fx), fy);
  return mix(low, high, fz);
}

/** rough(geo, amount, frequency, seed) -> geo */
export function rough(geo, amount = 0.1, freq = 1.5, seed = 1) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + (noise3(x * freq + 7, y * freq + 3, z * freq + 5, seed) - 0.5) * 2 * amount;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  geo.computeVertexNormals();
  return geo;
}
