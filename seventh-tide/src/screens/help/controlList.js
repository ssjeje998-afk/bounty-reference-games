// Every key and what it does.
export const CONTROLS = [
  ['W A S D', 'walk, or pole the punt'], ['SHIFT', 'run'], ['CLICK', 'strike, three in a row'], ['F', 'throw what you hold'], ['SPACE', 'dodge'], ['CTRL', 'still and quiet'],
  ['E (hold)', 'gather, climb, hail, board'], ['Q', 'next tool'], ['L / R', 'lantern on, off / refuel'], ['RIGHT DRAG', 'turn the view'],
  ['T', 'the watch bill: tonight'], ['C', 'the Almanac: make'], ['B', 'build'], ['G', 'mend the worst post'], ['V', 'what you wear'], ['N', 'the bestiary'],
  ['M', 'chart, tide, water road'], ['1 to 8', 'eat or use'], ['Z / X', 'answer a choice'], ['TAB', 'a plainer picture'],
];

/** controlTable() -> HTML */
export function controlTable() {
  return '<div class="ctl">' + CONTROLS.map(([k, w]) => '<b>' + k + '</b><span>' + w + '</span>').join('') + '</div>';
}
