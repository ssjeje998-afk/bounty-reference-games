// The three ways to keep the light: calm, working and drowner.
export const MODES = {
  calm: { name: 'Calm moon', hurt: 0.6, drain: 0.75, spawn: 0.7, text: 'gentler creatures, slower hunger' },
  working: { name: 'Working tide', hurt: 1, drain: 1, spawn: 1, text: 'the flats as they are' },
  drowner: { name: 'Drowner', hurt: 1.35, drain: 1.2, spawn: 1.3, text: 'one life, hungrier water' },
};

export const modeOf = (run) => MODES[run.mode] || MODES.working;
