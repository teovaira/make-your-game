import { describe, it, expect } from 'vitest';
import { initGameState } from '../../src/state.js';
import { placeBomb, detonateBomb, tickBombs } from '../../src/logic/bombs.js';
import { BOMB_FUSE_MS, EXPLOSION_DURATION_MS } from '../../src/constants.js';

// '#' wall, 's' soft, '.' empty, 'e' exit — swapped into a real initGameState() so
// player/bombs/explosions keep their real shapes; only the grid layout is controlled.
const CELL_TYPES = { '#': 'wall', s: 'soft', '.': 'empty', e: 'exit' };
function gridFrom(rows) {
  return rows.map((row) => row.split('').map((ch) => ({ type: CELL_TYPES[ch] })));
}

const OPEN_5 = ['#####', '#...#', '#...#', '#...#', '#####'];
const OPEN_7 = ['#######', '#.....#', '#.....#', '#.....#', '#.....#', '#.....#', '#######'];

// Longer than a freshly placed bomb's fuse, so in a tick of BOMB_FUSE_MS only a chain can
// detonate a bomb given this fuse.
const OUTLASTS_TRIGGER_MS = BOMB_FUSE_MS + 1000;

function placeAt(state, row, col) {
  state.player.row = row;
  state.player.col = col;
  return placeBomb(state, 'player');
}

describe('placeBomb', () => {
  it("returns a bomb on the player's tile with a full fuse, the player's radius and the owner id", () => {
    const state = initGameState();
    // Away from spawn, with row !== col and a non-default radius, so reading PLAYER_SPAWN or
    // DEFAULT_BLAST_RADIUS instead of the player, or swapping row and col, fails here.
    state.player.row = 3;
    state.player.col = 5;
    state.player.blastRadius = 2;

    const bomb = placeBomb(state, 'player');

    expect(bomb).toMatchObject({
      row: 3,
      col: 5,
      fuseMs: BOMB_FUSE_MS,
      radius: 2,
      ownerId: 'player',
    });
  });

  it('adds the bomb to state.bombs', () => {
    const state = initGameState();

    const bomb = placeBomb(state, 'player');

    expect(state.bombs).toContain(bomb);
  });

  it('increments player.activeBombs', () => {
    const state = initGameState();

    placeBomb(state, 'player');

    expect(state.player.activeBombs).toBe(1);
  });

  it('returns null and adds nothing when activeBombs equals maxBombs', () => {
    const state = initGameState();
    state.player.activeBombs = state.player.maxBombs;

    const bomb = placeBomb(state, 'player');

    expect(bomb).toBeNull();
    expect(state.bombs).toEqual([]);
  });

  it("returns null when a bomb already sits on the player's tile", () => {
    const state = initGameState();
    // Raised above 1 so this is isolated from the maxBombs case above: activeBombs stays
    // below maxBombs, so only the same-tile check can be what returns null.
    state.player.maxBombs = 2;

    const first = placeBomb(state, 'player');
    const second = placeBomb(state, 'player');

    expect(first).not.toBeNull();
    expect(second).toBeNull();
    expect(state.bombs).toEqual([first]);
    expect(state.player.activeBombs).toBe(1);
  });

  it('places a bomb when the only other bomb shares the column but not the row', () => {
    const state = initGameState();
    state.player.maxBombs = 2;
    placeAt(state, 1, 1);

    const second = placeAt(state, 3, 1);

    expect(second).not.toBeNull();
  });

  it('gives each bomb a distinct id', () => {
    const state = initGameState();
    state.player.maxBombs = 2;
    const first = placeBomb(state, 'player');
    state.player.row = 1;
    state.player.col = 2;

    const second = placeBomb(state, 'player');

    expect(second.id).not.toBe(first.id);
  });
});

describe('detonateBomb', () => {
  it('returns an explosion with the centre and 4 neighbours at full duration for a radius-1 bomb in open ground', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const bomb = placeAt(state, 2, 2);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.durationMs).toBe(EXPLOSION_DURATION_MS);
    expect(explosion.cells).toEqual(
      expect.arrayContaining([
        { row: 2, col: 2 },
        { row: 1, col: 2 },
        { row: 3, col: 2 },
        { row: 2, col: 1 },
        { row: 2, col: 3 },
      ])
    );
    expect(explosion.cells).toHaveLength(5);
  });

  it('adds the explosion to state.explosions', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const bomb = placeAt(state, 2, 2);

    const explosion = detonateBomb(state, bomb.id);

    expect(state.explosions).toContain(explosion);
  });

  it('removes the bomb from state.bombs', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const bomb = placeAt(state, 2, 2);

    detonateBomb(state, bomb.id);

    expect(state.bombs).not.toContain(bomb);
  });

  it('decrements player.activeBombs', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const bomb = placeAt(state, 2, 2);

    detonateBomb(state, bomb.id);

    expect(state.player.activeBombs).toBe(0);
  });

  it("frees only the detonated bomb's slot when other bombs are still ticking", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    const bomb = placeAt(state, 1, 1);
    placeAt(state, 3, 3);

    detonateBomb(state, bomb.id);

    expect(state.player.activeBombs).toBe(1);
  });

  it('throws for an id not in state.bombs', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);

    expect(() => detonateBomb(state, 'no-such-bomb')).toThrow('no-such-bomb');
  });

  it('leaves bombs, slots and explosions untouched when it throws for an unknown id', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const bomb = placeAt(state, 2, 2);

    expect(() => detonateBomb(state, 'no-such-bomb')).toThrow();

    expect(state.bombs).toEqual([bomb]);
    expect(state.player.activeBombs).toBe(1);
    expect(state.explosions).toEqual([]);
  });

  it("matches the bomb's radius in arm length", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_7);
    state.player.blastRadius = 2;
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).toEqual(
      expect.arrayContaining([
        { row: 1, col: 3 },
        { row: 5, col: 3 },
        { row: 3, col: 1 },
        { row: 3, col: 5 },
      ])
    );
    expect(explosion.cells).toHaveLength(9);
  });

  it('ends an arm at the radius when open ground continues past it', () => {
    const state = initGameState();
    // Open for two tiles in every direction, so only the radius can end a radius-1 arm.
    state.grid = gridFrom(OPEN_7);
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).not.toContainEqual({ row: 1, col: 3 });
    expect(explosion.cells).toHaveLength(5);
  });

  it("uses the radius the bomb was placed with, not the player's current radius", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_7);
    const bomb = placeAt(state, 3, 3);
    // A fire-up picked up while the bomb is ticking must not grow a blast already placed.
    state.player.blastRadius = 2;

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).toHaveLength(5);
  });

  it('stops every arm at a wall further out than the first step, in all four directions', () => {
    const state = initGameState();
    state.grid = gridFrom([
      '#######',
      '#..#..#',
      '#.....#',
      '##...##',
      '#.....#',
      '#..#..#',
      '#######',
    ]);
    state.player.blastRadius = 3;
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).toEqual(
      expect.arrayContaining([
        { row: 3, col: 3 },
        { row: 2, col: 3 },
        { row: 4, col: 3 },
        { row: 3, col: 2 },
        { row: 3, col: 4 },
      ])
    );
    expect(explosion.cells).toHaveLength(5);
  });

  it('stops an arm at a wall and excludes the wall cell', () => {
    const state = initGameState();
    state.grid = gridFrom([
      '#######',
      '#.....#',
      '#.....#',
      '#...#.#',
      '#.....#',
      '#.....#',
      '#######',
    ]);
    state.player.blastRadius = 2;
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).not.toContainEqual({ row: 3, col: 4 });
    expect(explosion.cells).not.toContainEqual({ row: 3, col: 5 });
    expect(explosion.cells).toHaveLength(7);
  });

  it('includes a soft block and stops the arm there in all four directions', () => {
    const state = initGameState();
    state.grid = gridFrom([
      '#######',
      '#.....#',
      '#..s..#',
      '#.s.s.#',
      '#..s..#',
      '#.....#',
      '#######',
    ]);
    state.player.blastRadius = 2;
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).toEqual(
      expect.arrayContaining([
        { row: 3, col: 3 },
        { row: 2, col: 3 },
        { row: 4, col: 3 },
        { row: 3, col: 2 },
        { row: 3, col: 4 },
      ])
    );
    expect(explosion.cells).toHaveLength(5);
  });

  it('includes an exit cell without stopping the arm', () => {
    const state = initGameState();
    state.grid = gridFrom([
      '#######',
      '#.....#',
      '#.....#',
      '#...e.#',
      '#.....#',
      '#.....#',
      '#######',
    ]);
    state.player.blastRadius = 2;
    const bomb = placeAt(state, 3, 3);

    const explosion = detonateBomb(state, bomb.id);

    expect(explosion.cells).toContainEqual({ row: 3, col: 4 });
    expect(explosion.cells).toContainEqual({ row: 3, col: 5 });
    expect(explosion.cells).toHaveLength(9);
  });

  it('gives each explosion a distinct id', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    const firstBomb = placeAt(state, 1, 1);
    const secondBomb = placeAt(state, 3, 3);

    const firstExplosion = detonateBomb(state, firstBomb.id);
    const secondExplosion = detonateBomb(state, secondBomb.id);

    expect(secondExplosion.id).not.toBe(firstExplosion.id);
  });
});

describe('tickBombs', () => {
  // Tests without a gridFrom grid keep initGameState's random board. Their bomb sits on the
  // spawn tile, and a radius-1 blast there stays inside the always-empty spawn zone and the
  // border walls, so the random soft blocks never change the result.
  it('counts the fuse down by dt', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');

    tickBombs(state, 1000);

    expect(bomb.fuseMs).toBe(BOMB_FUSE_MS - 1000);
  });

  it('does not fire 1 ms before BOMB_FUSE_MS', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');

    tickBombs(state, BOMB_FUSE_MS - 1);

    expect(state.bombs).toContain(bomb);
    expect(state.explosions).toEqual([]);
  });

  it('fires at exactly BOMB_FUSE_MS', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).not.toContain(bomb);
    expect(state.explosions).toHaveLength(1);
  });

  it('fires two unrelated bombs whose fuses run out in the same tick', () => {
    const state = initGameState();
    // Opposite corners, outside each other's blast, so each must fire by its own fuse.
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    placeAt(state, 1, 1);
    placeAt(state, 3, 3);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toEqual([]);
    expect(state.explosions).toHaveLength(2);
  });

  it('fires when a frame overshoots the remaining fuse', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');
    tickBombs(state, BOMB_FUSE_MS - 1);

    tickBombs(state, 100);

    expect(state.bombs).not.toContain(bomb);
    expect(state.explosions).toHaveLength(1);
  });

  it('leaves the same fuse for one big step as for many small steps summing to the same dt', () => {
    const bigStepState = initGameState();
    const bigStepBomb = placeBomb(bigStepState, 'player');
    const smallStepsState = initGameState();
    const smallStepsBomb = placeBomb(smallStepsState, 'player');

    tickBombs(bigStepState, 1500);
    for (let i = 0; i < 15; i += 1) {
      tickBombs(smallStepsState, 100);
    }

    expect(smallStepsBomb.fuseMs).toBe(bigStepBomb.fuseMs);
  });

  it('changes no fuse and no explosion duration on a zero-dt tick', () => {
    const state = initGameState();
    // Bombs at opposite corners, outside each other's blast, so the tick can't chain one off.
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    const bomb = placeAt(state, 1, 1);
    const otherBomb = placeAt(state, 3, 3);
    const explosion = detonateBomb(state, otherBomb.id);

    tickBombs(state, 0);

    expect(bomb.fuseMs).toBe(BOMB_FUSE_MS);
    expect(explosion.durationMs).toBe(EXPLOSION_DURATION_MS);
  });

  it('removes an explosion once its duration has passed, and not before', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');
    const explosion = detonateBomb(state, bomb.id);

    tickBombs(state, EXPLOSION_DURATION_MS - 1);
    expect(state.explosions).toContain(explosion);

    tickBombs(state, 1);
    expect(state.explosions).not.toContain(explosion);
  });

  it('removes an explosion when a frame overshoots its remaining duration', () => {
    const state = initGameState();
    const bomb = placeBomb(state, 'player');
    const explosion = detonateBomb(state, bomb.id);
    tickBombs(state, EXPLOSION_DURATION_MS - 1);

    tickBombs(state, 100);

    expect(state.explosions).not.toContain(explosion);
  });

  it('removes every explosion that expires in the same tick', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    const first = placeAt(state, 1, 1);
    const second = placeAt(state, 3, 3);
    detonateBomb(state, first.id);
    detonateBomb(state, second.id);

    tickBombs(state, EXPLOSION_DURATION_MS);

    expect(state.explosions).toEqual([]);
  });

  it('detonates a bomb sitting in a flame left from an earlier frame, even on a zero-dt tick', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    const trigger = placeAt(state, 2, 2);
    detonateBomb(state, trigger.id);
    // Ages the flame first, so it is left over from an earlier frame, not created this tick.
    tickBombs(state, 100);
    const inFlame = placeAt(state, 2, 3);

    tickBombs(state, 0);

    expect(state.bombs).not.toContain(inFlame);
    expect(state.explosions).toHaveLength(2);
  });

  it('gives an explosion created during a tick its full duration', () => {
    const state = initGameState();
    placeBomb(state, 'player');

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.explosions).toHaveLength(1);
    expect(state.explosions[0].durationMs).toBe(EXPLOSION_DURATION_MS);
  });

  it("detonates a bomb caught in another bomb's blast within the same tick", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_7);
    state.player.maxBombs = 2;
    const chained = placeAt(state, 3, 3);
    chained.fuseMs = OUTLASTS_TRIGGER_MS;
    // Radius 2 from two tiles away: the trigger reaches the chained bomb, but the chained
    // bomb's radius-1 blast does not reach back, so this is a one-way chain.
    state.player.blastRadius = 2;
    placeAt(state, 3, 1);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toEqual([]);
    expect(state.explosions).toHaveLength(2);
  });

  it('does not chain to a bomb behind a wall within the blast radius', () => {
    const state = initGameState();
    state.grid = gridFrom([
      '#######',
      '#.....#',
      '#.....#',
      '#...#.#',
      '#.....#',
      '#.....#',
      '#######',
    ]);
    state.player.maxBombs = 2;
    state.player.blastRadius = 2;
    const behindWall = placeAt(state, 3, 5);
    behindWall.fuseMs = OUTLASTS_TRIGGER_MS;
    placeAt(state, 3, 3);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toContain(behindWall);
    expect(state.explosions).toHaveLength(1);
  });

  it('does not chain to bombs sharing only a row or only a column with a flame cell', () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 3;
    // The trigger's flame covers (1,1), (2,1) and (1,2). These two share column 1 or row 2
    // with a flame cell without sitting on one.
    const sameCol = placeAt(state, 3, 1);
    sameCol.fuseMs = OUTLASTS_TRIGGER_MS;
    const sameRow = placeAt(state, 2, 3);
    sameRow.fuseMs = OUTLASTS_TRIGGER_MS;
    placeAt(state, 1, 1);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toEqual([sameCol, sameRow]);
  });

  it("chains transitively, detonating a bomb that only the second bomb's blast reaches", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_7);
    state.player.maxBombs = 3;
    state.player.blastRadius = 1;
    const third = placeAt(state, 3, 3);
    third.fuseMs = OUTLASTS_TRIGGER_MS;
    const second = placeAt(state, 3, 2);
    second.fuseMs = OUTLASTS_TRIGGER_MS;
    placeAt(state, 3, 1);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toEqual([]);
    expect(state.explosions).toHaveLength(3);
  });

  it("detonates each bomb once when two bombs are each inside the other's blast", () => {
    const state = initGameState();
    state.grid = gridFrom(OPEN_5);
    state.player.maxBombs = 2;
    state.player.blastRadius = 1;
    const right = placeAt(state, 2, 3);
    right.fuseMs = OUTLASTS_TRIGGER_MS;
    placeAt(state, 2, 2);

    tickBombs(state, BOMB_FUSE_MS);

    expect(state.bombs).toEqual([]);
    expect(state.explosions).toHaveLength(2);
    expect(state.player.activeBombs).toBe(0);
  });
});
