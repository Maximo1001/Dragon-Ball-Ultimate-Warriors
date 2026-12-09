/* ENEMIGOS DEL BEAT 'EM UP (además de los Saibamans). Sprites de «Dragon Ball Ultimate Survivor» (javier132006): hoja de 8 columnas por
   enemigo (0-3 caminar · 4 herido · 5 golpe · 6 técnica · 7 aturdido), troceada en assets/sprites/gr_*.
   Cada escenario tiene su TROPA: los códigos de las oleadas (S = soldado raso, C = tirador, K = kamikaze) se cambian por los enemigos
   propios del lugar (DB.STAGE_GRUNTS), así todas las campañas ganan variedad sin reescribirlas. Y en la última oleada de cada etapa puede
   aparecer un ÉLITE (Metal Cooler blindado, Majin Buu gordo o Kale en furia). */
(function () {
  const A = (frames, o) => Object.assign({ frames }, o), hold = (frames, o) => A(frames, Object.assign({ dur: [9999] }, o));
  const anims = big => ({
    idle: hold([1]), walk: A([1, 2, 3, 4], { fps: big ? 6 : 8, loop: true }), run: A([1, 2, 3, 4], { fps: 12, loop: true }),
    attack: A([1, 6, 6], { dur: [big ? 300 : 210, 130, 250] }), hurt: A([5], { dur: [200] }), down: A([8, 5], { dur: [150, 900] }),
    death: A([5, 8], { dur: [150, 450], next: 'vanish' }), vanish: A([8], { dur: [300], removeOnDone: true }),
    blast: A([7, 7], { dur: [110, 300] }), charge: A([7], { fps: 6, loop: true })
  });
  const st = (hp, spd, str, o) => Object.assign({ maxHp: hp, maxKi: 0, speed: spd, strength: str, defense: 1, kiRegen: 0, hurtW: 38, hurtH: 120 }, o || {});
  const atk = (dmg, o) => [Object.assign({ anim: 'attack', damage: dmg, hitFrame: 1, hitbox: { ox: 12, w: 70 }, knockback: 150, stun: 0.35, lunge: 60, hitstop: 0.05, shake: 1.5, kiGain: 0 }, o || {})];
  const def = (id, name, set, ai, stats, attacks, extra) => { DB.Characters[id] = Object.assign({ id, name, defaultForm: 'base', startKi: 0, ai, stats, attacks,
    forms: { base: { name, spriteSet: set, next: null, mods: {}, anims: anims(extra && extra.big) } } }, extra || {}); };
  DB.Skills.gruntBlast = Object.assign({}, DB.Skills.saibamanBlast, { id: 'gruntBlast', sprite: undefined, damage: 10 });
  def('soldier', 'SOLDADO DE FREEZER', 'gr_soldier', 'chaser', st(70, 110, 1.05), atk(9));
  def('appule', 'APPULE', 'gr_appule', 'chaser', st(45, 175, 0.9), atk(7, { lunge: 90 }));
  def('frost', 'FROST', 'gr_frost', 'shooter', st(60, 100, 1, { maxKi: 100, kiRegen: 3 }), atk(8), { startKi: 30, skills: { skill: 'gruntBlast' } });
  def('kyabe', 'KYABE', 'gr_kyabe', 'shooter', st(65, 110, 1.05, { maxKi: 100, kiRegen: 3.5 }), atk(9), { startKi: 30, skills: { skill: 'gruntBlast' } });
  def('caulifla', 'CAULIFLA', 'gr_caulifla', 'shooter', st(80, 150, 1.15, { maxKi: 100, kiRegen: 4 }), atk(11, { lunge: 90 }), { startKi: 40, skills: { skill: 'gruntBlast' } });
  def('kale', 'KALE (FURIA)', 'gr_kale', 'chaser', st(190, 95, 1.45, { hurtW: 46, hurtH: 140 }), atk(16, { knockback: 420, knockdown: true, hitstop: 0.1, shake: 5, hitbox: { ox: 12, w: 90 } }), { big: true, elite: true });
  def('mcooler', 'METAL COOLER', 'gr_mcooler', 'chaser', st(170, 105, 1.3, { hurtW: 44, hurtH: 135 }), atk(14, { knockback: 300, knockdown: true, hitstop: 0.08, shake: 4 }), { big: true, elite: true, armorHits: 4 });
  def('fatbuu', 'MAJIN BUU', 'gr_fatbuu', 'chaser', st(260, 80, 1.5, { hurtW: 60, hurtH: 150 }), atk(18, { knockback: 520, knockdown: true, hitstop: 0.12, shake: 6, hitbox: { ox: 10, w: 100 } }), { big: true, elite: true });
  /** Tropa de cada escenario: S (cuerpo a cuerpo), C (tiradores), K (kamikazes), E (élites de la última oleada). */
  DB.STAGE_GRUNTS = {
    kame: { S: ['saibaman', 'saibaman', 'appule'], C: ['saibamanCaster'], K: ['saibamanBomber'], E: ['kale'] },
    wasteland: { S: ['saibaman', 'soldier'], C: ['saibamanCaster', 'frost'], K: ['saibamanBomber'], E: ['mcooler'] },
    namek: { S: ['soldier', 'soldier', 'appule'], C: ['frost', 'saibamanCaster'], K: ['saibamanBomber'], E: ['mcooler', 'fatbuu'] },
    tournament: { S: ['soldier', 'appule', 'saibaman'], C: ['kyabe', 'frost'], K: ['saibamanBomber'], E: ['fatbuu'] },
    poder: { S: ['appule', 'soldier'], C: ['kyabe', 'caulifla'], K: ['saibamanBomber'], E: ['kale', 'mcooler'] }
  };
  DB.gruntFor = (stageId, type, i) => { const G = DB.STAGE_GRUNTS[stageId]; if (!G) return type; const k = type === 'saibaman' ? 'S' : type === 'saibamanCaster' ? 'C' : type === 'saibamanBomber' ? 'K' : null; if (!k) return type; const L = G[k]; return L[(i * 7 + (stageId.length * 3)) % L.length]; };
})();
