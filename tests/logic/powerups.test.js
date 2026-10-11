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

  it('returns null when no power-up sits on the given tile', () => {
    const state = initGameState();
    state.powerUps.push({ id: 'p1', row: 3, col: 5, type: 'bombUp' });

    expect(collectPowerUpAt(state, 3, 6)).toBeNull();
  });
});
