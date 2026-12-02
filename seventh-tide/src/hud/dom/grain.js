// Paper grain: one small noise tile made once and shared as a CSS variable.
/** Print the grain tile into --grain on an element. */
export function layGrain(el) {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  let a = 7;
  const r = () => (a = (a * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    const dark = r() < 0.6;
    g.fillStyle = dark ? 'rgba(120,92,48,' + (0.05 + r() * 0.1).toFixed(3) + ')' : 'rgba(255,252,236,' + (0.08 + r() * 0.16).toFixed(3) + ')';
    g.fillRect(r() * 160, r() * 160, 1 + r() * 7, 0.7 + r() * 0.8);
  }
  el.style.setProperty('--grain', 'url(' + c.toDataURL() + ')');
}
