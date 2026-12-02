// The one-press keys: screens, tools, belt slots, the choice slip, the lamp.
import * as commands from '../run/commands.js';
import { tradeOff } from '../run/choice.js';
import { ITEMS } from '../inventory/items.js';
import { pointInTime } from './spendSlot.js';

const HOTKEY = { KeyC: 'craft', KeyM: 'map', KeyH: 'help', KeyV: 'wear', KeyN: 'bestiary', KeyT: 'watch' };

/** createKeyActions({ session, screens, build, setMode }) -> press(event) */
export function createKeyActions({ session, screens, build, setMode }) {
  const tools = () => commands.toolsHeld(session.run);
  function nextTool() {
    const held = tools();
    const i = held.indexOf(session.run.player.tool);
    commands.selectTool(session.run, held[(i + 1) % held.length]);
  }
  return function press(e) {
    const run = session.run;
    if (screens.current) {
      if (session.playing && HOTKEY[e.code] === screens.current) screens.close();
      else screens.key(e);
      return;
    }
    if (!session.playing || !run || run.over) return;
    const n = /^Digit([1-9])$/.exec(e.code);
    if (build.on) {
      if (n) build.nth(Number(n[1]) - 1);
      else if (e.code === 'KeyB' || e.code === 'Escape') { build.off(); setMode('play'); }
      else if (e.code === 'KeyR') build.turn();
      else if (e.code === 'KeyQ') build.leaf();
      return;
    }
    if (n) { pointInTime(run, Number(n[1]) - 1); return; }
    if (e.code === 'Escape') screens.open('pause');
    else if (e.code === 'KeyC') screens.toggle('craft');
    else if (e.code === 'KeyM') screens.toggle('map');
    else if (e.code === 'KeyH') screens.toggle('help');
    else if (e.code === 'Tab') setMode('quiet', true);
    else if (e.code === 'KeyV') screens.toggle('wear');
    else if (e.code === 'KeyN') screens.toggle('bestiary');
    else if (e.code === 'KeyT') screens.toggle('watch');
    else if (e.code === 'KeyB') { build.pick(build.piece); setMode('build'); }
    else if (e.code === 'KeyL') commands.toggleLamp(run);
    else if (e.code === 'KeyR') commands.refuelLamp(run);
    else if (e.code === 'KeyQ') nextTool();
    else if (e.code === 'KeyG') { const w = commands.worstTile(run); if (w) commands.repair(run, w.gx, w.gz); }
    else if (e.code === 'KeyZ' || e.code === 'KeyX') { const t = tradeOff(run); if (t) (e.code === 'KeyZ' ? t.a : t.b).do(); }
  };
}
export const spendable = (id) => !!(ITEMS[id] && (ITEMS[id].food || ITEMS[id].heal));
