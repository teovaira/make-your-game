import { test, expect } from 'vitest';
import {
  addScore,
  loseLife,
  checkWinCondition,
  checkLoseCondition,
  tickTimer,
} from '../../src/logic/score.js';

test('adds points to the score', () => {
  const state = {
    score: 100,
  };
  addScore(state, 200);
  expect(state.score).toBe(300);
});
test('decreases the player lives by one', () => {
  const state = {
    score: 0,
    player: {
      livesRemaining: 3,
    },
  };
  loseLife(state);
  expect(state.player.livesRemaining).toBe(2);
});
test('does not decrease player lives below zero', () => {
  const state = {
    score: 0,
    player: {
      livesRemaining: 0,
    },
  };
  loseLife(state);
  expect(state.player.livesRemaining).toBe(0);
});
test('returns true when all enemies are dead and player is on exit', () => {
  const state = {
    enemies: [
      {
        alive: false,
      },
      {
        alive: false,
      },
    ],
    player: {
      row: 0,
      col: 0,
    },
    grid: [
      [
        {
          type: 'exit',
        },
      ],
    ],
  };
  expect(checkWinCondition(state)).toBe(true);
});
test('returns false when an enemy is still alive', () => {
  const state = {
    enemies: [
      {
        alive: false,
      },
      {
        alive: true,
      },
    ],
    player: {
      row: 0,
      col: 0,
    },
    grid: [
      [
        {
          type: 'exit',
        },
      ],
    ],
  };
  expect(checkWinCondition(state)).toBe(false);
});
test('returns false when player is not on exit', () => {
  const state = {
    enemies: [
      {
        alive: false,
      },
      {
        alive: false,
      },
    ],
    player: {
      row: 0,
      col: 0,
    },
    grid: [
      [
        {
          type: 'empty',
        },
      ],
    ],
  };
  expect(checkWinCondition(state)).toBe(false);
});
test('returns true when player has no lives remaining', () => {
  const state = {
    player: {
      livesRemaining: 0,
    },
    timeRemainingMs: 10000,
  };
  expect(checkLoseCondition(state)).toBe(true);
});
test('returns true when time runs out', () => {
  const state = {
    player: {
      livesRemaining: 3,
    },
    timeRemainingMs: 0,
  };
  expect(checkLoseCondition(state)).toBe(true);
});
test('returns false when player has lives and time remaining', () => {
  const state = {
    player: {
      livesRemaining: 3,
    },
    timeRemainingMs: 10000,
  };
  expect(checkLoseCondition(state)).toBe(false);
});
test('decreases remaining time by dt', () => {
  const state = {
    timeRemainingMs: 1000,
  };
  const dt = 100;
  tickTimer(state, dt);
  expect(state.timeRemainingMs).toBe(900);
});
test('increments elapsed time by dt', () => {
  const state = {
    elapsedMs: 1000,
  };
  const dt = 500;
  tickTimer(state, dt);
  expect(state.elapsedMs).toBe(1500);
});
