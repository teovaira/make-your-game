import { describe, it, expect, vi } from 'vitest';
import { initGameState } from '../../src/state.js';
import { stepGame } from '../../src/logic/game.js';
import { SPAWN_PROTECTION_MS } from '../../src/constants.js';

// stepGame pulls in collision.js and enemies.js, which import addScore, moveEntity and isWalkable
// from Vasiliki's modules. Those are still empty stubs on this branch, so they are replaced here
// and these tests stay about the order stepGame calls things in, not about how they behave.
vi.mock('../../src/logic/score.js', () => ({
  addScore: vi.fn(),
  loseLife: vi.fn(),
  checkWinCondition: vi.fn(() => false),
  checkLoseCondition: vi.fn(() => false),
  tickTimer: vi.fn(),
}));
vi.mock('../../src/logic/movement.js', () => ({
  moveEntity: vi.fn(),
  isWalkable: vi.fn(() => true),
}));

// Input is passed in rather than read from keyboard.js, so a test can script a frame exactly.
const noInput = { direction: null, bombPressed: false };

describe('stepGame', () => {
  it('counts spawn protection down by dt', () => {
    const state = initGameState();
    state.status = 'running';
    state.player.spawnProtectionMs = SPAWN_PROTECTION_MS;

    stepGame(state, 100, noInput);

    expect(state.player.spawnProtectionMs).toBe(SPAWN_PROTECTION_MS - 100);
  });
});
