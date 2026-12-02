// Footsteps by ground: sucking mud, splashing water, hollow deck.
import { burst } from './burst.js';
import { tone } from './tone.js';

const step = {
  mud: (b, k) => { burst(b, { type: 'lowpass', from: 420 + k * 90, to: 160, peak: 0.13, release: 0.11 }); burst(b, { from: 1500, to: 700, q: 4, peak: 0.02, release: 0.05, at: 0.06 }); },
  water: (b, k) => burst(b, { from: 900 + k * 300, to: 2200, q: 0.8, peak: 0.1, attack: 0.02, release: 0.2 }),
  deck: (b, k) => { tone(b, { type: 'triangle', from: 150 + k * 22, to: 88, peak: 0.16, release: 0.08 }); burst(b, { from: 700, q: 2, peak: 0.04, release: 0.04 }); },
};

/** createFootsteps(bus) -> (run, dt) */
export function createFootsteps(bus) {
  let gone = 0;
  let n = 0;
  return (run, dt) => {
    const p = run.player;
    const speed = Math.hypot(p.vx || 0, p.vz || 0);
    if (speed < 0.4 || p.pose === 'dodge') return;
    gone += speed * dt;
    const stride = p.depth > 0.35 ? 1.5 : 1.25;
    if (gone < stride) return;
    gone = 0;
    n += 1;
    step[p.onDeck ? 'deck' : p.depth > 0.12 ? 'water' : 'mud'](bus, (n * 0.618) % 1);
  };
}
