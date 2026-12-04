/* Técnicas de los luchadores importados de «Z Legends 3» (fangame de javier132006): Jiren y Freezer (forma final).
   Sus bolas y rayos son procedurales (orb) en todos los modos; la Death Ball usa la esfera de Black Freezer fuera del 1 VS 1. */
(function () {
  const K = DB.Skills;
  // ---------------- JIREN
  K.jirenFlick = Object.assign({}, K.deathBeam, { name: 'IMPACTO INVISIBLE', cost: 14, damage: 20, speed: 1300, scale: null, sprite: null, orb: { c: '255,90,60', core: '255,235,220', r: 8 }, requireAnim: 'blast', desc: 'Un golpe de aire tan rápido que no se ve.' });
  K.powerImpact = Object.assign({}, K.planetBurst, { name: 'IMPACTO DE PODER', cost: 35, damage: 34, scale: null, sprite: null, orb: { c: '255,110,50', core: '255,240,200', r: 26 }, requireAnim: 'impactCharge',
    timeline: [{ t: 0, anim: 'impactCharge', sfx: 'kameCharge' }, { t: 0.6, anim: 'impactFire', fire: true }, { t: 1.1, end: true }], desc: 'Concentra su fuerza en el puño y lanza una bola de energía ardiente.' });
  K.jirenRush = Object.assign({}, K.dashKick, { name: 'EMBESTIDA DE JIREN', desc: 'Se lanza contra el rival y lo machaca a golpes.' });
  K.magnetron = Object.assign({}, K.planetBurst, { name: 'MAGNETRÓN ARDIENTE', cost: 75, damage: 75, radius: 90, scale: null, sprite: null, orb: { c: '255,80,40', core: '255,240,200', r: 46 }, requireAnim: 'magnetronCharge',
    timeline: [{ t: 0, anim: 'magnetronCharge', sfx: 'genkiCharge' }, { t: 1.2, anim: 'impactFire', fire: true }, { t: 1.8, end: true }],
    aoe: { damage: 82, radius: 230, depth: 140, knockback: 500, stun: 0.9, hitstop: 0.12, shake: 9 }, desc: 'Envuelto en llamas, lanza una esfera gigante de energía que lo arrasa todo.' });
  K.jirenRoar = Object.assign({}, K.gigaRoar, { name: 'ESTALLIDO DEL ORGULLO', cost: 70, flash: '255,120,60', desc: 'Libera todo su poder en una explosión de llamas.' });
  // ---------------- FREEZER
  K.freezaBeam = Object.assign({}, K.deathBeam, { name: 'RAYO MORTAL', scale: null, sprite: null, orb: { c: '255,80,200', core: '255,235,250', r: 8 }, requireAnim: 'blast', desc: 'Un rayo fino que atraviesa al rival.' });
  K.freezaBarrage = Object.assign({}, K.kiBarrage, { name: 'RÁFAGA IMPERIAL', sprite: null, orb: { c: '255,90,210', core: '255,235,250', r: 11 }, desc: 'Una lluvia de rayos mortales.' });
  K.deathSaucer = Object.assign({}, K.kienzan, { name: 'KIENZAN MORTAL', sprite: null, orb: { c: '255,80,190', core: '255,230,250', r: 22 }, desc: 'El disco cortante de Freezer: atraviesa a todos en su línea.' });
  K.freezaBall = Object.assign({}, K.deathBall, { name: 'DEATH BALL', sprite: { freezer: { set: 'bfreezer', frame: 69 } }, desc: 'La esfera de la muerte capaz de destruir un planeta.' });
  // ---------------- TRUNKS DEL FUTURO
  K.trunksBlast = Object.assign({}, K.kiBlast, { name: 'KI DE TRUNKS', sprite: null, orb: { c: '120,190,255', core: '240,250,255', r: 14 }, desc: 'Un disparo de Ki.' });
  K.trunksGalick = Object.assign({}, K.galick, { name: 'GALICK GUN', sprite: null, proc: { c: '170,90,255', w: 26 }, desc: 'El Galick Gun que aprendió de su padre.' });
  K.trunksFlash = Object.assign({}, K.finalFlash, { name: 'FINAL FLASH', cost: 65, sprite: null, proc: { c: '255,225,90', w: 34 }, desc: 'Se transforma un instante y dispara un Final Flash.' });
  K.swordOfHope = { type: 'melee', name: 'ESPADA DE LA ESPERANZA', cost: 75, requireAnim: 'swordAura', desc: 'Reúne la energía de todos y atraviesa al rival con su espada.', invuln: 1.6,
    timeline: [{ t: 0, anim: 'swordAura', sfx: 'genkiCharge' }, { t: 0.9, anim: 'swordRush', fire: true }, { t: 1.02, fire: true }, { t: 1.14, fire: true }, { t: 1.26, fire: true }, { t: 1.6, end: true }],
    slide: { from: 0.9, to: 1.3, speed: 900 }, attack: { damage: 26, hitbox: { ox: -10, w: 150 }, knockback: 380, stun: 0.6, hitstop: 0.08, shake: 6 } };
})();
