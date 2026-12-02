// Seventh Tide: start the press, then either open the title or pull one of the screenshot scenes.
import './survivalLoop.js';
import { createGame } from './play/game.js';
import { SCENES } from './shots/scenes.js';

const wait = document.getElementById('wait');

/** Build the game, or say plainly why it cannot run here. */
function open() {
  try {
    return createGame(document.getElementById('world'), document.getElementById('page'));
  } catch (err) {
    wait.textContent = 'Seventh Tide needs a browser with WebGL 2.';
    throw err;
  }
}

const game = open();
wait.remove();
const shot = new URLSearchParams(location.search).get('shot');
if (shot && SCENES[shot]) SCENES[shot](game);
else {
  game.leave();
  game.screens.open('title');
  game.loop.start();
}
window.seventhTide = game;
