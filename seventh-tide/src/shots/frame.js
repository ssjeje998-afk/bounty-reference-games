// Show a staged run through the game's own drawing: settle the views, print one page, and say it is ready.
/** show(game, run, { yaw, pitch, dist, fov, settle, mode, each }) */
export function show(game, run, { yaw = Math.PI, pitch = 0.24, dist = 13, fov = 40, height = 1.5, settle = 1.2, mode = 'play', each = null, time = 4, screen = null, lean = 0 }) {
  const { session, view, hud, screens, frameRead, settings, hudView, build } = game;
  session.run = run;
  session.playing = true;
  screens.close();
  game.attract.off();
  game.setMode(mode);
  view.follow.yaw = yaw;
  view.follow.pitch = pitch;
  view.follow.dist = dist;
  view.camera.fov = fov;
  view.camera.updateProjectionMatrix();
  const own = run.events.slice();
  const n = Math.round(settle * 30);
  for (let i = 0; i < n; i++) {
    const last = i >= n - 1;
    run.events.length = 0;
    if (i === n - 8) { run.events.push(...own); game.fx.play(run, settings); }
    if (each) each(run, i, n);
    const f = frameRead(run, 1 / 30, time + i / 30, build.on ? build.ghost : null, settings);
    f.lean = lean;
    f.weatherK = 1;
    f.hurt = 0;
    view.update(run, 1 / 30, f);
    hud.update(run, hudView(build.on ? build.ghost : null), i >= n - 8 ? 0.03 : 1 / 30);
    if (last) view.render();
  }
  if (screen) {
    screens.open(screen.name, screen.data);
    for (let i = 0; i < 24; i++) { game.plates.next(); screens.update(0.32); }
    const f = frameRead(run, 1 / 30, time + n / 30, null, settings);
    f.hurt = 0;
    f.weatherK = 1;
    view.update(run, 1 / 30, f);
  }
  const freeze = () => { if (screen) { game.plates.next(); screens.update(0.016); } view.render(); requestAnimationFrame(freeze); };
  requestAnimationFrame(freeze);
  setTimeout(() => { document.title = 'shot-ready'; }, screen ? 1400 : 500);
}
