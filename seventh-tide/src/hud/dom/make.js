// Build DOM elements in one line.
/** make('div', 'vital low', '<b>x</b>') -> element */
export function make(tag, cls = '', html = '') {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html) el.innerHTML = html;
  return el;
}

/** Append children to a parent and give the parent back. */
export function hang(parent, ...children) {
  for (const c of children) if (c) parent.appendChild(c);
  return parent;
}
