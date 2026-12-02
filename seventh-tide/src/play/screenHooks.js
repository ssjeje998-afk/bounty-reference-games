// What the screens may ask of the game.
import * as commands from '../run/commands.js';

/** createScreenHooks({ session, build, settings, onSettings, setMode, begin, leave }) */
export function createScreenHooks({ session, build, settings, onSettings, setMode, begin, leave, getScreens, onScreen, portrait }) {
  return {
    getRun: () => session.run,
    newRun(mode) { session.start(mode); begin(); },
    continueRun() {
      if (!session.resume()) return;
      begin();
      const g = session.run.gifts;
      if (g && g.offer && g.offer.length) getScreens().open('dawn');
    },
    hasSave: () => session.hasSave(),
    resume() { setMode(build.on ? 'build' : 'play'); },
    quit() { session.save(); leave(); },
    pickPiece(id) { build.pick(id); setMode('build'); },
    act(name, ...args) { const f = commands[name]; return f ? f(session.run, ...args) : false; },
    endless() { if (commands.keepOn(session.run)) getScreens().close(); },
    getSettings: () => settings,
    setSettings(patch) { Object.assign(settings, patch); onSettings(); },
    changed(name) { onScreen(name); },
    portrait: (kind) => portrait(kind),
  };
}
