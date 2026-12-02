// The screens that open on their own: the dawn report, the craft book at a bench, the end.

/** createStory({ session, screens }) -> read(run) : opens what the events ask for */
export function createStory({ session, screens, build }) {
  let endT = 0;
  return {
    read(run, dt) {
      if (!session.playing) return;
      for (const e of run.events) {
        if (e.type === 'open') screens.open(e.what);
        if (e.type === 'dawn' && e.day > 1) { session.save(); build.off(); if (!run.over) screens.open('dawn', { night: e.day - 1 }); }
        if (e.type === 'over') endT = 2.6;
      }
      if (endT > 0) { endT -= dt; if (endT <= 0) { session.save(); screens.open('end', {}); } }
    },
  };
}
