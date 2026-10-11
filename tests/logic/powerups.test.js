import { describe, it, expect } from 'vitest';
import { initGameState } from '../../src/state.js';
import { collectPowerUpAt } from '../../src/logic/powerups.js';

describe('collectPowerUpAt', () => {
  it('returns the power-up that sits on the given tile', () => {
    const state = initGameState();
    const powerUp = { id: 'p1', row: 3, col: 5, type: 'bombUp' };
    state.powerUps.push(powerUp);

    expect(collectPowerUpAt(state, 3, 5)).toBe(powerUp);
  });
});
