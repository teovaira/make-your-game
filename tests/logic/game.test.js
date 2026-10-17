import { beforeEach, describe, it, expect, vi } from 'vitest';
import { initGameState } from '../../src/state.js';
import { stepGame } from '../../src/logic/game.js';
import { moveEntity } from '../../src/logic/movement.js';
import {
  checkLoseCondition,
  checkWinCondition,
  loseLife,
  tickTimer,
} from '../../src/logic/score.js';
import { BOMB_FUSE_MS, EXPLOSION_DURATION_MS, SPAWN_PROTECTION_MS } from '../../src/constants.js';

// score.js and movement.js are Vasiliki's and still empty stubs on this branch, yet stepGame
// imports from them directly, and so do collision.js and enemies.js. They are replaced here so
// these tests stay about the order stepGame calls things in, not about how the stubs behave.
vi.mock('../../src/logic/score.js', () => ({
  addScore: vi.fn(),
  loseLife: vi.fn(),
  checkWinCondition: vi.fn(() => false),
  checkLoseCondition: vi.fn(() => false),
  tickTimer: vi.fn(),
}));
vi.mock('../../src/logic/movement.js', () => ({
  moveEntity: vi.fn(),
  isWalkable: vi.fn(() => true),
}));

// Input is passed in rather than read from keyboard.js, so a test can script a frame exactly.
const noInput = { direction: null, bombPressed: false };

describe('stepGame', () => {
  // Call history would otherwise leak from one test into the next.
  beforeEach(() => {
    vi.mocked(moveEntity).mockClear();
    vi.mocked(loseLife).mockClear();
    vi.mocked(tickTimer).mockClear();
    // mockReset first, so a value set by one test can't carry into the next.
    vi.mocked(checkLoseCondition).mockReset();
    vi.mocked(checkLoseCondition).mockReturnValue(false);
    vi.mocked(checkWinCondition).mockReset();
    vi.mocked(checkWinCondition).mockReturnValue(false);
  });

  it('counts spawn protection down by dt', () => {
    const state = initGameState();
    state.status = 'running';
    state.player.spawnProtectionMs = SPAWN_PROTECTION_MS;

    stepGame(state, 100, noInput);

    expect(state.player.spawnProtectionMs).toBe(SPAWN_PROTECTION_MS - 100);
  });

  it('counts bomb fuses down by dt', () => {
    const state = initGameState();
    state.status = 'running';
    // Off the spawn tile and its neighbours, so nothing else in the frame touches it.
    state.bombs.push({
      id: 'bomb-1',
      row: 5,
      col: 5,
      fuseMs: BOMB_FUSE_MS,
      radius: 1,
      ownerId: 'player',
    });

    stepGame(state, 100, noInput);

    expect(state.bombs[0].fuseMs).toBe(BOMB_FUSE_MS - 100);
  });

  it('places a bomb on the player tile when a bomb press arrives', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, { direction: null, bombPressed: true });

    expect(state.bombs).toHaveLength(1);
    expect(state.bombs[0].row).toBe(state.player.row);
    expect(state.bombs[0].col).toBe(state.player.col);
  });

  // Bombs tick before a new one is placed, so the fuse starts counting next frame; the other way
  // round, every bomb would lose its first frame's dt the moment it was dropped.
  it('gives a bomb placed this frame its full fuse', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 100, { direction: null, bombPressed: true });

    expect(state.bombs[0].fuseMs).toBe(BOMB_FUSE_MS);
  });

  it('places no bomb when no bomb press arrives', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.bombs).toHaveLength(0);
  });

  // main.js reads the pause press and the bomb press in the same frame, so a bomb press can
  // arrive in a frame where the game is already paused or over.
  it('ignores a bomb press when the game is not running', () => {
    const state = initGameState();
    state.status = 'paused';

    stepGame(state, 16, { direction: null, bombPressed: true });

    expect(state.bombs).toHaveLength(0);
  });

  // main.js may still call stepGame on the frame it reads a pause press or after the game has
  // ended; without a guard, the clock would keep running and a later loss could overwrite a win.
  it.each(['idle', 'paused', 'gameover', 'win'])('leaves a %s game untouched', (status) => {
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = status;

    stepGame(state, 16, noInput);

    expect(state.status).toBe(status);
    expect(tickTimer).not.toHaveBeenCalled();
  });

  it('moves the player in the held direction', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, { direction: 'up', bombPressed: false });

    expect(moveEntity).toHaveBeenCalledWith(state.player, 16, 'up', state.grid);
  });

  // moveEntity is mocked, so the player stays on the tile the test puts them on. That tile is
  // off the diagonal and its mirror holds a decoy, so swapped row and col would collect the wrong
  // power-up instead of the right one.
  it('applies the power-up on the player tile', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    player.row = 3;
    player.col = 1;
    state.powerUps.push({ id: 'power-up-1', row: 3, col: 1, type: 'bombUp' });
    state.powerUps.push({ id: 'power-up-2', row: 1, col: 3, type: 'fireUp' });
    const maxBombsBefore = player.maxBombs;
    const blastRadiusBefore = player.blastRadius;

    stepGame(state, 16, noInput);

    expect(player.maxBombs).toBe(maxBombsBefore + 1);
    expect(player.blastRadius).toBe(blastRadiusBefore);
  });

  it('kills a player standing in a live flame', () => {
    // No lives left, so the player is not revived and the death stays visible.
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: player.row, col: player.col }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(player.alive).toBe(false);
  });

  it('takes a life when the player dies', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: player.row, col: player.col }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(loseLife).toHaveBeenCalledTimes(1);
    expect(loseLife).toHaveBeenCalledWith(state);
  });

  // Several bombs can burn at once, and a flame left from an earlier frame stays live next to a
  // new one, so every explosion in the list has to be resolved, not just the first.
  it('resolves every live explosion', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.explosions.push(
      { id: 'explosion-1', cells: [{ row: 9, col: 9 }], durationMs: EXPLOSION_DURATION_MS },
      {
        id: 'explosion-2',
        cells: [{ row: player.row, col: player.col }],
        durationMs: EXPLOSION_DURATION_MS,
      }
    );

    stepGame(state, 16, noInput);

    expect(loseLife).toHaveBeenCalledTimes(1);
  });

  // The real checkLoseCondition reads the life count loseLife just reduced. Here it only turns
  // true once loseLife has been called, so taking the life after the check would revive a player
  // who has just lost their last one.
  it('takes the life before deciding whether the player respawns', () => {
    vi.mocked(checkLoseCondition).mockImplementation(
      () => vi.mocked(loseLife).mock.calls.length > 0
    );
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: player.row, col: player.col }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(player.alive).toBe(false);
  });

  // The protection window is the visible proof of a respawn: a player who never died has 0, and
  // tickSpawnProtection already ran earlier in the frame, so a full window can only be fresh.
  it('respawns the player after a death that leaves lives', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: player.row, col: player.col }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(player.alive).toBe(true);
    expect(player.spawnProtectionMs).toBe(SPAWN_PROTECTION_MS);
  });

  it('ticks the stage timer by dt', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(tickTimer).toHaveBeenCalledWith(state, 16);
  });

  // No death in this frame, so this is the timer path: checkLoseCondition also covers time
  // running out, not just lives.
  it('ends the game when the lose condition is met', () => {
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('gameover');
  });

  it('keeps the game running when neither end condition is met', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('running');
  });

  // The real checkLoseCondition reads the time tickTimer just reduced. Here it only turns true
  // once tickTimer has been called, so a player who reaches the exit on the frame the clock runs
  // out would win if the timer ticked after the end check.
  it('ticks the timer before checking the end conditions', () => {
    vi.mocked(checkLoseCondition).mockImplementation(
      () => vi.mocked(tickTimer).mock.calls.length > 0
    );
    vi.mocked(checkWinCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('gameover');
  });

  it('wins the game when the win condition is met', () => {
    vi.mocked(checkWinCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('win');
  });

  // checkWinCondition only looks at enemies and the player's tile, so a player who dies on the
  // exit with the last enemy gone, or whose clock runs out on the frame they arrive, would
  // otherwise count as a win.
  it('loses when the win and lose conditions are met in the same frame', () => {
    vi.mocked(checkWinCondition).mockReturnValue(true);
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('gameover');
  });

  // Both hitboxes overlap but only the enemy's tile is in the flame, so the player can only
  // survive if the flame removes the enemy before the contact check looks at it.
  it('lets a flame kill an enemy before that enemy can touch the player', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    const [enemy] = state.enemies;
    enemy.row = 1;
    enemy.col = 1;
    enemy.x = 40;
    enemy.y = 40;
    player.row = 1;
    player.col = 2;
    player.x = 60;
    player.y = 40;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: 1, col: 1 }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(enemy.alive).toBe(false);
    expect(loseLife).not.toHaveBeenCalled();
  });

  // moveEntity is mocked, so the enemy stays exactly where the test puts it.
  it('kills a player touching a live enemy', () => {
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    const [enemy] = state.enemies;
    enemy.row = player.row;
    enemy.col = player.col;
    enemy.x = player.x;
    enemy.y = player.y;

    stepGame(state, 16, noInput);

    expect(player.alive).toBe(false);
  });

  // updateEnemies picks the heading itself, so only the fact that it drove the enemy through
  // moveEntity is asserted, not which way it went.
  it('moves the enemies', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, noInput);

    expect(moveEntity).toHaveBeenCalledWith(state.enemies[0], 16, expect.any(String), state.grid);
  });
});
