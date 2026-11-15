import { placeBomb, tickBombs } from './bombs.js';
import { resolveEnemyContact, resolveExplosionCollisions } from './collision.js';
import { updateEnemies } from './enemies.js';
import { moveEntity } from './movement.js';
import { applyPowerUp, collectPowerUpAt } from './powerups.js';
import { respawnPlayer, tickSpawnProtection } from './respawn.js';
import { checkLoseCondition, checkWinCondition, loseLife, tickTimer } from './score.js';

// One frame of game logic as a single DOM-free, deterministic call, so the order of the steps is
// fixed and testable in one place instead of living inside main.js. Spawn protection ticks first
// so the collision checks later in the frame see this frame's remaining protection, not last
// frame's. Bombs tick before any new one is placed, so a bomb dropped this frame starts its
// fuse next frame.
export function stepGame(state, dt, input) {
  // main.js stops the loop on pause and game end, so this guard is a safety net for any caller
  // that still steps a paused or finished game: without it the clock would keep running and a
  // later loss could overwrite a win.
  if (state.status !== 'running') {
    return;
  }
  // A running frame always starts with a live player: a death that leaves lives respawns in the
  // frame it happens, and a death with none left ends the game, which the guard above then
  // blocks. That is why nothing below checks player.alive before acting.
  tickSpawnProtection(state, dt);
  tickBombs(state, dt);
  if (input.bombPressed) {
    placeBomb(state, 'player');
  }
  moveEntity(state.player, dt, input.direction, state.grid);
  const powerUp = collectPowerUpAt(state, state.player.row, state.player.col);
  if (powerUp) {
    applyPowerUp(state, powerUp);
  }
  updateEnemies(state, dt);
  for (let i = 0; i < state.explosions.length; i++) {
    resolveExplosionCollisions(state, state.explosions[i]);
  }
  resolveEnemyContact(state);
  if (!state.player.alive) {
    loseLife(state);
    if (!checkLoseCondition(state)) {
      respawnPlayer(state);
    }
  }
  tickTimer(state, dt);
  if (checkLoseCondition(state)) {
    state.status = 'gameover';
  } else if (checkWinCondition(state)) {
    state.status = 'win';
  }
}
