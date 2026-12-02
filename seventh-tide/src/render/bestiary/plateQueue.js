// Print at most one bestiary plate a frame, so opening the book never stalls the game.
/** createPlateQueue(portraits) -> { ask(kind) -> canvas or null, next() } */
export function createPlateQueue(portraits) {
  const ready = {};
  const wanted = [];
  return {
    ask(kind) {
      if (ready[kind]) return ready[kind];
      if (!wanted.includes(kind)) wanted.push(kind);
      return null;
    },
    next() {
      const kind = wanted.shift();
      if (kind) ready[kind] = portraits.plate(kind);
    },
  };
}
