import { createPlayfieldDOM, renderGrid } from './render/renderGrid.js';
import { GRID_COLS, GRID_ROWS } from './constants.js';
import { renderEntities, createEntities } from './render/renderEntities.js';
import { initGameState } from './state.js';
import { updateScoreboard } from './render/scoreboard.js';
function main() {
  const config = {
    rows: GRID_ROWS,
    cols: GRID_COLS,
  };
  const playfield = createPlayfieldDOM(config);
  const element = document.querySelector('main');
  element.append(playfield);
  const state = initGameState();
  renderGrid(state.grid);
  createEntities(state);
  renderEntities(state);
  updateScoreboard(state);
}
main();
