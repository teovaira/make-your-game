import { describe, it, expect, afterEach } from 'vitest';
import { renderEntities, createEntities } from '../../src/render/renderEntities.js';
import { createPlayfieldDOM } from '../../src/render/renderGrid.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.style.removeProperty('--tile-size');
});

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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const enemyElement = document.createElement('div');
    enemyElement.classList.add('sprite--enemy');
    enemyElement.dataset.entityId = 'enemy-1';
    document.body.append(enemyElement);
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const enemyElement1 = document.createElement('div');
    enemyElement1.classList.add('sprite--enemy');
    enemyElement1.dataset.entityId = 'enemy-1';
    document.body.append(enemyElement1);
    const enemyElement2 = document.createElement('div');
    enemyElement2.classList.add('sprite--enemy');
    enemyElement2.dataset.entityId = 'enemy-2';
    document.body.append(enemyElement2);
    renderEntities(state);
    expect(enemyElement1.style.transform).toBe('translate(60px, 100px)');
    expect(enemyElement2.style.transform).toBe('translate(160px, 200px)');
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
    expect(playfield.querySelector('.sprite--bomb').style.transform).toBe('translate(120px, 80px');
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const bombElement = document.createElement('div');
    bombElement.classList.add('sprite--bomb');
    bombElement.dataset.entityId = 'bomb-1';
    document.body.append(bombElement);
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
    const bombElement1 = document.createElement('div');
    bombElement1.classList.add('sprite--bomb');
    bombElement1.dataset.entityId = 'bomb-1';
    document.body.append(bombElement1);
    const bombElement2 = document.createElement('div');
    bombElement2.classList.add('sprite--bomb');
    bombElement2.dataset.entityId = 'bomb-2';
    document.body.append(bombElement2);
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const explosionElement1 = document.createElement('div');
    explosionElement1.classList.add('sprite--explosion');
    const explosionElement2 = document.createElement('div');
    explosionElement2.classList.add('sprite--explosion');
    explosionElement1.dataset.entityId = 'explosion-1';
    explosionElement2.dataset.entityId = 'explosion-1';
    explosionElement1.dataset.cellIndex = '0';
    explosionElement2.dataset.cellIndex = '1';
    document.body.append(explosionElement1);
    document.body.append(explosionElement2);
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const explosionElement1 = document.createElement('div');
    explosionElement1.classList.add('sprite--explosion');
    explosionElement1.dataset.entityId = 'explosion-1';
    explosionElement1.dataset.cellIndex = '0';
    const explosionElement2 = document.createElement('div');
    explosionElement2.classList.add('sprite--explosion');
    explosionElement2.dataset.entityId = 'explosion-1';
    explosionElement2.dataset.cellIndex = '1';
    document.body.append(explosionElement1);
    document.body.append(explosionElement2);
    const explosionElement3 = document.createElement('div');
    explosionElement3.classList.add('sprite--explosion');
    explosionElement3.dataset.entityId = 'explosion-2';
    explosionElement3.dataset.cellIndex = '0';
    const explosionElement4 = document.createElement('div');
    explosionElement4.classList.add('sprite--explosion');
    explosionElement4.dataset.entityId = 'explosion-2';
    explosionElement4.dataset.cellIndex = '1';
    document.body.append(explosionElement3);
    document.body.append(explosionElement4);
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const enemyElement = document.createElement('div');
    enemyElement.classList.add('sprite--enemy');
    enemyElement.dataset.entityId = 'enemy-1';
    document.body.append(enemyElement);
    const bombElement = document.createElement('div');
    bombElement.classList.add('sprite--bomb');
    bombElement.dataset.entityId = 'bomb-1';
    document.body.append(bombElement);
    const explosionElement1 = document.createElement('div');
    explosionElement1.classList.add('sprite--explosion');
    explosionElement1.dataset.entityId = 'explosion-1';
    explosionElement1.dataset.cellIndex = '0';
    const explosionElement2 = document.createElement('div');
    explosionElement2.classList.add('sprite--explosion');
    explosionElement2.dataset.entityId = 'explosion-1';
    explosionElement2.dataset.cellIndex = '1';
    document.body.append(explosionElement1);
    document.body.append(explosionElement2);
    renderEntities(state);
    expect(playerElement.style.top).toBe('');
    expect(playerElement.style.left).toBe('');
    expect(enemyElement.style.top).toBe('');
    expect(enemyElement.style.left).toBe('');
    expect(bombElement.style.top).toBe('');
    expect(bombElement.style.left).toBe('');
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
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
    const enemyElement = document.createElement('div');
    enemyElement.classList.add('sprite--enemy');
    enemyElement.dataset.entityId = 'enemy-1';
    document.body.append(enemyElement);
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(enemyElement.style.transform).toBe('translate(32px, 64px)');
  });

  it('positions bombs using the current CSS tile size', () => {
    const state = {
      player: { x: 0, y: 0 },
      enemies: [],
      bombs: [{ id: 'bomb-1', col: 1, row: 2 }],
      explosions: [],
    };
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const bombElement = document.createElement('div');
    bombElement.classList.add('sprite--bomb');
    bombElement.dataset.entityId = 'bomb-1';
    document.body.append(bombElement);
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(bombElement.style.transform).toBe('translate(32px, 64px)');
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
    const playerElement = document.createElement('div');
    playerElement.classList.add('sprite--player');
    document.body.append(playerElement);
    const explosionElement1 = document.createElement('div');
    explosionElement1.classList.add('sprite--explosion');
    explosionElement1.dataset.entityId = 'explosion-1';
    explosionElement1.dataset.cellIndex = '0';
    const explosionElement2 = document.createElement('div');
    explosionElement2.classList.add('sprite--explosion');
    explosionElement2.dataset.entityId = 'explosion-1';
    explosionElement2.dataset.cellIndex = '1';
    document.body.append(explosionElement1);
    document.body.append(explosionElement2);
    document.documentElement.style.setProperty('--tile-size', '32px');
    renderEntities(state);
    expect(explosionElement1.style.transform).toBe('translate(64px, 32px)');
    expect(explosionElement2.style.transform).toBe('translate(96px, 32px)');
  });
});
