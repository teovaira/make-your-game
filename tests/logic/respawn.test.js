import { describe, it, expect } from 'vitest';
import { initGameState } from '../../src/state.js';
import { respawnPlayer, tickSpawnProtection } from '../../src/logic/respawn.js';
import { PLAYER_SPAWN, SPAWN_PROTECTION_MS, TILE_SIZE_PX } from '../../src/constants.js';

describe('respawnPlayer', () => {
  it('puts the player back on the spawn tile, pixels included', () => {
    const state = initGameState();
    const { player } = state;
    // Mid-tile and away from spawn, so a missing reset of any of the four fields shows.
    player.row = 5;
    player.col = 7;
    player.x = 7 * TILE_SIZE_PX + 13;
    player.y = 5 * TILE_SIZE_PX + 4;

    respawnPlayer(state);

    expect(player.row).toBe(PLAYER_SPAWN.row);
    expect(player.col).toBe(PLAYER_SPAWN.col);
    expect(player.x).toBe(PLAYER_SPAWN.col * TILE_SIZE_PX);
    expect(player.y).toBe(PLAYER_SPAWN.row * TILE_SIZE_PX);
  });

  // collision.js only ever sets alive to false, so something else has to bring it back.
  it('revives the player', () => {
    const state = initGameState();
    state.player.alive = false;

    respawnPlayer(state);

    expect(state.player.alive).toBe(true);
  });

  // Firepower, bomb count and speed survive a death. activeBombs counts the player's bombs still
  // on the board: zeroing it while one is ticking would let detonateBomb take it to -1 and allow
  // an extra bomb.
  it('keeps bomb count, blast radius, speed and the bombs still on the board', () => {
    const state = initGameState();
    const { player } = state;
    player.maxBombs = 3;
    player.blastRadius = 4;
    player.speed = 0.2;
    player.activeBombs = 1;
    state.bombs.push({
      id: 'bomb-test',
      row: 5,
      col: 7,
      fuseMs: 1000,
      radius: 4,
      ownerId: 'player',
    });

    respawnPlayer(state);

    expect(player.maxBombs).toBe(3);
    expect(player.blastRadius).toBe(4);
    expect(player.speed).toBe(0.2);
    expect(player.activeBombs).toBe(1);
    expect(state.bombs).toHaveLength(1);
  });

  // Without a window of protection the player respawns onto the spot where they were just
  // killed, or beside the enemy that killed them, and loses the next life immediately.
  it('grants spawn protection for the configured time', () => {
    const state = initGameState();

    respawnPlayer(state);

    expect(SPAWN_PROTECTION_MS).toBeGreaterThan(0);
    expect(state.player.spawnProtectionMs).toBe(SPAWN_PROTECTION_MS);
  });
});

describe('tickSpawnProtection', () => {
  it('counts the remaining protection down by dt', () => {
    const state = initGameState();
    state.player.spawnProtectionMs = 1500;

    tickSpawnProtection(state, 400);

    expect(state.player.spawnProtectionMs).toBe(1100);
  });

  // The delta-time rule: the same total time ends in the same place however it is cut into
  // frames. The last 25 ms step lands exactly on the remaining protection, the boundary.
  it('ends in the same place whether the time comes in one frame or in many', () => {
    const one = initGameState();
    const many = initGameState();
    one.player.spawnProtectionMs = 400;
    many.player.spawnProtectionMs = 400;

    tickSpawnProtection(one, 400);
    for (let i = 0; i < 16; i += 1) {
      tickSpawnProtection(many, 25);
    }

    expect(one.player.spawnProtectionMs).toBe(0);
    expect(many.player.spawnProtectionMs).toBe(0);
  });

  // Collision would treat a negative leftover as unprotected anyway, but the field is also read
  // as "time left", for example to make the sprite blink, and a negative time left means nothing.
  it('stops at zero instead of going negative', () => {
    const state = initGameState();
    state.player.spawnProtectionMs = 50;

    tickSpawnProtection(state, 400);

    expect(state.player.spawnProtectionMs).toBe(0);
  });
});
