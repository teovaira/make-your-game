import { describe, it, expect, afterEach } from 'vitest';
import { createPlayfieldDOM, renderGrid } from '../../src/render/renderGrid.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('createPlayfieldDOM', () => {
  it('create a playfield DOM with the correct number of cells', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    const cells = playfield.querySelectorAll('.playfield__cell');
    expect(cells.length).toBe(143);
  });

  it('playfield DOM has the correct coordinates for a cell', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    const cells = playfield.querySelectorAll('.playfield__cell');
    const cell = cells[30];
    expect(cell.dataset.row).toBe('2');
    expect(cell.dataset.col).toBe('4');
  });
});

describe('renderGrid', () => {
  it('renders a wall cell with the wall modifier class', () => {
    const grid = [[{ type: 'wall' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 1,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cell = playfield.querySelector('.playfield__cell');
    expect(cell.classList.contains('playfield__cell--wall')).toBe(true);
  });

  it('renders the wall modifier class on the correct cell in a multi-cell grid', () => {
    const grid = [[{ type: 'empty' }, { type: 'wall' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 2,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cells = playfield.querySelectorAll('.playfield__cell');
    expect(cells[1].classList.contains('playfield__cell--wall')).toBe(true);
  });

  it('render a soft cell with the soft modifier class', () => {
    const grid = [[{ type: 'empty' }, { type: 'soft' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 2,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cells = playfield.querySelectorAll('.playfield__cell');
    expect(cells[1].classList.contains('playfield__cell--soft')).toBe(true);
  });

  it('renders an exit cell with the exit modifier class', () => {
    const grid = [[{ type: 'empty' }, { type: 'exit' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 2,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cells = playfield.querySelectorAll('.playfield__cell');
    expect(cells[1].classList.contains('playfield__cell--exit')).toBe(true);
  });

  it('removes the old modifier class when a cell becomes empty', () => {
    const grid = [[{ type: 'soft' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 1,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cells = playfield.querySelectorAll('.playfield__cell');
    grid[0][0].type = 'empty';
    renderGrid(grid);
    expect(cells[0].classList.contains('playfield__cell--soft')).toBe(false);
  });

  it('replace the soft modifier class with the exit modifier class', () => {
    const grid = [[{ type: 'soft' }]];
    const playfield = createPlayfieldDOM({
      rows: 1,
      cols: 1,
    });
    document.body.append(playfield);
    renderGrid(grid);
    const cells = playfield.querySelectorAll('.playfield__cell');
    grid[0][0].type = 'exit';
    renderGrid(grid);
    expect(cells[0].classList.contains('playfield__cell--exit')).toBe(true);
    expect(cells[0].classList.contains('playfield__cell--soft')).toBe(false);
  });

  it('renders the correct modifier classes in a rectangular multi-row grid', () => {
    const grid = [
      [{ type: 'empty' }, { type: 'wall' }, { type: 'empty' }],
      [{ type: 'soft' }, { type: 'empty' }, { type: 'exit' }],
    ];

    const playfield = createPlayfieldDOM({
      rows: 2,
      cols: 3,
    });

    document.body.append(playfield);
    renderGrid(grid);

    const cells = playfield.querySelectorAll('.playfield__cell');

    expect(cells[0].classList.contains('playfield__cell--wall')).toBe(false);
    expect(cells[1].classList.contains('playfield__cell--wall')).toBe(true);
    expect(cells[2].classList.contains('playfield__cell--wall')).toBe(false);
    expect(cells[3].classList.contains('playfield__cell--soft')).toBe(true);
    expect(cells[4].classList.contains('playfield__cell--soft')).toBe(false);
    expect(cells[5].classList.contains('playfield__cell--exit')).toBe(true);
  });
});
