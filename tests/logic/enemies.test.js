import { describe, it, expect, vi } from 'vitest';
import { initGameState } from '../../src/state.js';
import { updateEnemies } from '../../src/logic/enemies.js';
import { moveEntity } from '../../src/logic/movement.js';

// enemies.js drives movement through moveEntity/isWalkable, which are not on this branch yet.
// Stubbed so these tests are about what the AI decides, not about how movement resolves walls.
vi.mock('../../src/logic/movement.js', () => ({
  moveEntity: vi.fn(),
  isWalkable: vi.fn(() => true),
}));

describe('updateEnemies', () => {
  // Dead enemies stay in state.enemies so a lingering flame can't score them twice; moving
  // them would drag a corpse around the board.
  it('leaves dead enemies where they are', () => {
    const state = initGameState();
    state.enemies.forEach((enemy) => {
      enemy.alive = false;
    });
    const before = state.enemies.map(({ x, y, row, col }) => ({ x, y, row, col }));

    updateEnemies(state, 16);

    expect(moveEntity).not.toHaveBeenCalled();
    expect(state.enemies.map(({ x, y, row, col }) => ({ x, y, row, col }))).toEqual(before);
  });
});
