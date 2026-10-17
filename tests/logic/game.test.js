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

// stepGame pulls in collision.js and enemies.js, which import addScore, moveEntity and isWalkable
// from Vasiliki's modules. Those are still empty stubs on this branch, so they are replaced here
// and these tests stay about the order stepGame calls things in, not about how they behave.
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

  // collision.js leaves alive false on every frame the player stays in a flame, so a press in
  // that window would otherwise drop a bomb for a player who is waiting to respawn.
  it('ignores a bomb press while the player is dead', () => {
    const state = initGameState();
    state.status = 'running';
    state.player.alive = false;

    stepGame(state, 16, { direction: null, bombPressed: true });

    expect(state.bombs).toHaveLength(0);
  });

  // keyboard.js keeps a press pending until it is read, so a press made while paused or after
  // game over can still be waiting when the next frame runs.
  it('ignores a bomb press when the game is not running', () => {
    const state = initGameState();
    state.status = 'paused';

    stepGame(state, 16, { direction: null, bombPressed: true });

    expect(state.bombs).toHaveLength(0);
  });

  // main.js may still call stepGame on the frame it reads a pause press or after the game has
  // ended; without a guard, the clock would keep running and a later loss could overwrite a win.
  it('leaves a game that is not running untouched', () => {
    vi.mocked(checkLoseCondition).mockReturnValue(true);
    const state = initGameState();
    state.status = 'paused';

    stepGame(state, 16, noInput);

    expect(state.status).toBe('paused');
    expect(tickTimer).not.toHaveBeenCalled();
  });

  it('moves the player in the held direction', () => {
    const state = initGameState();
    state.status = 'running';

    stepGame(state, 16, { direction: 'right', bombPressed: false });

    expect(moveEntity).toHaveBeenCalledWith(state.player, 16, 'right', state.grid);
  });

  // A dead player stays dead until respawnPlayer puts them back on the spawn tile, so a held key
  // in that window must not slide the corpse away from where the flame or enemy caught it.
  it('does not move the player while the player is dead', () => {
    const state = initGameState();
    state.status = 'running';
    state.player.alive = false;

    stepGame(state, 16, { direction: 'right', bombPressed: false });

    expect(moveEntity).not.toHaveBeenCalledWith(
      state.player,
      expect.anything(),
      expect.anything(),
      expect.anything()
    );
  });

  // moveEntity is mocked, so the player stays on the tile the test puts them on.
  it('applies the power-up on the player tile', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    state.powerUps.push({ id: 'power-up-1', row: player.row, col: player.col, type: 'bombUp' });
    const maxBombsBefore = player.maxBombs;

    stepGame(state, 16, noInput);

    expect(player.maxBombs).toBe(maxBombsBefore + 1);
  });

  // A dead player is waiting to respawn on the spawn tile, so a power-up under the body would
  // otherwise be spent on a death the player is about to be revived from.
  it('does not apply a power-up to a dead player', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    player.alive = false;
    state.powerUps.push({ id: 'power-up-1', row: player.row, col: player.col, type: 'bombUp' });
    const maxBombsBefore = player.maxBombs;

    stepGame(state, 16, noInput);

    expect(player.maxBombs).toBe(maxBombsBefore);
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

  // collision.js sets alive to false again on every frame the player stays in a flame, so only
  // the true-to-false change may cost a life.
  it('does not take another life from a player who was already dead', () => {
    const state = initGameState();
    state.status = 'running';
    const { player } = state;
    player.alive = false;
    state.explosions.push({
      id: 'explosion-1',
      cells: [{ row: player.row, col: player.col }],
      durationMs: EXPLOSION_DURATION_MS,
    });

    stepGame(state, 16, noInput);

    expect(loseLife).not.toHaveBeenCalled();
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

    expect(moveEntity).toHaveBeenCalledWith(
      state.enemies[0],
      expect.any(Number),
      expect.any(String),
      state.grid
    );
  });
});
