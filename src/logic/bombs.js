// Owner: Theo. See ROADMAP.md §4.3 for placeBomb/detonateBomb/tickBombs.
import { BOMB_FUSE_MS } from '../constants.js';

let nextBombId = 0;

export function placeBomb(state, ownerId) {
  const { player } = state;
  if (player.activeBombs >= player.maxBombs) {
    return null;
  }
  const occupied = state.bombs.some((bomb) => bomb.row === player.row && bomb.col === player.col);
  if (occupied) {
    return null;
  }
  const bomb = {
    id: `bomb-${nextBombId++}`,
    row: player.row,
    col: player.col,
    fuseMs: BOMB_FUSE_MS,
    radius: player.blastRadius,
    ownerId,
  };
  state.bombs.push(bomb);
  player.activeBombs += 1;
  return bomb;
}
