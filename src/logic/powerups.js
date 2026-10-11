import { PLAYER_MAX_SPEED, SPEED_UP_INCREMENT } from '../constants.js';

export function collectPowerUpAt(state, row, col) {
  const { powerUps } = state;
  for (let i = 0; i < powerUps.length; i += 1) {
    const powerUp = powerUps[i];
    if (powerUp.row === row && powerUp.col === col) {
      // In place so state.powerUps keeps its identity. A plain loop avoids a per-call closure;
      // only an actual pickup allocates (splice's one-element result).
      powerUps.splice(i, 1);
      return powerUp;
    }
  }
  return null;
}

export function applyPowerUp(state, powerUp) {
  if (powerUp.type === 'bombUp') {
    state.player.maxBombs += 1;
  } else if (powerUp.type === 'fireUp') {
    state.player.blastRadius += 1;
  } else if (powerUp.type === 'speedUp') {
    const { player } = state;
    player.speed = Math.min(player.speed + SPEED_UP_INCREMENT, PLAYER_MAX_SPEED);
  } else {
    throw new Error(`applyPowerUp: unknown power-up type "${powerUp.type}"`);
  }
}
