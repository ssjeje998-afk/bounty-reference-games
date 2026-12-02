// Write to the DOM only when a value has changed (the HUD runs every frame).
const seen = new WeakMap();

function changed(el, key, value) {
  let m = seen.get(el);
  if (!m) seen.set(el, m = new Map());
  if (m.get(key) === value) return false;
  m.set(key, value);
  return true;
}

export function text(el, value) {
  if (changed(el, 'text', value)) el.textContent = value;
}

export function html(el, value) {
  if (changed(el, 'html', value)) el.innerHTML = value;
}

export function show(el, on) {
  if (changed(el, 'show', !!on)) el.style.display = on ? '' : 'none';
}

export function flag(el, cls, on) {
  if (changed(el, 'flag-' + cls, !!on)) el.classList.toggle(cls, !!on);
}

export function style(el, prop, value) {
  if (changed(el, 'style-' + prop, value)) el.style.setProperty(prop, value);
}

export function attr(el, name, value) {
  if (changed(el, 'attr-' + name, value)) el.setAttribute(name, value);
}
