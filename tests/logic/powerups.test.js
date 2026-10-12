import { describe, it, expect } from 'vitest';
import { initGameState } from '../../src/state.js';
import { PLAYER_MAX_SPEED, POWER_UP_TYPES, SPEED_UP_INCREMENT } from '../../src/constants.js';
import { applyPowerUp, collectPowerUpAt } from '../../src/logic/powerups.js';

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

  // The decoys come first and each shares exactly one coordinate with the target, so matching
  // on row or column alone, or removing the first entry, picks the wrong power-up.
  it('collects only the power-up on both the given row and column', () => {
    const state = initGameState();
    const sameColumn = { id: 'p1', row: 3, col: 9, type: 'bombUp' };
    const sameRow = { id: 'p2', row: 7, col: 5, type: 'fireUp' };
    const target = { id: 'p3', row: 7, col: 9, type: 'speedUp' };
    state.powerUps.push(sameColumn, sameRow, target);

    const collected = collectPowerUpAt(state, 7, 9);

    expect(collected).toBe(target);
    expect(state.powerUps).toEqual([sameColumn, sameRow]);
  });

  // Whoever holds state.powerUps (a renderer's list, a loop's cached reference) must still see
  // the same array after a pickup, so removal has to happen in place.
  it('removes the power-up without replacing the state.powerUps array', () => {
    const state = initGameState();
    state.powerUps.push({ id: 'p1', row: 3, col: 5, type: 'bombUp' });
    const heldReference = state.powerUps;

    collectPowerUpAt(state, 3, 5);

    expect(state.powerUps).toBe(heldReference);
    expect(heldReference).toEqual([]);
  });

  it('removes the collected power-up from state.powerUps', () => {
    const state = initGameState();
    const collected = { id: 'p1', row: 3, col: 5, type: 'bombUp' };
    const other = { id: 'p2', row: 7, col: 9, type: 'fireUp' };
    state.powerUps.push(collected, other);

    collectPowerUpAt(state, 3, 5);

    expect(state.powerUps).toEqual([other]);
  });
});

describe('applyPowerUp', () => {
  it('raises maxBombs by one for a bombUp', () => {
    const state = initGameState();
    const before = state.player.maxBombs;

    applyPowerUp(state, { id: 'p1', row: 3, col: 5, type: 'bombUp' });

    expect(state.player.maxBombs).toBe(before + 1);
  });

  it('raises blastRadius by one for a fireUp', () => {
    const state = initGameState();
    const before = state.player.blastRadius;

    applyPowerUp(state, { id: 'p1', row: 3, col: 5, type: 'fireUp' });

    expect(state.player.blastRadius).toBe(before + 1);
  });

  it('raises player speed by SPEED_UP_INCREMENT for a speedUp', () => {
    const state = initGameState();
    const before = state.player.speed;

    applyPowerUp(state, { id: 'p1', row: 3, col: 5, type: 'speedUp' });

    expect(state.player.speed).toBeCloseTo(before + SPEED_UP_INCREMENT);
  });

  // collectPowerUpAt has already removed the entry by the time it gets here, so an ignored
  // unknown type would make the pickup vanish with no signal.
  it('throws for a power-up type it does not know', () => {
    const state = initGameState();

    expect(() => applyPowerUp(state, { id: 'p1', row: 3, col: 5, type: 'nope' })).toThrow('nope');
  });

  // Keyed by type and compared with POWER_UP_TYPES below, so a type added to the registry
  // without an applyPowerUp branch (or without a row here) fails instead of only throwing in
  // play, on the first pickup.
  const EXPECTED_STAT_DELTAS = {
    bombUp: { maxBombs: 1, blastRadius: 0, speed: 0 },
    fireUp: { maxBombs: 0, blastRadius: 1, speed: 0 },
    speedUp: { maxBombs: 0, blastRadius: 0, speed: SPEED_UP_INCREMENT },
  };

  it('has an expected stat change for exactly the registered power-up types', () => {
    expect(Object.keys(EXPECTED_STAT_DELTAS).sort()).toEqual([...POWER_UP_TYPES].sort());
  });

  it.each(POWER_UP_TYPES)('changes only the stat that a %s names', (type) => {
    const state = initGameState();
    const { maxBombs, blastRadius, speed } = state.player;

    applyPowerUp(state, { id: 'p1', row: 3, col: 5, type });

    const expected = EXPECTED_STAT_DELTAS[type];
    expect(state.player.maxBombs).toBe(maxBombs + expected.maxBombs);
    expect(state.player.blastRadius).toBe(blastRadius + expected.blastRadius);
    // Exact on purpose: toBeCloseTo's default tolerance would let a small stray speed change
    // through, and speed + SPEED_UP_INCREMENT is the same sum applyPowerUp computes.
    expect(state.player.speed).toBe(speed + expected.speed);
  });

  it('never raises player speed above PLAYER_MAX_SPEED', () => {
    const state = initGameState();
    const pickupsPastCeiling = Math.ceil(PLAYER_MAX_SPEED / SPEED_UP_INCREMENT) + 2;

    for (let i = 0; i < pickupsPastCeiling; i += 1) {
      applyPowerUp(state, { id: `p${i}`, row: 3, col: 5, type: 'speedUp' });
    }

    expect(state.player.speed).toBe(PLAYER_MAX_SPEED);
  });
});
