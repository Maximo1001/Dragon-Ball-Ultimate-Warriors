/* Técnicas añadidas sobre skills.js (cada forma tiene su kit FIJO de 4 técnicas: U disparo · I especial · O movimiento · ESPACIO definitivo).
   Todo son DATOS: el motor no cambia. orb = orbe de Ki procedural (color por técnica) cuando no hay un sprite de disparo adecuado. */
(function () {
  const K = DB.Skills;
  const orbOf = (base, name, orb, o) => Object.assign({}, K[base], { name, orb, sprite: null }, o || {});
  // ------------------------------------------------------------- GOKU SSJ BLUE
  K.blueBlast = orbOf('kiBlast', 'KI BLUE', { c: '70,190,255', core: '235,250,255', r: 15 }, { damage: 22, desc: 'Orbe de Ki Blue.' });
  K.blueKame = Object.assign({}, K.kamehameha, { name: 'KAMEHAMEHA BLUE', damage: 14, desc: 'Su Kamehameha en forma Blue.', sprite: { goku_blue: { set: 'goku_god', start: 911, tile: 912, head: 913 } } });
  K.blueGenki = Object.assign({}, K.genkidama, { name: 'GENKIDAMA BLUE', sprite: { goku_blue: { set: 'goku_base', frame: 88 } } });
  // ------------------------------------------------------------- KRILLIN / MORO / BLACK FREEZER
  K.krillinBlast = Object.assign({}, K.kiBlast, { name: 'KI DE KRILLIN', damage: 16, orb: undefined, sprite: { krillin: { head: 50 } }, desc: 'Un disparo de Ki rápido.' });
  K.krillinBarrage = Object.assign({}, K.kiBarrage, { name: 'RÁFAGA DE KI', orb: undefined, sprite: { krillin: { head: 48 } }, desc: 'Varias bolas de Ki seguidas.' });
  K.kienzan = Object.assign({}, K.kiBlast, { name: 'KIENZAN', pierce: true, cost: 30, damage: 52, speed: 640, range: 1000, radius: 30, orb: undefined, sprite: { krillin: { head: 55 } }, requireAnim: 'kienzanRaise',
    timeline: [{ t: 0, anim: 'kienzanRaise', sfx: 'kameCharge' }, { t: 0.65, anim: 'kienzanThrow', fire: true }, { t: 1.05, end: true }], desc: 'El Disco Destructor: corta y ATRAVIESA a todos los rivales de la línea.' });
  K.taiyoken = { type: 'nova', name: 'TAIYOKEN', cost: 20, requireAnim: 'flare', flash: '255,255,255', desc: 'Un destello cegador: aturde a todos los rivales cercanos.',
    timeline: [{ t: 0, anim: 'flare' }, { t: 0.25, fire: true }, { t: 0.65, end: true }], aoe: { damage: 6, radius: 340, depth: 160, knockback: 40, stun: 1.6, hitstop: 0.05, shake: 2 } };
  K.scatterBullet = { type: 'scatter', name: 'BALA DISPERSA', cost: 70, requireAnim: 'scatterRaise', desc: 'Lanza una bola al cielo que estalla en una lluvia de energía sobre los rivales.',
    timeline: [{ t: 0, anim: 'charge', sfx: 'kameCharge' }, { t: 0.7, anim: 'scatterRaise', fire: true }, { t: 2.2, end: true }], invuln: 0.8,
    scatter: { set: 'krillin', ball: [57, 58], drop: [63, 64, 65], boom: [78, 79, 80], count: 9, every: 0.09, spread: 170, aoe: { damage: 16, radius: 80, depth: 60, knockback: 180, stun: 0.4, hitstop: 0.03, shake: 3 } } };
  K.moroBlast = orbOf('kiBlast', 'MAGIA OSCURA', { c: '150,90,255', core: '255,230,255', r: 16 }, { desc: 'Una esfera de magia oscura.' });
  K.moroWave = Object.assign({}, K.kamehameha, { name: 'ONDA ARCANA', damage: 12, scale: 2.2, desc: 'Una onda de magia pura.', sprite: { moro: { start: 961, tile: 902, head: 903 } } });
  K.moroAbsorb = { type: 'nova', name: 'ABSORCIÓN', cost: 30, requireAnim: 'absorb', flash: '190,140,255', drain: 35, desc: 'Absorbe la energía de los rivales cercanos y recupera vida.',
    timeline: [{ t: 0, anim: 'absorb', sfx: 'genkiCharge' }, { t: 0.6, fire: true }, { t: 0.95, end: true }], aoe: { damage: 24, radius: 230, depth: 120, knockback: 120, stun: 0.7, hitstop: 0.05, shake: 3 } };
  K.moroSphere = Object.assign({}, K.genkidama, { name: 'ESFERA DEVORADORA', cost: 70, damage: 120, radius: 300, maxScale: 3, ballZ: 230, desc: 'Una esfera oscura que crece y devora la zona.',
    sprite: { moro: { frame: 87, stages: [{ from: 0, frame: 88 }, { from: 0.7, frame: 86 }, { from: 1.4, frame: 87 }] } }, thrownScale: 3, ballSize: 0.34 });
  K.bfBlast = orbOf('kiBlast', 'KI IMPERIAL', { c: '230,100,255', core: '255,235,255', r: 15 }, { desc: 'Orbe de Ki imperial.' });
  K.deathBeam = Object.assign({}, K.kiBlast, { name: 'RAYO MORTAL', cost: 22, damage: 30, speed: 950, range: 1000, scale: 2.2, sprite: { bfreezer: { head: 58 } }, orb: undefined, desc: 'Un rayo fino y veloz que atraviesa al rival.' });
  K.deathBall = Object.assign({}, K.genkidama, { name: 'BOLA DE LA MUERTE', cost: 75, damage: 125, radius: 300, maxScale: 1.7, desc: 'La esfera oscura de Freezer.', sprite: { bfreezer: { frame: 69 } } });
  // ------------------------------------------------------------- GOGETA
  K.ggBlast = orbOf('kiBlast', 'KI FUSIONADO', { c: '255,225,110', core: '255,255,235', r: 15 }, { desc: 'Disparo de Ki dorado.' });
  K.ggBlueBlast = Object.assign({}, K.kiBlast, { name: 'KI BLUE', damage: 22, orb: undefined, sprite: { gogeta: { head: 94 } }, desc: 'Disparo de Ki Blue.' });
  K.ggWave = Object.assign({}, K.kameQuick, { name: 'ONDA DE KI', cost: 24, damage: 9, requireAnim: 'waveFire', timeline: [{ t: 0, anim: 'blast' }, { t: 0.25, anim: 'waveFire', fire: true }, { t: 1.0, end: true }], sprite: { gogeta: { start: 904, tile: 905, head: 906 } }, desc: 'Una onda de Ki rápida.' });
  K.ggStardust = Object.assign({}, K.planetBurst, { name: 'STARDUST BREAKER', cost: 45, damage: 30, speed: 520, scale: null, requireAnim: 'ballRaise', sprite: { gogeta: { head: 101 } },
    timeline: [{ t: 0, anim: 'ballRaise', sfx: 'kameCharge' }, { t: 0.6, anim: 'ballThrow', fire: true }, { t: 1.0, end: true }], boomFx: { set: 'gogeta', frames: [102], fd: 0.5 },
    aoe: { damage: 70, radius: 250, depth: 130, knockback: 460, stun: 0.8, hitstop: 0.12, shake: 8 }, desc: 'Una pequeña bola de energía que estalla en un pilar de luz.' });
  K.ggRush = { type: 'melee', name: 'EMBESTIDA DE FUSIÓN', cost: 26, requireAnim: 'rush', desc: 'Una ráfaga de golpes a toda velocidad.',
    timeline: [{ t: 0, anim: 'rush' }, { t: 0.08, fire: true }, { t: 0.18, fire: true }, { t: 0.28, fire: true }, { t: 0.38, fire: true }, { t: 0.6, end: true }], slide: { from: 0, to: 0.45, speed: 680 }, invuln: 0.5,
    attack: { damage: 11, hitbox: { ox: -30, w: 150 }, knockback: 220, stun: 0.4, hitstop: 0.04, shake: 3 } };
  K.ggBigBang = Object.assign({}, K.superKame, { name: 'BIG BANG KAMEHAMEHA', scale: 2.2, damage: 20, timeline: [{ t: 0, anim: 'kameCharge', sfx: 'kameCharge' }, { t: 1.1, anim: 'kameFire', fire: true }, { t: 2.8, end: true }], sprite: { gogeta: { start: 901, tile: 902, head: 903 } }, desc: 'La gran onda de energía de la fusión.' });
  // ------------------------------------------------------------- VEGETA ULTRA EGO
  K.ueBlast = orbOf('kiBlast', 'KI DESTRUCTOR', { c: '210,70,255', core: '255,230,255', r: 16 }, { damage: 22, desc: 'Orbe de Ki de destrucción.' });
  K.ueGalick = Object.assign({}, K.galick, { name: 'GALICK GUN EGO', damage: 15, desc: 'Su Galick Gun con el poder del Ultra Ego.', sprite: { ue: { set: 'vegeta', start: 901, tile: 902, head: 903 } } });
  K.ueFlash = Object.assign({}, K.finalFlash, { name: 'FINAL FLASH EGO', damage: 22, desc: 'El Final Flash más devastador de Vegeta.', sprite: { ue: { set: 'vegeta_blue', start: 901, tile: 902, head: 903 } } });
  // ------------------------------------------------------------- GOHAN BESTIA
  K.beastBlast = orbOf('kiBlast', 'KI BESTIA', { c: '190,150', core: '255,255,255', r: 17 }, { damage: 24, desc: 'Orbe de Ki violeta de alto poder.' });
  K.beastBlast.orb.c = '190,150,255';
  K.beastKame = Object.assign({}, K.kamehameha, { name: 'KAMEHAMEHA BESTIA', damage: 14, desc: 'Un Kamehameha azul de poder descomunal.', sprite: { beast: { start: 901, tile: 902, head: 903 } } });
  K.beastFinal = Object.assign({}, K.superKame, { name: 'KAMEHAMEHA DORADO', desc: 'El haz dorado definitivo de Gohan Bestia.', sprite: { beast: { start: 904, tile: 905, head: 906 } } });
  // ------------------------------------------------------------- SUPER BUU (ZAMASU)
  K.zamBlast = orbOf('kiBlast', 'KI DIVINO ROSA', { c: '255,120,200', core: '255,240,250', r: 15 }, { desc: 'Orbe de Ki rosa.' });
  K.zamBurst = Object.assign({}, K.planetBurst, { name: 'ESFERA EXPLOSIVA', scale: null, sprite: { buu_zam: { head: 91 } } });
  K.zamBeam = Object.assign({}, K.buuBeam, { name: 'RAYO DEL JUICIO', scale: 1.6, desc: 'Un rayo rosa enorme con el poder de Zamasu.', sprite: { buu_zam: { start: 901, tile: 902, head: 903 } } });
  // ------------------------------------------------------------- KEFLA
  K.keflaBlast = orbOf('kiBlast', 'KI FUSIONADO', { c: '120,255,170', core: '240,255,240', r: 15 }, { desc: 'Orbe de Ki verde.' });
  K.keflaRush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA SALVAJE', desc: 'Se lanza contra el rival con toda su fuerza.' });
  K.keflaBeam = Object.assign({}, K.superKame, { name: 'RAYO FUSIONADO', desc: 'Concentra Ki rosa y lo dispara en un haz enorme.', sprite: { kefla: { start: 139, tile: 139, head: 138 } } });
  K.keflaSphere = Object.assign({}, K.genkidama, { name: 'ESFERA FUSIONADA', cost: 55, damage: 95, radius: 260, maxScale: 1.6, desc: 'Una esfera de Ki verde que estalla al impactar.', sprite: { kefla: { frame: 106 } } });
  // ------------------------------------------------------------- HIT
  K.hitBlast = Object.assign({}, K.kiBlast, { name: 'PUÑO INVISIBLE', damage: 16, speed: 900, range: 620, sprite: { hit: { head: 46 } }, orb: undefined, desc: 'Un golpe a distancia invisible y rapidísimo.' });
  K.hitFist = { type: 'melee', name: 'PUÑO DEL TIEMPO', cost: 22, requireAnim: 'fistDash', desc: 'Salta en el tiempo, aparece delante del rival y lo golpea.',
    timeline: [{ t: 0, anim: 'fistDash' }, { t: 0.1, fire: true }, { t: 0.22, fire: true }, { t: 0.55, end: true }], slide: { from: 0, to: 0.14, speed: 1500 }, invuln: 0.4,
    attack: { damage: 22, hitbox: { ox: 0, w: 130 }, knockback: 330, stun: 0.55, hitstop: 0.08, shake: 4 } };
  K.timeSkip = Object.assign({}, K.teleport, { name: 'SALTO TEMPORAL', cost: 12, desc: 'Salta en el tiempo y reaparece tras el rival.' });
  K.hitCounter = { type: 'buff', name: 'CONTRA TEMPORAL', cost: 25, requireAnim: 'timeSkip', desc: 'Durante 6 s se mueve más rápido y golpea más fuerte.',
    timeline: [{ t: 0, anim: 'timeSkip', sfx: 'transformStart' }, { t: 0.3, fire: true }, { t: 0.5, end: true }], buff: { duration: 6, mods: { strength: 1.3, speed: 1.35 }, color: '170,120,255', hpDrain: 0 } };
  K.timeCage = Object.assign({}, K.superNova, { name: 'CÁRCEL DEL TIEMPO', requireAnim: 'timeSkip', flash: '190,150,255', timeline: [{ t: 0, anim: 'timeSkip', sfx: 'genkiCharge' }, { t: 1.1, fire: true }, { t: 1.6, end: true }], desc: 'Congela el tiempo y atrapa a todos los cercanos en un estallido.' });
  // ------------------------------------------------------------- GOKU: Kaioken / God / Blue / Ultra Instinto (cada forma con técnicas de SU hoja)
  const beamOf = (base, name, sprite, o) => Object.assign({}, K[base], { name, sprite }, o || {});
  K.kaiokenBlast = orbOf('kiBlast', 'KI KAIOKEN', { c: '255,70,60', core: '255,240,220', r: 15 }, { desc: 'Disparo de Ki rojo.' });
  K.kaiokenBarrage = orbOf('kiBarrage', 'RÁFAGA KAIOKEN', { c: '255,80,60', core: '255,240,220', r: 11 }, { desc: 'Una lluvia de disparos rojos.' });
  K.kaiokenKame = beamOf('kamehameha', 'KAMEHAMEHA KAIOKEN', { goku_kaioken: { start: 901, tile: 902, head: 903 } }, { damage: 13, timeline: [{ t: 0, anim: 'kameCharge', sfx: 'kameCharge' }, { t: 0.7, anim: 'kameBall' }, { t: 0.95, anim: 'kameFire', fire: true }, { t: 2.1, end: true }], desc: 'Su Kamehameha multiplicado por el Kaioken.' });
  K.kaiokenRush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA KAIOKEN', desc: 'Se lanza con el aura roja golpeando varias veces.' });
  K.kaiokenComet = { type: 'melee', name: 'KAIOKEN x20', cost: 70, requireAnim: 'comet', desc: 'Se convierte en un cometa rojo que atraviesa al rival y estalla.',
    timeline: [{ t: 0, anim: 'charge', sfx: 'transformStart' }, { t: 0.55, anim: 'comet' }, { t: 0.65, fire: true }, { t: 0.8, fire: true }, { t: 0.95, fire: true }, { t: 1.1, fire: true }, { t: 1.45, end: true }],
    slide: { from: 0.55, to: 1.25, speed: 820 }, invuln: 1.4, attack: { damage: 26, hitbox: { ox: -40, w: 170 }, knockback: 380, stun: 0.6, knockdown: true, hitstop: 0.08, shake: 6 } };
  K.godBlast = orbOf('kiBlast', 'KI DIVINO', { c: '255,90,60', core: '255,240,200', r: 15 }, { damage: 20, desc: 'Disparo de Ki divino.' });
  K.godComet = Object.assign({}, K.kiHoming, { name: 'COMETA DE KI', sprite: { goku_god: { head: 112 } }, orb: undefined, timeline: [{ t: 0, anim: 'cometBlast' }, { t: 0.12, fire: true }, { t: 0.45, end: true }], desc: 'Una bola de Ki azul que persigue al rival.' });
  K.godKame = beamOf('kamehameha', 'KAMEHAMEHA', { goku_god: { start: 901, tile: 902, head: 903 } }, { damage: 13, desc: 'El Kamehameha del Dios Saiyan.' });
  K.godFlame = { type: 'melee', name: 'GOLPE DIVINO', cost: 30, requireAnim: 'rushFlame', desc: 'Se envuelve en llamas divinas, embiste y remata con un orbe de energía.',
    timeline: [{ t: 0, anim: 'rushFlame' }, { t: 0.1, fire: true }, { t: 0.25, fire: true }, { t: 0.4, fire: true }, { t: 0.55, anim: 'orbThrow', fire: true }, { t: 0.95, end: true }],
    slide: { from: 0.04, to: 0.5, speed: 640 }, invuln: 0.55, attack: { damage: 14, hitbox: { ox: -20, w: 150 }, knockback: 260, stun: 0.45, hitstop: 0.05, shake: 3 } };
  K.godKiai = Object.assign({}, K.kiNova, { name: 'KIAI DIVINO', cost: 25, timeline: [{ t: 0, anim: 'kiai' }, { t: 0.3, fire: true }, { t: 0.6, end: true }], aoe: { damage: 26, radius: 200, depth: 100, knockback: 420, stun: 0.6, hitstop: 0.08, shake: 5 }, desc: 'Un grito de energía que aparta a todos los rivales cercanos.' });
  K.godSuperKame = beamOf('superKame', 'KAMEHAMEHA DIVINO', { goku_god: { start: 901, tile: 902, head: 903 } }, { scale: 2.0, depthTol: 50, damage: 19, timeline: [{ t: 0, anim: 'superCharge', sfx: 'kameCharge' }, { t: 1.3, anim: 'superFire', fire: true }, { t: 3.0, end: true }], desc: 'Un haz enorme de fuego divino.' });
  K.blueBlast = orbOf('kiBlast', 'KI BLUE', { c: '70,190,255', core: '235,250,255', r: 15 }, { damage: 22, desc: 'Disparo de Ki Blue.' });
  K.blueSphere = Object.assign({}, K.planetBurst, { name: 'ESFERA BLUE', sprite: null, orb: { c: '70,190,255', core: '255,255,255', r: 24 }, timeline: [{ t: 0, anim: 'sphereCharge', sfx: 'kameCharge' }, { t: 0.6, anim: 'sphereThrow', fire: true }, { t: 1.1, end: true }], requireAnim: 'sphereCharge', desc: 'Concentra una esfera de Ki y la lanza: estalla al impactar.' });
  K.blueKame = beamOf('kamehameha', 'KAMEHAMEHA', { goku_blue: { start: 901, tile: 902, head: 903 } }, { damage: 14, proc: { c: '70,190,255', w: 26 }, desc: 'El Kamehameha en forma Blue.' });
  K.blueComet = { type: 'melee', name: 'COMETA BLUE', cost: 30, requireAnim: 'comet', desc: 'Se lanza envuelto en energía azul atravesando al rival.',
    timeline: [{ t: 0, anim: 'comet' }, { t: 0.1, fire: true }, { t: 0.25, fire: true }, { t: 0.4, fire: true }, { t: 0.7, end: true }], slide: { from: 0.02, to: 0.55, speed: 760 }, invuln: 0.6,
    attack: { damage: 15, hitbox: { ox: -40, w: 160 }, knockback: 300, stun: 0.5, hitstop: 0.05, shake: 4 } };
  K.blueWhirl = Object.assign({}, K.kiNova, { name: 'TORBELLINO', cost: 25, timeline: [{ t: 0, anim: 'whirl' }, { t: 0.2, fire: true }, { t: 0.45, end: true }], requireAnim: 'whirl', aoe: { damage: 24, radius: 190, depth: 100, knockback: 400, stun: 0.6, hitstop: 0.08, shake: 4 }, desc: 'Gira creando un remolino de viento que aparta a los rivales.' });
  K.blueSuper = beamOf('superKame', 'SUPER KAMEHAMEHA', { goku_blue: { start: 904, tile: 905, head: 906 } }, { scale: 3, depthTol: 50, damage: 20, proc: { c: '60,170,255', w: 46 }, requireAnim: 'superCharge', timeline: [{ t: 0, anim: 'superCharge', sfx: 'kameCharge' }, { t: 1.25, anim: 'superBall' }, { t: 1.55, anim: 'superFire', fire: true }, { t: 3.1, end: true }], desc: 'Concentra un aura enorme y libera el Kamehameha más potente.' });
  K.uiBlast = orbOf('kiBlast', 'KI PLATEADO', { c: '200,225,255', core: '255,255,255', r: 15 }, { damage: 24, desc: 'Disparo de Ki plateado.' });
  K.uiKame = beamOf('kamehameha', 'KAMEHAMEHA ULTRA', { goku_ui: { start: 901, tile: 902, head: 903 } }, { damage: 16, desc: 'Un Kamehameha perfecto, sin pensar.' });
  K.uiSphere = Object.assign({}, K.genkidama, { name: 'ESFERA DE KI', cost: 60, damage: 105, radius: 280, maxScale: 1.7, desc: 'Una esfera de Ki azul que estalla al impactar.', sprite: { goku_ui: { frame: 111 } } });
  // ------------------------------------------------------------- GOKU BLACK (base, SSJ, Rose)
  const bolt = (name, set, head, o) => Object.assign({}, K.kiBlast, { name, orb: undefined, sprite: { [set]: { head } } }, o || {});
  K.blackBolt = orbOf('kiBlast', 'KI OSCURO', { c: '150,70,230', core: '235,215,255', r: 15 }, { damage: 19, speed: 760, desc: 'Una bola de energía oscura.' });
  K.blackComet = Object.assign({}, K.kiHoming, { name: 'COMETA OSCURO', orb: undefined, sprite: { gblack: { head: 113 } }, desc: 'Un cometa de Ki que persigue al rival.' });
  K.ssjBolt = bolt('KI DORADO', 'gblack_ssj', 65, { damage: 21, speed: 800, desc: 'Un rayo de Ki dorado.' });
  K.ssjComet = Object.assign({}, K.kiHoming, { name: 'COMETA DORADO', orb: { c: '255,200,60', core: '255,250,220', r: 17 }, sprite: null, desc: 'Un cometa dorado que persigue al rival.' });
  K.roseBolt = orbOf('kiBlast', 'KI ROSA', { c: '255,90,180', core: '255,230,245', r: 16 }, { damage: 23, speed: 820, desc: 'Una bola de Ki rosa.' });
  K.roseSphere = Object.assign({}, K.planetBurst, { name: 'ESFERA ROSA', scale: null, requireAnim: 'blast', sprite: { gblack_rose: { head: 99 } }, timeline: [{ t: 0, anim: 'charge', sfx: 'kameCharge' }, { t: 0.6, anim: 'blast', fire: true }, { t: 1.1, end: true }], desc: 'Una esfera de energía rosa que estalla al impactar.' });
  K.scytheSpin = { type: 'melee', name: 'TORBELLINO DE GUADAÑA', cost: 22, requireAnim: 'scytheSpin', desc: 'Gira con la guadaña de Ki golpeando a todo lo que le rodea.',
    timeline: [{ t: 0, anim: 'scytheSpin' }, { t: 0.08, fire: true }, { t: 0.2, fire: true }, { t: 0.32, fire: true }, { t: 0.6, end: true }], slide: { from: 0, to: 0.4, speed: 260 },
    attack: { damage: 13, hitbox: { ox: -110, w: 280 }, knockback: 250, stun: 0.45, hitstop: 0.04, shake: 3 } };
  K.blackFlameRush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA DIVINA', requireAnim: 'rushFlame', timeline: [{ t: 0, anim: 'rushFlame' }, { t: 0.12, fire: true }, { t: 0.24, fire: true }, { t: 0.36, fire: true }, { t: 0.55, end: true }], desc: 'Se lanza envuelto en energía dorada.' });
  K.judgmentSphere = Object.assign({}, K.judgmentSphere, {
    name: 'ESFERA DEL JUICIO', desc: 'Zamasu aparece a su lado: lanzan sus orbes, se fusionan y crean la esfera gigante.',
    timeline: [{ t: 0, anim: 'sphereRaise', start: true }, { t: 2.8, anim: 'sphereThrow', fire: true }, { t: 3.4, end: true }], ballZ: 120, thrownScale: 4,
    sprite: { gblack: { frame: 105, stages: [{ from: 1.3, frame: 70 }, { from: 1.9, frame: 71, scale: 3.5 }, { from: 2.4, frame: 72, scale: 1.5 }] },
              gblack_ssj: { frame: 157, stages: [{ from: 1.3, frame: 155 }, { from: 1.9, frame: 162 }, { from: 2.4, frame: 156, scale: 1.5 }] } }
  });
  K.roseScythe = Object.assign({}, K.roseScythe, {
    name: 'GUADAÑA DE KI', desc: 'Su guadaña de Ki real: tajos en arco y una estocada final.',
    timeline: [{ t: 0, anim: 'scytheWind' }, { t: 0.2, anim: 'scytheSlash', fire: true }, { t: 0.4, fire: true }, { t: 0.62, anim: 'scytheThrust', fire: true }, { t: 1.05, end: true }],
    attack: { damage: 19, hitbox: { ox: 10, w: 290 }, knockback: 290, stun: 0.5, hitstop: 0.06, shake: 4 } });
  K.roseThrust = { type: 'melee', name: 'ESTOCADA ROSA', cost: 20, requireAnim: 'scytheThrust', desc: 'Se lanza hacia delante con la guadaña en una estocada.',
    timeline: [{ t: 0, anim: 'scytheThrust' }, { t: 0.14, fire: true }, { t: 0.28, fire: true }, { t: 0.42, fire: true }, { t: 0.75, end: true }], slide: { from: 0.05, to: 0.5, speed: 560 }, invuln: 0.5,
    attack: { damage: 15, hitbox: { ox: 0, w: 250 }, knockback: 240, stun: 0.4, hitstop: 0.04, shake: 3 } };
  K.roseDivine = { type: 'melee', name: 'GUADAÑA DIVINA', cost: 75, requireAnim: 'scytheSpin', desc: 'Una danza de guadaña rosa que termina en una explosión divina.',
    timeline: [{ t: 0, anim: 'charge', sfx: 'transformStart' }, { t: 0.5, anim: 'scytheSlash', fire: true }, { t: 0.7, fire: true }, { t: 0.9, anim: 'scytheSpin', fire: true }, { t: 1.1, fire: true }, { t: 1.3, anim: 'scytheThrust', fire: true }, { t: 1.75, end: true }],
    slide: { from: 0.5, to: 1.45, speed: 300 }, invuln: 1.6, attack: { damage: 22, hitbox: { ox: -60, w: 320 }, knockback: 330, stun: 0.6, hitstop: 0.07, shake: 5 },
    aoe: { damage: 40, radius: 240, depth: 120, knockback: 480, stun: 0.7, hitstop: 0.1, shake: 7 } };
  // ------------------------------------------------------------- VEGETA (Blue Full Power y Ultra Ego)
  K.galickBlue = Object.assign({}, K.galick, { name: 'GALICK GUN', damage: 14, desc: 'Su Galick Gun con rayos morados del Full Power.' });
  K.bigBangBlue = Object.assign({}, K.bigBang, { name: 'BIG BANG ATTACK', cost: 50, maxScale: 2, damage: 80, radius: 260, desc: 'Lanza una esfera de energía que explota en área.' });
  K.finalExplosion = { type: 'nova', name: 'EXPLOSIÓN FINAL', cost: 100, requireAnim: 'finalExplosion', flash: '255,230,140', desc: 'Lo da TODO en una explosión enorme. Le cuesta un tercio de su vida.',
    timeline: [{ t: 0, anim: 'finalExplosion', sfx: 'genkiCharge' }, { t: 1.4, fire: true }, { t: 1.9, end: true }], invuln: 1.9, selfDamage: 0.33,
    aoe: { damage: 170, radius: 460, depth: 220, knockback: 600, stun: 1, hitstop: 0.18, shake: 10 } };
  K.ueBlast = bolt('KI DESTRUCTOR', 'ue', 85, { damage: 22, speed: 800, desc: 'Un rayo de energía de destrucción.' });
  K.ueBigBang = Object.assign({}, K.bigBang, { name: 'BIG BANG ATTACK', cost: 50, maxScale: 2, damage: 85, radius: 270, sprite: { ue: { frame: 147 } }, desc: 'Una esfera de energía que explota en área.' });
  K.ueGalick = Object.assign({}, K.galick, { name: 'GALICK GUN EGO', damage: 16, sprite: { ue: { start: 901, tile: 902, head: 903 } }, desc: 'El Galick Gun con el poder de la destrucción.' });
  K.ueRush = { type: 'melee', name: 'EMBESTIDA EGO', cost: 26, requireAnim: 'rush', desc: 'Se lanza envuelto en energía de destrucción.',
    timeline: [{ t: 0, anim: 'rush' }, { t: 0.1, fire: true }, { t: 0.22, fire: true }, { t: 0.34, fire: true }, { t: 0.6, end: true }], slide: { from: 0, to: 0.45, speed: 720 }, invuln: 0.5,
    attack: { damage: 15, hitbox: { ox: -30, w: 150 }, knockback: 300, stun: 0.5, hitstop: 0.05, shake: 4 } };
  K.ueFlash = Object.assign({}, K.finalFlash, { name: 'FINAL FLASH EGO', scale: 2.4, damage: 22, sprite: { ue: { start: 904, tile: 905, head: 906 } }, desc: 'El Final Flash más devastador de Vegeta.' });
  // ================================================================== PERSONAJES NUEVOS
  const proj = (name, set, head, o) => Object.assign({}, K.kiBlast, { name, orb: undefined, sprite: { [set]: { head } } }, o || {});
  const wave = (base, name, set, start, o) => Object.assign({}, K[base], { name, sprite: { [set]: { start, tile: start + 1, head: start + 2 } } }, o || {});
  // ---- BROLY
  K.brolyBlast = proj('KI SALVAJE', 'broly', 66, { damage: 20, desc: 'Una bola de Ki verde.' });
  K.brolyBlastL = proj('KI LEGENDARIO', 'broly_lssj', 48, { damage: 24, desc: 'Una bola de Ki legendaria.' });
  K.brolyMeteor = Object.assign({}, K.kiBarrage, { name: 'LLUVIA DE METEOROS', orb: undefined, sprite: { broly_lssj: { head: 49 } }, damage: 10, desc: 'Una lluvia de bolas de Ki verdes.' });
  K.eraserCannon = Object.assign({}, K.planetBurst, { name: 'CAÑÓN ERASER', cost: 40, damage: 36, scale: null, requireAnim: 'cannon', sprite: { broly: { head: 90 } }, timeline: [{ t: 0, anim: 'charge', sfx: 'kameCharge' }, { t: 0.55, anim: 'cannon', fire: true }, { t: 1.0, end: true }], desc: 'Una esfera verde que estalla al impactar.' });
  K.eraserCannonL = Object.assign({}, K.eraserCannon, { name: 'CAÑÓN ERASER', damage: 44, sprite: { broly_lssj: { head: 55 } } });
  K.brolyRush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA GIGANTE', damage: 16, desc: 'Arrolla al rival con todo su peso.' });
  K.brolyBarrier = { type: 'nova', name: 'BARRERA OMEGA', cost: 50, requireAnim: 'barrier', flash: '150,255,120', desc: 'Una barrera de energía verde que aparta y daña a todos.', timeline: [{ t: 0, anim: 'barrier', sfx: 'kameCharge' }, { t: 0.5, fire: true }, { t: 1.0, end: true }], invuln: 1.0,
    aoe: { damage: 60, radius: 260, depth: 130, knockback: 480, stun: 0.7, hitstop: 0.1, shake: 7 } };
  K.gigaRoar = { type: 'nova', name: 'RUGIDO GIGANTESCO', cost: 80, requireAnim: 'roar', flash: '190,255,140', desc: 'Ruge y estalla en una esfera de energía legendaria.', timeline: [{ t: 0, anim: 'roar', sfx: 'genkiCharge' }, { t: 1.2, fire: true }, { t: 1.6, end: true }], invuln: 1.6,
    aoe: { damage: 130, radius: 400, depth: 190, knockback: 560, stun: 0.9, hitstop: 0.16, shake: 9 } };
  // ---- PICCOLO
  K.piccoloBlast = orbOf('kiBlast', 'KI NAMEKIANO', { c: '220,110,255', core: '255,235,255', r: 15 }, { damage: 18, desc: 'Un disparo de Ki.' });
  K.piccoloArm = Object.assign({}, K.armStretch, { name: 'BRAZO ELÁSTICO', desc: 'Estira el brazo y golpea a lo lejos.' });
  K.piccoloWave = wave('kamehameha', 'ONDA EXPLOSIVA', 'piccolo', 71, { damage: 12, timeline: [{ t: 0, anim: 'beamCharge', sfx: 'kameCharge' }, { t: 0.7, anim: 'beamFire', fire: true }, { t: 1.9, end: true }], requireAnim: 'beamCharge', desc: 'Una onda de energía azul.' });
  K.makankosappo = Object.assign({}, K.kamehameha, { name: 'MAKANKOSAPPO', cost: 75, damage: 34, life: 0.7, growSpeed: 3000, maxLen: 1000, knockback: 320, scale: 3.5, depthTol: 30, requireAnim: 'cannonCharge',
    timeline: [{ t: 0, anim: 'cannonCharge', sfx: 'genkiCharge' }, { t: 1.6, anim: 'cannonFire', fire: true }, { t: 2.5, end: true }], sprite: { piccolo: { start: 109, tile: 110, head: 111 } }, desc: 'El Cañón Especial: un rayo en espiral que lo atraviesa todo.' });
  K.hellzone = { type: 'scatter', name: 'GRANADA INFERNAL', cost: 55, requireAnim: 'grenadeCharge', desc: 'Rodea al rival de bolas de Ki que estallan a la vez.',
    timeline: [{ t: 0, anim: 'grenadeCharge', sfx: 'kameCharge' }, { t: 0.7, fire: true }, { t: 1.6, end: true }],
    scatter: { set: 'piccolo', ball: [168], drop: [173], boom: [182], count: 8, every: 0.05, spread: 140, aoe: { damage: 15, radius: 90, depth: 60, knockback: 160, stun: 0.5, hitstop: 0.03, shake: 3 } } };
  // ---- BARDOCK
  K.bardockBlast = orbOf('kiBlast', 'KI DE BARDOCK', { c: '110,170,255', core: '240,248,255', r: 15 }, { damage: 18, desc: 'Un disparo de Ki azul.' });
  K.bardockBlastS = orbOf('kiBlast', 'KI SUPER SAIYAN', { c: '130,190,255', core: '255,255,255', r: 17 }, { damage: 22, desc: 'Una bola de Ki azul.' });
  K.riotJavelin = Object.assign({}, K.kameQuick, { name: 'RIOT JAVELIN', cost: 30, damage: 11, requireAnim: 'javFire', timeline: [{ t: 0, anim: 'blast' }, { t: 0.3, anim: 'javFire', fire: true }, { t: 1.2, end: true }], sprite: { bardock: { start: 53, tile: 54, head: 55 } }, desc: 'Una lanza de energía dorada.' });
  K.riotJavelinS = Object.assign({}, K.riotJavelin, { damage: 14, sprite: { bardock_ssj: { start: 74, tile: 75, head: 76 } } });
  K.spiritCannon = Object.assign({}, K.planetBurst, { name: 'CAÑÓN DEL ESPÍRITU FINAL', cost: 70, damage: 50, speed: 560, scale: null, requireAnim: 'spiritCharge', sprite: { bardock: { head: 77 } },
    timeline: [{ t: 0, anim: 'spiritCharge', sfx: 'genkiCharge' }, { t: 1.2, anim: 'spiritFire', fire: true }, { t: 1.7, end: true }], aoe: { damage: 75, radius: 260, depth: 130, knockback: 480, stun: 0.8, hitstop: 0.12, shake: 8 }, desc: 'Su última voluntad convertida en una esfera de energía.' });
  K.spiritCannonS = Object.assign({}, K.spiritCannon, { damage: 62, sprite: { bardock_ssj: { set: 'bardock', head: 77 } } });
  // ---- VEGITO
  K.vegitoBlast = proj('KI DE VEGITO', 'vegito', 111, { damage: 19 });
  K.vegitoWave = wave('kamehameha', 'KAMEHAMEHA', 'vegito', 904, { damage: 12, scale: 1.4 });
  K.vegitoFinal = wave('superKame', 'KAMEHAMEHA FINAL', 'vegito', 904, { damage: 18, scale: 2.6, desc: 'La técnica combinada de Goku y Vegeta.' });
  K.vegitoBlastS = orbOf('kiBlast', 'KI SUPER SAIYAN', { c: '255,205,60', core: '255,252,225', r: 16 }, { damage: 21 });
  K.vegitoComet = Object.assign({}, K.kiHoming, { name: 'COMETA DORADO', orb: undefined, sprite: { vegito_ssj: { head: 60 } } });
  K.vegitoWaveS = wave('kamehameha', 'KAMEHAMEHA', 'vegito_ssj', 904, { damage: 13, scale: 1.6 });
  K.vegitoFinalS = wave('superKame', 'KAMEHAMEHA FINAL', 'vegito_ssj', 961, { damage: 19, scale: 2.4 });
  K.vegitoBlast2 = proj('KI SUPER SAIYAN 2', 'vegito_ssj2', 97, { damage: 23 });
  K.vegitoComet2 = Object.assign({}, K.kiHoming, { name: 'COMETA DORADO', orb: undefined, sprite: { vegito_ssj2: { head: 102 } } });
  K.vegitoWave2 = wave('kamehameha', 'KAMEHAMEHA', 'vegito_ssj2', 904, { damage: 14, scale: 1.4 });
  K.vegitoFinal2 = wave('superKame', 'KAMEHAMEHA FINAL', 'vegito_ssj2', 904, { damage: 20, scale: 2.6 });
  K.vegitoBlastB = proj('KI BLUE', 'vegito_blue', 146, { damage: 25 });
  K.vegitoWaveB = wave('kamehameha', 'KAMEHAMEHA BLUE', 'vegito_blue', 904, { damage: 15, scale: 1.4 });
  K.vegitoFinalB = wave('superKame', 'KAMEHAMEHA FINAL BLUE', 'vegito_blue', 904, { damage: 22, scale: 2.8 });
  // ---- GOKU ULTRA EGO
  K.gueBlast = proj('KI EGO', 'goku_ue', 103, { damage: 24, scale: 1.4, desc: 'Una bola de Ki dorada cargada de destrucción.' });
  K.guePunch = Object.assign({}, K.kiBlast, { name: 'PUÑO DESTRUCTOR', cost: 22, damage: 30, speed: 900, range: 900, pierce: true, orb: undefined, requireAnim: 'punchCharge', scale: 1.0,
    timeline: [{ t: 0, anim: 'punchCharge' }, { t: 0.25, anim: 'punchFire', fire: true }, { t: 0.6, end: true }], sprite: { goku_ue: { head: 163 } }, desc: 'Un golpe que lanza una onda de destrucción que atraviesa.' });
  K.gueSphere = Object.assign({}, K.planetBurst, { name: 'ESFERA DE DESTRUCCIÓN', cost: 40, damage: 34, speed: 520, scale: 1.2, requireAnim: 'sphereCharge', sprite: { goku_ue: { head: 112 } },
    timeline: [{ t: 0, anim: 'sphereCharge', sfx: 'kameCharge' }, { t: 0.6, anim: 'sphereThrow', fire: true }, { t: 1.1, end: true }], desc: 'Una esfera de energía destructora que estalla al impactar.' });
  K.gueRush = Object.assign({}, K.ueRush, { name: 'EMBESTIDA EGO', desc: 'Se lanza envuelto en energía de destrucción golpeando varias veces.' });
  K.gueDestruction = Object.assign({}, K.planetBurst, { name: 'BOLA DE DESTRUCCIÓN', cost: 80, damage: 60, speed: 380, range: 1000, scale: 1.35, pierce: true, requireAnim: 'egoCharge', sprite: { goku_ue: { head: 156 } },
    boomFx: { set: 'goku_ue', frames: [155, 157, 158], fd: 0.1 }, timeline: [{ t: 0, anim: 'egoCharge', sfx: 'genkiCharge' }, { t: 1.2, anim: 'egoThrow', fire: true }, { t: 1.8, end: true }],
    aoe: { damage: 95, radius: 300, depth: 150, knockback: 540, stun: 0.9, hitstop: 0.15, shake: 9 }, desc: 'Concentra todo su Ki de destrucción en una esfera gigantesca.' });
  K.gueKame = wave('superKame', 'KAMEHAMEHA EGO', 'goku_ue', 901, { damage: 21, scale: 1.8, desc: 'El Kamehameha más destructivo de Goku.' });
  // ---- VEGITO ULTRA INSTINTO EGO
  K.vueBlast = orbOf('kiBlast', 'KI EGO', { c: '220,90,255', core: '255,240,255', r: 16 }, { damage: 26, desc: 'Orbe de Ki de destrucción.' });
  K.vueHoming = Object.assign({}, K.kiHoming, { name: 'LLUVIA EGO', damage: 28, requireAnim: 'homing', orb: undefined, sprite: { vegito_ue: { head: 78 } }, timeline: [{ t: 0, anim: 'homing' }, { t: 0.12, fire: true }, { t: 0.5, end: true }], desc: 'Esferas rosas que persiguen al rival.' });
  K.vueKame = wave('kamehameha', 'KAMEHAMEHA', 'vegito_ue', 901, { damage: 16, scale: 1.6, spawn: { tip: true, inset: -46 }, desc: 'Un Kamehameha con el poder del Ultra Instinto.' });
  K.vueFlurry = Object.assign({}, K.ueRush, { name: 'RÁFAGA INSTINTIVA', requireAnim: 'flurry', timeline: [{ t: 0, anim: 'flurry' }, { t: 0.08, fire: true }, { t: 0.18, fire: true }, { t: 0.28, fire: true }, { t: 0.38, fire: true }, { t: 0.62, end: true }], desc: 'Una lluvia de golpes imposibles de seguir.' });
  K.vueEgoKame = Object.assign(wave('superKame', 'KAMEHAMEHA FINAL EGO', 'vegito_ue', 904, { damage: 25, scale: 1.25, depthTol: 60, requireAnim: 'egoCharge',
    timeline: [{ t: 0, anim: 'egoCharge', sfx: 'kameCharge' }, { t: 1.1, anim: 'egoBall' }, { t: 1.4, anim: 'egoFire', fire: true }, { t: 3.0, end: true }], desc: 'El rayo definitivo de la fusión, cargado de destrucción.' }), { sprite: { vegito_ue: { start: 904, tile: 965, head: 906 } } });
  K.vueBurst = { type: 'nova', name: 'EXPLOSIÓN EGO', cost: 70, requireAnim: 'egoBurst', flash: '230,140,255', desc: 'Libera de golpe todo su poder en una onda de destrucción.',
    timeline: [{ t: 0, anim: 'egoBurst', sfx: 'genkiCharge' }, { t: 0.7, fire: true }, { t: 1.1, end: true }], invuln: 1.1,
    aoe: { damage: 110, radius: 340, depth: 180, knockback: 560, stun: 0.9, hitstop: 0.15, shake: 9 } };
  // ---- RADITZ (jefe)
  K.raditzBlast = proj('KI MORADO', 'raditz', 53, { damage: 16 });
  K.doubleSunday = wave('kamehameha', 'DOUBLE SUNDAY', 'raditz', 901, { damage: 11, scale: 3, timeline: [{ t: 0, anim: 'beamCharge', sfx: 'kameCharge' }, { t: 0.8, anim: 'beamFire', fire: true }, { t: 2.0, end: true }], requireAnim: 'beamCharge' });
  K.saturdayCrush = Object.assign({}, K.planetBurst, { name: 'SATURDAY CRUSH', cost: 60, scale: null, requireAnim: 'sphereRaise', sprite: { raditz: { head: 66 } }, timeline: [{ t: 0, anim: 'sphereRaise', sfx: 'kameCharge' }, { t: 0.9, anim: 'sphereThrow', fire: true }, { t: 1.4, end: true }] });
})();
