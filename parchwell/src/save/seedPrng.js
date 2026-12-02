export function mulberry32(seed) {
  let state = (Number(seed) || 1) >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  const text = String(str || 'parchwell');
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function hashCoords(x, z, seed = 42) {
  let h = (Number(seed) || 42) >>> 0;
  h ^= Math.imul(Math.round(x * 100), 374761393);
  h ^= Math.imul(Math.round(z * 100), 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function createSeededRng(seed = 42) {
  const numericSeed = typeof seed === 'number' ? seed >>> 0 : hashString(seed);
  const rand = mulberry32(numericSeed || 42);

  function next() {
    return rand();
  }

  function range(min, max) {
    return min + rand() * (max - min);
  }

  function int(min, max) {
    return Math.floor(range(min, max + 1));
  }

  function chance(probability) {
    return rand() < probability;
  }

  function pick(items) {
    if (!items || items.length === 0) return null;
    return items[Math.floor(rand() * items.length)];
  }

  function fork(label) {
    return createSeededRng(numericSeed ^ hashString(label));
  }

  return {
    seed: numericSeed || 42,
    next,
    range,
    int,
    chance,
    pick,
    fork,
  };
}
