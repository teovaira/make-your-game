import { GRID_COLS, GRID_ROWS } from './constants.js';
import { initGameState } from './state.js';
import { startLoop, pauseLoop, resumeLoop, restartLoop } from './loop.js';
import { bindKeyboardListeners, getHeldDirection, consumePress } from './input/keyboard.js';
import { stepGame } from './logic/game.js';
import { createPlayfieldDOM, renderGrid } from './render/renderGrid.js';
import { createEntities, renderEntities } from './render/renderEntities.js';
import { updateScoreboard } from './render/scoreboard.js';
import { showPauseOverlay, hidePauseOverlay } from './render/pauseMenu.js';
import { showResultScreen } from './render/resultScreen.js';
import { resetResultScreen } from './render/resultScreen.js';

const input = { direction: null, bombPressed: false };
let state = null;
let hadExplosions = false;

function update(_loopState, dt) {
  const pausePressed = consumePress('pause');
  input.bombPressed = consumePress('bomb');
  input.direction = getHeldDirection();

  if (pausePressed && state.status === 'running') {
    state.status = 'paused';
    pauseLoop();
    showPauseOverlay();
    return;
  }

  stepGame(state, dt, input);

  // Explosions can change the grid by destroying soft blocks or revealing the exit.
  // Re-render during explosions and once after they end to reflect those changes.
  const hasExplosions = state.explosions.length > 0;
  if (hasExplosions || hadExplosions) renderGrid(state.grid);
  hadExplosions = hasExplosions;

  renderEntities(state);
  updateScoreboard(state);

  if (state.status === 'gameover' || state.status === 'win') {
    pauseLoop();
    showResultScreen(state.status, state.score, state);
  }
}

function startGame() {
  state = initGameState();
  state.status = 'running';
  hadExplosions = false;
  renderGrid(state.grid);
  createEntities(state);
  renderEntities(state);
  updateScoreboard(state);
}

function restart() {
  const resultDialog = document.querySelector('.result-overlay');
  resetResultScreen();

  if (resultDialog.open) resultDialog.close('restart');
  startGame();
  if (document.querySelector('.pause-overlay').open) hidePauseOverlay();
  restartLoop(state);
}

function main() {
  document.querySelector('main').append(createPlayfieldDOM({ rows: GRID_ROWS, cols: GRID_COLS }));

  bindKeyboardListeners(() => {});

  document.querySelector('.pause-overlay').addEventListener('close', () => {
    if (state.status === 'paused') {
      state.status = 'running';
      resumeLoop();
    }
  });
  document
    .querySelector('.pause-overlay__btn--continue')
    .addEventListener('click', hidePauseOverlay);
  document.querySelector('.pause-overlay__btn--restart').addEventListener('click', restart);
  document.querySelector('.result-overlay__btn').addEventListener('click', restart);

  startGame();
  startLoop(state, { update });
}

main();
