/* Técnicas de los luchadores y formas nuevas: Piccolo Naranja, Broly SSJ Dios, Goku Black Rosé Ultra Instinto, Cell (3 formas)
   y los Androides 16, 17 y 18. Fuera del 1 VS 1 sus rayos y bolas son procedurales (proc / orb); en el 1 VS 1 los dibuja DB.KiFx. */
(function () {
  const K = DB.Skills;
  const orbOf = (base, name, orb, o) => Object.assign({}, K[base], { name, orb, sprite: null }, o || {});
  const beamOf = (base, name, c, w, o) => Object.assign({}, K[base], { name, sprite: null, proc: { c, w } }, o || {});
  const BEAM_TL = [{ t: 0, anim: 'beamCharge', sfx: 'kameCharge' }, { t: 0.7, anim: 'beamFire', fire: true }, { t: 1.9, end: true }];
  const BIG_TL = [{ t: 0, anim: 'beamCharge', sfx: 'kameCharge' }, { t: 1.0, anim: 'beamFire', fire: true }, { t: 2.4, end: true }];
  // ---------------- PICCOLO NARANJA
  K.orangeBlast = orbOf('kiBlast', 'KI NARANJA', { c: '255,150,40', core: '255,240,210', r: 16 }, { damage: 22, desc: 'Un disparo de Ki naranja.' });
  K.orangeWave = beamOf('kamehameha', 'ONDA NARANJA', '255,140,30', 28, { damage: 15, requireAnim: 'beamCharge', timeline: BEAM_TL, desc: 'Una onda de energía naranja.' });
  K.orangeCannon = Object.assign({}, K.makankosappo, { name: 'MAKANKOSAPPO GIGANTE', cost: 75, damage: 42, proc: { c: '255,170,60', w: 22 }, sprite: null, desc: 'El Cañón Especial con el poder de Piccolo Naranja.' });
  // ---------------- BROLY SSJ DIOS
  K.godBrolyBlast = orbOf('kiBlast', 'KI DIVINO SALVAJE', { c: '255,70,110', core: '255,225,235', r: 18 }, { damage: 27, desc: 'Una bola de Ki divina.' });
  K.godEraser = Object.assign({}, K.eraserCannon, { name: 'ERASER DIVINO', damage: 50, sprite: null, orb: { c: '255,60,100', core: '255,230,240', r: 30 }, scale: null, desc: 'Una esfera divina que estalla al impactar.' });
  K.godMeteor = Object.assign({}, K.destructionSphere, { name: 'METEORO GIGANTE DIVINO', cost: 80, glow: '#ff6aa0', particle: '#ffb0d0', sprite: { broly_god: { set: 'bills', frame: 137 } }, desc: 'Una esfera divina gigantesca que lo arrasa todo.' });
  K.godRoar = Object.assign({}, K.gigaRoar, { name: 'FURIA DIVINA', cost: 80, flash: '255,120,160', aoe: Object.assign({}, K.gigaRoar.aoe, { damage: 150 }), desc: 'Estalla en una esfera de energía divina.' });
  // ---------------- GOKU BLACK ROSÉ ULTRA INSTINTO
  K.ruiBolt = orbOf('kiBlast', 'KI ROSA INSTINTIVO', { c: '255,80,170', core: '255,235,250', r: 16 }, { damage: 26, speed: 900, desc: 'Un disparo de Ki rosa velocísimo.' });
  K.ruiKame = beamOf('kamehameha', 'KAMEHAMEHA NEGRO ROSÉ', '255,70,160', 30, { damage: 18, cost: 45, requireAnim: 'beamCharge', timeline: BEAM_TL, desc: 'Un Kamehameha negro y rosa.' });
  // ---------------- CELL
  K.cellBlast = orbOf('kiBlast', 'KI DE CELL', { c: '120,230,90', core: '240,255,230', r: 15 }, { damage: 18, desc: 'Un disparo de Ki verde.' });
  K.cellKame = beamOf('kamehameha', 'KAMEHAMEHA', '90,170,255', 26, { damage: 13, desc: 'El Kamehameha aprendido de las células de Goku.' });
  K.cellBarrier = Object.assign({}, K.brolyBarrier, { name: 'BARRERA DE CELL', flash: '200,160,255', desc: 'Una barrera de energía que aparta y daña.' });
  K.cellDeath = Object.assign({}, K.deathBeam, { name: 'RAYO MORTAL', sprite: null, orb: { c: '200,120,255', core: '255,240,255', r: 10 }, damage: 30, desc: 'Un rayo fino que atraviesa al rival.' });
  K.perfectKame = beamOf('kamehameha', 'KAMEHAMEHA PERFECTO', '90,170,255', 30, { damage: 16, desc: 'Un Kamehameha perfecto.' });
  K.solarKame = beamOf('kamehameha', 'KAMEHAMEHA SOLAR', '120,190,255', 36, { cost: 75, damage: 22, life: 1.4, maxLen: 820, scale: 2.4, desc: 'Un Kamehameha capaz de destruir el sistema solar.' });
  K.cellNova = Object.assign({}, K.gigaRoar, { name: 'AUTODESTRUCCIÓN', cost: 80, requireAnim: 'barrier', flash: '255,240,180', timeline: [{ t: 0, anim: 'barrier', sfx: 'genkiCharge' }, { t: 1.2, fire: true }, { t: 1.6, end: true }], desc: 'Se hincha y estalla con una explosión enorme.' });
  // ---------------- ANDROIDE 16
  K.a16Blast = orbOf('kiBlast', 'CAÑÓN DE MANO', { c: '255,190,60', core: '255,250,220', r: 17 }, { damage: 22, desc: 'Un disparo desde el cañón del brazo.' });
  K.rocketPunch = Object.assign({}, K.deathBeam, { name: 'PUÑO COHETE', cost: 20, damage: 30, speed: 900, sprite: null, orb: { c: '255,150,60', core: '255,240,210', r: 12 }, desc: 'Lanza su puño como un cohete.' });
  K.hellFlash = beamOf('kamehameha', 'HELL\'S FLASH', '255,200,80', 30, { damage: 15, requireAnim: 'beamCharge', timeline: BEAM_TL, desc: 'Dispara con los dos cañones de los brazos.' });
  K.hellFlashMax = beamOf('kamehameha', 'HELL\'S FLASH MÁXIMO', '255,190,70', 40, { cost: 75, damage: 21, life: 1.4, maxLen: 820, scale: 2.4, requireAnim: 'beamCharge', timeline: BIG_TL, desc: 'Toda su energía en un único disparo.' });
  // ---------------- ANDROIDE 17
  K.a17Blast = orbOf('kiBlast', 'KI ANDROIDE', { c: '90,200,255', core: '235,250,255', r: 15 }, { damage: 19, desc: 'Un disparo de Ki azul.' });
  K.a17Wave = beamOf('kamehameha', 'ONDA DE ENERGÍA', '100,200,255', 26, { damage: 14, requireAnim: 'beamCharge', timeline: BEAM_TL, desc: 'Una onda de energía azul.' });
  K.a17Rush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA ANDROIDE', desc: 'Se lanza contra el rival golpeando varias veces.' });
  K.a17Barrier = Object.assign({}, K.brolyBarrier, { name: 'BARRERA DE ENERGÍA', cost: 60, flash: '150,220,255', aoe: Object.assign({}, K.brolyBarrier.aoe, { damage: 75, radius: 290 }), desc: 'Su barrera azul: aparta y daña a todos.' });
  // ---------------- ANDROIDE 18
  K.a18Blast = orbOf('kiBlast', 'KI DE 18', { c: '255,200,90', core: '255,250,230', r: 15 }, { damage: 19, desc: 'Un disparo de Ki dorado.' });
  K.a18Disc = Object.assign({}, K.kienzan, { name: 'KIENZAN DE 18', damage: 46, desc: 'Un disco de energía que corta y atraviesa.' });
  K.a18Rush = Object.assign({}, K.dashKick, { name: 'PATADA ANDROIDE', desc: 'Se lanza contra el rival con una ráfaga de patadas.' });
  K.powerBlitz = beamOf('kamehameha', 'POWER BLITZ', '255,110,190', 36, { cost: 70, damage: 20, life: 1.3, maxLen: 800, scale: 2.2, requireAnim: 'beamCharge', timeline: BIG_TL, desc: 'Una ráfaga de energía rosa.' });
  // ---------------- GOKU SUPER SAIYAN 3
  K.ssj3Blast = Object.assign({}, K.kiBlast, { name: 'KI SUPER SAIYAN 3', damage: 22, speed: 640, sprite: { goku_ssj3: { head: 51 } }, desc: 'Un disparo de Ki dorado.' });
  K.ssj3Barrage = Object.assign({}, K.kiBarrage, { name: 'RÁFAGA SUPER SAIYAN 3', cost: 26, damage: 8, sprite: { goku_ssj3: { head: 52 } }, desc: 'Una lluvia de disparos dorados.' });
  K.ssj3Kame = Object.assign({}, K.kamehameha, { name: 'KAMEHAMEHA SSJ3', cost: 45, sprite: { goku_ssj3: { start: 62, tile: 902, head: 64 } }, desc: 'Un Kamehameha con la fuerza del Super Saiyan 3.' });
  K.ssj3SuperKame = Object.assign({}, K.superKame, { name: 'SUPER KAMEHAMEHA SSJ3', cost: 75, life: 1.6, maxLen: 860, sprite: { goku_ssj3: { start: 62, tile: 902, head: 64 } }, desc: 'Un Super Kamehameha enorme.' });
  K.dragonFist = { type: 'projectile', name: 'PUÑO DEL DRAGÓN', cost: 70, requireAnim: 'dragonCharge', desc: 'Lanza un puñetazo que se convierte en un gigantesco dragón dorado.',
    timeline: [{ t: 0, anim: 'dragonCharge', sfx: 'kameCharge' }, { t: 0.9, anim: 'dragonFire', fire: true }, { t: 1.6, end: true }],
    damage: 70, speed: 820, range: 820, radius: 66, knockback: 560, stun: 0.9, hitstop: 0.14, shake: 9, trail: 420, spawn: { tip: true },
    aoe: { damage: 77, radius: 220, depth: 130, knockback: 480, stun: 0.8, hitstop: 0.12, shake: 9 }, sprite: { goku_ssj3: { head: 67 } } };
  // ---------------- VEGETA SSJ DIOS
  K.vgodBlast = Object.assign({}, K.kiBlast, { name: 'KI DIVINO DE VEGETA', damage: 21, sprite: { vegeta_god: { head: 52 } }, desc: 'Un disparo de Ki divino.' });
  K.vgodGalick = Object.assign({}, K.galick, { name: 'GALICK GUN DIVINO', cost: 40, sprite: { vegeta_god: { start: 901, tile: 902, head: 903 } }, desc: 'El Galick Gun con el poder de un dios.' });
  K.vgodBigBang = Object.assign({}, K.bigBang, { name: 'BIG BANG DIVINO', cost: 65, glow: '#7fb4ff', particle: '#d8e6ff', sprite: { vegeta_god: { frame: 54 } }, desc: 'Una esfera divina que explota en área.' });
  K.vgodFlash = Object.assign({}, K.finalFlash, { name: 'FINAL FLASH DIVINO', cost: 75, sprite: { vegeta_god: { start: 904, tile: 905, head: 906 } }, desc: 'El Final Flash del Super Saiyan Dios.' });
})();

/* SPRITES DE LOS ZIPS para el resto de modos (en el 1 VS 1 se dibujan por código igualmente). Rayos partidos con tools/beam_split.py. */
(function () {
  const K = DB.Skills, beam = (id, map) => { if (K[id]) { K[id].sprite = map; K[id].proc = null; } }, ball = (id, map) => { if (K[id]) { K[id].sprite = map; K[id].orb = null; } };
  ball('orangeBlast', { piccolo_orange: { head: 23 } }); beam('orangeWave', { piccolo_orange: { start: 901, tile: 902, head: 903 } }); beam('orangeCannon', { piccolo_orange: { start: 904, tile: 905, head: 906 } });
  ball('godBrolyBlast', { broly_god: { head: 19 } }); ball('godEraser', { broly_god: { head: 19 } });
  ball('ruiBolt', { gblack_rui: { head: 61 } });
  ball('cellBlast', { cell1: { head: 33 }, cell2: { head: 41 }, cell3: { head: 35 } }); ball('cellDeath', { cell3: { head: 36 } });
  beam('cellKame', { cell1: { start: 901, tile: 902, head: 903 }, cell2: { set: 'cell1', start: 901, tile: 902, head: 903 } }); beam('perfectKame', { cell3: { start: 901, tile: 902, head: 903 } }); beam('solarKame', { cell3: { start: 901, tile: 902, head: 903 } });
  ball('a16Blast', { a16: { head: 41 } }); ball('rocketPunch', { a16: { head: 42 } }); ball('a17Blast', { a17: { head: 28 } });
})();
/* EQUILIBRIO: ningún rayo, esfera o estallido puede hacer más daño del que su coste justifica (antes algunos superaban 250 de daño total).
   Rayos: daño total ≈ coste × 2,3 · Esferas (genki): ≤ coste × 1,45 · Bolas grandes: ≤ coste × 1,0 (área ≤ coste × 1,1) · Estallidos: ≤ coste × 1,5 */
(function () {
  for (const id in DB.Skills) {
    const s = DB.Skills[id]; s.id = id; const cost = s.cost || 10;
    if (s.type === 'beam' && s.tick && s.life) s.damage = Math.max(4, Math.round(cost * 2.3 / (s.life / s.tick)));
    else if (s.type === 'genki' && s.damage) s.damage = Math.min(s.damage, Math.round(cost * 1.45));
    else if (s.type === 'projectile') {
      if (cost >= 30) s.damage = Math.min(s.damage, Math.round(cost * 1.0)); else if (cost >= 18) s.damage = Math.min(s.damage, 26); else s.damage = Math.min(s.damage, 22);
      if (s.aoe && s.aoe.damage) s.aoe = Object.assign({}, s.aoe, { damage: Math.min(s.aoe.damage, Math.round(cost * 1.1)) });
    }
    if (s.type !== 'projectile' && s.aoe && s.aoe.damage) s.aoe = Object.assign({}, s.aoe, { damage: Math.min(s.aoe.damage, Math.round(cost * 1.5)) });
  }
})();
