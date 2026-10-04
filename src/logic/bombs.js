import { BOMB_FUSE_MS, EXPLOSION_DURATION_MS } from '../constants.js';

const ARM_STEPS = [
  { dRow: -1, dCol: 0 },
  { dRow: 1, dCol: 0 },
  { dRow: 0, dCol: -1 },
  { dRow: 0, dCol: 1 },
];

// Module-level rather than on state, so ids stay unique across restarts and a renderer that
// keys DOM elements by id never mistakes a new bomb or flame for one from the last game.
let nextBombId = 0;
let nextExplosionId = 0;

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

function blastCells(state, bomb) {
  const cells = [{ row: bomb.row, col: bomb.col }];
  for (const { dRow, dCol } of ARM_STEPS) {
    for (let step = 1; step <= bomb.radius; step += 1) {
      const row = bomb.row + dRow * step;
      const col = bomb.col + dCol * step;
      const type = state.grid[row][col].type;
      if (type === 'wall') {
        break;
      }
      cells.push({ row, col });
      if (type === 'soft') {
        break;
      }
    }
  }
  return cells;
}

export function detonateBomb(state, bombId) {
  const index = state.bombs.findIndex((candidate) => candidate.id === bombId);
  if (index === -1) {
    throw new Error(`detonateBomb: no bomb with id "${bombId}"`);
  }
  const [bomb] = state.bombs.splice(index, 1);
  state.player.activeBombs -= 1;
  const explosion = {
    id: `explosion-${nextExplosionId++}`,
    cells: blastCells(state, bomb),
    durationMs: EXPLOSION_DURATION_MS,
  };
  state.explosions.push(explosion);
  return explosion;
}

export function tickBombs(state, dt) {
  // Existing flames age before any fuse fires, so an explosion created later in this tick
  // starts with its full duration instead of losing this frame's dt. A fuse that ran out
  // partway through the frame still gets that full duration, so a flame can outlast its
  // exact end by less than one frame's dt (under 17 ms at 60 Hz); accepted, since carrying
  // the overshoot through chains would cost real complexity for an unnoticeable error.
  for (let i = state.explosions.length - 1; i >= 0; i -= 1) {
    const explosion = state.explosions[i];
    explosion.durationMs -= dt;
    if (explosion.durationMs <= 0) {
      state.explosions.splice(i, 1);
    }
  }
  for (let i = 0; i < state.bombs.length; i += 1) {
    state.bombs[i].fuseMs -= dt;
  }
  // Each detonation removes a bomb and nothing adds one mid-tick, so no chain needs more
  // passes than the bombs present now. The bound also keeps a bug that left a detonated
  // bomb in place from spinning forever, which would freeze the game and hang the test run.
  for (let remaining = state.bombs.length; remaining > 0; remaining -= 1) {
    const fired = findFiringBomb(state);
    if (!fired) {
      break;
    }
    detonateBomb(state, fired.id);
  }
}

function findFiringBomb(state) {
  for (let i = 0; i < state.bombs.length; i += 1) {
    const bomb = state.bombs[i];
    if (bomb.fuseMs <= 0 || isInLiveBlast(state, bomb)) {
      return bomb;
    }
  }
  return null;
}

function isInLiveBlast(state, bomb) {
  for (let i = 0; i < state.explosions.length; i += 1) {
    const cells = state.explosions[i].cells;
    for (let j = 0; j < cells.length; j += 1) {
      if (cells[j].row === bomb.row && cells[j].col === bomb.col) {
        return true;
      }
    }
  }
  return false;
}
