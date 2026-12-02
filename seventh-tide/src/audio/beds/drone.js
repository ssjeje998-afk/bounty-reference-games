// The night drone: two low strings that tighten as the water rises.
export function createDrone(bus) {
  const g = bus.ctx.createGain();
  g.gain.value = 0;
  g.connect(bus.out);
  const strings = [55, 82.4].map((f, i) => {
    const o = bus.ctx.createOscillator();
    o.type = i ? 'triangle' : 'sine';
    o.frequency.value = f;
    o.connect(g);
    o.start();
    return o;
  });
  return (run, time, level, dark, threat) => {
    const t = bus.ctx.currentTime;
    g.gain.setTargetAtTime(dark * (0.03 + threat * 0.05), t, 1.5);
    strings[1].frequency.setTargetAtTime(threat > 0.5 ? 77.8 : 82.4, t, 0.8);
  };
}
