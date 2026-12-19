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
  // ---------------- ayudantes para el resto de luchadores de Z Legends 3
  const beamK = (base, name, cost, c, w, ch, fi, big, o) => Object.assign({}, K[base], { name, cost, sprite: null, proc: { c, w }, requireAnim: ch,
    timeline: big ? [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 1.3, anim: fi, fire: true }, { t: 2.9, end: true }] : [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 0.8, anim: fi, fire: true }, { t: 2.0, end: true }] }, o || {});
  const orbK = (name, c, r, o) => Object.assign({}, K.kiBlast, { name, sprite: null, orb: { c, core: '255,250,240', r } }, o || {});
  const projK = (name, cost, c, r, ch, fi, o) => Object.assign({}, K.planetBurst, { name, cost, scale: null, sprite: null, orb: { c, core: '255,245,235', r }, requireAnim: ch,
    timeline: [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 0.6, anim: fi, fire: true }, { t: 1.1, end: true }] }, o || {});
  const rushK = (name, anim, o) => Object.assign({}, K.dashKick, { name, requireAnim: anim, timeline: K.dashKick.timeline.map((e, i) => i === 0 ? Object.assign({}, e, { anim }) : e) }, o || {});
  // ---------------- GOHAN SSJ2 · GOHAN DEL FUTURO
  K.gohan2Blast = orbK('KI DE GOHAN', '255,220,90', 14, { desc: 'Un disparo de Ki dorado.' });
  K.fatherSonKame = beamK('superKame', 'KAMEHAMEHA PADRE E HIJO', 75, '90,180,255', 40, 'fsCharge', 'fsFire', true, { desc: 'Con el espíritu de su padre a su lado, un Kamehameha imparable.' });
  K.gohanfBlast = orbK('KI DE GOHAN', '255,215,90', 14, { desc: 'Un disparo de Ki.' });
  K.superMasenko = beamK('kamehameha', 'SUPER MASENKO', 40, '255,220,80', 28, 'masenkoCharge', 'masenkoFire', false, { desc: 'La técnica que le enseñó Piccolo.' });
  K.gohanfKame = beamK('superKame', 'KAMEHAMEHA DEFINITIVO', 75, '90,170,255', 38, 'ultCharge', 'ultFire', true, { desc: 'Todo su poder en un último Kamehameha.' });
  // ---------------- GOGETA SSJ4
  K.gogeta4Blast = orbK('KI DE GOGETA', '120,200,255', 14, { desc: 'Un disparo de Ki.' });
  K.ubbKame = beamK('kamehameha', 'ULTRA BIG BANG KAMEHAMEHA', 45, '80,180,255', 30, 'ubbCharge', 'ubbFire', false, { desc: 'Un Kamehameha concentrado a bocajarro.' });
  K.ultimateImpact = rushK('IMPACTO DEFINITIVO', 'impactRush', { desc: 'Una ráfaga de golpes imposibles de seguir.' });
  K.x100Kame = beamK('superKame', 'BIG BANG KAMEHAMEHA X100', 80, '70,170,255', 44, 'x100Charge', 'x100Fire', true, { desc: 'El Kamehameha más poderoso de la fusión.' });
  // ---------------- JANEMBA
  K.janembaBlast = orbK('KI DIMENSIONAL', '220,90,255', 14, { desc: 'Un disparo de Ki maligno.' });
  K.savageSkewer = projK('ESTOCADA SALVAJE', 30, '200,80,255', 18, 'skewerCharge', 'skewerFire', { damage: 30, desc: 'Lanza un proyectil afilado desde el otro lado de la dimensión.' });
  K.rakshasaClaw = rushK('GARRA DE RAKSHASA', 'clawRush', { desc: 'Se lanza con su espada demoníaca.' });
  K.needleShower = Object.assign({}, K.kiBarrage, { name: 'LLUVIA DE AGUJAS DE LUZ', cost: 70, damage: 12, sprite: null, orb: { c: '140,255,120', core: '240,255,230', r: 12 }, requireAnim: 'needleCharge',
    timeline: [{ t: 0, anim: 'needleCharge', sfx: 'kameCharge' }, { t: 0.5, anim: 'needleFire', fire: true }, { t: 0.6, fire: true }, { t: 0.7, fire: true }, { t: 0.8, fire: true }, { t: 0.9, fire: true }, { t: 1.0, fire: true }, { t: 1.1, fire: true }, { t: 1.2, fire: true }, { t: 1.5, end: true }],
    desc: 'Una lluvia de agujas de luz que acribilla al rival.' });
  // ---------------- ZAMASU FUSIONADO
  K.zamasuBlast = orbK('KI DIVINO', '255,120,220', 14, { desc: 'Un disparo de Ki divino.' });
  K.divineWrath = projK('IRA DIVINA', 35, '255,170,60', 24, 'wrathCharge', 'wrathFire', { desc: 'Una estrella de luz que estalla con el castigo divino.' });
  K.wallOfLight = Object.assign({}, K.brolyBarrier, { name: 'MURO DE LUZ', cost: 40, flash: '255,200,240', desc: 'Una barrera de luz que aparta a todos.' });
  K.lightningAbs = beamK('superKame', 'RAYO DE LA ABSOLUCIÓN', 75, '255,120,220', 40, 'lightCharge', 'lightFire', true, { desc: 'Despliega sus alas de luz y dispara el castigo de un dios.' });
  // ---------------- NAPPA · GINYU · TEN SHIN HAN · BABY
  K.nappaBlast = orbK('KI DE NAPPA', '255,220,90', 15, { desc: 'Un disparo de Ki.' });
  K.giantStorm = Object.assign({}, K.gigaRoar, { name: 'GIANT STORM', cost: 45, flash: '255,230,120', desc: 'Estalla en una tormenta de energía a su alrededor.' });
  K.breakCannon = beamK('superKame', 'BREAK CANNON', 70, '255,210,90', 38, 'beamCharge', 'beamFire', true, { desc: 'Un cañonazo de energía devastador.' });
  K.ginyuBlast = orbK('KI DE GINYU', '190,110,255', 14, { desc: 'Un disparo de Ki.' });
  K.ginyuWave = beamK('kamehameha', 'ONDA DE ENERGÍA', 40, '190,100,255', 28, 'waveCharge', 'waveFire', false, { desc: 'Una potente onda de energía morada.' });
  K.bodyChange = beamK('superKame', 'BODY CHANGE', 70, '255,220,120', 34, 'bodyCharge', 'bodyFire', true, { desc: 'El rayo del cambio de cuerpo, a toda potencia.' });
  K.dodonpa = Object.assign({}, K.deathBeam, { name: 'DODONPA', cost: 16, damage: 22, scale: null, sprite: null, orb: { c: '255,220,90', core: '255,250,230', r: 8 }, requireAnim: 'blast', desc: 'Un rayo fino desde la punta del dedo.' });
  K.kikoho = beamK('kamehameha', 'KIKOHO', 40, '255,220,90', 30, 'triCharge', 'triFire', false, { desc: 'Las manos en triángulo: una onda que lo aplasta todo.' });
  K.volleyFist = rushK('PUÑO VOLEIBOL', 'volley', { desc: 'Salta y remata al rival contra el suelo.' });
  K.shinKikoho = beamK('superKame', 'SHIN KIKOHO', 75, '255,215,80', 44, 'triCharge', 'triFire', true, { desc: 'Todo su poder en un Kikoho definitivo.' });
  K.babyBlast = orbK('KI DE BABY', '255,200,90', 15, { desc: 'Un disparo de Ki.' });
  K.fullPowerWave = beamK('kamehameha', 'ONDA A MÁXIMA POTENCIA', 45, '255,210,80', 30, 'beamCharge', 'beamFire', false, { desc: 'Una onda de energía con todo el poder de los Saiyan.' });
  K.revengeBall = Object.assign({}, K.deathBall, { name: 'REVENGE DEATH BALL', cost: 80, sprite: { baby: { set: 'bfreezer', frame: 69 } }, desc: 'La esfera de la venganza de los Tsufur.' });
})();
/* Fuera del 1 VS 1, las técnicas compartidas usan los sprites del dueño original (Vegeta SSJ → los de Vegeta; Gohan SSJ2 → el Kamehameha de Goku). */
(function () {
  const K = DB.Skills, use = (id, set, from) => { const s = K[id] && K[id].sprite; if (!s) return; const src = s[from] || s[Object.keys(s)[0]]; s[set] = Object.assign({ set: src.set || from }, src); };
  for (const id of ['galick', 'bigBang', 'finalFlash']) use(id, 'vegeta_ssj', K[id] && K[id].sprite && K[id].sprite.vegeta ? 'vegeta' : 'vegeta_blue');
  use('kamehameha', 'gohan_ssj2', 'goku_base');
})();
/* ---------------- BROLY (SUPER): técnicas de su paquete de Z Legends 3 (Gigantic Fury, Gigantic Charge, Meteor Shower y Gigantic Impact). */
(function () {
  const K = DB.Skills;
  K.brolySBlast = Object.assign({}, K.kiBlast, { name: 'KI SALVAJE', damage: 21, sprite: null, orb: { c: '150,255,60', core: '240,255,220', r: 15 }, desc: 'Lanza de un puñetazo una bola de Ki verde.' });
  K.meteorShower = Object.assign({}, K.kiBarrage, { name: 'LLUVIA DE METEOROS', cost: 32, sprite: null, orb: { c: '150,255,60', core: '240,255,220', r: 15 }, homing: 160, desc: 'Una lluvia de bolas de Ki verde que persiguen al rival.' });
  K.gigaFury = { type: 'melee', name: 'FURIA GIGANTE', cost: 22, requireAnim: 'fury', desc: 'Avanza repartiendo golpes brutales que arrancan la roca del suelo.',
    timeline: [{ t: 0, anim: 'furyWind' }, { t: 0.18, anim: 'fury', fire: true }, { t: 0.36, fire: true }, { t: 0.56, fire: true }, { t: 0.9, end: true }], slide: { from: 0.18, to: 0.65, speed: 210 },
    attack: { damage: 16, hitbox: { ox: 10, w: 210 }, knockback: 280, stun: 0.5, hitstop: 0.07, shake: 4 } };
  K.gigaCharge = { type: 'melee', name: 'CARGA GIGANTE', cost: 24, requireAnim: 'rush', desc: 'Se lanza convertido en un cometa de energía verde.', invuln: 0.5,
    timeline: [{ t: 0, anim: 'rush' }, { t: 0.1, fire: true }, { t: 0.24, fire: true }, { t: 0.38, fire: true }, { t: 0.6, end: true }], slide: { from: 0, to: 0.5, speed: 900 },
    attack: { damage: 14, hitbox: { ox: -20, w: 170 }, knockback: 320, stun: 0.5, hitstop: 0.06, shake: 4 } };
  K.gigaImpact = Object.assign({}, K.gigaRoar, { name: 'IMPACTO GIGANTE', cost: 80, requireAnim: 'impactCharge', flash: '170,255,90', desc: 'Concentra su furia y estalla en una esfera de energía verde que lo arrasa todo.',
    timeline: [{ t: 0, anim: 'impactCharge', sfx: 'genkiCharge' }, { t: 1.0, anim: 'impact', fire: true }, { t: 1.5, end: true }] });
  K.brolyHeave = { type: 'melee', name: 'PALIZA SALVAJE', cost: 26, requireAnim: 'heave', desc: 'Una tormenta de manotazos y puñetazos sin control que termina con un salto aplastante.',
    timeline: [{ t: 0, anim: 'heave' }, { t: 0.1, fire: true }, { t: 0.3, fire: true }, { t: 0.52, fire: true }, { t: 0.72, fire: true }, { t: 0.95, fire: true, last: true }, { t: 1.15, end: true }], slide: { from: 0.05, to: 0.95, speed: 150 },
    attack: { damage: 13, hitbox: { ox: 10, w: 195 }, knockback: 110, stun: 0.55, hitstop: 0.06, shake: 4 }, lastAttack: { damage: 22, knockback: 520, knockdown: true, launch: 380, hitstop: 0.12, shake: 8 } };
  // ---- DEFINITIVOS CINEMÁTICOS con las animaciones originales de Z Legends 3 (Cine.js)
  K.brolyBreath = { type: 'cine', name: 'ALIENTO GIGANTE', cost: 80, damage: 160, requireAnim: 'u_beam', flash: '150,255,80', invuln: 6,
    desc: 'Se desata, embiste y, si atrapa al rival, lo barre con un rayo de Ki que escupe por la boca y lo lanza al cielo.',
    armorUp: true, cine: { reach: 210, miss: 'u_miss', steps: [{ a: 'u_up', aura: true, d: 0.6 }, { a: 'u_dash', lunge: true, check: true, d: 0.42 }, { a: 'u_surge', at: 95, hits: 2, dmg: 0.14 }, { a: 'u_beam', at: 330, hits: 8, dmg: 0.5, beam: true }, { a: 'u_fin', at: 330, final: 0.1, dmg: 0.32, beam: true, launch: 950 }] } };
  { const H = ['zfxb', 'gogetablue_ultimateataque_effects_Efeito8', 0.7];   // golpes: estallido azul del juego original
  K.ggMeteorExplosion = { type: 'cine', name: 'METEOR EXPLOSION', cost: 80, damage: 80, requireAnim: 'm_p7', flash: '120,210,255', invuln: 7,
    desc: 'Se lanza como un cometa; si lo atrapa, lo atraviesa una y otra vez, lo machaca a puñetazos y, con un gesto, lo hace estallar en una columna de energía.',
    cine: { reach: 200, steps: [{ a: 'm_up', aura: true }, { a: 'm_dash', check: true, d: 0.3 }, { a: 'm_z3', zip: 1, at: 55, hits: 1, dmg: 0.07, hfx: H }, { a: 'm_z4', zip: 1, at: 55, hits: 1, dmg: 0.07, hfx: H }, { a: 'm_z5', zip: 1, at: 55, hits: 1, dmg: 0.07, hfx: H },
      { a: 'm_z6', zip: 1, at: 55, hits: 2, dmg: 0.1, hfx: H }, { a: 'm_p7', at: 72, hits: 4, dmg: 0.2, hfx: H }, { a: 'm_p8', at: 80, hits: 1, dmg: 0.06 },
      { a: 'm_p9', at: 240, d: 0.75, fx: [[0.2, 'zfxb', 'gogetablue_ultimateataque_effects_DF_Efeito2', 'foe', 0, 60, 1.4], [0.5, 'zfxb', 'gogetablue_ultimateataque_effects_Efeito4', 'foe', 0, 10, 1.2]] },
      { a: 'm_p10', at: 240, d: 0.5, fx: [[0.05, 'zfxb', 'gogetablue_ultimateataque_effects_Efeito1', 'foe', 0, -50, 1], [0.45, 'zfxb', 'gogetablue_ultimateataque_effects_Efeito7', 'foe', 0, -30, 0.8]] },
      { a: 'm_fin', at: 260, d: 1.5, final: 0.12, fdmg: 0.43, beam: true, hfx: H, launch: 800, fx: [[0.02, 'zfxb', 'gogetablue_special2_effect2_sprite_Default', 'foe', 0, -120, 0.8], [0.1, 'zfxb', 'explosao_sprite_Explosao_GokuBlue_Ultimate', 'foe', 0, -60, 0.9]] }] } }; }
  K.uiDivineKame = { type: 'cine', name: 'KAMEHAMEHA DEL ULTRA INSTINTO', cost: 80, damage: 55, requireAnim: 'i_p5', flash: '200,230,255', invuln: 6,
    desc: 'Cruza como un cometa; si lo atrapa, lo atraviesa, lo lanza al aire con una onda y lo remata con un Kamehameha.',
    cine: { reach: 200, steps: [{ a: 'i_up', aura: true }, { a: 'i_p2', lunge: true, check: true }, { a: 'i_p3', zip: 1, at: 55, hits: 1, dmg: 0.1 }, { a: 'i_p4', zip: 1, at: 55, hits: 2, dmg: 0.14 },
      { a: 'i_p5', at: 110, hits: 1, ht: [0.24], dmg: 0.16, fz: 270 }, { a: 'i_p6', at: 380, fz: 270 }, { a: 'i_fin', at: 380, fz: 270, final: 0.2, dmg: 0.5, beam: true, boom: true, launch: 600 }] } };
  DB.ZKB_SKILL && Object.assign(DB.ZKB_SKILL, { brolySBlast: 'lime', meteorShower: 'lime' });
})();
