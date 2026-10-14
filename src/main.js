import { createPlayfieldDOM, renderGrid } from './render/renderGrid.js';
import { GRID_COLS, GRID_ROWS } from './constants.js';
import { renderEntities, createEntities } from './render/renderEntities.js';
import { initGameState } from './state.js';
import { updateScoreboard } from './render/scoreboard.js';
import { hidePauseOverlay } from './render/pauseMenu.js';
function update(state, dt) {
  renderEntities(state);
  updateScoreboard(state);
}
function main() {
  const config = {
    rows: GRID_ROWS,
    cols: GRID_COLS,
  };
  const playfield = createPlayfieldDOM(config);
  const element = document.querySelector('main');
  const continueButton = document.querySelector('.pause-overlay__btn--continue');
  continueButton.addEventListener('click', () => {
    hidePauseOverlay();
  });
  const pauseRestartButton = document.querySelector('.pause-overlay__btn--restart');
  pauseRestartButton.addEventListener('click', handleRestart);
  const resultRestartButton = document.querySelector('.result-overlay__btn');
  resultRestartButton.addEventListener('click', handleRestart);
  const resultDialog = document.querySelector('.result-overlay');
  function handleRestart() {
    hidePauseOverlay();
    resultDialog.close();
  }
  element.append(playfield);
  const state = initGameState();
  renderGrid(state.grid);
  createEntities(state);
  renderEntities(state);
  updateScoreboard(state);
}

main();
