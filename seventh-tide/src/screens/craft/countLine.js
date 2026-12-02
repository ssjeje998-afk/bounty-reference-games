// The breadth of the book in one line, large enough to read from across a room.
import { make } from '../../hud/dom/make.js';
import { countsRead } from '../../hud/read/countsRead.js';

export function countLine() {
  return make('div', 'counts', countsRead().map(([n, w]) => '<span><b>' + n + '</b> ' + w + '</span>').join(''));
}
