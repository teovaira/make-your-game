import { describe, it, expect } from 'vitest';
import {
  PLAYER_SPAWN,
  ENEMY_AI_TYPES,
  ENEMY_POINTS,
  POWER_UP_TYPES,
  KEY_BINDINGS,
} from '../src/constants.js';

describe('constants', () => {
  // Restart re-runs initGameState() against these same module-level objects for the whole
  // session, so one accidental write anywhere would silently corrupt every later game.
  it.for([
    { name: 'PLAYER_SPAWN', value: PLAYER_SPAWN },
    { name: 'ENEMY_AI_TYPES', value: ENEMY_AI_TYPES },
    { name: 'ENEMY_POINTS', value: ENEMY_POINTS },
    { name: 'POWER_UP_TYPES', value: POWER_UP_TYPES },
    { name: 'KEY_BINDINGS', value: KEY_BINDINGS },
  ])('freezes $name so it cannot be mutated at runtime', ({ value }) => {
    expect(Object.isFrozen(value)).toBe(true);
  });

  // Every kill adds ENEMY_POINTS[aiType] to the score, so a type with no entry would turn the
  // score into NaN for the rest of the game.
  it.for(ENEMY_AI_TYPES)('scores the %s AI type with a positive number of points', (aiType) => {
    expect(ENEMY_POINTS[aiType]).toBeGreaterThan(0);
  });
});
