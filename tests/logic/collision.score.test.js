import { describe, it, expect, vi, beforeEach } from 'vitest';
import { initGameState } from '../../src/state.js';
import { resolveExplosionCollisions } from '../../src/logic/collision.js';
import { addScore } from '../../src/logic/score.js';
import { ENEMY_POINTS } from '../../src/constants.js';

// Own file because vi.mock replaces the module for the whole file. score.js is mocked so
// these tests check what collision.js asks it to do, and don't depend on its implementation.
vi.mock('../../src/logic/score.js', () => ({ addScore: vi.fn() }));

describe('resolveExplosionCollisions scoring', () => {
  // The mock is shared by every test in the file, so calls from one would leak into the next.
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('awards the points for the enemy type when a blast kills an enemy', () => {
    const state = initGameState();
    // The random layout may have put another enemy in the blast, which would add extra calls.
    for (const enemy of state.enemies) {
      enemy.row = 9;
      enemy.col = 11;
    }
    const [enemy] = state.enemies;
    // Chaser and walker are worth different points, so reading the wrong type fails here.
    enemy.aiType = 'chaser';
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

    expect(addScore).toHaveBeenCalledWith(state, ENEMY_POINTS.chaser);
  });

  it('awards nothing for an enemy that was already dead when the blast reached it', () => {
    const state = initGameState();
    for (const enemy of state.enemies) {
      enemy.row = 9;
      enemy.col = 11;
    }
    // A flame lingers for many frames, so the same corpse sits in it on every later frame.
    const [deadEnemy] = state.enemies;
    deadEnemy.alive = false;
    deadEnemy.row = 3;
    deadEnemy.col = 5;
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect(addScore).not.toHaveBeenCalled();
  });

  it('kills and scores every live enemy in the blast, not only the first', () => {
    const state = initGameState();
    for (const enemy of state.enemies) {
      enemy.row = 9;
      enemy.col = 11;
    }
    // Neither victim is the first enemy nor on the first cell, so a loop that stops after one
    // enemy or one cell misses both.
    const [, walker, chaser] = state.enemies;
    walker.aiType = 'walker';
    walker.row = 3;
    walker.col = 6;
    chaser.aiType = 'chaser';
    chaser.row = 3;
    chaser.col = 7;
    const explosion = {
      id: 'explosion-test',
      cells: [
        { row: 3, col: 5 },
        { row: 3, col: 6 },
        { row: 3, col: 7 },
      ],
      durationMs: 500,
    };

    resolveExplosionCollisions(state, explosion);

    expect([walker.alive, chaser.alive]).toEqual([false, false]);
    expect(addScore).toHaveBeenCalledTimes(2);
    expect(addScore).toHaveBeenCalledWith(state, ENEMY_POINTS.walker);
    expect(addScore).toHaveBeenCalledWith(state, ENEMY_POINTS.chaser);
  });
});
