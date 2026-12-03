/* Prueba automática SIN navegador (node + paquete canvas): carga los scripts reales de index.html, recorre menús y modos con entradas simuladas,
   ejercita TODAS las habilidades de TODOS los personajes y formas, y vuelca capturas. Verifica lógica; NO sustituye a probar en un navegador real.
   Uso: node tools/headless_test.js [carpeta_capturas] [--bot]   (--bot = partidas completas con un bot simple) */
const path = require('path'), fs = require('fs'), root = path.resolve(__dirname, '..');
const { createCanvas, Image } = require(process.env.NODE_CANVAS || 'canvas');
global.window = global; global.Image = Image; global.performance = { now: () => 0 };
window.addEventListener = () => {}; global.requestAnimationFrame = () => {}; global.localStorage = undefined;
global.document = { createElement: () => createCanvas(10, 10) };
process.chdir(root);
const html = fs.readFileSync('index.html', 'utf8'); for (const s of [...html.matchAll(/src="([^"]+\.js)"/g)].map(m => m[1]).filter(s => !s.endsWith('main.js'))) (0, eval)(fs.readFileSync(s, 'utf8'));
const out = process.argv.slice(2).find(a => !a.startsWith('--')) || '/home/claude/shots3'; fs.mkdirSync(out, { recursive: true });
const errors = []; const origErr = console.error; console.error = (...a) => { errors.push(a.join(' ')); };
const log = (...a) => console.log(...a), I = DB.Input, dt = 1 / 60;
const KEYS = { skill: 'KeyU', special: 'KeyI', special2: 'KeyO', ultimate: 'Space' };
(async () => {
  await DB.Assets.load(DB.SPRITE_MANIFEST); log('sprites cargados:', Object.keys(DB.Assets.frames).length, '· errores de carga:', DB.Assets.errors.length);
  const cv = createCanvas(960, 540), G = DB.Game; G.setup(cv); DB.Settings.load();
  const shot = n => { G.render(); fs.writeFileSync(`${out}/${n}.png`, cv.toBuffer('image/png')); };
  const tick = (n = 1) => { for (let i = 0; i < n; i++) { G.update(dt); I.endFrame(); } };
  const tap = (k, n = 2) => { I.press(k); tick(1); I.release(k); tick(n); };
  if (process.argv.includes('--bot')) return bots();
  // ---- 1) Menús ----
  G.go('title'); tick(30); shot('01_titulo'); tap('Enter'); log('título ->', G.state); tick(20); shot('02_menu');
  G.mode = 'arcade'; G.go('charselect'); tick(20); shot('03_seleccion_goku'); for (let i = 1; i < 4; i++) { tap('KeyD'); tick(8); shot('03_seleccion_' + DB.PLAYABLE[i]); }
  tap('KeyD'); tap('Enter'); log('Enter sobre "PRÓXIMAMENTE" ->', G.state); tap('Escape'); G.go('menu'); tick(2);
  G.go('charselect'); tick(2); DB.Scenes.charselect.sel = 2; tap('Enter'); log('charselect -> ', G.state); tick(20); shot('03c_tecnicas'); tap('KeyS'); tap('KeyD'); tap('KeyS'); tap('KeyS'); tick(3); shot('03d_tecnicas_2'); tap('Escape'); log('ESC en técnicas ->', G.state);
  const toItem = i => { G.go('menu'); tick(2); DB.Scenes.menu.menu.sel = i; tap('Enter'); tick(3); };
  toItem(4); log('controles ->', G.state); shot('04_controles'); for (let i = 0; i < 5; i++) { tap('KeyD'); tick(3); shot('04_controles_' + i); } tap('Escape'); toItem(5); tick(20); shot('05_visor'); tap('Enter'); tick(3); shot('06_galeria'); tap('Escape'); tap('Escape');
  // ---- 2) Cada personaje: movimientos, esquiva, salto, bloqueo, carga, habilidades de cada forma, transformación ----
  for (const id of DB.PLAYABLE) {
    G.mode = 'training'; G.startGame(id); let w = G.world, p = w.player; tick(5); log(`\n=== ${id.toUpperCase()} ===`);
    const dummies = () => w.fighters.filter(f => f.team === 'enemy'); const place = (xs, hp = 99999) => { dummies().forEach(d => { d.removed = true; }); w.fighters = w.fighters.filter(f => !f.removed); return xs.map(dx => { const e = w.spawnEnemy('saibamanDummy', p.x + dx, p.y); e.stats.maxHp = e.hp = hp; return e; }); };
    p.facing = 1; shot(`1${DB.PLAYABLE.indexOf(id)}0_${id}_idle`);
    I.press('KeyD'); tick(20); shot(`1${DB.PLAYABLE.indexOf(id)}1_${id}_caminar`); log('caminar: estado', p.state, 'anim', p.animName, 'sprite', p.anim.frameNumber); I.release('KeyD'); tick(5);
    const x0 = p.x; I.press('KeyD'); I.press('ShiftLeft'); tick(1); I.release('ShiftLeft'); tick(6); shot(`1${DB.PLAYABLE.indexOf(id)}2_${id}_esquiva`); log('esquiva: estado', p.state, 'invuln', p.invuln > 0, 'desplazamiento', Math.round(p.x - x0)); I.release('KeyD'); tick(30);
    p.x = 300; p.facing = 1; tap('KeyK', 1); tick(12); I.press('KeyJ'); tick(1); I.release('KeyJ'); tick(3); shot(`1${DB.PLAYABLE.indexOf(id)}3_${id}_salto_ataque`); log('salto: estado', p.state, 'anim', p.animName, 'altura', Math.round(p.z)); tick(70);
    I.press('KeyL'); tick(10); log('bloqueo: estado', p.state); I.release('KeyL'); tick(10);
    p.ki = 100; I.press('KeyQ'); tick(120); log('CARGA con Ki al 100%: estado tras 2 s', p.state, '(debe seguir en charge)'); shot(`1${DB.PLAYABLE.indexOf(id)}4_${id}_cargar`); I.release('KeyQ'); tick(5);
    const forms = Object.keys(p.character.forms);
    for (let fi = 0; fi < forms.length; fi++) {
      if (fi > 0) { p.ki = 100; tap('KeyE', 1); let n = 0; while ((p.state === 'transform' || p.state === 'powerup') && n < 500) { tick(1); n++; if (n === 45) shot(`1${DB.PLAYABLE.indexOf(id)}5_${id}_transformando`); if (p.tFlashed && !p.tShot) { p.tShot = 1; shot(`1${DB.PLAYABLE.indexOf(id)}5b_${id}_destello`); } } tick(20); shot(`1${DB.PLAYABLE.indexOf(id)}6_${id}_${p.formId}`); log('TRANSFORMACIÓN ->', p.formId, p.form.name, '· set', p.form.spriteSet, '· fuerza', p.stats.strength.toFixed(2), '· tardó', (n / 60).toFixed(1) + 's'); }
      for (const [slot, key] of Object.entries(KEYS)) {
        const opts = p.skillOptions(slot); if (!opts.length) { log(` [${p.formId}] ${slot}: —`); continue; }
        const own = fi > 0 && p.form.skills && p.form.skills[slot], lkey = own ? p.formId + ':' + slot : slot;
        for (let oi = 0; oi < opts.length; oi++) {
          p.loadout[lkey] = oi; const sk = p.skillFor(slot);
          if (!p.skillAvailable(sk)) { log(` [${p.formId}] ${slot}#${oi} ${sk.name}: NO DISPONIBLE`); continue; }
          p.x = 300; p.y = 450; p.facing = 1; p.ki = 100; p.invuln = 0; p.buff = null; p.recalc(); p.toIdle(); tick(2); const es = place([220, 330, 440]); es.forEach(e => e.y = p.y);
          const hpBefore = es.map(e => e.hp), x0c = p.x; tap(key, 1); let shotDone = false;
          for (let i = 0; i < 260 && (p.state === 'cast' || i < 5); i++) { tick(1); es.forEach(e => { if (e.alive) e.y = p.y; }); if (!shotDone && i === 55) { shotDone = true; shot(`2${DB.PLAYABLE.indexOf(id)}_${id}_${p.formId}_${slot}${oi}_a`); } if (i === 105 && sk.type !== 'melee') shot(`2${DB.PLAYABLE.indexOf(id)}_${id}_${p.formId}_${slot}${oi}_b`); }
          tick(60); const dmgs = es.map((e, i) => Math.round(hpBefore[i] - e.hp)); const extra = p.buff ? ` · buffo ${Math.round(p.buff.t)}s fuerza ${p.stats.strength.toFixed(2)}` : '';
          log(` [${p.formId}] ${slot}#${oi} ${sk.name}: daño ${dmgs.join('/')} · desplazamiento ${Math.round(p.x - x0c)}${extra}`);
        }
        p.loadout[lkey] = 0;
      }
      // combo completo
      p.x = 300; p.y = 450; p.ki = 100; p.toIdle(); const es2 = place([85, 100]); es2.forEach(e => e.y = p.y); w.combat.combo = 0; for (let i = 0; i < p.character.attacks.length; i++) { tap('KeyJ', 1); tick(15); } log(` [${p.formId}] COMBO de ${p.character.attacks.length} golpes: combo ${w.combat.combo} · daño ${es2.map(e => Math.round(99999 - e.hp)).join('/')}`);
      p.x = 300; p.toIdle(); tick(3); const es3 = place([200]); es3[0].y = p.y; I.press('KeyD'); I.press('ShiftLeft'); tick(1); I.release('ShiftLeft'); tick(2); tap('KeyJ', 1); tick(12); shot(`3${DB.PLAYABLE.indexOf(id)}_${id}_${p.formId}_ataque_carrera`); I.release('KeyD'); tick(40); log(` [${p.formId}] ATAQUE EN CARRERA daño ${Math.round(99999 - es3[0].hp)}`);
    }
  }
  // ---- 3) Jefe: IA 'duelist' (usa combos, técnicas y se transforma) ----
  for (const pid of ['goku', 'gokublack']) {
    G.mode = 'arcade'; G.startGame(pid); const w = G.world, p = w.player; tick(3); p.hp = p.stats.maxHp = 99999; p.x = 400; p.y = 450; const b = w.spawnBoss(p.x + 500, null, 1); b.x = p.x + 400; b.y = p.y; b.ki = 100;
    const used = {}, forms = new Set(); for (let i = 0; i < 60 * 40; i++) { tick(1); if (b.state === 'cast') used[b.currentSkill.name] = (used[b.currentSkill.name] || 0) + 1; if (b.state === 'attack') used['combo'] = 1; forms.add(b.formId); if (i === 200) shot(`40_jefe_${pid}`); if (i === 900) b.hp = Math.round(b.stats.maxHp * 0.4); }
    log(`JEFE contra ${pid}: ${b.character.name} · acciones: ${JSON.stringify(Object.keys(used))} · formas vistas: ${[...forms]} · daño recibido por el jugador: ${99999 - Math.round(p.hp)}`);
  }
  // ---- 4) Modos y objetos ----
  G.mode = 'survival'; G.startGame('bills'); let w = G.world, p = w.player; tick(200); shot('50_supervivencia'); log('SUPERVIVENCIA oleada', w.wave, 'enemigos', w.fighters.filter(f => f.team === 'enemy').length);
  w.pickups.push(new DB.Pickup(p.x + 10, p.y, 'senzu')); p.hp = 10; tick(5); log('SENZU: hp 10 ->', Math.round(p.hp));
  G.mode = 'training'; G.startGame('kidbuu'); tick(30); shot('51_entrenamiento'); tap('Escape'); log('pausa ->', G.state); tick(5); shot('52_pausa'); tap('Escape'); log('reanudar ->', G.state);
  console.error = origErr; log('\nconsole.error capturados:', errors.length); errors.slice(0, 15).forEach(x => log(' -', x));
  async function bots() {
    // Campaña completa (3 etapas) con un bot que hace trampa de vida: comprueba el flujo de etapas, jefes y victoria
    for (const ch of ['goku', 'gokublack', 'vegeta', 'bills', 'kidbuu']) {
      G.mode = 'arcade'; G.startGame(ch); let f = 0; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ', 'KeyU', 'KeyI']; const seen = new Set();
      while (G.state !== 'results' && f < 60 * 60 * 14) {
        if (G.state === 'stagecard' || G.state === 'stageclear') { tick(1); f++; seen.add(G.state + G.stageIndex); continue; }
        const w = G.world, P = w.player; if (G.state !== 'playing') { tick(1); f++; continue; }
        P.hp = P.stats.maxHp; K.forEach(k => I.release(k));
        const e = w.fighters.filter(x => x.team === 'enemy' && x.alive).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], idle = ['idle', 'walk'].includes(P.state);
        if (e) { const dx = e.x - P.x, dy = e.y - P.y; if (idle) { if (Math.abs(dy) > 8) I.press(dy > 0 ? 'KeyS' : 'KeyW'); if (Math.abs(dx) > 75) I.press(dx > 0 ? 'KeyD' : 'KeyA'); else { P.facing = dx >= 0 ? 1 : -1; if (Math.abs(dy) < 14) I.press('KeyJ'); } } else if (P.state === 'attack' && Math.abs(dx) < 130 && Math.abs(dy) < 16) I.press('KeyJ'); }
        else if (idle) I.press('KeyD');
        if (f % 120 === 0 && e && Math.abs(e.x - P.x) > 200 && idle) { P.ki = Math.max(P.ki, 60); P.facing = e.x >= P.x ? 1 : -1; I.press(f % 360 === 0 ? 'KeyI' : 'KeyU'); }
        tick(1); f++; ['KeyI', 'KeyU'].forEach(k => I.release(k));
      }
      K.forEach(k => I.release(k)); const w = G.world; log(`CAMPAÑA ${ch}: estado=${G.state} victoria=${G.result && G.result.win} etapas vistas=${[...seen].filter(x => x.startsWith('stageclear')).length}/2 puntos=${w.score} kills=${w.kills} nivel=${w.player.level} t=${(f / 60).toFixed(0)}s`);
    }
    for (const [mode, ch] of [['survival', 'vegeta'], ['training', 'bills']]) {
      G.mode = mode; G.startGame(ch); let f = 0; const K = ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyJ'];
      while (f < 60 * 90) { const w = G.world, P = w.player; if (G.state !== 'playing') break; if (f % 600 === 0) P.hp = P.stats.maxHp; K.forEach(k => I.release(k));
        const e = w.fighters.filter(x => x.team === 'enemy' && x.alive).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], idle = ['idle', 'walk'].includes(P.state);
        if (e && idle) { const dx = e.x - P.x, dy = e.y - P.y; if (Math.abs(dy) > 8) I.press(dy > 0 ? 'KeyS' : 'KeyW'); if (Math.abs(dx) > 75) I.press(dx > 0 ? 'KeyD' : 'KeyA'); else { P.facing = dx >= 0 ? 1 : -1; if (Math.abs(dy) < 14) I.press('KeyJ'); } }
        tick(1); f++; }
      K.forEach(k => I.release(k)); const w = G.world; log(`BOT ${mode}/${ch}: oleada=${w.wave} kills=${w.kills} puntos=${w.score} nivel=${w.player.level} vivo=${w.player.alive} estado=${G.state}`);
    }
    console.error = origErr; log('console.error capturados en los bots:', errors.length); errors.slice(0, 8).forEach(x => log(' -', x));
  }
})().catch(e => { console.error = origErr; log('EXCEPCIÓN', e.stack); process.exit(1); });
