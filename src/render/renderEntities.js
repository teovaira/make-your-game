import { TILE_SIZE_PX } from '../constants.js';
export function createEntities(state) {
  const playfield = document.querySelector('.playfield');
  if (!playfield.querySelector('.sprite--player')) {
    const player = document.createElement('div');
    player.classList.add('sprite', 'sprite--player');
    playfield.append(player);
  }
  for (const enemy of state.enemies) {
    if (!playfield.querySelector(`.sprite--enemy[data-entity-id='${enemy.id}']`)) {
      const enemyElement = document.createElement('div');
      enemyElement.classList.add('sprite', 'sprite--enemy');
      enemyElement.dataset.entityId = enemy.id;
      playfield.append(enemyElement);
    }
  }
  for (const bomb of state.bombs) {
    const bombs = document.createElement('div');
    bombs.classList.add('sprite', 'sprite--bomb');
    bombs.dataset.entityId = bomb.id;
    playfield.append(bombs);
  }
  const bombs = document.querySelectorAll('.sprite--bomb');
  for (const bomb of bombs) {
    const bombId = bomb.dataset.entityId;
    const bombExists = state.bombs.some((stateBomb) => stateBomb.id === bombId);
    if (bombExists === false) {
      bomb.remove();
    }
  }
  for (const explosion of state.explosions) {
    for (const [index, cell] of explosion.cells.entries()) {
      const explosionElement = document.createElement('div');
      explosionElement.classList.add('sprite', 'sprite--explosion');
      explosionElement.dataset.entityId = explosion.id;
      explosionElement.dataset.cellIndex = index;
      playfield.append(explosionElement);
    }
  }
  const explosions = document.querySelectorAll('.sprite--explosion');
  for (const explosion of explosions) {
    const explosionId = explosion.dataset.entityId;
    const explosionExists = state.explosions.some(
      (stateExplosion) => stateExplosion.id === explosionId
    );
    if (explosionExists === false) {
      explosion.remove();
    }
  }
}
export function renderEntities(state) {
  const rootStyle = getComputedStyle(document.documentElement);
  const tileSizeText = rootStyle.getPropertyValue('--tile-size');
  const tileSizeNumber = parseFloat(tileSizeText);
  const result = tileSizeNumber || TILE_SIZE_PX;
  const scale = result / TILE_SIZE_PX;
  const player = document.querySelector('.sprite--player');
  player.style.transform = `translate(${state.player.x * scale}px, ${state.player.y * scale}px)`;
  for (const enemy of state.enemies) {
    const enemyElement = document.querySelector(`.sprite--enemy[data-entity-id='${enemy.id}']`);
    enemyElement.style.transform = `translate(${enemy.x * scale}px, ${enemy.y * scale}px)`;
  }
  for (const bomb of state.bombs) {
    const bombElement = document.querySelector(`.sprite--bomb[data-entity-id='${bomb.id}']`);
    bombElement.style.transform = `translate(${bomb.col * result}px, ${bomb.row * result}px)`;
  }
  for (const explosion of state.explosions) {
    for (const [index, cell] of explosion.cells.entries()) {
      const explosionElement = document.querySelector(
        `.sprite--explosion[data-entity-id='${explosion.id}'][data-cell-index='${index}']`
      );
      explosionElement.style.transform = `translate(${cell.col * result}px, ${cell.row * result}px)`;
    }
  }
}
