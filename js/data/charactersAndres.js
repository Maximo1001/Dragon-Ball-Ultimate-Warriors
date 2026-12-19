'use strict';
/* LUCHADORES DE LAS HOJAS DE ANDRESZ2021 (DeviantArt / «Andrés gamen animations») y RAISSAN (Omega Shenron):
   VEGETA BLUE, GOKU SSJ4 (DAIMA), VEGETA SSJ3 (DAIMA), BROLY SSJ3 y OMEGA SHENRON. Cada uno es un luchador propio (no una forma de otro).
   Sprites troceados de sus hojas originales en assets/sprites/<set> (números = orden de recorte; ver docs/ARQUITECTURA.md).
   Las técnicas usan sus poses originales; los disparos y rayos se dibujan con el sistema de Ki del juego en el color de cada técnica,
   y los golpes que caen sobre el rival (rayo, hielo, pilares, dragón) usan los propios efectos dibujados en la hoja. */
(function () {
  const C = DB.Characters, K = DB.Skills;
  const DASH = { speed: 700, duration: 0.2, cooldown: 0.5, invuln: 0.22 };
  const AIR = { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 };
  const RUN = { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 };
  /** Animación: fotogramas, milisegundos por fotograma (o lista), bucle, fotograma del golpe. */
  const A = (frames, ms, loop, hit) => { const o = { frames, dur: Array.isArray(ms) ? ms : frames.map(() => ms || 90), loop: !!loop }; if (hit != null) o.hit = hit; return o; };
  /** Combo de 4 golpes: [daño, ancho, empuje, aturdimiento, derriba]. */
  const atk = (an, list) => list.map((a, i) => Object.assign({ anim: 'attack' + (i + 1), damage: a[0], hitFrame: an['attack' + (i + 1)].hit || 1, hitbox: { ox: 18, w: a[1] }, knockback: a[2], stun: a[3], lunge: 80 + i * 15, hitstop: 0.04 + i * 0.015, shake: 1.5 + i, kiGain: 2 }, a[4] ? { knockdown: true, hitstop: 0.1, shake: 5 } : {}));
  const COMBO = [[12, 98, 90, 0.26], [14, 100, 100, 0.28], [16, 104, 120, 0.3], [27, 122, 450, 0.6, true]];
  const orb = (name, c, r, anim, o) => Object.assign({}, K.kiBlast, { name, sprite: null, orb: { c, core: '255,250,240', r }, requireAnim: anim, timeline: [{ t: 0, anim }, { t: 0.12, fire: true }, { t: 0.45, end: true }] }, o || {});
  const barrage = (name, c, anim, o) => Object.assign({}, K.kiBarrage, { name, sprite: null, orb: { c, core: '255,250,240', r: 13 }, requireAnim: anim, timeline: K.kiBarrage.timeline.map((e, i) => i ? e : Object.assign({}, e, { anim })) }, o || {});
  const ball = (name, cost, c, r, ch, fi, o) => Object.assign({}, K.planetBurst, { name, cost, scale: null, sprite: null, orb: { c, core: '255,245,235', r }, requireAnim: ch,
    timeline: [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 0.7, anim: fi, fire: true }, { t: 1.2, end: true }] }, o || {});
  const beam = (base, name, cost, c, w, ch, fi, big, o) => Object.assign({}, K[base], { name, cost, sprite: null, proc: { c, w }, requireAnim: ch,
    timeline: big ? [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 1.3, anim: fi, fire: true }, { t: 2.9, end: true }] : [{ t: 0, anim: ch, sfx: 'kameCharge' }, { t: 0.8, anim: fi, fire: true }, { t: 2.0, end: true }] }, o || {});
  const giant = (name, glow, raise, thr, o) => Object.assign({}, K.bigBang, { name, cost: 80, kc: glow.match(/\w\w/g).map(h => parseInt(h, 16)).join(','), sprite: null, glow, particle: '#ffffff', requireAnim: raise, damage: 125, radius: 400, depth: 190, maxScale: 4.5,
    timeline: [{ t: 0, anim: raise, start: true }, { t: 2.0, anim: thr, fire: true }, { t: 2.6, end: true }] }, o || {});
  const nova = (name, cost, flash, anim, o) => Object.assign({}, K.gigaRoar, { name, cost, flash, requireAnim: anim, timeline: [{ t: 0, anim, sfx: 'genkiCharge' }, { t: 1.1, fire: true }, { t: 1.5, end: true }] }, o || {});
  const rush = (name, anim, o) => Object.assign({}, K.dashKick, { name, requireAnim: anim, timeline: K.dashKick.timeline.map((e, i) => i === 0 ? Object.assign({}, e, { anim }) : e) }, o || {});
  /** Golpe que cae sobre el rival con un efecto de la hoja (fx) y daño en área; pose = animación de lanzarlo. */
  const strike = (name, cost, pose, fx, aoe, o) => Object.assign({ type: 'strike', name, cost, requireAnim: pose, timeline: [{ t: 0, anim: pose, sfx: 'kameCharge' }, { t: 0.45, strike: 1 }, { t: 0.75, strike: 'last' }, { t: 1.15, end: true }],
    strike: { range: 760, fx, fd: 0.07, aoe: Object.assign({ damage: 16, radius: 120, depth: 90, knockback: 160, stun: 0.6, hitstop: 0.06, shake: 5, launch: 0 }, aoe), last: { damage: 26, knockback: 420, launch: 360 } } }, o || {});
  const fighter = (id, name, color, aura, desc, stats, set, an, skills, o) => {
    an.death = an.death || an.down; an.downLand = an.downLand || an.down; an.taunt = an.taunt || an.idle; an.hurt2 = an.hurt2 || an.hurt; an.airHurt = an.airHurt || an.hurt; an.blown = an.blown || an.airHurt; an.blownUp = an.blownUp || an.airHurt; an.wallHit = an.wallHit || an.hurt;
    an.transform = an.transform || Object.assign({}, an.charge, { loop: false });
    return Object.assign({ id, name, defaultForm: 'base', startKi: 60, ai: 'duelist', color, desc, stats, jump: 640, dash: DASH, attacks: atk(an, COMBO), airAttack: AIR, runAttack: RUN, skills,
      credit: 'Sprites: Andresz2021', forms: { base: { name, spriteSet: set, next: null, mods: {}, aura: { color: aura }, anims: an, skills } } }, o || {}); };

  // ======================= VEGETA BLUE
  { const an = { idle: A([13, 14, 15, 16], 140, true), walk: A([17, 18, 19, 20], 110, true), dash: A([23, 24], 80, true), jump: A([25, 26, 27], 90), fall: A([28, 29], 120),
      attack1: A([31, 32, 33], 70, false, 1), attack2: A([34, 35, 36], 70, false, 1), attack3: A([37, 39, 40], 75, false, 1), attack4: A([41, 42, 43], [80, 110, 120], false, 1),
      jumpAttack: A([44, 45, 46], 70, false, 1), runAttack: A([47, 48, 38], 80, false, 1), hurt: A([54], 120), hurt2: A([55], 120), airHurt: A([56], 120), down: A([60], 9999), guard: A([57], 9999),
      charge: A([50, 51], 90, true), powerup: A([52, 49], 120), taunt: A([114, 115], 220), blinkOut: A([22, 65], 70), blinkIn: A([65, 22], 70), blast: A([61, 62], [90, 220]), barr: A([66, 67, 68, 69, 70], 90),
      galCh: A([95, 96, 97, 98], [120, 120, 150, 150]), galFire: A([99, 100], 90, true), bbCh: A([83, 84, 85, 93], 150), bbFire: A([86, 87, 88, 94], 110),
      ffCh: A([110, 111, 104, 105], [140, 140, 200, 200]), ffFire: A([106, 107], 90, true), shine: A([77, 78, 79], [140, 160, 9999]) };
    K.vbBlast = orb('KI BLUE', '110,230,255', 15, 'blast'); K.vbBarr = barrage('RÁFAGA BLUE', '110,230,255', 'barr');
    K.vbGalick = beam('galick', 'GALICK GUN', 40, '200,110,255', 28, 'galCh', 'galFire', false, { desc: 'El rayo morado de Vegeta, a la potencia del Super Saiyan Blue.' });
    K.vbBigBang = ball('BIG BANG ATTACK', 45, '255,160,60', 34, 'bbCh', 'bbFire', { damage: 36, desc: 'Una esfera ardiente que estalla al impactar.' });
    K.vbFlash = beam('finalFlash', 'FINAL FLASH', 75, '255,240,120', 42, 'ffCh', 'ffFire', true, { damage: 20, desc: 'Su técnica definitiva: un haz amarillo que lo arrasa todo.' });
    K.vbShine = nova('ESTALLIDO FINAL', 80, '255,240,140', 'shine', { desc: 'Se envuelve en una esfera de energía dorada y la hace estallar.', timeline: [{ t: 0, anim: 'shine', sfx: 'genkiCharge' }, { t: 0.35, dome: [260, 0.9] }, { t: 0.75, dome: [330, 0.7] }, { t: 1.1, fire: true }, { t: 1.6, end: true }] });
    an.flyUp = A([26], 9999); an.flyDown = A([28], 9999); an.flyDash = A([24], 9999);
    C.vblue = fighter('vblue', 'VEGETA BLUE', '#2f8ad8', '110,220,255', 'El príncipe en Super Saiyan Blue: Galick Gun, Big Bang Attack y el Final Flash.',
      { maxHp: 225, maxKi: 120, speed: 240, strength: 1.15, defense: 1.0, kiRegen: 1.8, hurtW: 40, hurtH: 140 }, 'vblue_a', an,
      { skill: ['vbBlast'], skillAlt: ['vbBarr'], special: ['vbGalick'], specialAlt: ['vbBigBang'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vbFlash'], ultimateAlt: ['vbShine'] }); }

  // ======================= GOKU SSJ4 (DAIMA)
  { const an = { idle: A([75, 76, 77, 78], 140, true), walk: A([79, 80, 81, 82], 110, true), dash: A([90], 80, true), jump: A([91, 92, 93], 90), fall: A([94, 95], 120),
      attack1: A([99, 100, 101], 70, false, 1), attack2: A([102, 103, 104], 70, false, 1), attack3: A([105, 509, 106], 75, false, 0), attack4: A([111, 510, 112], [80, 110, 120], false, 1),
      jumpAttack: A([113, 114], 90, false, 0), runAttack: A([140, 141, 142], 80, false, 1), hurt: A([130], 120), airHurt: A([131], 120), down: A([143], 9999), guard: A([128], 9999),
      charge: A([155, 156], 90, true), powerup: A([154, 155], 120), taunt: A([264], 400), blinkOut: A([87, 88], 80), blinkIn: A([88, 87], 80), blast: A([161, 162, 163, 164], [80, 80, 90, 200]), barr: A([169, 170, 171], 110),
      kameCh: A([237, 238, 239, 240, 241], [140, 120, 120, 160, 260]), kameFire: A([242, 243, 244], [90, 90, 110], true), sph: A([205, 206, 207], [150, 150, 300]), sphFire: A([210, 211, 212], 110),
      x10Ch: A([251, 252, 253, 254, 255, 256, 255, 256], [90, 160, 160, 180, 200, 200, 200, 200]), x10Fire: A([258, 259, 260], 110, true),
      dfCh: A([193, 194, 195], [160, 160, 9999]), dfRush: A([196, 197, 198], [90, 90, 9999]), dfPunch: A([199, 200], [90, 9999]), dfUp: A([201], [9999]) };
    (DB.ZL3_ANIMS = DB.ZL3_ANIMS || {}).gssj4_d = { df_rise: { frames: [202], dur: [160] }, df_fly: { frames: [203, 204], dur: [110, 110] } };   // el dragón dorado, para Cine.js
    K.g4Blast = orb('KI ESMERALDA', '120,255,210', 15, 'blast'); K.g4Barr = barrage('RÁFAGA SSJ4', '120,255,210', 'barr');
    K.g4Kame = beam('kamehameha', 'KAMEHAMEHA', 40, '150,215,255', 28, 'kameCh', 'kameFire', false, { desc: 'El Kamehameha del Super Saiyan 4.' });
    K.g4Sphere = ball('ESFERA AZUL', 40, '170,220,255', 32, 'sph', 'sphFire', { damage: 32, desc: 'Lanza una esfera de energía azul que estalla.' });
    K.g4x10 = beam('finalFlash', 'KAMEHAMEHA X10', 80, '120,190,255', 46, 'x10Ch', 'x10Fire', true, { damage: 21, desc: 'El Kamehameha diez veces más potente: un torrente imparable.' });
    K.g4Dragon = { type: 'cine', name: 'PUÑO DEL DRAGÓN', cost: 80, damage: 150, requireAnim: 'dfPunch', flash: '255,230,120', kc: '255,230,120', invuln: 6,
      desc: 'Concentra todo su poder en el puño, se lanza contra el rival y lo atraviesa: un dragón dorado lo arrastra hacia el cielo.',
      cine: { reach: 220, steps: [{ a: 'dfCh', aura: true, d: 0.7 }, { a: 'dfRush', lunge: true, check: true, d: 0.4 }, { a: 'dfPunch', at: 75, hits: 3, dmg: 0.24, d: 0.55 },
        { a: 'dfUp', at: 70, fz: 170, hits: 4, dmg: 0.32, d: 1.25, fx: [[0.02, 'gssj4_d', 'df_rise', 'foe', 0, 30, 1.25, 0.45], [0.35, 'gssj4_d', 'df_fly', 'foe', -120, 90, 1.15, 0.8, 320, -80]] },
        { a: 'dfUp', at: 70, fz: 260, final: 0.25, fdmg: 0.44, boom: true, launch: 900, d: 0.6 }] } };
    an.flyUp = A([92], 9999); an.flyDown = A([94], 9999); an.flyDash = A([90], 9999);
    C.gssj4 = fighter('gssj4', 'GOKU SSJ4 (DAIMA)', '#c8302a', '255,90,70', 'Goku en el Super Saiyan 4 de Dragon Ball Daima: Kamehameha x10 y el Puño del Dragón.',
      { maxHp: 230, maxKi: 120, speed: 245, strength: 1.18, defense: 1.02, kiRegen: 1.8, hurtW: 40, hurtH: 142 }, 'gssj4_d', an,
      { skill: ['g4Blast'], skillAlt: ['g4Barr'], special: ['g4Kame'], specialAlt: ['g4Sphere'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['g4x10'], ultimateAlt: ['g4Dragon'] }); }

  // ======================= VEGETA SSJ3 (DAIMA)
  { const an = { idle: A([22, 23, 24, 25], 140, true), walk: A([26, 27, 28, 29], 110, true), dash: A([32], 80, true), jump: A([34, 35], 100), fall: A([36, 37], 120),
      attack1: A([38, 39, 31], 70, false, 1), attack2: A([40, 41, 42], 70, false, 1), attack3: A([45, 46, 47], 75, false, 2), attack4: A([48, 49, 50, 51], [70, 70, 110, 120], false, 2),
      jumpAttack: A([53, 54, 55], 80, false, 1), runAttack: A([62, 63], 90, false, 0), hurt: A([72], 120), hurt2: A([73], 120), airHurt: A([75], 120), down: A([78], 9999), guard: A([68], 9999),
      charge: A([94, 95], 90, true), powerup: A([92, 93], 120), taunt: A([164, 165], 240), blinkOut: A([97, 96], 80), blinkIn: A([96, 97], 80), blast: A([79, 80, 81, 82], [80, 80, 90, 200]), barr: A([86, 87, 88], 110),
      bbCh: A([121, 122, 124, 125], 150), bbFire: A([126], 300), vortex: A([99, 100, 101, 102, 103, 104], 90), galCh: A([145, 146, 147, 148], 150), galFire: A([149, 150], 100, true),
      ffCh: A([152, 153, 154, 155], 170), ffFire: A([157, 158], 110, true), sph: A([139], [9999]), sphT: A([140], [600]) };
    K.v3Blast = orb('KI SSJ3', '120,220,255', 15, 'blast'); K.v3Barr = barrage('RÁFAGA SSJ3', '120,230,255', 'barr');
    K.v3BigBang = ball('BIG BANG ATTACK', 45, '120,190,255', 36, 'bbCh', 'bbFire', { damage: 36, desc: 'Su Big Bang Attack, más potente que nunca en Super Saiyan 3.' });
    K.v3Vortex = ball('TORBELLINO AZUL', 30, '110,200,255', 22, 'vortex', 'vortex', { damage: 24, desc: 'Un remolino de energía que estalla al tocar.' });
    K.v3Galick = beam('galick', 'GALICK GUN', 40, '255,140,220', 28, 'galCh', 'galFire', false, { desc: 'El Galick Gun en Super Saiyan 3.' });
    K.v3Flash = beam('finalFlash', 'FINAL FLASH', 75, '210,255,140', 42, 'ffCh', 'ffFire', true, { damage: 20, desc: 'Su Final Flash, con toda la energía del Super Saiyan 3.' });
    K.v3Sphere = giant('IMPACTO FINAL', '#c8a0ff', 'sph', 'sphT', { ownSphere: { frames: [142, 143, 144], fps: 9, loop: 3 }, damage: 130, desc: 'Reúne sobre su cabeza una esfera violeta cargada de rayos y la lanza: estalla y lo arrasa todo.' });
    an.flyUp = A([35], 9999); an.flyDown = A([36], 9999); an.flyDash = A([32], 9999);
    C.vssj3 = fighter('vssj3', 'VEGETA SSJ3 (DAIMA)', '#e0b020', '255,225,90', 'Vegeta alcanza el Super Saiyan 3 en Dragon Ball Daima: Big Bang Attack, Galick Gun y Final Flash.',
      { maxHp: 225, maxKi: 120, speed: 240, strength: 1.16, defense: 1.0, kiRegen: 1.8, hurtW: 40, hurtH: 142 }, 'vssj3_d', an,
      { skill: ['v3Blast'], skillAlt: ['v3Barr'], special: ['v3BigBang'], specialAlt: ['v3Galick'], special2: ['teleport'], special2Alt: ['v3Vortex'], ultimate: ['v3Flash'], ultimateAlt: ['v3Sphere'] }); }

  // ======================= BROLY SSJ3
  { const an = { idle: A([24, 25, 26], 160, true), walk: A([28, 500, 501], 130, true), dash: A([30, 31], 90, true), jump: A([34, 35], 100), fall: A([39, 40], 120),
      attack1: A([41, 503, 504], 75, false, 1), attack2: A([42, 505, 43], 75, false, 1), attack3: A([44, 45, 46, 47], 75, false, 2), attack4: A([48, 49, 50], [90, 120, 140], false, 1),
      jumpAttack: A([58, 59, 60], 80, false, 1), runAttack: A([62, 63, 64, 65, 66], 70, false, 1), hurt: A([73], 120), hurt2: A([74], 120), airHurt: A([508], 120), down: A([75], 9999), guard: A([36], 9999),
      charge: A([78, 79], 90, true), powerup: A([76, 77], 130), taunt: A([167], 400), blinkOut: A([104, 105], 80), blinkIn: A([105, 104], 80), blast: A([83], [300]), barr: A([83, 137], 140),
      eraser: A([131, 132, 133, 134], 140), eraserFire: A([509], 300), meteor: A([104, 106, 107, 108], [120, 160, 160, 300]), gRaise: A([123, 124, 125], [300, 300, 9999]), gThrow: A([126], 400),
      obCh: A([143, 144], 200, true), obFire: A([144], 300) }; an.rush = A([30, 31], 70, true);
    K.bs3Blast = orb('KI LEGENDARIO', '140,255,210', 17, 'blast'); K.bs3Barr = barrage('RÁFAGA LEGENDARIA', '140,255,90', 'barr');
    K.bs3Eraser = ball('ERASER CANNON', 45, '140,255,90', 40, 'eraser', 'eraserFire', { damage: 38, desc: 'Su bola de energía verde que estalla con violencia.' });
    K.bs3Meteor = Object.assign({}, barrage('BLASTER METEOR', '160,255,90', 'meteor'), { cost: 34, homing: 160, desc: 'Una lluvia de bolas verdes que persiguen al rival.' });
    K.bs3Giga = giant('GIGANTIC METEOR', '#8aff6a', 'gRaise', 'gThrow', { ownSphere: { frames: [127, 128, 129], fps: 9, loop: 3 }, desc: 'Una esfera verde gigantesca que lo borra todo.' });
    K.bs3Blaster = beam('finalFlash', 'OMEGA BLASTER', 80, '140,255,90', 46, 'obCh', 'obFire', true, { damage: 21, desc: 'Un torrente de energía legendaria.' });
    an.flyUp = A([35], 9999); an.flyDown = A([39], 9999); an.flyDash = A([31], 9999);
    C.brolyssj3 = fighter('brolyssj3', 'BROLY SSJ3', '#8ad040', '150,255,90', 'El Saiyan Legendario más allá del límite: Eraser Cannon, Blaster Meteor y el Gigantic Meteor.',
      { maxHp: 255, maxKi: 120, speed: 215, strength: 1.22, defense: 1.1, kiRegen: 1.5, hurtW: 52, hurtH: 175 }, 'broly_ssj3', an,
      { skill: ['bs3Blast'], skillAlt: ['bs3Barr'], special: ['bs3Eraser'], specialAlt: ['bs3Meteor'], special2: ['teleport'], special2Alt: ['gigaCharge'], ultimate: ['bs3Giga'], ultimateAlt: ['bs3Blaster'] }); }

  // ======================= OMEGA SHENRON (sprites de Raissan)
  { const an = { idle: A([16, 17, 18, 19, 20, 19, 18, 17], 130, true), walk: A([16, 18, 20, 18], 140, true), dash: A([34, 35], 90, true), jump: A([30], 120), fall: A([31], 120),
      attack1: A([42, 43, 44], 75, false, 2), attack2: A([45, 46, 47], 75, false, 1), attack3: A([49, 50], 90, false, 1), attack4: A([57, 58, 59], [90, 120, 140], false, 1),
      jumpAttack: A([60, 61, 62, 63], 75, false, 2), runAttack: A([67, 68, 69], 85, false, 1), hurt: A([93], 120), hurt2: A([94], 120), airHurt: A([96], 120), down: A([99], 9999), guard: A([98], 9999),
      charge: A([105, 106, 107], 90, true), powerup: A([101, 102, 103, 104], 110), taunt: A([4, 5, 6, 7, 8, 9, 10, 11, 12], 120), blinkOut: A([32, 38, 39, 40, 41], 60), blinkIn: A([41, 40, 39, 38, 32], 60),
      blast: A([112, 113, 114], [80, 90, 200]), barr: A([126, 127, 128, 129], 100), thunder: A([140, 141, 147], [150, 150, 400]), ice: A([151, 152, 153], [150, 150, 400]), spikes: A([171, 172, 173, 174], 120),
mRaise: A([190, 191, 192, 193], [300, 300, 300, 9999]), mThrow: A([194, 195], 200), karma: A([132, 133, 134, 135, 136, 137, 136, 137], [150, 150, 150, 150, 160, 160, 160, 9999]) };
    an.taunt.loop = false;
    K.omBlast = orb('KI DEL DRAGÓN', '140,255,190', 16, 'blast'); K.omBarr = barrage('LLUVIA DE CHISPAS', '255,230,120', 'barr');
    K.omThunder = strike('TRUENO DEL DRAGÓN', 35, 'thunder', [117, 118, 119, 120, 121], { damage: 18 }, { flash: '255,230,120', desc: 'Hace caer un rayo sobre el rival.' });
    K.omIce = strike('ALIENTO GÉLIDO', 35, 'ice', [162, 163, 164, 159, 159], { damage: 16, stun: 1.0 }, { flash: '170,230,255', desc: 'Congela al rival dentro de un bloque de cristales de hielo.' });
    K.omSpikes = strike('PILARES OSCUROS', 30, 'spikes', [166, 167, 168, 169, 170], { damage: 15, launch: 250 }, { flash: '230,90,255', desc: 'Hace brotar pilares de energía oscura bajo los pies del rival.' });
    K.omMinus = giant('BOLA DE ENERGÍA NEGATIVA', '#ff6a6a', 'mRaise', 'mThrow', { ownSphere: { frames: [197, 198, 199, 200, 201], grow: 1.6, fps: 8, loop: 3 }, damage: 130, desc: 'Reúne la energía negativa de las siete esferas en una bola que lo arrasa todo.' });
    K.omKarma = nova('KARMA NEGATIVO', 80, '255,120,200', 'karma', { desc: 'Se encierra en una esfera de energía rosa y la hace estallar.' });
    an.flyUp = A([30], 9999); an.flyDown = A([31], 9999); an.flyDash = A([35], 9999);
    C.omega = fighter('omega', 'OMEGA SHENRON', '#e8eef8', '255,150,90', 'El dragón maligno más poderoso de Dragon Ball GT: rayos, hielo, pilares oscuros y la Bola de Energía Negativa.',
      { maxHp: 255, maxKi: 120, speed: 220, strength: 1.2, defense: 1.12, kiRegen: 1.6, hurtW: 50, hurtH: 175 }, 'omega_sh', an,
      { skill: ['omBlast'], skillAlt: ['omBarr'], special: ['omThunder'], specialAlt: ['omIce'], special2: ['teleport'], special2Alt: ['omSpikes'], ultimate: ['omMinus'], ultimateAlt: ['omKarma'] }, { credit: 'Sprites: Raissan', jump: 600 }); }

  for (const k in K) if (/^(vb|g4|v3|bs3|om)[A-Z0-9a-z]/.test(k)) { const q = K[k]; if (q.proc && !q.kc) q.kc = q.proc.c; if (q.orb && !q.kc) q.kc = q.orb.c; if (DB.equalizeSkill) DB.equalizeSkill(k); else q.id = k; }   // su propio id (no el de la técnica en que se basan: así llevan su color) y el mismo tope de daño que el resto
  for (const id of ['vblue', 'gssj4', 'vssj3', 'brolyssj3', 'omega']) if (!DB.PLAYABLE.includes(id)) DB.PLAYABLE.push(id);
})();
