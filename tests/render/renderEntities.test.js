import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderEntities, createEntities } from '../../src/render/renderEntities.js';
import { createPlayfieldDOM } from '../../src/render/renderGrid.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.style.removeProperty('--tile-size');
});
function setupEntities(state) {
  const playfield = createPlayfieldDOM({
    rows: 11,
    cols: 13,
  });
  document.body.append(playfield);
  createEntities(state);
  return playfield;
}
describe('createEntities', () => {
  it('creates a player sprite in the playfield', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
      explosions: [],
    };
    createEntities(state);
    expect(playfield.querySelector('.sprite--player')).not.toBeNull();
  });

  it('create a enemy sprite in the playfield', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    const state = {
      enemies: [
        {
          id: 'enemy-1',
        },
      ],
      bombs: [],
      explosions: [],
    };
    createEntities(state);
    expect(playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`)).not.toBeNull();
  });
  it('does not create a sprite for a dead enemy', () => {
    const state = {
      enemies: [
        {
          id: 'enemy-1',
          alive: false,
        },
      ],
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    expect(playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`)).toBeNull();
  });
  it('create a bomb sprite in the playfield', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    const state = {
      bombs: [
        {
          id: 'bomb-1',
        },
      ],
      enemies: [],
      explosions: [],
    };
    createEntities(state);
    expect(playfield.querySelector(`.sprite--bomb[data-entity-id=bomb-1]`)).not.toBeNull();
  });

  it('removes a bomb sprite when the bomb no longer exists in the state', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    const state = {
      bombs: [],
      enemies: [],
      explosions: [],
    };
    document.body.append(playfield);
    const bombsElement = document.createElement('div');
    bombsElement.classList.add('sprite', 'sprite--bomb');
    bombsElement.dataset.entityId = 'bomb-1';
    playfield.append(bombsElement);
    createEntities(state);
    expect(playfield.querySelector(`.sprite--bomb[data-entity-id=bomb-1]`)).toBeNull();
  });

  it('creates explosion sprites in the playfield', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    const state = {
      enemies: [],
      bombs: [],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 2,
              col: 3,
            },
            {
              row: 2,
              col: 4,
            },
          ],
        },
      ],
    };
    createEntities(state);
    expect(
      playfield.querySelectorAll(`.sprite--explosion[data-entity-id=explosion-1]`).length
    ).toBe(2);
  });

  it('removes explosion sprites when the explosion no longer exists in the state', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    const state = {
      enemies: [],
      bombs: [],
      explosions: [],
    };
    document.body.append(playfield);
    const explosionElement = document.createElement('div');
    explosionElement.classList.add('sprite', 'sprite--explosion');
    explosionElement.dataset.entityId = 'explosion-1';
    playfield.append(explosionElement);
    createEntities(state);
    expect(document.querySelectorAll(`.sprite--explosion[data-entity-id=explosion-1]`).length).toBe(
      0
    );
  });
  it('does not create duplicate sprites when createEntities is called twice', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [{ id: 'enemy-1', alive: true }],
      bombs: [{ id: 'bomb-1', row: 2, col: 3 }],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            { row: 2, col: 3 },
            { row: 2, col: 4 },
          ],
        },
      ],
    };

    const playfield = setupEntities(state);

    createEntities(state);

    expect(playfield.querySelectorAll('.sprite--player')).toHaveLength(1);
    expect(playfield.querySelectorAll('.sprite--enemy[data-entity-id="enemy-1"]')).toHaveLength(1);
    expect(playfield.querySelectorAll('.sprite--bomb[data-entity-id="bomb-1"]')).toHaveLength(1);

    expect(
      playfield.querySelectorAll(
        '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="0"]'
      )
    ).toHaveLength(1);

    expect(
      playfield.querySelectorAll(
        '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="1"]'
      )
    ).toHaveLength(1);
  });
});

describe('renderEntities', () => {
  it('positions the player using transform from state coordinates', () => {
    const state = {
      player: {
        x: 80,
        y: 120,
      },
      enemies: [],
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    const playerElement = playfield.querySelector('.sprite--player');
    renderEntities(state);
    expect(playerElement.style.transform).toBe('translate(80px, 120px)');
  });

  it('positions the enemy using transform from state coordinates', () => {
    const state = {
      enemies: [
        {
          id: 'enemy-1',
          x: 160,
          y: 200,
        },
      ],
      player: {
        x: 0,
        y: 0,
      },
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    const enemyElement = playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`);
    renderEntities(state);
    expect(enemyElement.style.transform).toBe('translate(160px, 200px)');
  });

  it('positions the correct enemy by entity id', () => {
    const state = {
      enemies: [
        {
          id: 'enemy-1',
          x: 60,
          y: 100,
        },
        {
          id: 'enemy-2',
          x: 160,
          y: 200,
        },
      ],
      player: {
        x: 0,
        y: 0,
      },
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    const enemyElement1 = playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`);
    const enemyElement2 = playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-2']`);
    renderEntities(state);
    expect(enemyElement1.style.transform).toBe('translate(60px, 100px)');
    expect(enemyElement2.style.transform).toBe('translate(160px, 200px)');
  });
  it('removes a dead enemy sprite from the playfield', () => {
    const state = {
      enemies: [
        {
          id: 'enemy-1',
          x: 60,
          y: 100,
          alive: true,
        },
      ],
      player: {
        x: 0,
        y: 0,
      },
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    state.enemies[0].alive = false;
    renderEntities(state);
    expect(playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`)).toBeNull();
  });
  it('renders existing sprites without repeated DOM queries', () => {
    const state = {
      player: { x: 80, y: 120 },
      enemies: [{ id: 'enemy-1', x: 160, y: 200 }],
      bombs: [],
      explosions: [],
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    const querySpy = vi.spyOn(document, 'querySelector');
    renderEntities(state);
    expect(querySpy).not.toHaveBeenCalled();
  });
  it('creates and positions a bomb added after initialization', () => {
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
      explosions: [],
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    state.bombs.push({
      id: 'bomb-1',
      col: 3,
      row: 2,
    });
    renderEntities(state);
    expect(playfield.querySelector('.sprite--bomb[data-entity-id=bomb-1]')).not.toBeNull();
    expect(playfield.querySelector('.sprite--bomb').style.transform).toBe('translate(120px, 80px)');
  });
  it('removes a bomb sprite when the bomb disappears after initialization', () => {
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [
        {
          id: 'bomb-1',
          col: 3,
          row: 2,
        },
      ],
      explosions: [],
    };
    const playfield = setupEntities(state);
    state.bombs.pop();
    renderEntities(state);
    expect(playfield.querySelector('.sprite--bomb[data-entity-id=bomb-1]')).toBeNull();
  });
  it('removes a explosion sprite when the explosion disappears after initialization', () => {
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 2,
              col: 3,
            },
          ],
        },
      ],
    };
    const playfield = setupEntities(state);
    state.explosions.pop();
    renderEntities(state);
    expect(playfield.querySelector('.sprite--explosion[data-entity-id=explosion-1]')).toBeNull();
  });
  it('creates and positions an explosion added after initialization', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: 2, col: 3 }],
    });
    renderEntities(state);
    expect(
      playfield.querySelector('.sprite--explosion[data-entity-id=explosion-1]')
    ).not.toBeNull();
    expect(playfield.querySelector('.sprite--explosion').style.transform).toBe(
      'translate(120px, 80px)'
    );
  });
  it('reuses bomb and explosion sprites across repeated renders', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [{ id: 'bomb-1', row: 2, col: 3 }],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            { row: 2, col: 3 },
            { row: 2, col: 4 },
          ],
        },
      ],
    };

    const playfield = setupEntities(state);

    const bombElement = playfield.querySelector('.sprite--bomb[data-entity-id="bomb-1"]');
    const explosionElement0 = playfield.querySelector(
      '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="0"]'
    );
    const explosionElement1 = playfield.querySelector(
      '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="1"]'
    );

    renderEntities(state);
    renderEntities(state);

    expect(playfield.querySelectorAll('.sprite--bomb[data-entity-id="bomb-1"]')).toHaveLength(1);
    expect(
      playfield.querySelectorAll('.sprite--explosion[data-entity-id="explosion-1"]')
    ).toHaveLength(2);

    expect(playfield.querySelector('.sprite--bomb[data-entity-id="bomb-1"]')).toBe(bombElement);

    expect(
      playfield.querySelector(
        '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="0"]'
      )
    ).toBe(explosionElement0);

    expect(
      playfield.querySelector(
        '.sprite--explosion[data-entity-id="explosion-1"][data-cell-index="1"]'
      )
    ).toBe(explosionElement1);
  });
  it('positions a bomb using grid coordinates', () => {
    const state = {
      bombs: [
        {
          id: 'bomb-1',
          col: 3,
          row: 2,
        },
      ],
      enemies: [],
      explosions: [],
      player: {
        x: 0,
        y: 0,
      },
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    const bombElement = document.querySelector('.sprite--bomb');
    renderEntities(state);
    expect(bombElement.style.transform).toBe('translate(120px, 80px)');
  });

  it('positions the correct bomb by entity id', () => {
    const state = {
      bombs: [
        {
          id: 'bomb-1',
          col: 3,
          row: 2,
        },
        {
          id: 'bomb-2',
          col: 5,
          row: 4,
        },
      ],
      enemies: [],
      explosions: [],
      player: {
        x: 0,
        y: 0,
      },
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    const bombElement1 = playfield.querySelector('.sprite--bomb[data-entity-id=bomb-1]');
    const bombElement2 = playfield.querySelector('.sprite--bomb[data-entity-id=bomb-2]');
    const playerElement = playfield.querySelector('.sprite--player');
    renderEntities(state);
    expect(bombElement1.style.transform).toBe('translate(120px, 80px)');
    expect(bombElement2.style.transform).toBe('translate(200px, 160px)');
  });

  it('positions explosion cells using grid coordinates', () => {
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 2,
              col: 3,
            },
            {
              row: 2,
              col: 4,
            },
          ],
        },
      ],
    };
    const playfield = setupEntities(state);
    const explosionElement1 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="0"]'
    );
    const explosionElement2 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="1"]'
    );
    renderEntities(state);
    expect(explosionElement1.style.transform).toBe('translate(120px, 80px)');
    expect(explosionElement2.style.transform).toBe('translate(160px, 80px)');
  });

  it('positions the correct explosion cells by entity id', () => {
    const state = {
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 2,
              col: 3,
            },
            {
              row: 2,
              col: 4,
            },
          ],
        },
        {
          id: 'explosion-2',
          cells: [
            {
              row: 5,
              col: 6,
            },
            {
              row: 5,
              col: 7,
            },
          ],
        },
      ],
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
    };
    const playfield = setupEntities(state);
    const explosionElement1 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="0"]'
    );
    const explosionElement2 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="1"]'
    );
    const explosionElement3 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-2][data-cell-index="0"]'
    );
    const explosionElement4 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-2][data-cell-index="1"]'
    );
    renderEntities(state);
    expect(explosionElement1.style.transform).toBe('translate(120px, 80px)');
    expect(explosionElement2.style.transform).toBe('translate(160px, 80px)');
    expect(explosionElement3.style.transform).toBe('translate(240px, 200px)');
    expect(explosionElement4.style.transform).toBe('translate(280px, 200px)');
  });

  it('positions the entities without using top or left', () => {
    const state = {
      player: {
        x: 80,
        y: 120,
      },
      enemies: [
        {
          id: 'enemy-1',
          x: 160,
          y: 200,
        },
      ],
      bombs: [
        {
          id: 'bomb-1',
          col: 3,
          row: 2,
        },
      ],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 3,
              col: 4,
            },
            {
              row: 3,
              col: 5,
            },
          ],
        },
      ],
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    const playerElement = document.querySelector('.sprite--player');
    const enemyElement = document.querySelector('.sprite--enemy');
    const explosionElement1 = document.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="0"]'
    );
    const explosionElement2 = document.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="1"]'
    );
    renderEntities(state);
    expect(playerElement.style.top).toBe('');
    expect(playerElement.style.left).toBe('');
    expect(enemyElement.style.top).toBe('');
    expect(enemyElement.style.left).toBe('');
    expect(playfield.querySelector('.sprite--bomb').style.top).toBe('');
    expect(playfield.querySelector('.sprite--bomb').style.left).toBe('');
    expect(explosionElement1.style.top).toBe('');
    expect(explosionElement1.style.left).toBe('');
    expect(explosionElement2.style.top).toBe('');
    expect(explosionElement2.style.left).toBe('');
  });

  it('renders explosion sprite created from state', () => {
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    const state = {
      player: {
        x: 0,
        y: 0,
      },
      enemies: [],
      bombs: [],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            {
              row: 2,
              col: 3,
            },
            {
              row: 2,
              col: 4,
            },
          ],
        },
      ],
    };
    createEntities(state);
    renderEntities(state);
    const explosionElements = document.querySelectorAll(
      '.sprite--explosion[data-entity-id=explosion-1]'
    );
    expect(explosionElements[0].style.transform).toBe('translate(120px, 80px)');
    expect(explosionElements[1].style.transform).toBe('translate(160px, 80px)');
  });

  it('scales player position to match the current CSS tile size', () => {
    const state = {
      player: { x: 40, y: 80 },
      enemies: [],
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    const playerElement = playfield.querySelector('.sprite--player');
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(playerElement.style.transform).toBe('translate(32px, 64px)');
  });

  it('scales enemy position to match the current CSS tile size', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [{ id: 'enemy-1', x: 40, y: 80 }],
      bombs: [],
      explosions: [],
    };
    const playfield = setupEntities(state);
    const enemyElement = playfield.querySelector(`.sprite--enemy[data-entity-id='enemy-1']`);
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(enemyElement.style.transform).toBe('translate(32px, 64px)');
  });

  it('positions bombs using the current CSS tile size', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [{ id: 'bomb-1', row: 2, col: 1 }],
      explosions: [],
    };
    const playfield = createPlayfieldDOM({
      rows: 11,
      cols: 13,
    });
    document.body.append(playfield);
    createEntities(state);
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(playfield.querySelector('.sprite--bomb').style.transform).toBe('translate(32px, 64px)');
  });

  it('positions explosion cells using the current CSS tile size', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [],
      explosions: [
        {
          id: 'explosion-1',
          cells: [
            { row: 1, col: 2 },
            { row: 1, col: 3 },
          ],
        },
      ],
    };
    const playfield = setupEntities(state);
    const explosionElement1 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="0"]'
    );
    const explosionElement2 = playfield.querySelector(
      '.sprite--explosion[data-entity-id=explosion-1][data-cell-index="1"]'
    );
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(explosionElement1.style.transform).toBe('translate(64px, 32px)');
    expect(explosionElement2.style.transform).toBe('translate(96px, 32px)');
  });
  it('creates and positions a power-up sprite', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [],
      explosions: [],
      powerUps: [{ id: 'power-up-1', row: 2, col: 3, type: 'bombUp' }],
    };

    const playfield = setupEntities(state);

    renderEntities(state);

    const powerUp = playfield.querySelector('.sprite--power-up[data-entity-id="power-up-1"]');

    expect(powerUp).not.toBeNull();
    expect(powerUp?.style.transform).toBe('translate(120px, 80px)');
  });
});
