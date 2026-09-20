import { createPlayfieldDOM } from "./render/renderGrid.js";
import { GRID_COLS, GRID_ROWS } from "./constants.js";
function main() {
    const config={
        rows:GRID_ROWS,
        cols:GRID_COLS,
    }
    const playfield=createPlayfieldDOM(config);
    const element=document.querySelector('main');
    element.append(playfield)
}
main()