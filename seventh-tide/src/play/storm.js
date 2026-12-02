// Lightning in a squall: a fork on the horizon every few seconds.

/** createStorm(view) -> update(run, dt) */
export function createStorm(view) {
  let wait = 2.5;
  let n = 7;
  return function update(run, dt, yaw, off) {
    if (run.weather.now !== 'squall' || off) return;
    wait -= dt;
    if (wait > 0) return;
    n = (n * 16807) % 2147483647;
    wait = 3 + (n % 700) / 100;
    const a = yaw + ((n % 1000) / 1000 - 0.5) * 1.1;
    view.bolt.strike(run.player.x + Math.sin(a) * 210, run.player.z + Math.cos(a) * 210, n);
    run.events.push({ type: 'thunder', x: run.player.x + Math.sin(a) * 60, z: run.player.z + Math.cos(a) * 60 });
  };
}
