// Scale every open screen to the window, as a print is scaled to its frame.
/** fitScreens(root): writes --ss so a 1280 by 800 layout fills the window. */
export function fitScreens(root) {
  const k = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  root.style.setProperty('--ss', k.toFixed(3));
}
