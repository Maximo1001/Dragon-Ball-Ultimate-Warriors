/* DATOS de escenarios y de la CAMPAÑA del modo Arcade. Fondos PROVISIONALES generados por código (aún no hay fondos gráficos en los recursos);
   cada etapa cambia paleta, longitud y oleadas. Cada oleada: lista de enemigos ('saibaman', 'saibamanCaster', 'saibamanBomber', {type:'turles', boss:true}, 'boss' = otro personaje jugable). */
(function () {
  const S = 'saibaman', C = 'saibamanCaster', K = 'saibamanBomber';
  DB.Stages = {
    wasteland: { id: 'wasteland', bg: { img: 'assets/backgrounds/montanas_bg.jpg', split: 0.70, parallax: 0.3 }, name: 'MONTAÑAS', subtitle: 'Los Saibamans han sembrado el páramo', length: 4200, playerStart: { x: 160, y: 450 },
      sky: ['#5aa7e6', '#a9d6f2', '#f6dca8'], ground: ['#b7895a', '#8f6641'],
      layers: [{ type: 'mountains', parallax: 0.10, base: 330, color: '#7d8fb3', amp: 90, seed: 3 }, { type: 'mountains', parallax: 0.25, base: 345, color: '#6b6f8a', amp: 70, seed: 11 }, { type: 'mesas', parallax: 0.50, base: 355, color: '#8a6a52', seed: 5 }],
      encounters: [{ x: 620, enemies: [S, S, S] }, { x: 1500, enemies: [S, S, K, C] }, { x: 2450, enemies: [S, S, K, K, C] }, { x: 3350, enemies: [S, K, S, { type: 'turles', boss: true, hpMul: 2.2 }, C] }] },
    kame: { id: 'kame', bg: { img: 'assets/backgrounds/kame_bg.jpg', split: 0.72, parallax: 0.2 }, name: 'KAME HOUSE', subtitle: 'Una playa tranquila... que no durará', length: 3800, playerStart: { x: 160, y: 450 },
      sky: ['#4aa7f0', '#8fd0f6', '#f2dfa8'], ground: ['#e8cc88', '#c9a860'], layers: [],
      encounters: [{ x: 620, enemies: [S, S, S] }, { x: 1450, enemies: [S, S, K, C] }, { x: 2400, enemies: [S, K, K, C, C] }] },
    poder: { id: 'poder', bg: { img: 'assets/backgrounds/poder_bg.jpg', split: 0.70, parallax: 0.2 }, name: 'TORNEO DEL PODER', subtitle: 'La arena flotante del multiverso', length: 5200, playerStart: { x: 160, y: 450 },
      sky: ['#c8d8f4', '#e8f0ff', '#ffffff'], ground: ['#9a9a9a', '#6c6c6c'], layers: [],
      encounters: [{ x: 620, enemies: [K, K, C, C] }, { x: 1700, enemies: [S, S, K, K, C, C] }, { x: 2900, enemies: [K, K, K, C, C, 'boss'] }, { x: 4100, enemies: [K, C, C, { type: 'turles', boss: true, hpMul: 2.4 }, 'boss'] }] },
    namek: { id: 'namek', bg: { img: 'assets/backgrounds/namek_bg.jpg', split: 0.72, parallax: 0.25 }, name: 'NAMEK', subtitle: 'Un cielo verde y mucha más resistencia', length: 4600, playerStart: { x: 160, y: 450 },
      sky: ['#2f8f6a', '#7fd6a0', '#e4f4b0'], ground: ['#4aa874', '#2f7a52'],
      layers: [{ type: 'mountains', parallax: 0.10, base: 330, color: '#4f9fa0', amp: 60, seed: 21 }, { type: 'mesas', parallax: 0.30, base: 345, color: '#3f8f6a', seed: 8 }, { type: 'mesas', parallax: 0.55, base: 358, color: '#2f7050', seed: 13 }],
      encounters: [{ x: 620, enemies: [S, S, K, K] }, { x: 1600, enemies: [S, C, C, K, K] }, { x: 2650, enemies: [S, S, K, K, C, C] }, { x: 3700, enemies: [S, K, K, 'boss', C] }] },
    tournament: { id: 'tournament', bg: { img: 'assets/backgrounds/torneo_bg.jpg', fit: { k: 1.2, ox: -96, oy: -133, fill: '#9c7a4c' } }, name: 'TORNEO DE LAS ARTES MARCIALES', subtitle: 'La final: dos jefes en el ring', length: 5000, playerStart: { x: 160, y: 450 },
      sky: ['#5f9fe0', '#b4d8f4', '#f6ecd0'], ground: ['#cfc8b8', '#928b7a'],
      layers: [{ type: 'mountains', parallax: 0.08, base: 335, color: '#8aa2c8', amp: 40, seed: 31 }, { type: 'mesas', parallax: 0.35, base: 350, color: '#a89c88', seed: 17 }],
      encounters: [{ x: 620, enemies: [S, S, K, K, C] }, { x: 1700, enemies: [K, K, K, C, C, S] }, { x: 2800, enemies: [S, S, K, K, C, C, { type: 'turles', boss: true, hpMul: 1.6 }] }, { x: 4000, enemies: [K, C, 'boss'] }] }
  };
  DB.Campaign = ['kame', 'wasteland', 'namek', 'tournament', 'poder'];   // orden del modo Arcade
})();

/** Mapas elegibles (en el orden del selector). */
DB.StageList = ['kame', 'wasteland', 'namek', 'tournament', 'poder'];
