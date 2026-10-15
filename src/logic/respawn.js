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

export function tickSpawnProtection(state, dt) {
  const { player } = state;
  player.spawnProtectionMs = Math.max(0, player.spawnProtectionMs - dt);
}
