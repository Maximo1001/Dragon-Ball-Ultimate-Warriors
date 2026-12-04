/* Luchadores importados de «Z Legends 3» (Geneildo Santos) desde el fangame de javier132006: JIREN, FREEZER (forma final) y TRUNKS DEL FUTURO.
   Sprites en assets/sprites/<set> y animaciones en js/data/zl3Anims.js (tools/zl3_import.py). Misma escala que el resto. */
(function () {
  const C = DB.Characters, ZA = DB.ZL3_ANIMS || {};
  const DASH = { speed: 700, duration: 0.2, cooldown: 0.5, invuln: 0.22 };
  const AIR = { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 };
  const RUN = { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 };
  /** Animaciones del set en el formato del juego */
  const anims = set => { const o = {}; for (const k in ZA[set] || {}) { const a = ZA[set][k]; o[k] = { frames: a.frames, dur: a.dur, loop: a.loop }; } return o; };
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
  for (const id of ['jiren', 'freezer', 'trunks']) if (!DB.PLAYABLE.includes(id)) DB.PLAYABLE.push(id);
})();
