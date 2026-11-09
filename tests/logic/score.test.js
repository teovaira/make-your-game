import { describe, it, expect } from 'vitest';
import {
  addScore,
  loseLife,
  checkWinCondition,
  checkLoseCondition,
  tickTimer,
} from '../../src/logic/score.js';

describe('addScore', () => {
  it('adds points to the score', () => {
    const state = {
      score: 100,
    };
    addScore(state, 200);
    expect(state.score).toBe(300);
  });
});

describe('loseLife', () => {
  it('decreases the player lives by one', () => {
    const state = {
      score: 0,
      player: {
        livesRemaining: 3,
      },
    };
    loseLife(state);
    expect(state.player.livesRemaining).toBe(2);
  });

  it('does not decrease player lives below zero', () => {
    const state = {
      score: 0,
      player: {
        livesRemaining: 0,
      },
    };
    loseLife(state);
    expect(state.player.livesRemaining).toBe(0);
  });
  it('triggers the lose condition when the last life is lost', () => {
    const state = {
      player: {
        livesRemaining: 1,
      },
      timeRemainingMs: 10000,
    };

    expect(checkLoseCondition(state)).toBe(false);

    loseLife(state);

    expect(state.player.livesRemaining).toBe(0);
    expect(checkLoseCondition(state)).toBe(true);
  });
});

describe('checkWinCondition', () => {
  it('returns true when all enemies are dead and player is on exit', () => {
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

  it('returns false when an enemy is still alive', () => {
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

  it('returns false when player is not on exit', () => {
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
});

describe('checkLoseCondition', () => {
  it('returns true when player has no lives remaining', () => {
    const state = {
      player: {
        livesRemaining: 0,
      },
      timeRemainingMs: 10000,
    };
    expect(checkLoseCondition(state)).toBe(true);
  });

  it('returns true when time runs out', () => {
    const state = {
      player: {
        livesRemaining: 3,
      },
      timeRemainingMs: 0,
    };
    expect(checkLoseCondition(state)).toBe(true);
  });

  it('returns false when player has lives and time remaining', () => {
    const state = {
      player: {
        livesRemaining: 3,
      },
      timeRemainingMs: 10000,
    };
    expect(checkLoseCondition(state)).toBe(false);
  });
});

describe('tickTimer', () => {
  it('decreases remaining time by dt', () => {
    const state = {
      timeRemainingMs: 1000,
    };
    const dt = 100;
    tickTimer(state, dt);
    expect(state.timeRemainingMs).toBe(900);
  });

  it('increments elapsed time by dt', () => {
    const state = {
      elapsedMs: 1000,
    };
    const dt = 500;
    tickTimer(state, dt);
    expect(state.elapsedMs).toBe(1500);
  });
  it('does not decrease remaining time below zero', () => {
    const state = {
      timeRemainingMs: 100,
      elapsedMs: 0,
    };
    const dt = 200;
    tickTimer(state, dt);
    expect(state.timeRemainingMs).toBe(0);
  });
});
