/* Luchadores y formas nuevas (sets importados con tools/import_slices.py y escalados con tools/normalize_sets.py):
   · Piccolo → PICCOLO NARANJA (piccolo_orange) · Broly → BROLY SSJ DIOS (broly_god, su forma final)
   · Goku Black → GOKU BLACK ROSÉ ULTRA INSTINTO (gblack_rui, su forma final)
   · CELL: Imperfecto (cell1) → Semiperfecto (cell2) → Perfecto (cell3) · ANDROIDES 16 (a16), 17 (a17) y 18 (a18). */
(function () {
  const C = DB.Characters, A = (frames, o) => Object.assign({ frames }, o), hold = (frames, o) => A(frames, Object.assign({ dur: [9999] }, o));
  const DASH = { speed: 700, duration: 0.2, cooldown: 0.5, invuln: 0.22 };
  const mk = (list, extra) => list.map((a, i) => Object.assign({ anim: 'attack' + (i + 1), damage: a[0], hitFrame: 1, hitbox: { ox: 18, w: a[1] }, knockback: a[2], stun: a[3], lunge: 80 + i * 15, hitstop: 0.04 + i * 0.015, shake: 1.5 + i, kiGain: 2 }, a[4] ? { knockdown: true, hitstop: 0.1, shake: 5, kiGain: 4 } : {}, extra));
  const AIR = { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 };
  const RUN = { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 };
  const ATK = mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]);

  // ------------------------------------------------------------ PICCOLO NARANJA (forma final de Piccolo)
  const piccoloOrange = {   // set piccolo_orange: 41/50 guardia · 33 salto largo · 20-27/42-45/51-56 golpes · 60 daño · 32/61 caído · 36-39 aura · 10-13 Makankosappo · 46-49 disparos · 69-71/66-68/2 transformación
    idle: A([41, 50], { fps: 3, loop: true }), walk: A([16, 17], { fps: 5, loop: true }), dash: hold([34]), jump: hold([16]), fall: hold([17]), jumpAttack: hold([43]), runAttack: hold([33]),
    attack1: A([20, 21], { dur: [60, 170] }), attack2: A([24, 26], { dur: [60, 180] }), attack3: A([42, 43], { dur: [80, 210] }), attack4: A([53, 45], { dur: [100, 280] }),
    hurt: A([60, 14], { dur: [110, 130] }), down: hold([32]), death: hold([32]), guard: hold([14]),
    charge: A([38, 39], { fps: 9, loop: true }), blast: A([52, 54], { dur: [90, 300] }),
    beamCharge: hold([52]), beamFire: hold([54]), cannonCharge: A([10, 11, 12, 13], { fps: 10, loop: true }), cannonFire: A([6, 7], { fps: 10, loop: true }), armWind: hold([54]), armStretch: A([45, 46, 47], { dur: [70, 110, 260] }),
    grenadeCharge: A([36, 37, 36, 37], { dur: [150, 150, 150, 9999] }),
    blinkOut: A([29, 30], { dur: [50, 60] }), blinkIn: A([30, 29, 41], { dur: [50, 50, 80] }), taunt: hold([3]),
    transformIn: A([69, 70, 71, 66, 67, 68, 2, 38, 39, 64], { dur: [200, 160, 160, 120, 120, 140, 260, 160, 200, 420] })
  };
  C.piccolo.forms.base.next = 'orange';
  C.piccolo.forms.orange = { name: 'PICCOLO NARANJA', spriteSet: 'piccolo_orange', next: null, cost: 35, kiDrain: 2.4, aura: { color: '255,150,60' }, sequence: { flashFrame: 5 },
    skills: { skill: ['orangeBlast'], skillAlt: ['piccoloArm'], special: ['orangeWave'], special2: ['teleport'], special2Alt: ['hellzone'], ultimate: ['orangeCannon'] },
    mods: { strength: 1.8, speed: 1.15, defense: 1.5, kiRegen: 1.8 }, anims: piccoloOrange };
  C.piccolo.desc = 'El guerrero namekiano: táctico, con brazos elásticos y el Makankosappo. Su forma final es PICCOLO NARANJA.';

  // ------------------------------------------------------------ BROLY SSJ DIOS (forma final de Broly)
  const brolyGod = {   // set broly_god: 14 guardia · 17 flotando · 15 embestida · 6-7/11-12 golpes · 2-3/18/20 aura · 13 disparo · 32 caído (generado) · 4-5 estelas
    idle: A([14], { loop: true }), walk: A([14, 11], { fps: 4, loop: true }), dash: hold([15]), jump: hold([33]), fall: hold([17]), jumpAttack: hold([6]), runAttack: hold([15]),
    attack1: A([11, 12], { dur: [70, 180] }), attack2: A([14, 6], { dur: [70, 190] }), attack3: A([11, 7], { dur: [100, 230] }), attack4: A([15, 6], { dur: [120, 300] }),
    hurt: A([17, 16], { dur: [110, 130] }), down: hold([32]), death: hold([32]), guard: hold([11]),
    charge: A([2, 3], { fps: 8, loop: true }), blast: A([13, 12], { dur: [100, 300] }), cannon: A([11, 13], { dur: [150, 320] }), roar: A([2, 3, 2], { dur: [400, 500, 700] }), sphereRaise: A([11, 2, 3], { dur: [300, 400, 9999] }), sphereThrow: hold([13]),
    blinkOut: A([4, 5], { dur: [60, 70] }), blinkIn: A([5, 14], { dur: [60, 80] }), taunt: hold([14]),
    transformIn: A([20, 2, 3, 2, 3, 14], { dur: [380, 180, 180, 180, 260, 420] })
  };
  C.broly.forms.lssj.next = 'god';
  C.broly.forms.god = { name: 'BROLY SSJ DIOS', spriteSet: 'broly_god', next: null, cost: 45, kiDrain: 3.0, aura: { color: '255,80,130' }, sequence: { flashFrame: 2 },
    skills: { skill: ['godBrolyBlast'], skillAlt: ['brolyMeteor'], special: ['godEraser'], special2: ['teleport'], special2Alt: ['brolyRush'], ultimate: ['godMeteor'], ultimateAlt: ['godRoar'] },
    mods: { strength: 2.2, speed: 1.25, defense: 1.7, kiRegen: 2.0 }, anims: brolyGod };
  C.broly.desc = 'El Saiyan Legendario: Super Saiyan Legendario y, como forma final, BROLY SSJ DIOS.';

  // ------------------------------------------------------------ GOKU BLACK ROSÉ ULTRA INSTINTO (forma final de Goku Black)
  const blackRUI = {   // set gblack_rui: 125/127 guardia · 86-87/121-122 andar · 118 dash · 13-14/88-104 golpes · 76-78 daño · 107 bloqueo · 130-131 aura · 21-43 guadaña · 113-114 estelas · 134-143 transformación
    idle: A([125, 127], { fps: 3, loop: true }), walk: A([86, 87, 121, 122], { fps: 8, loop: true }), dash: A([118, 48], { fps: 10, loop: true }), jump: hold([109]), fall: hold([91]), jumpAttack: A([93, 94], { dur: [80, 260] }), runAttack: A([90, 97], { dur: [90, 260] }),
    attack1: A([99, 100], { dur: [60, 170] }), attack2: A([102, 103], { dur: [60, 180] }), attack3: A([88, 89], { dur: [90, 210] }), attack4: A([95, 96, 104], { dur: [70, 90, 280] }),
    hurt: A([76, 78], { dur: [110, 130] }), hurt2: hold([78]), airHurt: hold([78]), blown: hold([80]), blownUp: hold([80]), down: hold([77]), death: hold([77]), guard: hold([107]),
    charge: A([130, 131], { fps: 9, loop: true }), blast: A([54, 58], { dur: [100, 300] }), beamCharge: A([105, 106], { fps: 8, loop: true }), beamFire: hold([47]),
    scytheWind: hold([38]), scytheSlash: A([31, 32, 33, 34], { dur: [90, 100, 110, 240] }), scytheThrust: A([39, 40, 41], { dur: [70, 70, 260] }), scytheSpin: A([30, 35, 36, 37], { dur: [90, 90, 120, 260] }),
    sphereRaise: hold([27]), sphereThrow: hold([54]),
    blinkOut: A([113, 114], { dur: [50, 60] }), blinkIn: A([114, 115], { dur: [60, 80] }), taunt: hold([129]),
    transformIn: A([142, 143, 141, 140, 134, 135, 137, 138, 139, 130, 131, 132, 125], { dur: [240, 200, 200, 180, 110, 110, 120, 130, 150, 160, 160, 220, 380] })
  };
  C.gokublack.forms.rose.next = 'rui';
  C.gokublack.forms.rui = { name: 'GOKU BLACK ROSÉ ULTRA INSTINTO', spriteSet: 'gblack_rui', next: null, cost: 45, kiDrain: 3.4, aura: { color: '255,140,210' }, sequence: { flashFrame: 4 },
    skills: { skill: ['ruiBolt'], skillAlt: ['roseSphere'], special: ['ruiKame'], specialAlt: ['roseThrust'], special2: ['teleport'], special2Alt: ['scytheSpin'], ultimate: ['roseDivine'] },
    mods: { strength: 2.15, speed: 1.4, defense: 1.5, kiRegen: 1.8 }, anims: blackRUI };
  C.gokublack.desc = 'Guadaña de Ki y teletransporte. Se transforma en Super Saiyan, Rosé y, como forma final, ROSÉ ULTRA INSTINTO.';

  // ------------------------------------------------------------ CELL (3 formas)
  const cell1 = {   // set cell1: 1-2 quieto · 6 embestida · 5/8-15 golpes · 22/26 daño · 25 caído · 28-30 aura · 41-44 Kamehameha · 31/45 disparo · 51/63-64 estelas
    idle: A([1, 2], { fps: 3, loop: true }), walk: A([3, 18], { fps: 5, loop: true }), dash: hold([6]), jump: hold([16]), fall: hold([16]), jumpAttack: hold([15]), runAttack: hold([10]),
    attack1: A([5, 9], { dur: [60, 170] }), attack2: A([8, 11], { dur: [60, 180] }), attack3: A([14, 15], { dur: [80, 210] }), attack4: A([10, 12], { dur: [100, 280] }),
    hurt: A([22, 26], { dur: [110, 130] }), down: hold([65]), death: hold([65]), guard: hold([40]),
    charge: A([28, 29, 30], { fps: 9, loop: true }), blast: A([31, 45], { dur: [90, 300] }), barrier: A([28, 29, 30], { fps: 10, loop: true }),
    kameCharge: A([41, 42], { fps: 6, loop: true }), kameBall: hold([43]), kameFire: hold([44]),
    blinkOut: A([51, 4], { dur: [60, 70] }), blinkIn: A([4, 1], { dur: [60, 80] }), taunt: hold([59])
  };
  const cell2 = {   // set cell2: 1-2 quieto · 4 embestida · 9-30 golpes · 32-33 daño · 34 caído · 36-38 aura · 39-40 disparo · 44-45 Kamehameha · 69 hinchado · 85-88 transformación
    idle: A([1, 2], { fps: 3, loop: true }), walk: A([3, 6], { fps: 5, loop: true }), dash: hold([4]), jump: hold([5]), fall: hold([17]), jumpAttack: hold([17]), runAttack: hold([24]),
    attack1: A([9, 10], { dur: [60, 170] }), attack2: A([28, 29], { dur: [60, 180] }), attack3: A([12, 13], { dur: [80, 210] }), attack4: A([14, 18], { dur: [100, 280] }),
    hurt: A([32, 33], { dur: [110, 130] }), down: hold([34]), death: hold([34]), guard: hold([31]),
    charge: A([36, 37, 38], { fps: 9, loop: true }), blast: A([39, 40], { dur: [90, 300] }), barrier: A([75, 69], { dur: [500, 9999] }),
    kameCharge: A([43, 44], { fps: 6, loop: true }), kameBall: hold([44]), kameFire: hold([45]),
    blinkOut: A([8, 7], { dur: [60, 70] }), blinkIn: A([7, 1], { dur: [60, 80] }), taunt: hold([62]),
    transformIn: A([85, 86, 85, 35, 36, 37, 88, 1], { dur: [140, 140, 140, 260, 200, 200, 260, 420] })
  };
  const cell3 = {   // set cell3: 1-3 quieto · 7 embestida · 10-27 golpes · 28/30 daño · 31 caído · 37-39 aura · 41-43/54 Kamehameha · 34 rayo con el dedo · 60 burla
    idle: A([1, 2, 3, 2], { fps: 4, loop: true }), walk: A([6, 12], { fps: 5, loop: true }), dash: hold([7]), jump: hold([19]), fall: hold([19]), jumpAttack: hold([17]), runAttack: hold([7]),
    attack1: A([10, 11], { dur: [60, 170] }), attack2: A([27, 14], { dur: [60, 180] }), attack3: A([16, 18], { dur: [80, 210] }), attack4: A([20, 22], { dur: [100, 280] }),
    hurt: A([28, 30], { dur: [110, 130] }), down: hold([31]), death: hold([31]), guard: hold([4]),
    charge: A([37, 38, 39], { fps: 9, loop: true }), blast: A([45, 34], { dur: [90, 300] }), barrier: A([37, 38, 39], { fps: 10, loop: true }),
    kameCharge: A([41, 42], { fps: 6, loop: true }), kameBall: hold([43]), kameFire: hold([45]),
    blinkOut: A([9, 8], { dur: [60, 70] }), blinkIn: A([8, 1], { dur: [60, 80] }), taunt: hold([60]),
    transformIn: A([59, 5, 37, 38, 39, 60, 1], { dur: [200, 200, 220, 220, 220, 380, 420] })
  };
  C.cell = {
    id: 'cell', name: 'CELL', defaultForm: 'imperfect', startKi: 55, color: '#7ac94a',
    desc: 'El androide definitivo del Dr. Gero: Imperfecto, Semiperfecto y PERFECTO. Kamehameha, rayo mortal y regeneración.',
    stats: { maxHp: 240, maxKi: 120, speed: 225, strength: 1.15, defense: 1.1, kiRegen: 1.7, hurtW: 44, hurtH: 158 }, jump: 640, dash: DASH,
    attacks: ATK, airAttack: AIR, runAttack: RUN,
    skills: { skill: ['cellBlast'], special: ['cellKame'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['cellBarrier'] },
    forms: {
      imperfect: { name: 'CELL IMPERFECTO', spriteSet: 'cell1', next: 'semi', mods: {}, aura: { color: '150,230,110' }, anims: cell1 },
      semi: { name: 'CELL SEMIPERFECTO', spriteSet: 'cell2', next: 'perfect', cost: 30, kiDrain: 2.0, aura: { color: '170,240,120' }, sequence: { flashFrame: 3 },
        skills: { skill: ['cellBlast'], special: ['cellKame'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['cellNova'] },
        mods: { strength: 1.4, speed: 1.1, defense: 1.25, kiRegen: 1.6 }, anims: cell2 },
      perfect: { name: 'CELL PERFECTO', spriteSet: 'cell3', next: null, cost: 40, kiDrain: 2.6, aura: { color: '255,220,90' }, sequence: { flashFrame: 2 },
        skills: { skill: ['cellDeath'], skillAlt: ['cellBlast'], special: ['perfectKame'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['solarKame'] },
        mods: { strength: 1.85, speed: 1.25, defense: 1.5, kiRegen: 1.9 }, anims: cell3 }
    }
  };

  // ------------------------------------------------------------ ANDROIDES
  const a16 = {   // set a16: 1-3 quieto · 8 carrera · 14-23 golpes · 33/35 daño · 37 caído · 39 aura · 43/60-61 cañones
    idle: A([1, 2, 3, 2], { fps: 4, loop: true }), walk: A([4, 1], { fps: 4, loop: true }), dash: hold([8]), jump: hold([10]), fall: hold([9]), jumpAttack: hold([20]), runAttack: hold([12]),
    attack1: A([14, 15], { dur: [70, 180] }), attack2: A([18, 21], { dur: [70, 190] }), attack3: A([19, 20], { dur: [90, 220] }), attack4: A([22, 23], { dur: [110, 300] }),
    hurt: A([33, 35], { dur: [110, 130] }), down: hold([37]), death: hold([37]), guard: hold([31]),
    charge: A([36, 48], { fps: 7, loop: true }), blast: A([43, 44], { dur: [90, 300] }), beamCharge: hold([61]), beamFire: hold([60]),
    blinkOut: A([39, 13], { dur: [60, 70] }), blinkIn: A([13, 16], { dur: [60, 80] }), taunt: hold([52])
  };
  const a17 = {   // set a17: 1-2 quieto · 4-5 carrera · 7-27 golpes · 21-24 daño · 25 caído · 19 bloqueo · 34-41 barrera
    idle: A([1, 2], { fps: 3, loop: true }), walk: A([4, 1], { fps: 5, loop: true }), dash: hold([5]), jump: hold([11]), fall: hold([12]), jumpAttack: hold([23]), runAttack: hold([5]),
    attack1: A([7, 8], { dur: [60, 170] }), attack2: A([26, 27], { dur: [60, 180] }), attack3: A([9, 10], { dur: [80, 210] }), attack4: A([12, 23], { dur: [100, 280] }),
    hurt: A([21, 22], { dur: [110, 130] }), down: hold([25]), death: hold([25]), guard: hold([19]),
    charge: A([35, 36, 37, 38], { fps: 10, loop: true }), blast: A([20, 18], { dur: [90, 300] }), beamCharge: hold([34]), beamFire: hold([18]),
    barrier: A([34, 39, 40, 41], { dur: [150, 120, 120, 9999] }),
    blinkOut: A([14, 15], { dur: [60, 70] }), blinkIn: A([15, 17], { dur: [60, 80] }), taunt: hold([17])
  };
  const a18 = {   // set a18: 1/3 quieto · 7/12 carrera · 10-27 golpes · 5/32 daño · 36 caído · 4 bloqueo · 41-43 disparos · 46-47 disco
    idle: A([3, 31], { fps: 3, loop: true }), walk: A([19, 3], { fps: 5, loop: true }), dash: hold([7]), jump: hold([33]), fall: hold([6]), jumpAttack: hold([22]), runAttack: hold([23]),
    attack1: A([10, 11], { dur: [60, 170] }), attack2: A([13, 44], { dur: [60, 180] }), attack3: A([17, 18], { dur: [80, 210] }), attack4: A([20, 21], { dur: [100, 280] }),
    hurt: A([5, 32], { dur: [110, 130] }), down: hold([36]), death: hold([36]), guard: hold([4]),
    charge: A([35, 37], { fps: 6, loop: true }), blast: A([42, 43], { dur: [90, 300] }), beamCharge: hold([41]), beamFire: hold([39]),
    kienzanRaise: hold([41]), kienzanThrow: hold([43]),
    blinkOut: A([9, 8], { dur: [60, 70] }), blinkIn: A([9, 1], { dur: [60, 80] }), taunt: hold([2])
  };
  const android = (id, name, color, desc, stats, skills, set, anims, aura) => ({ id, name, defaultForm: 'base', startKi: 60, color, desc, stats, jump: 640, dash: DASH, attacks: ATK, airAttack: AIR, runAttack: RUN, skills,
    forms: { base: { name, spriteSet: set, next: null, mods: {}, aura: { color: aura }, anims } } });
  C.a16 = android('a16', 'ANDROIDE 16', '#5fb84a', 'Un gigante pacífico con cañones en los brazos: lento pero durísimo. Hell\'s Flash y Puño Cohete.',
    { maxHp: 270, maxKi: 120, speed: 205, strength: 1.25, defense: 1.35, kiRegen: 1.5, hurtW: 48, hurtH: 170 },
    { skill: ['a16Blast'], special: ['hellFlash'], special2: ['rocketPunch'], ultimate: ['hellFlashMax'] }, 'a16', a16, '255,200,90');
  C.a17 = android('a17', 'ANDROIDE 17', '#3a6ad0', 'Rápido y con Ki infinito: ondas de energía y su barrera azul impenetrable.',
    { maxHp: 225, maxKi: 140, speed: 240, strength: 1.1, defense: 1.1, kiRegen: 2.2, hurtW: 44, hurtH: 150 },
    { skill: ['a17Blast'], special: ['a17Wave'], special2: ['teleport'], special2Alt: ['a17Rush'], ultimate: ['a17Barrier'] }, 'a17', a17, '120,210,255');
  C.a18 = android('a18', 'ANDROIDE 18', '#e0b040', 'Ágil y letal con las piernas: Kienzan, patadas veloces y el Power Blitz.',
    { maxHp: 215, maxKi: 140, speed: 245, strength: 1.08, defense: 1.0, kiRegen: 2.2, hurtW: 42, hurtH: 140 },
    { skill: ['a18Blast'], special: ['a18Disc'], special2: ['teleport'], special2Alt: ['a18Rush'], ultimate: ['powerBlitz'] }, 'a18', a18, '255,210,120');


  // ------------------------------------------------------------ GOKU SUPER SAIYAN 3 (entre el Super Saiyan y el SSJ Dios)
  const gokuSSJ3 = {   // set goku_ssj3: 1-3 quieto · 4/48 andar · 13-35 golpes · 41/19 daño · 44 caído · 45-47 aura · 61/55 disparo · 69-72 Kamehameha · 62/64 rayo · 67 dragón
    idle: A([1, 2], { fps: 3, loop: true }), walk: A([4, 48], { fps: 6, loop: true }), dash: hold([7]), jump: hold([9]), fall: hold([12]), jumpAttack: hold([35]), runAttack: hold([27]),
    attack1: A([13, 15], { dur: [60, 170] }), attack2: A([28, 30], { dur: [60, 180] }), attack3: A([17, 32], { dur: [90, 220] }), attack4: A([33, 34], { dur: [100, 280] }),
    hurt: A([41, 19], { dur: [110, 130] }), down: hold([44]), death: hold([44]), guard: hold([16]),
    charge: A([45, 46, 47, 46], { fps: 10, loop: true }), blast: A([61, 55], { dur: [90, 320] }),
    kameCharge: A([69, 71], { fps: 6, loop: true }), kameBall: hold([71]), kameFire: hold([72]),
    dragonCharge: A([45, 46, 47], { fps: 12, loop: true }), dragonFire: A([33, 34], { dur: [90, 9999] }),
    blinkOut: A([5, 6, 7, 8], { set: 'goku_base', dur: [55] }), blinkIn: A([8, 7, 6, 5], { set: 'goku_base', dur: [55] }), taunt: A([3, 1], { fps: 2, loop: true }),
    // SSJ -> SSJ3: grito, el aura dorada estalla y el pelo crece (set goku_ssj3)
    transformIn: A([1, 45, 46, 47, 46, 47, 45, 46, 47, 3], { dur: [220, 150, 150, 150, 130, 130, 120, 120, 200, 420] }),
    // SSJ3 -> SSJ DIOS (misma secuencia que tenía el Super Saiyan)
    transform: C.goku.forms.ssj1.anims.transform
  };
  C.goku.forms.ssj1.next = 'ssj3';
  C.goku.forms.ssj3 = { name: 'GOKU SUPER SAIYAN 3', spriteSet: 'goku_ssj3', next: 'god', cost: 35, kiDrain: 3.2, aura: { color: '255,215,60' }, sequence: { flashFrame: 3 },
    skills: { skill: ['ssj3Blast'], skillAlt: ['ssj3Barrage'], special: ['ssj3Kame'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['dragonFist'], ultimateAlt: ['ssj3SuperKame'] },
    mods: { strength: 1.85, speed: 1.2, defense: 1.3, kiRegen: 1.6 }, anims: gokuSSJ3 };

  // ------------------------------------------------------------ VEGETA SUPER SAIYAN DIOS (primera transformación, antes del Blue)
  const vegetaGod = {   // set vegeta_god: 1-2 quieto · 3/5 andar · 10-20 golpes · 28-29 daño · 33 caído · 7-9 aura de llamas · 42-43 estallido · 45-46 disparo · 35-41 rayos · 50-51 Big Bang
    idle: A([1, 2], { fps: 3, loop: true }), walk: A([5, 3], { fps: 6, loop: true }), dash: hold([6]), jump: hold([12]), fall: hold([21]), jumpAttack: hold([18]), runAttack: hold([25]),
    attack1: A([10, 11], { dur: [60, 170] }), attack2: A([13, 17], { dur: [60, 180] }), attack3: A([16, 19], { dur: [90, 210] }), attack4: A([18, 20], { dur: [100, 280] }),
    hurt: A([28, 29], { dur: [110, 130] }), down: hold([33]), death: hold([33]), guard: hold([31]),
    charge: A([7, 8, 9, 8], { fps: 10, loop: true }), blast: A([45, 46], { dur: [90, 320] }),
    galickCharge: hold([39]), galickFire: hold([36]), ffCharge: A([42, 43], { fps: 10, loop: true }), ffFire: hold([41]),
    bangCharge: hold([50]), bangFire: hold([51]), bladeWind: hold([16]), bladeStrike: hold([19]),
    blinkOut: A([6, 1], { dur: [60, 70] }), blinkIn: A([1, 2], { dur: [60, 80] }), taunt: hold([1]),
    // Base -> SSJ DIOS: llamas rojas que crecen alrededor de Vegeta
    transformIn: A([1, 7, 8, 9, 8, 9, 42, 43, 1], { dur: [200, 160, 160, 160, 140, 160, 140, 160, 420] }),
    // SSJ Dios -> Blue (la secuencia que tenía la forma base)
    transform: C.vegeta.forms.base.anims.transform
  };
  C.vegeta.forms.base.next = 'god';
  C.vegeta.forms.god = { name: 'VEGETA SSJ DIOS', spriteSet: 'vegeta_god', next: 'blue', cost: 25, kiDrain: 2.6, aura: { color: '255,80,90' }, sequence: { flashFrame: 3 },
    skills: { skill: ['vgodBlast'], skillAlt: ['kiBarrage'], special: ['vgodGalick'], special2: ['bladeStrike'], special2Alt: ['dashKick'], ultimate: ['vgodBigBang'], ultimateAlt: ['vgodFlash'] },
    mods: { strength: 1.6, speed: 1.2, defense: 1.25, kiRegen: 2.0 }, anims: vegetaGod };
  C.vegeta.forms.blue.cost = 35;
  for (const id of ['cell', 'a16', 'a17', 'a18']) if (!DB.PLAYABLE.includes(id)) DB.PLAYABLE.push(id);
})();
