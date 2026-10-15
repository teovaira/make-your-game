import { PLAYER_SPAWN, SPAWN_PROTECTION_MS, TILE_SIZE_PX } from '../constants.js';

export function respawnPlayer(state) {
  const { player } = state;
  player.row = PLAYER_SPAWN.row;
  player.col = PLAYER_SPAWN.col;
  player.x = PLAYER_SPAWN.col * TILE_SIZE_PX;
  player.y = PLAYER_SPAWN.row * TILE_SIZE_PX;
  player.alive = true;
  player.spawnProtectionMs = SPAWN_PROTECTION_MS;
}

// The single test both collision checks use, so they can't drift apart: anything that is not a
// positive number, including a missing field, counts as unprotected.
export function isSpawnProtected(player) {
  return player.spawnProtectionMs > 0;
}

export function tickSpawnProtection(state, dt) {
  const { player } = state;
  player.spawnProtectionMs = Math.max(0, player.spawnProtectionMs - dt);
}
