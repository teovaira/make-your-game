import { describe, it, expect } from 'vitest';
import { initGameState } from '../src/state.js';
import {
  STAGE_TIME_LIMIT_MS,
  DEFAULT_LIVES,
  DEFAULT_MAX_BOMBS,
  DEFAULT_BLAST_RADIUS,
  TILE_SIZE_PX,
  GRID_ROWS,
  GRID_COLS,
  ENEMY_COUNT,
  ENEMY_AI_TYPES,
  POWER_UP_COUNT,
  POWER_UP_TYPES,
  SOFT_BLOCK_DENSITY,
  PLAYER_SPEED,
  ENEMY_SPEED,
} from '../src/constants.js';

// Test-side copy of the grid rules, deliberately not imported from state.js: a test that
// reused the production rule would keep passing if that rule were wrong.
const SPAWN_SAFE_ZONE = [
  [1, 1],
  [1, 2],
  [2, 1],
];

function isInSpawnSafeZone(row, col) {
  return SPAWN_SAFE_ZONE.some(([r, c]) => r === row && c === col);
}

// Interior tiles that consume one random() roll during grid generation, in the row-major
// order the rolls happen — so a tile's index + 1 is the call number that decides it.
function listEligibleTiles() {
  const tiles = [];
  for (let row = 1; row < GRID_ROWS - 1; row += 1) {
    for (let col = 1; col < GRID_COLS - 1; col += 1) {
      const isPillar = row % 2 === 0 && col % 2 === 0;
      if (!isPillar && !isInSpawnSafeZone(row, col)) tiles.push({ row, col });
    }
  }
  return tiles;
}

const ELIGIBLE_TILES = listEligibleTiles();

describe('initGameState', () => {
  it('starts idle with zero score and a full stage timer', () => {
    const state = initGameState();

    expect(state.status).toBe('idle');
    expect(state.score).toBe(0);
    expect(state.elapsedMs).toBe(0);
    expect(state.timeRemainingMs).toBe(STAGE_TIME_LIMIT_MS);
  });

  it('starts with no bombs, explosions, or power-ups', () => {
    const state = initGameState();

    expect(state.bombs).toEqual([]);
    expect(state.explosions).toEqual([]);
    expect(state.powerUps).toEqual([]);
  });

  it('starts the player alive with default stats', () => {
    const state = initGameState();

    expect(state.player.alive).toBe(true);
    expect(state.player.livesRemaining).toBe(DEFAULT_LIVES);
    expect(state.player.maxBombs).toBe(DEFAULT_MAX_BOMBS);
    expect(state.player.activeBombs).toBe(0);
    expect(state.player.blastRadius).toBe(DEFAULT_BLAST_RADIUS);
  });

  it('starts the player at the default movement speed', () => {
    const state = initGameState();

    expect(state.player.speed).toBe(PLAYER_SPEED);
  });

  // Respawn grants protection by setting this field; a new game must not start with it running.
  it('starts the player without spawn protection', () => {
    const state = initGameState();

    expect(state.player.spawnProtectionMs).toBe(0);
  });

  it('starts the player facing down', () => {
    const state = initGameState();

    expect(state.player.direction).toBe('down');
  });

  it('places the player on the spawn tile with matching pixel coordinates', () => {
    const state = initGameState();

    expect(state.player.row).toBe(1);
    expect(state.player.col).toBe(1);
    expect(state.player.x).toBe(1 * TILE_SIZE_PX);
    expect(state.player.y).toBe(1 * TILE_SIZE_PX);
  });

  it('returns a grid with GRID_ROWS rows and GRID_COLS columns', () => {
    const state = initGameState();

    expect(state.grid).toHaveLength(GRID_ROWS);
    state.grid.forEach((row) => expect(row).toHaveLength(GRID_COLS));
  });

  it('surrounds the grid with hard-block walls on the border', () => {
    const state = initGameState();

    for (let col = 0; col < GRID_COLS; col += 1) {
      expect(state.grid[0][col].type).toBe('wall');
      expect(state.grid[GRID_ROWS - 1][col].type).toBe('wall');
    }
    for (let row = 0; row < GRID_ROWS; row += 1) {
      expect(state.grid[row][0].type).toBe('wall');
      expect(state.grid[row][GRID_COLS - 1].type).toBe('wall');
    }
  });

  it('places hard-block pillars on even interior row/column intersections', () => {
    const state = initGameState();

    for (let row = 2; row < GRID_ROWS - 1; row += 2) {
      for (let col = 2; col < GRID_COLS - 1; col += 2) {
        expect(state.grid[row][col].type).toBe('wall');
      }
    }
  });

  it('fills eligible interior tiles with soft blocks when the RNG always favors placement', () => {
    const state = initGameState({ random: () => 0 });

    const softCount = ELIGIBLE_TILES.filter(
      ({ row, col }) => state.grid[row][col].type === 'soft'
    ).length;
    // Exactly ENEMY_COUNT of the eligible cells get reclaimed back to 'empty' by buildGrid's
    // enemy-space guarantee, even when every RNG roll favored soft-block placement —
    // deterministic under this fixture, not just "most of them."
    expect(softCount).toBe(ELIGIBLE_TILES.length - ENEMY_COUNT);
  });

  it('reclaims the soft blocks farthest from spawn when making room for enemies', () => {
    // Every roll returns 0: every eligible cell rolls soft and the exit pick takes the first
    // one, (1, 3). Reclaiming from the bottom-right end of the board keeps enemy spawns away
    // from the player, so the three tiles turned back to 'empty' must be the last three.
    const state = initGameState({ random: () => 0 });

    const reclaimedTiles = ELIGIBLE_TILES.filter(
      ({ row, col }) => state.grid[row][col].type === 'empty'
    );
    expect(reclaimedTiles).toEqual([
      { row: 9, col: 9 },
      { row: 9, col: 10 },
      { row: 9, col: 11 },
    ]);
  });

  it('keeps the spawn safe zone and the player tile walkable even when the RNG always favors placement', () => {
    const state = initGameState({ random: () => 0 });

    SPAWN_SAFE_ZONE.forEach(([row, col]) => {
      expect(state.grid[row][col].type).toBe('empty');
    });
    expect(state.grid[state.player.row][state.player.col].type).toBe('empty');
  });

  it('conceals the exit under one of the placed soft blocks', () => {
    const state = initGameState({ random: () => 0 });

    expect(typeof state.exit.row).toBe('number');
    expect(typeof state.exit.col).toBe('number');
    expect(state.grid[state.exit.row][state.exit.col].type).toBe('soft');
  });

  it('uses the exit-pick roll to choose which soft block conceals the exit', () => {
    // Every eligible cell rolls soft (76 soft cells), then the exit pick rolls 0.51:
    // floor(0.51 * 76) = 38, and the 39th eligible cell in row-major order is (5, 8).
    // A mid-board fraction rules out a hardcoded first or last index, and 0.51 lands
    // between integers so rounding up instead of flooring picks a different cell.
    let call = 0;
    const random = () => {
      call += 1;
      return call === ELIGIBLE_TILES.length + 1 ? 0.51 : 0;
    };
    const state = initGameState({ random });

    expect(state.exit).toEqual({ row: 5, col: 8 });
  });

  it('still conceals an exit under a soft block when the RNG never favors soft-block placement', () => {
    const state = initGameState({ random: () => 1 });
    expect(state.exit).toBeDefined();
    expect(state.grid[state.exit.row][state.exit.col].type).toBe('soft');
  });

  it('forces the exit onto the first enemy-eligible tile in row-major order when no soft blocks were rolled', () => {
    // (1, 3) is skipped because it touches the spawn safe zone and was never an enemy
    // candidate, so the fallback's first candidate is (1, 4).
    const state = initGameState({ random: () => 1 });

    expect(state.exit).toEqual({ row: 1, col: 4 });
  });

  it('places no soft blocks from the main roll when the RNG equals SOFT_BLOCK_DENSITY exactly', () => {
    // The placement check is strict `<`, so a roll exactly at the threshold counts as
    // not favoring placement, same as any higher value — only the exit fallback's forced
    // cell should end up soft.
    const state = initGameState({ random: () => SOFT_BLOCK_DENSITY });

    let softCount = 0;
    for (const row of state.grid) {
      for (const cell of row) {
        if (cell.type === 'soft') softCount += 1;
      }
    }
    expect(softCount).toBe(1);
    expect(state.grid[state.exit.row][state.exit.col].type).toBe('soft');
  });

  it('does not crash when the RNG returns exactly 1 during enemy index selection', () => {
    const state = initGameState({ random: () => 1 });

    expect(state.enemies).toHaveLength(ENEMY_COUNT);
    state.enemies.forEach((enemy) => {
      expect(state.grid[enemy.row][enemy.col].type).toBe('empty');
      expect(SPAWN_SAFE_ZONE).not.toContainEqual([enemy.row, enemy.col]);
    });
  });

  it('uses each enemy-pick roll to choose that enemy tile from the remaining candidates', () => {
    // Every eligible cell rolls empty, so the forced exit takes the first candidate (1, 4)
    // and 73 candidates remain, starting at (1, 5). Each enemy pick rolls 0.51 against the
    // shrinking pool: floor(0.51 * 73) = 37 -> (5, 10); floor(0.51 * 72) = 36 -> (5, 9);
    // floor(0.51 * 71) = 36 -> (5, 11), because removing the first two shifted it down.
    // Mid-pool fractions between integers rule out a hardcoded index, rounding up, and
    // picking without removing the chosen candidate.
    let call = 0;
    const random = () => {
      call += 1;
      if (call <= ELIGIBLE_TILES.length) return 0.9;
      if (call === ELIGIBLE_TILES.length + 1) return 0;
      return 0.51;
    };
    const state = initGameState({ random });

    expect(state.enemies.map(({ row, col }) => ({ row, col }))).toEqual([
      { row: 5, col: 10 },
      { row: 5, col: 9 },
      { row: 5, col: 11 },
    ]);
  });

  it('places every enemy on a distinct tile', () => {
    // random: () => 1 recomputes the same clamped index every pick if the candidate pool
    // isn't actually shrinking — a regression that stopped removing chosen candidates
    // would stack every enemy on the same tile under this fixture.
    const state = initGameState({ random: () => 1 });

    const occupiedTiles = new Set(state.enemies.map((enemy) => `${enemy.row},${enemy.col}`));
    expect(occupiedTiles.size).toBe(ENEMY_COUNT);
  });

  it('derives each enemy pixel position from its grid tile', () => {
    const state = initGameState();

    state.enemies.forEach((enemy) => {
      expect(enemy.x).toBe(enemy.col * TILE_SIZE_PX);
      expect(enemy.y).toBe(enemy.row * TILE_SIZE_PX);
    });
  });

  it('starts every enemy at the default enemy speed', () => {
    const state = initGameState();

    state.enemies.forEach((enemy) => expect(enemy.speed).toBe(ENEMY_SPEED));
  });

  // null means "sitting on a tile, pick a direction now". Seeding a random direction here would
  // consume an extra random() per enemy and shift every later roll in the sequence.
  it('starts every enemy without a direction', () => {
    const state = initGameState();

    state.enemies.forEach((enemy) => expect(enemy.direction).toBeNull());
  });

  it('gives every enemy a unique id', () => {
    const state = initGameState();

    const ids = new Set(state.enemies.map((enemy) => enemy.id));
    expect(ids.size).toBe(ENEMY_COUNT);
  });

  it('cycles enemies through every AI type', () => {
    const state = initGameState();

    state.enemies.forEach((enemy) => expect(ENEMY_AI_TYPES).toContain(enemy.aiType));
    const typesUsed = new Set(state.enemies.map((enemy) => enemy.aiType));
    expect(typesUsed.size).toBe(Math.min(ENEMY_COUNT, ENEMY_AI_TYPES.length));
  });

  it('never reclaims the exit tile when the enemy-space guarantee reclaims other soft cells', () => {
    // Every eligible cell rolls soft (random() = 0), then the very next call — the
    // exit pick — returns 1, landing on the *last* row-major soft cell. That's exactly
    // where buildGrid's reclaim pass starts popping from — the sharpest case for proving
    // the exit is excluded.
    let call = 0;
    const random = () => {
      call += 1;
      return call === ELIGIBLE_TILES.length + 1 ? 1 : 0;
    };
    const state = initGameState({ random });

    // Pins the fixture's premise: without it, a change to the RNG call order could move the
    // exit to the other end of the board and every assertion below would still pass.
    expect(state.exit).toEqual({ row: GRID_ROWS - 2, col: GRID_COLS - 2 });
    expect(state.grid[state.exit.row][state.exit.col].type).toBe('soft');
    const enemyOnExit = state.enemies.some(
      (enemy) => enemy.row === state.exit.row && enemy.col === state.exit.col
    );
    expect(enemyOnExit).toBe(false);
  });

  it('guarantees ENEMY_COUNT enemies even when soft blocks fill every non-safe-zone tile', () => {
    const state = initGameState({ random: () => 0 });
    expect(state.enemies).toHaveLength(ENEMY_COUNT);
  });

  it('places ENEMY_COUNT alive, walkable enemies outside the spawn safe zone', () => {
    // Alternates above/below SOFT_BLOCK_DENSITY so the board contains a genuine mix of
    // 'soft' and 'empty' cells — a constant fixture yields all-or-nothing terrain and can
    // never actually exercise the "not on a soft block" assertion below.
    let call = 0;
    const random = () => (call++ % 2 === 0 ? 0.1 : 0.9);
    const state = initGameState({ random });

    expect(state.enemies).toHaveLength(ENEMY_COUNT);

    state.enemies.forEach((enemy) => {
      expect(enemy.alive).toBe(true);
      expect(state.grid[enemy.row][enemy.col].type).toBe('empty');
      expect(SPAWN_SAFE_ZONE).not.toContainEqual([enemy.row, enemy.col]);
    });
  });

  it('never spawns an enemy on a tile orthogonally adjacent to the spawn safe zone', () => {
    // Every eligible cell rolls soft except the two tiles touching the safe zone, so those
    // two are the first empty candidates in row-major order. Every later call returns 0,
    // so the enemy picks take index 0 each time — without the exclusion, two enemies
    // would land exactly on those tiles.
    const adjacentTiles = [
      [1, 3],
      [3, 1],
    ];
    const emptyRollCalls = adjacentTiles.map(
      ([row, col]) => ELIGIBLE_TILES.findIndex((tile) => tile.row === row && tile.col === col) + 1
    );

    let call = 0;
    const random = () => {
      call += 1;
      return emptyRollCalls.includes(call) ? 0.9 : 0;
    };
    const state = initGameState({ random });

    expect(state.enemies).toHaveLength(ENEMY_COUNT);
    state.enemies.forEach((enemy) => {
      expect(adjacentTiles).not.toContainEqual([enemy.row, enemy.col]);
    });
  });

  it('conceals exactly POWER_UP_COUNT power-ups in the grid', () => {
    // random: () => 0 turns every eligible tile soft, so there are far more soft blocks than
    // POWER_UP_COUNT and the count can't be limited by a shortage of candidates.
    const state = initGameState({ random: () => 0 });

    const concealed = state.grid.flat().filter((cell) => cell.powerUp !== undefined);
    expect(concealed).toHaveLength(POWER_UP_COUNT);
  });

  it('never conceals a power-up under the exit block', () => {
    // With every roll 0 the exit takes the first soft block, (1, 3), and the first power-up
    // pick takes index 0 of the candidates — so the exit block is the one it would choose
    // if it were not excluded.
    const state = initGameState({ random: () => 0 });

    expect(state.grid[state.exit.row][state.exit.col].powerUp).toBeUndefined();
  });

  it('conceals one power-up of every type', () => {
    const state = initGameState({ random: () => 0 });

    const types = state.grid
      .flat()
      .map((cell) => cell.powerUp)
      .filter((type) => type !== undefined);
    expect(types.sort()).toEqual([...POWER_UP_TYPES].sort());
  });

  it('conceals only as many power-ups as there are soft blocks besides the exit', () => {
    // The first two eligible tiles roll soft and every other roll is 1, so the board has two
    // soft blocks: the exit pick (1) takes the second, leaving (1, 3) as the only candidate.
    const random = (() => {
      let call = 0;
      return () => {
        call += 1;
        return call <= 2 ? 0 : 1;
      };
    })();
    const state = initGameState({ random });

    const concealed = state.grid.flat().filter((cell) => cell.powerUp !== undefined);
    expect(state.exit).toEqual({ row: 1, col: 4 });
    expect(concealed).toHaveLength(1);
    expect(state.grid[1][3].powerUp).toBeDefined();
  });

  it('conceals power-ups on the soft blocks random() picks, including a roll of exactly 1', () => {
    // Every grid, exit and enemy roll is 0: all eligible tiles turn soft and the enemy-space
    // guarantee reclaims the last three, (9, 9) to (9, 11). Every placement roll is 1, so each
    // pick takes the last remaining candidate, which only works if the index is clamped.
    let call = 0;
    const random = () => {
      call += 1;
      return call <= ELIGIBLE_TILES.length + 1 + ENEMY_COUNT ? 0 : 1;
    };
    const state = initGameState({ random });

    const concealedTiles = [];
    state.grid.forEach((cells, row) =>
      cells.forEach((cell, col) => {
        if (cell.powerUp !== undefined) concealedTiles.push({ row, col });
      })
    );
    expect(concealedTiles).toEqual([
      { row: 9, col: 6 },
      { row: 9, col: 7 },
      { row: 9, col: 8 },
    ]);
  });

  it('hands out power-up types in POWER_UP_TYPES order', () => {
    // With every roll 0 the exit takes (1, 3) and each pick takes the first remaining
    // candidate, so the picks land on (1, 4), (1, 5), (1, 6) in that order and reading the
    // grid row by row gives the types in the order they were handed out.
    const state = initGameState({ random: () => 0 });

    const types = state.grid
      .flat()
      .map((cell) => cell.powerUp)
      .filter((type) => type !== undefined);
    expect(types).toEqual([...POWER_UP_TYPES]);
  });

  it('returns an independent GameState on every call', () => {
    // Restart calls initGameState() again and expects a clean board — if any array or
    // object were shared across calls (e.g. hoisted to module scope), mutating one
    // game's state would corrupt the next.
    const first = initGameState();
    const second = initGameState();

    expect(first.grid).not.toBe(second.grid);
    expect(first.bombs).not.toBe(second.bombs);
    expect(first.explosions).not.toBe(second.explosions);
    expect(first.powerUps).not.toBe(second.powerUps);
    expect(first.enemies).not.toBe(second.enemies);
    expect(first.player).not.toBe(second.player);

    first.bombs.push({ id: 'test-bomb' });
    expect(second.bombs).toEqual([]);
  });
});
