import { PLAYER_SPAWN, TILE_SIZE_PX } from '../constants.js';

export function respawnPlayer(state) {
  const { player } = state;
  player.row = PLAYER_SPAWN.row;
  player.col = PLAYER_SPAWN.col;
  player.x = PLAYER_SPAWN.col * TILE_SIZE_PX;
  player.y = PLAYER_SPAWN.row * TILE_SIZE_PX;
  player.alive = true;
}
