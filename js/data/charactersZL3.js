/* Luchadores importados de «Z Legends 3» (Geneildo Santos) desde el fangame de javier132006: JIREN, FREEZER, TRUNKS DEL FUTURO, GOHAN SSJ2, GOHAN DEL FUTURO, GOGETA SSJ4, JANEMBA,
   ZAMASU FUSIONADO, NAPPA, GINYU, TEN SHIN HAN, SUPER BABY 2 y la forma VEGETA SUPER SAIYAN.
   Sprites en assets/sprites/<set> y animaciones en js/data/zl3Anims.js (tools/zl3_import.py). Misma escala que el resto. */
(function () {
  const C = DB.Characters, ZA = DB.ZL3_ANIMS || {};
  const DASH = { speed: 700, duration: 0.2, cooldown: 0.5, invuln: 0.22 };
  const AIR = { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 };
  const RUN = { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 };
  /** Animaciones del set en el formato del juego */
  const anims = set => { const o = {}; for (const k in ZA[set] || {}) { const a = ZA[set][k]; o[k] = { frames: a.frames, dur: /transform/i.test(k) ? a.dur.map(d => d >= 9999 ? 380 : d) : a.dur, loop: a.loop }; if (a.flip) o[k].flip = a.flip; if (/^attack\d$|^runAttack$|^jumpAttack$/.test(k)) o[k].hit = a.hit; } return o; };
  /** Combo de 4 golpes: el fotograma de golpe sale de la propia animación */
  const atk = (set, list) => list.map((a, i) => { const an = (ZA[set] || {})['attack' + (i + 1)] || { hit: 1 }; return Object.assign({ anim: 'attack' + (i + 1), damage: a[0], hitFrame: an.hit, hitbox: { ox: 18, w: a[1] }, knockback: a[2], stun: a[3], lunge: 80 + i * 15, hitstop: 0.04 + i * 0.015, shake: 1.5 + i, kiGain: 2 }, a[4] ? { knockdown: true, hitstop: 0.1, shake: 5 } : {}); });
  C.jiren = { id: 'jiren', name: 'JIREN', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#d0303a',
    desc: 'El guerrero más fuerte del Universo 11: lento pero durísimo, golpes invisibles, Impacto de Poder y el Magnetrón Ardiente.',
    stats: { maxHp: 265, maxKi: 120, speed: 210, strength: 1.25, defense: 1.25, kiRegen: 1.6, hurtW: 46, hurtH: 162 }, jump: 620, dash: DASH,
    attacks: atk('jiren', [[12, 95, 90, 0.26], [14, 98, 100, 0.28], [16, 100, 120, 0.3], [27, 125, 460, 0.62, true]]), airAttack: AIR, runAttack: RUN,
    skills: { skill: ['jirenFlick'], special: ['powerImpact'], special2: ['jirenRush'], ultimate: ['magnetron'], ultimateAlt: ['jirenRoar'] },
    forms: { base: { name: 'JIREN', spriteSet: 'jiren', next: null, mods: {}, aura: { color: '255,90,60' }, anims: Object.assign(anims('jiren'), { barrier: (ZA.jiren || {}).roar }) } } };
  C.jiren.forms.base.anims.roar = C.jiren.forms.base.anims.roar || C.jiren.forms.base.anims.charge;
  C.freezer = { id: 'freezer', name: 'FREEZER', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#b060e0',
    desc: 'El emperador del universo en su forma final: rayos mortales, el Kienzan Mortal, teletransporte y la Death Ball.',
    stats: { maxHp: 225, maxKi: 120, speed: 235, strength: 1.12, defense: 1.0, kiRegen: 1.8, hurtW: 42, hurtH: 140 }, jump: 650, dash: DASH,
    attacks: atk('freezer', [[11, 92, 90, 0.24], [13, 95, 100, 0.26], [15, 98, 110, 0.28], [25, 118, 430, 0.58, true]]), airAttack: AIR, runAttack: RUN,
    skills: { skill: ['freezaBeam'], skillAlt: ['freezaBarrage'], special: ['deathSaucer'], special2: ['teleport'], ultimate: ['freezaBall'] },
    forms: { base: { name: 'FREEZER', spriteSet: 'freezer', next: null, mods: {}, aura: { color: '200,90,255' }, anims: anims('freezer') } } };
  C.trunks = { id: 'trunks', name: 'TRUNKS', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#4a7ae0',
    desc: 'Trunks del Futuro: espada, Galick Gun, Final Flash y la Espada de la Esperanza.',
    stats: { maxHp: 215, maxKi: 110, speed: 240, strength: 1.12, defense: 1.0, kiRegen: 1.7, hurtW: 42, hurtH: 148 }, jump: 650, dash: DASH,
    attacks: atk('trunks', [[12, 105, 90, 0.24], [13, 108, 100, 0.26], [15, 110, 110, 0.28], [26, 130, 430, 0.58, true]]), airAttack: AIR, runAttack: Object.assign({}, RUN, { hitbox: { ox: 0, w: 125 } }),
    skills: { skill: ['trunksBlast'], skillAlt: ['kiBarrage'], special: ['trunksGalick'], special2: ['teleport'], ultimate: ['swordOfHope'], ultimateAlt: ['trunksFlash'] },
    forms: { base: { name: 'TRUNKS', spriteSet: 'trunks', next: null, mods: {}, aura: { color: '120,190,255' }, anims: anims('trunks') } } };
  /** Luchador de una sola forma a partir de su set */
  const fighter = (id, name, color, aura, desc, stats, set, skills, atkList, o) => Object.assign({ id, name, defaultForm: 'base', startKi: 60, ai: 'duelist', color, desc, stats, jump: 640, dash: DASH,
    attacks: atk(set, atkList || [[11, 92, 90, 0.24], [13, 95, 100, 0.26], [15, 98, 110, 0.28], [25, 118, 430, 0.58, true]]), airAttack: AIR, runAttack: RUN, skills,
    forms: { base: { name, spriteSet: set, next: null, mods: {}, aura: { color: aura }, anims: anims(set) } } }, o || {});
  C.gohan2 = fighter('gohan2', 'GOHAN SSJ2', '#7a4ad0', '255,220,90', 'Gohan adolescente en Super Saiyan 2: Kamehameha y el Kamehameha Padre e Hijo.',
    { maxHp: 215, maxKi: 110, speed: 240, strength: 1.15, defense: 1.0, kiRegen: 1.8, hurtW: 40, hurtH: 140 }, 'gohan_ssj2',
    { skill: ['gohan2Blast'], skillAlt: ['kiBarrage'], special: ['kamehameha'], special2: ['dashKick'], special2Alt: ['teleport'], ultimate: ['fatherSonKame'] });
  C.gohanf = fighter('gohanf', 'GOHAN DEL FUTURO', '#e07a30', '255,215,90', 'El último guerrero de su línea temporal: Super Masenko y su Kamehameha definitivo.',
    { maxHp: 220, maxKi: 110, speed: 235, strength: 1.12, defense: 1.0, kiRegen: 1.7, hurtW: 42, hurtH: 150 }, 'gohan_mirai',
    { skill: ['gohanfBlast'], special: ['superMasenko'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['gohanfKame'] });
  C.gogeta4 = fighter('gogeta4', 'GOGETA SSJ4', '#c0302a', '255,90,70', 'La fusión de Goku y Vegeta en Super Saiyan 4: golpes imposibles y el Big Bang Kamehameha x100.',
    { maxHp: 245, maxKi: 130, speed: 245, strength: 1.3, defense: 1.15, kiRegen: 2.0, hurtW: 44, hurtH: 152 }, 'gogeta_ssj4',
    { skill: ['gogeta4Blast'], skillAlt: ['kiBarrage'], special: ['ubbKame'], special2: ['ultimateImpact'], special2Alt: ['teleport'], ultimate: ['x100Kame'] }, [[12, 95, 90, 0.24], [14, 98, 100, 0.26], [16, 100, 115, 0.28], [27, 122, 450, 0.6, true]]);
  C.janemba = fighter('janemba', 'JANEMBA', '#c060d0', '220,90,255', 'El demonio que deforma la realidad: su espada, proyectiles desde otra dimensión y la Lluvia de Agujas de Luz.',
    { maxHp: 235, maxKi: 120, speed: 230, strength: 1.18, defense: 1.08, kiRegen: 1.8, hurtW: 46, hurtH: 160 }, 'janemba',
    { skill: ['janembaBlast'], special: ['savageSkewer'], special2: ['rakshasaClaw'], special2Alt: ['teleport'], ultimate: ['needleShower'] }, [[12, 110, 90, 0.24], [14, 112, 100, 0.26], [16, 115, 115, 0.28], [26, 135, 440, 0.6, true]]);
  C.zamasu = fighter('zamasu', 'ZAMASU FUSIONADO', '#40a060', '255,120,220', 'El dios inmortal fusionado: Ira Divina, Muro de Luz y el Rayo de la Absolución.',
    { maxHp: 230, maxKi: 125, speed: 230, strength: 1.15, defense: 1.1, kiRegen: 1.9, hurtW: 42, hurtH: 152 }, 'zamasu',
    { skill: ['zamasuBlast'], special: ['divineWrath'], special2: ['wallOfLight'], special2Alt: ['teleport'], ultimate: ['lightningAbs'] });
  C.nappa = fighter('nappa', 'NAPPA', '#a08060', '255,220,90', 'El gigante Saiyan: lento pero brutal. Giant Storm y el Break Cannon.',
    { maxHp: 275, maxKi: 100, speed: 200, strength: 1.25, defense: 1.25, kiRegen: 1.5, hurtW: 50, hurtH: 165 }, 'nappa',
    { skill: ['nappaBlast'], special: ['giantStorm'], special2: ['dashKick'], ultimate: ['breakCannon'] }, [[13, 95, 100, 0.26], [15, 98, 110, 0.28], [17, 100, 125, 0.3], [28, 122, 470, 0.62, true]]);
  C.ginyu = fighter('ginyu', 'CAPITÁN GINYU', '#8a60d0', '190,110,255', 'El líder de las Fuerzas Especiales: onda de energía y el temido Body Change.',
    { maxHp: 225, maxKi: 110, speed: 230, strength: 1.1, defense: 1.05, kiRegen: 1.7, hurtW: 44, hurtH: 150 }, 'ginyu',
    { skill: ['ginyuBlast'], special: ['ginyuWave'], special2: ['dashKick'], ultimate: ['bodyChange'] });
  C.tien = fighter('tien', 'TEN SHIN HAN', '#c05040', '255,220,120', 'El maestro del Kikoho: Dodonpa, Puño Voleibol y el Shin Kikoho.',
    { maxHp: 215, maxKi: 110, speed: 235, strength: 1.1, defense: 1.05, kiRegen: 1.8, hurtW: 42, hurtH: 150 }, 'tien',
    { skill: ['dodonpa'], special: ['kikoho'], special2: ['volleyFist'], special2Alt: ['teleport'], ultimate: ['shinKikoho'] });
  C.baby = fighter('baby', 'SUPER BABY 2', '#e0a020', '255,210,90', 'El parásito Tsufur en el cuerpo de Vegeta: onda a máxima potencia y la Revenge Death Ball.',
    { maxHp: 235, maxKi: 125, speed: 235, strength: 1.2, defense: 1.08, kiRegen: 1.8, hurtW: 44, hurtH: 152 }, 'baby',
    { skill: ['babyBlast'], skillAlt: ['kiBarrage'], special: ['fullPowerWave'], special2: ['dashKick'], special2Alt: ['teleport'], ultimate: ['revengeBall'] });
  // VEGETA SUPER SAIYAN (Z Legends 3): nueva primera transformación, Base → SSJ → SSJ Dios → Blue → Ultra Ego
  { const va = anims('vegeta_ssj'); va.transform = C.vegeta.forms.god.anims.transformIn;
    C.vegeta.forms.ssj = { name: 'VEGETA SUPER SAIYAN', spriteSet: 'vegeta_ssj', next: 'god', cost: 20, kiDrain: 2.0, aura: { color: '255,220,90' }, sequence: { flashFrame: 2 },
      skills: { skill: ['kiBlast'], skillAlt: ['kiBarrage'], special: ['galick'], special2: ['bladeStrike'], special2Alt: ['dashKick'], ultimate: ['bigBang'], ultimateAlt: ['finalFlash'] },
      mods: { strength: 1.35, speed: 1.12, defense: 1.12, kiRegen: 1.6 }, anims: va };
    C.vegeta.forms.base.next = 'ssj'; C.vegeta.forms.god.cost = 30; }
  // FREEZER → BLACK FREEZER: Black Freezer pasa a ser la transformación de Freezer (el personaje 'bfreezer' sigue existiendo solo como jefe de la campaña)
  { const B = C.bfreezer, ba = Object.assign({}, B.forms.base.anims), H = (f, d) => ({ frames: f, dur: d, loop: false });
    ba.attack4 = ba.attack4 || ba.attack3; ba.blinkOut = ba.blinkOut || H([17, 8], [60, 70]); ba.blinkIn = ba.blinkIn || H([8, 9], [60, 80]);
    ba.transformIn = H([79, 78, 4, 5, 4, 5, 2, 3, 2, 3, 8], [260, 240, 200, 200, 160, 160, 180, 180, 160, 200, 420]);   // como en la intro: Freezer blanco, el aura morada lo envuelve y sale ya negro
    C.freezer.forms.base.next = 'black';
    C.freezer.forms.black = { name: 'BLACK FREEZER', spriteSet: 'bfreezer', next: null, cost: 40, kiDrain: 2.5, aura: { color: '220,120,255' }, sequence: { flashFrame: 3 },
      skills: { skill: ['bfBlast'], skillAlt: ['freezaBarrage'], special: ['deathBeam'], special2: ['teleport'], ultimate: ['deathBall'] },
      mods: { strength: 1.34, speed: 1.08, defense: 1.35, kiRegen: 1.0 }, anims: ba };
    C.freezer.desc = 'El emperador del universo: rayos mortales, el Kienzan Mortal y la Death Ball. Se transforma en BLACK FREEZER.';
    const i = DB.PLAYABLE.indexOf('bfreezer'); if (i >= 0) DB.PLAYABLE.splice(i, 1); }
  C.brolys = { id: 'brolys', name: 'BROLY (SUPER)', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#5fd030',
    desc: 'El Broly de Dragon Ball Super: fuerza descomunal, una furia que no para de crecer, carga en cometa verde y el Impacto Gigante.',
    stats: { maxHp: 245, maxKi: 120, speed: 220, strength: 1.18, defense: 1.08, kiRegen: 1.5, hurtW: 50, hurtH: 170 }, jump: 620, dash: DASH,
    attacks: atk('brolys', [[13, 100, 100, 0.28], [15, 104, 110, 0.3], [17, 108, 130, 0.32], [29, 130, 480, 0.65, true]]), airAttack: AIR, runAttack: RUN,
    skills: { skill: ['brolySBlast'], skillAlt: ['meteorShower'], special: ['gigaFury'], specialAlt: ['brolyHeave'], special2: ['teleport'], special2Alt: ['gigaCharge'], ultimate: ['brolyBreath'], ultimateAlt: ['gigaImpact'] },
    forms: { base: { name: 'BROLY (SUPER)', spriteSet: 'brolys', next: null, mods: {}, aura: { color: '140,255,70', bolts: true }, anims: anims('brolys') } } };
  for (const id of ['jiren', 'freezer', 'trunks', 'gohan2', 'gohanf', 'gogeta4', 'janemba', 'zamasu', 'nappa', 'ginyu', 'tien', 'baby', 'brolys']) if (!DB.PLAYABLE.includes(id)) DB.PLAYABLE.push(id);
})();
/* SUSTITUCIONES: formas que ahora usan los sprites de Z Legends 3 (más detallados y, sobre todo, con muchas más animaciones).
   - Completas (otro dibujo distinto al nuestro): Goku base, Kaio-ken, Super Saiyan y Blue; Vegeta base; Raditz; Bardock (base y SSJ); Androides 17 y 18.
   - También completas (movimiento Y poses de técnicas, para que no se mezclen dos dibujos): Hit, Kid Buu, Cell Perfecto (con su entrada),
     Bills, Moro, Kefla, Gogeta Blue, Vegetto Blue, Goku Ultra Instinto (con su despertar), Vegeta Ultra Ego, Gohan Bestia, Goku Black Rosé y Broly Legendario (con su estallido de transformación).
   Las animaciones que no trae el set nuevo se quedan con las del set antiguo. Fuera del 1 VS 1 las técnicas siguen con sus efectos. */
(function () {
  const C = DB.Characters, ZA = DB.ZL3_ANIMS || {};
  const conv = (set, k) => { const a = ZA[set][k], o = { frames: a.frames, dur: a.dur, loop: a.loop }; if (a.flip) o.flip = a.flip;
    if (/transform|toSSJ|kk_tf/i.test(k)) { let d = a.dur.map(x => x >= 9999 ? 380 : x); const tot = d.reduce((p, q) => p + q, 0); if (tot > 1700) d = d.map(x => Math.round(x * 1700 / tot)); o.dur = d; }   /* transformaciones: como mucho ~1,7 s */ if (/^attack\d$|^runAttack$|^jumpAttack$/.test(k)) o.hit = a.hit; return o; };
  const swap = (id, form, set) => { const c = C[id], F = c && c.forms[form]; if (!F || !ZA[set]) return; const old = F.spriteSet, A = {};
    for (const k in F.anims) { const a = F.anims[k]; if (a) A[k] = !a.frames || a.set ? a : Object.assign({}, a, { set: old }); }   /* (chargeAura y similares no son animaciones) */   // lo que no se sustituye: con su set antiguo
    for (const k in ZA[set]) A[k] = conv(set, k);
    F.spriteSet = set; F.anims = A;
    for (const id2 in DB.Skills) { const s = DB.Skills[id2].sprite; if (s && s[old] && !s[set]) s[set] = Object.assign({ set: s[old].set || old }, s[old]); } };
  for (const [id, f, set] of [['raditz', 'base', 'raditz_z'], ['bardock', 'base', 'bardock_z'], ['bardock', 'ssj', 'bardock_ssj_z'], ['a17', 'base', 'a17_z'], ['a18', 'base', 'a18_z'],
    ['goku', 'base', 'goku_z'], ['goku', 'kaioken', 'goku_z'], ['goku', 'ssj1', 'goku_ssj_z'], ['goku', 'blue', 'goku_blue_z'], ['vegeta', 'base', 'vegeta_z'],
    ['hit', 'base', 'hit_z'], ['kidbuu', 'base', 'kidbuu_z'], ['cell', 'perfect', 'cell3_z'], ['bills', 'base', 'bills_z'], ['moro', 'base', 'moro_z'], ['kefla', 'ssj', 'kefla_z'],
    ['gogeta', 'blue', 'gogeta_z'], ['vegito', 'blue', 'vegito_blue_z'], ['goku', 'ui', 'goku_ui_z'], ['vegeta', 'ue', 'ue_z'], ['gohan', 'beast', 'beast_z'], ['gokublack', 'rose', 'rose_z'], ['broly', 'lssj', 'broly_lssj_z'], ['piccolo', 'base', 'piccolo_z'], ['goku', 'ue', 'goku_ue_z']]) swap(id, f, set);
  // Kaio-ken con los sprites del Goku base: aura roja, su carga y su embestida propias y su animación de transformarse
  const K = C.goku.forms.kaioken.anims, Z = 'goku_z';
  K.charge = Object.assign(conv(Z, 'kk_charge'), { set: Z }); K.taunt = K.charge; K.comet = Object.assign(conv(Z, 'kk_comet'), { set: Z }); K.transformIn = Object.assign(conv(Z, 'kk_tf'), { set: Z });
  // Broly (Z): carga de Ki con su pose de rugido (brazos arriba) y la columna de energía verde estallando a su alrededor
  { const B = C.broly.forms.lssj.anims, Z = 'broly_lssj_z';   // CARGA: los brazos en tensión con el aura latiendo (30/48; 44-47 lo tapaban con una silueta oscura)
    B.charge = { set: Z, frames: [30, 48], dur: [95, 95], loop: true }; B.taunt = B.charge;
    B.roar = { set: Z, frames: [43, 43, 74, 79, 74, 79, 78, 79, 74, 79], dur: [160, 160, 90, 90, 90, 90, 90, 90, 90, 9999] }; }   // RUGIDO: se encoge, y estalla en llamas verdes con el cuerpo a la vista
  // Kaio-ken → Super Saiyan y Bardock → Super Saiyan: la transformación del juego de Z Legends 3 (el pelo se eriza y estalla el aura dorada)
  C.goku.forms.ssj1.anims.transformIn = Object.assign(conv(Z, 'toSSJ'), { set: Z });
  C.bardock.forms.ssj.anims.transformIn = Object.assign(conv('bardock_z', 'toSSJ'), { set: 'bardock_z' });
  // Kid Buu / Cell / etc.: atacan con la animación nueva, así que el fotograma de golpe sale de cada animación (anim.hit)
})();
