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

  // Collision treats any value above zero as protected, so a negative leftover must never
  // exist; it would also make the "is protected" test depend on the sign of a debt.
  it('stops at zero instead of going negative', () => {
    const state = initGameState();
    state.player.spawnProtectionMs = 50;

    tickSpawnProtection(state, 400);

    expect(state.player.spawnProtectionMs).toBe(0);
  });
});
