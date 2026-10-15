import { describe, it, expect, vi } from 'vitest';
import { initGameState } from '../../src/state.js';
import {
  isColliding,
  resolveEnemyContact,
  resolveExplosionCollisions,
} from '../../src/logic/collision.js';
import { TILE_SIZE_PX } from '../../src/constants.js';

// collision.js calls addScore when an enemy dies. Stubbed because score.js has no addScore on
// this branch, and these tests are about what the blast does, not about scoring.
vi.mock('../../src/logic/score.js', () => ({ addScore: vi.fn() }));

describe('isColliding', () => {
  it('returns true when two rects overlap', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 20, y: 20, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(true);
  });

  it('returns false when two rects are apart', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 100, y: 100, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the second rect lies entirely to the left of the first', () => {
    const a = { x: 100, y: 0, width: 40, height: 40 };
    const b = { x: 0, y: 0, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the rects overlap on x but the second lies entirely below the first', () => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x: 0, y: 100, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  it('returns false when the rects overlap on x but the second lies entirely above the first', () => {
    const a = { x: 0, y: 100, width: 40, height: 40 };
    const b = { x: 0, y: 0, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });

  // Entities on neighbouring tiles sit edge to edge, so sharing a border must not count as
  // contact or a player would die next to an enemy.
  it.each([
    ['right', { x: 40, y: 0 }],
    ['left', { x: -40, y: 0 }],
    ['bottom', { x: 0, y: 40 }],
    ['top', { x: 0, y: -40 }],
  ])('returns false when the second rect only touches the %s edge', (_side, { x, y }) => {
    const a = { x: 0, y: 0, width: 40, height: 40 };
    const b = { x, y, width: 40, height: 40 };

    expect(isColliding(a, b)).toBe(false);
  });
});

describe('resolveExplosionCollisions', () => {
  it('kills the player standing in an explosion cell', () => {
    const state = initGameState();
    // Away from spawn and off the diagonal, so swapping row and col misses the player's cell.
    state.player.row = 3;
    state.player.col = 5;
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.player.alive).toBe(false);
  });

  // The player respawns on a tile that may still hold a flame, or one the next bomb is about to
  // fill; protection has to cover that, or a respawn costs a second life at once.
  it('leaves a spawn-protected player alive inside a flame', () => {
    const state = initGameState();
    state.player.row = 3;
    state.player.col = 5;
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    // The last millisecond of protection still protects.
    state.player.spawnProtectionMs = 1;
    const explosion = {
      id: 'explosion-test',
      cells: [{ row: 3, col: 5 }],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.player.alive).toBe(true);
  });

  // Protection belongs to the player alone: the same flame still has to kill an enemy beside
  // them, so the check can't simply skip the whole explosion.
  it('still kills an enemy in the flame while the player is spawn-protected', () => {
    const state = initGameState();
    const [enemy] = state.enemies;
    state.player.row = 3;
    state.player.col = 5;
    state.player.spawnProtectionMs = 1;
    enemy.row = 3;
    enemy.col = 5;
    const explosion = {
      id: 'explosion-test',
      cells: [{ row: 3, col: 5 }],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(enemy.alive).toBe(false);
  });

  it('leaves the player alive when no explosion cell is on their tile', () => {
    const state = initGameState();
    state.player.row = 3;
    state.player.col = 5;
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    // One cell shares the player's row and one shares their column, so matching on row
    // alone or column alone would wrongly kill them.
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 6 },
        { row: 4, col: 5 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.player.alive).toBe(true);
  });

  it('kills an enemy standing in an explosion cell', () => {
    const state = initGameState();
    const [enemy] = state.enemies;
    // Off the diagonal, so swapping row and col misses the enemy's cell.
    enemy.row = 3;
    enemy.col = 5;
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(enemy.alive).toBe(false);
  });

  it('leaves an enemy alive when no explosion cell is on its tile', () => {
    const state = initGameState();
    const [enemy] = state.enemies;
    enemy.row = 3;
    enemy.col = 5;
    // One cell shares the enemy's row and one shares its column, so matching on row alone
    // or column alone would wrongly kill it.
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 6 },
        { row: 4, col: 5 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(enemy.alive).toBe(true);
  });

  it('turns a soft block in an explosion cell into an empty cell', () => {
    const state = initGameState();
    // Park the exit elsewhere so the random layout can't make this soft block the exit.
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'soft';
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[3][5].type).toBe('empty');
  });

  it('leaves an already revealed exit cell as an exit', () => {
    const state = initGameState();
    state.exit = { row: 3, col: 5 };
    state.grid[3][5].type = 'exit';
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[3][5].type).toBe('exit');
  });

  it('reveals the exit when the destroyed soft block is the one concealing it', () => {
    const state = initGameState();
    // Off the diagonal, so swapping row and col misses the exit's tile.
    state.exit = { row: 3, col: 5 };
    state.grid[3][5].type = 'soft';
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[3][5].type).toBe('exit');
  });

  it('adds a power-up on the tile of a destroyed soft block that concealed one', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'soft';
    state.grid[3][5].powerUp = 'fireUp';
    // The other blast cell comes from the random layout, which can conceal a power-up of its
    // own; replacing it keeps the expected list to the one power-up set up above.
    state.grid[3][6] = { type: 'empty' };
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.powerUps).toEqual([expect.objectContaining({ row: 3, col: 5, type: 'fireUp' })]);
  });

  // Matching the exit on one coordinate alone would turn every soft block on its row or
  // column into an exit.
  it.each([
    ['row', { row: 3, col: 7 }],
    ['column', { row: 5, col: 5 }],
  ])('turns a soft block sharing only the exit %s into an empty cell', (_shared, { row, col }) => {
    const state = initGameState();
    state.exit = { row: 3, col: 5 };
    state.grid[row][col].type = 'soft';
    const explosion = { id: 'explosion-test', cells: [{ row, col }], durationMs: 500 };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[row][col].type).toBe('empty');
  });

  it('reveals a power-up once even though the same flame is resolved on later frames', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'soft';
    state.grid[3][5].powerUp = 'bombUp';
    const explosion = { id: 'explosion-test', cells: [{ row: 3, col: 5 }], durationMs: 500 };

    // A flame lives for many frames and is resolved on each one.
    resolveExplosionCollisions(state, explosion);
    resolveExplosionCollisions(state, explosion);

    expect(state.powerUps).toHaveLength(1);
  });

  // state.powerUps is the single record of a revealed power-up; a leftover field on the cell
  // would read as a second, still-concealed one.
  it('clears the concealed power-up from the cell once it is revealed', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'soft';
    state.grid[3][5].powerUp = 'bombUp';
    const explosion = { id: 'explosion-test', cells: [{ row: 3, col: 5 }], durationMs: 500 };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[3][5].powerUp).toBeUndefined();
  });

  it('adds no power-up when the destroyed soft block concealed none', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5] = { type: 'soft' };
    const explosion = { id: 'explosion-test', cells: [{ row: 3, col: 5 }], durationMs: 500 };

    resolveExplosionCollisions(state, explosion);

    expect(state.powerUps).toEqual([]);
  });

  // The renderer keys power-up elements by id, so a shared id would draw two as one.
  it('gives each revealed power-up its own id', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'soft';
    state.grid[3][5].powerUp = 'bombUp';
    state.grid[3][6].type = 'soft';
    state.grid[3][6].powerUp = 'speedUp';
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    const [first, second] = state.powerUps;
    expect(first.id).not.toBe(second.id);
  });

  it('destroys a soft block at the end of an arm, not only at the centre', () => {
    const state = initGameState();
    state.exit = { row: 9, col: 11 };
    state.grid[3][5].type = 'empty';
    state.grid[3][6].type = 'soft';
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(state.grid[3][6].type).toBe('empty');
  });
});

describe('resolveEnemyContact', () => {
  it('kills the player when an alive enemy is on the same spot', () => {
    const state = initGameState();
    const [enemy] = state.enemies;
    // Off the diagonal, so swapping x and y misses the overlap.
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    enemy.x = 5 * TILE_SIZE_PX;
    enemy.y = 3 * TILE_SIZE_PX;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(false);
  });

  // Enemies keep wandering while the player is gone, and one may be standing on or next to the
  // spawn tile when they come back.
  it('leaves a spawn-protected player alive when an enemy is on the same spot', () => {
    const state = initGameState();
    const [enemy] = state.enemies;
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    // The last millisecond of protection still protects.
    state.player.spawnProtectionMs = 1;
    enemy.x = 5 * TILE_SIZE_PX;
    enemy.y = 3 * TILE_SIZE_PX;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(true);
  });

  it('leaves the player alive when every enemy is far away', () => {
    const state = initGameState();
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    // The random layout may have put any enemy next to the player, so move all of them.
    for (const enemy of state.enemies) {
      enemy.x = 11 * TILE_SIZE_PX;
      enemy.y = 9 * TILE_SIZE_PX;
    }

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(true);
  });

  it('leaves the player alive when the only enemy on their spot is dead', () => {
    const state = initGameState();
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    // Dead enemies stay in state.enemies, so the random layout must not leave a live one near.
    for (const enemy of state.enemies) {
      enemy.x = 11 * TILE_SIZE_PX;
      enemy.y = 9 * TILE_SIZE_PX;
    }
    const [deadEnemy] = state.enemies;
    deadEnemy.x = 5 * TILE_SIZE_PX;
    deadEnemy.y = 3 * TILE_SIZE_PX;
    deadEnemy.alive = false;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(true);
  });

  it('leaves the player alive when an enemy overlaps their tile box but not their smaller hitbox', () => {
    const state = initGameState();
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    for (const enemy of state.enemies) {
      enemy.x = 11 * TILE_SIZE_PX;
      enemy.y = 9 * TILE_SIZE_PX;
    }
    // 34px apart on x: the 40px tile boxes overlap by 6px, but 28px hitboxes (70% of a tile,
    // centred) leave a 6px gap between them.
    const [enemy] = state.enemies;
    enemy.x = state.player.x + 34;
    enemy.y = state.player.y;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(true);
  });

  it('kills the player when the touching enemy is not the first in the list', () => {
    const state = initGameState();
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    for (const enemy of state.enemies) {
      enemy.x = 11 * TILE_SIZE_PX;
      enemy.y = 9 * TILE_SIZE_PX;
    }
    const lastEnemy = state.enemies[state.enemies.length - 1];
    lastEnemy.x = state.player.x;
    lastEnemy.y = state.player.y;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(false);
  });

  // Hitboxes are 28px (70% of a 40px tile), so they start to overlap when the sprites are
  // less than 28px apart. Checking each side catches a box that is the wrong size, or one
  // entity's box sitting off-centre while the other's is centred.
  it.each([
    ['right', 27, 0, false],
    ['right', 28, 0, true],
    ['left', -27, 0, false],
    ['left', -28, 0, true],
    ['below', 0, 27, false],
    ['below', 0, 28, true],
    ['above', 0, -27, false],
    ['above', 0, -28, true],
  ])('enemy %s, offset %ipx/%ipx: player survives = %s', (_side, dx, dy, playerSurvives) => {
    const state = initGameState();
    state.player.x = 5 * TILE_SIZE_PX;
    state.player.y = 3 * TILE_SIZE_PX;
    for (const enemy of state.enemies) {
      enemy.x = 11 * TILE_SIZE_PX;
      enemy.y = 9 * TILE_SIZE_PX;
    }
    const [enemy] = state.enemies;
    enemy.x = state.player.x + dx;
    enemy.y = state.player.y + dy;

    resolveEnemyContact(state);

    expect(state.player.alive).toBe(playerSurvives);
  });
});
