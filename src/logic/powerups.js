export function collectPowerUpAt(state, row, col) {
  return state.powerUps.find((powerUp) => powerUp.row === row && powerUp.col === col) ?? null;
}
