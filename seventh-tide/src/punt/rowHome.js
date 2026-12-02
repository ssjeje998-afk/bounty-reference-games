// The turn-back sum by boat: how long the pole home is. The flood cannot cut you off.
const SPEED = 5.2;

/** { walkSeconds, floodSeconds, margin, cut, boat: true } while aboard. */
export function poleHome(run) {
  const far = Math.max(0, Math.hypot(run.player.x, run.player.z) - 12);
  return { walkSeconds: far / SPEED, floodSeconds: 999, margin: 999, cut: false, boat: true };
}
