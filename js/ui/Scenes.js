/* Escenas de menú: title, menu, charselect, settings, controls, viewer. Cada escena = {enter?, update(g,dt), draw(g,ctx)}.
   g = DB.Game (g.t = tiempo, g.go(nombre) cambia de escena). */
DB.Scenes = DB.Scenes || {};
(function () {
  const U = DB.UI, W = DB.Config.VIEW_W, H = DB.Config.VIEW_H;
  const idleFrame = (ch, t, form) => { const f = ch.forms[form || ch.defaultForm], fr = f.anims.idle.frames; return { set: f.spriteSet, n: fr[Math.floor(t * 3) % fr.length] }; };
  const glow = (ctx, x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };

  // ---------------------------------------------------------------- PANTALLA DE INICIO
  const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  DB.Scenes.title = {
    enter(g) { this.t0 = g.t; },
    update(g) { if (DB.Input.wasPressed('confirm') || DB.Input.mouse.clicked) { DB.Audio.play('transformBoom'); g.go('menu'); } },
    draw(g, ctx) {
      const t = g.t, k = ease((t - this.t0) / 0.9); U.background(ctx, t);
      const line = [['kidbuu', 130, 1], ['vegeta', 300, 1], ['goku', 480, 1], ['gokublack', 660, -1], ['bills', 830, -1]];
      line.forEach(([id, x, face], i) => { const ch = DB.Characters[id], big = id === 'goku'; glow(ctx, x, 400, big ? 200 : 150, ch.color + '99');
        const f = idleFrame(ch, t + i * 0.37), yy = 485 + (1 - k) * 260 + (big ? 0 : 0); DB.drawFrame(ctx, f.set, f.n, x, yy, face, { scale: big ? 5 : 4 }); });
      // Siete Bolas de Dragón orbitando el logo
      for (let i = 0; i < 7; i++) { const a = t * 0.7 + i * 0.8976, x = W / 2 + Math.cos(a) * 360, y = 128 + Math.sin(a) * 28, z = Math.sin(a); ctx.globalAlpha = 0.55 + 0.45 * (z + 1) / 2; U.dragonBall(ctx, x, y, 13 + z * 4, i + 1); } ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(W / 2, 150); ctx.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); ctx.globalAlpha = k; U.logo(ctx, 0, 0, 1, t); ctx.restore(); ctx.globalAlpha = 1;
      if (t - this.t0 < 0.5) { ctx.fillStyle = `rgba(255,255,255,${1 - (t - this.t0) / 0.5})`; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); }
      if (Math.floor(t * 2) % 2) U.text(ctx, DB.Touch.active ? 'TOCA LA PANTALLA' : 'PRESIONA ENTER', W / 2, 296, 34, ['#fff7b0', '#ff8a1e'], 'center');
      U.plain(ctx, 'Versión de prueba · fondos y sonidos provisionales · haz clic en el juego para activar el teclado', W / 2, H - 12, 12, 'rgba(255,255,255,0.8)', 'center');
    }
  };

  // ---------------------------------------------------------------- MENÚ PRINCIPAL
  const MODES = {
    arcade: ['ARCADE', 'Campaña de 3 etapas (Páramo, Namek y el Torneo). Oleadas de Saibamans, kamikazes y jefes: Turles y otros luchadores.'],
    survival: ['SUPERVIVENCIA', 'Oleadas infinitas en una arena. Cada ronda trae más enemigos y un jefe cada 5. ¿Cuánto aguantas?'],
    training: ['ENTRENAMIENTO', 'Practica combos y técnicas contra muñecos, con Ki infinito y el daño del combo en pantalla.']
  };
  DB.Scenes.menu = {
    enter(g) {
      const pick = m => () => { g.mode = m; g.go('charselect'); };
      this.menu = new DB.Menu([
        { label: 'ARCADE', action: pick('arcade') }, { label: 'SUPERVIVENCIA', action: pick('survival') }, { label: 'ENTRENAMIENTO', action: pick('training') },
        { label: 'CONFIGURACIÓN', action: () => { g.settingsReturn = 'menu'; g.go('settings'); } }, { label: 'CONTROLES Y MOVIMIENTOS', action: () => { g.controlsReturn = 'menu'; g.go('controls'); } },
        { label: 'VISOR DE ANIMACIONES', action: () => g.go('viewer') }]);
    },
    update(g) { this.menu.update(); if (DB.Input.wasPressed('back')) g.go('title'); },
    draw(g, ctx) {
      const t = g.t; U.background(ctx, t); U.logo(ctx, W / 2, 80, 0.55, t);
      this.menu.draw(ctx, 50, 128, 400, 46, 9, t);
      // Vista previa giratoria del luchador, con aura
      const ids = DB.PLAYABLE, id = ids[Math.floor(t / 2.6) % ids.length], ch = DB.Characters[id], k = (t % 2.6) / 2.6;
      U.panel(ctx, 500, 118, 420, 250, 0.55); glow(ctx, 710, 290, 150, ch.color + 'aa');
      const f = idleFrame(ch, t); ctx.save(); ctx.beginPath(); ctx.rect(505, 122, 410, 242); ctx.clip(); DB.drawFrame(ctx, f.set, f.n, 710 + (k < 0.08 ? (0.08 - k) * -600 : 0), 350, 1, { scale: 4, alpha: Math.min(1, k * 8) }); ctx.restore();
      U.text(ctx, ch.name, 520, 152, 26, ['#fff7b0', '#ffc46a']);
      const sel = this.menu.sel, key = ['arcade', 'survival', 'training'][sel], info = MODES[key];
      U.panel(ctx, 500, 384, 420, 118);
      if (info) { U.text(ctx, info[0], 520, 416, 24, ['#fff7b0', '#ffc46a']); this.wrap(ctx, info[1], 520, 440, 380, 14); }
      else { const d = { 3: ['CONFIGURACIÓN', 'Volumen, dificultad, sacudida de cámara, ayuda en pantalla y controles táctiles.'], 4: ['CONTROLES Y MOVIMIENTOS', 'Qué hace cada tecla y la lista de técnicas de cada personaje.'], 5: ['VISOR DE ANIMACIONES', 'Cada animación con sus números de fotograma y la galería completa de sprites.'] }[sel];
        U.text(ctx, d[0], 520, 416, 24, ['#fff7b0', '#ffc46a']); this.wrap(ctx, d[1], 520, 440, 380, 14); }
      U.plain(ctx, '↑↓ elegir · ENTER aceptar · ESC volver', W / 2, H - 12, 12, 'rgba(255,255,255,0.8)', 'center');
    },
    wrap(ctx, text, x, y, w, size) {
      ctx.font = `${size}px ${DB.UI.BODY}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; let line = '', yy = y;
      for (const word of text.split(' ')) { const test = line + word + ' '; if (ctx.measureText(test).width > w && line) { ctx.fillText(line, x, yy); line = word + ' '; yy += size + 7; } else line = test; }
      ctx.fillText(line, x, yy);
    }
  };

  // ---------------------------------------------------------------- SELECCIÓN DE PERSONAJE (todos desbloqueados)
  DB.Scenes.charselect = {
    enter(g) { this.sel = Math.max(0, DB.PLAYABLE.indexOf(g.charId)); this.slots = 6; },
    cardRect(i) { return { x: 25 + i * 154, y: 92, w: 140, h: 190 }; },
    confirm(g) { DB.Audio.play('transformBoom'); g.charId = DB.PLAYABLE[this.sel]; g.go('loadout'); },
    update(g) {
      const I = DB.Input, n = DB.PLAYABLE.length;
      if (I.wasPressed('left')) { this.sel = (this.sel + this.slots - 1) % this.slots; DB.Audio.play('block'); } if (I.wasPressed('right')) { this.sel = (this.sel + 1) % this.slots; DB.Audio.play('block'); }
      const m = I.mouse; if (m.moved || m.clicked) for (let i = 0; i < this.slots; i++) { const r = this.cardRect(i); if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y - 10 && m.y <= r.y + r.h) { this.sel = i; if (m.clicked && i < n) { this.confirm(g); return; } } }
      if (m.clicked && m.x > 790 && m.y > 300 && m.y < 350 && this.sel < n) { this.confirm(g); return; }
      if (I.wasPressed('confirm')) { if (this.sel < n) this.confirm(g); else DB.Audio.play('block'); }
      if (I.wasPressed('back')) g.go('menu');
    },
    draw(g, ctx) {
      const t = g.t, n = DB.PLAYABLE.length; U.background(ctx, t);
      U.text(ctx, 'ELIGE TU GUERRERO', W / 2, 52, 36, ['#fff7b0', '#ffc46a'], 'center'); U.plain(ctx, `MODO: ${MODES[g.mode][0]}`, W / 2, 74, 14, '#ffe08a', 'center', true);
      for (let i = 0; i < this.slots; i++) {
        const r = this.cardRect(i), on = i === this.sel, ch = i < n ? DB.Characters[DB.PLAYABLE[i]] : null, up = DB.UI.ease('cs' + i, on ? 8 : 0);
        U.panel(ctx, r.x, r.y - up, r.w, r.h, ch ? 0.82 : 0.5);
        if (ch) {
          glow(ctx, r.x + r.w / 2, r.y + 120, on ? 115 : 70, ch.color + (on ? 'cc' : '66'));
          const f = idleFrame(ch, t + i * 0.4); DB.drawFrame(ctx, f.set, f.n, r.x + r.w / 2, r.y + 170 - up, 1, { scale: 3 });
          U.text(ctx, ch.name, r.x + r.w / 2, r.y + 30 - up, ch.name.length >= 10 ? 16 : 22, on ? ['#fff7b0', '#ff8a1e'] : '#fff', 'center');
          if (ch.forms && Object.keys(ch.forms).length > 1) U.plain(ctx, '★'.repeat(Object.keys(ch.forms).length - 1) + ' FORMAS', r.x + r.w / 2, r.y + r.h - 8 - up, 11, '#ffd27a', 'center', true);   // estrellas = nº de transformaciones
        } else { U.text(ctx, '?', r.x + r.w / 2, r.y + 115, 80, 'rgba(255,255,255,0.18)', 'center', 'rgba(0,0,0,0.3)'); U.plain(ctx, 'PRÓXIMAMENTE', r.x + r.w / 2, r.y + 170, 13, 'rgba(255,255,255,0.6)', 'center', true); }
        if (on) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(r.x - 3, r.y - 11, r.w + 6, r.h + 6); }
      }
      // Ficha del personaje elegido, con vista previa grande
      U.panel(ctx, 25, 300, 910, 205);
      const ch = this.sel < n ? DB.Characters[DB.PLAYABLE[this.sel]] : null;
      if (!ch) { U.text(ctx, 'PRÓXIMAMENTE', 60, 380, 38, 'rgba(255,255,255,0.7)'); U.plain(ctx, 'Nuevos personajes y villanos se irán añadiendo.', 60, 410, 16, '#ffe08a'); }
      else {
        glow(ctx, 125, 420, 110, ch.color + '99'); const f = idleFrame(ch, t); DB.drawFrame(ctx, f.set, f.n, 125, 485, 1, { scale: 3 });
        U.text(ctx, ch.name, 215, 345, 32, ['#fff7b0', '#ffc46a']); DB.Scenes.menu.wrap(ctx, ch.desc, 215, 372, 215, 13);
        const S2 = ch.stats, bars = [['VIDA', S2.maxHp / 300, '#ffd27a'], ['FUERZA', S2.strength / 1.5, '#ff6a3c'], ['VELOCIDAD', S2.speed / 300, '#7fe08a'], ['KI', S2.maxKi / 150, '#ffc46a']];
        bars.forEach((b, i) => { U.plain(ctx, b[0], 450, 336 + i * 34, 12, '#fff', 'left', true); U.bar(ctx, 450, 342 + i * 34, 120, 10, b[1], b[2], b[2], '#222'); });
        const sl = [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESPACIO', 'ultimate']];
        sl.forEach(([k, slot], i) => { const opts = ch.skills[slot], list = Array.isArray(opts) ? opts : [opts], kw = U.key(ctx, 600, 322 + i * 32, k, 24);
          U.plain(ctx, DB.Skills[list[0]].name + (list.length > 1 ? `  (+${list.length - 1})` : ''), 600 + kw + 10, 340 + i * 32, 13, '#fff', 'left', true); });
        const forms = Object.keys(ch.forms), ekw = U.key(ctx, 600, 322 + 4 * 32, 'E', 24);
        U.plain(ctx, forms.length > 1 ? 'FORMAS: ' + forms.slice(1).map(f => ch.forms[f].name.replace(ch.name + ' ', '')).join(' → ') : 'SIN TRANSFORMACIONES', 600 + ekw + 10, 340 + 4 * 32, 12, forms.length > 1 ? '#ffd27a' : '#aaa', 'left', true);
        U.plain(ctx, '(+n) = técnicas alternativas que podrás elegir', 600, 322 + 5 * 32 + 6, 11, '#ffe08a');
        U.button(ctx, 800, 308, 125, 34, '¡ELEGIR!', false, null, t);
      }
      U.plain(ctx, '← → elegir · ENTER confirmar · ESC volver', W / 2, H - 10, 12, 'rgba(255,255,255,0.85)', 'center');
    }
  };

  // ---------------------------------------------------------------- TÉCNICAS ELEGIBLES (ranuras U / I / O / Espacio)
  DB.Scenes.loadout = {
    enter(g) {
      const ch = DB.Characters[g.charId]; this.ch = ch; this.lo = Object.assign({}, DB.Settings.loadouts[g.charId] || {}); this.rows = []; this.sel = 0;
      const LAB = { skill: 'DISPARO', special: 'ESPECIAL', special2: 'MOVIMIENTO', ultimate: 'DEFINITIVO' }, KEY = { skill: 'U', special: 'I', special2: 'O', ultimate: 'ESPACIO' };
      Object.keys(ch.forms).forEach((fid, fi) => { const f = ch.forms[fid];
        for (const slot of ['skill', 'special', 'special2', 'ultimate']) { const own = fi === 0 ? ch.skills[slot] : (f.skills && f.skills[slot]); if (!own) continue; const options = Array.isArray(own) ? own : [own];
          this.rows.push({ key: fi === 0 ? slot : fid + ':' + slot, slot, label: LAB[slot], k: KEY[slot], options, form: fi ? f.name.replace(ch.name + ' ', '') : null, fi }); } });
      this.rowRects = [];
    },
    change(r, d) { const n = r.options.length; this.lo[r.key] = ((this.lo[r.key] || 0) + d + n) % n; DB.Audio.play('block'); },
    start(g) { DB.Settings.loadouts[g.charId] = this.lo; DB.Settings.save(); g.startGame(g.charId, this.lo); },
    update(g) {
      const I = DB.Input, n = this.rows.length;
      if (I.wasPressed('up')) { this.sel = (this.sel + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('down')) { this.sel = (this.sel + 1) % n; DB.Audio.play('block'); }
      if (I.wasPressed('left')) this.change(this.rows[this.sel], -1); if (I.wasPressed('right')) this.change(this.rows[this.sel], 1);
      if (I.wasPressed('confirm')) { this.start(g); return; } if (I.wasPressed('back')) { g.go('charselect'); return; }
      const m = I.mouse; if (m.moved || m.clicked) {
        this.rowRects.forEach((r, i) => { if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) { this.sel = i; if (m.clicked) this.change(this.rows[i], m.x < r.x + r.w * 0.55 ? -1 : 1); } });
        if (m.clicked && m.x > 700 && m.x < 930 && m.y > 455 && m.y < 505) this.start(g);
      }
    },
    draw(g, ctx) {
      const t = g.t, ch = this.ch; U.background(ctx, t); U.text(ctx, 'ELIGE TUS TÉCNICAS', W / 2, 52, 36, ['#fff7b0', '#ffc46a'], 'center'); U.plain(ctx, ch.name, W / 2, 74, 14, '#ffe08a', 'center', true);
      U.panel(ctx, 25, 92, 250, 300, 0.7); glow(ctx, 150, 330, 110, ch.color + 'aa'); const f = idleFrame(ch, t); DB.drawFrame(ctx, f.set, f.n, 150, 380, 1, { scale: 4 });
      const rowH = Math.min(46, 330 / this.rows.length), y0 = 96; this.rowRects = [];
      U.panel(ctx, 290, 92, 645, 340, 0.75);
      this.rows.forEach((r, i) => {
        const y = y0 + i * (rowH + 4) + (r.fi ? 8 : 0), on = i === this.sel; this.rowRects.push({ x: 300, y, w: 625, h: rowH });
        ctx.fillStyle = on ? 'rgba(255,200,40,0.28)' : 'rgba(255,255,255,0.05)'; ctx.fillRect(300, y, 625, rowH); if (on) { ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = 2; ctx.strokeRect(300, y, 625, rowH); }
        const kw = U.key(ctx, 308, y + (rowH - 24) / 2, r.k, 24); U.plain(ctx, r.label + (r.form ? ` · ${r.form}` : ''), 308 + kw + 10, y + rowH / 2 + 5, 12, r.form ? '#ffe14d' : '#ffe08a', 'left', true);
        const sk = DB.Skills[r.options[this.lo[r.key] || 0]]; U.plain(ctx, '◄', 620, y + rowH / 2 + 6, 18, on ? '#ffd27a' : '#888', 'center', true); U.plain(ctx, '►', 905, y + rowH / 2 + 6, 18, on ? '#ffd27a' : '#888', 'center', true);
        U.text(ctx, sk.name, 760, y + rowH / 2 + 7, sk.name.length > 18 ? 15 : 18, on ? '#fff' : '#cde', 'center'); U.plain(ctx, `${sk.cost} Ki`, 880, y + rowH / 2 + 4, 11, '#ffc46a', 'right', true);
        if (r.options.length > 1) U.plain(ctx, `${(this.lo[r.key] || 0) + 1}/${r.options.length}`, 575, y + rowH / 2 + 5, 11, '#ffd27a', 'left', true);
      });
      const cur = this.rows[this.sel], sk = DB.Skills[cur.options[this.lo[cur.key] || 0]]; U.panel(ctx, 25, 444, 660, 62, 0.8); U.text(ctx, sk.name, 45, 474, 20, ['#fff7b0', '#ffc46a']);
      DB.Scenes.menu.wrap(ctx, sk.desc || 'Técnica de combate.', 45, 494, 620, 13); U.button(ctx, 700, 452, 235, 46, '¡COMBATE!', false, null, t);
      U.plain(ctx, '↑↓ ranura · ← → cambiar técnica · ENTER combatir · ESC volver', W / 2, H - 6, 12, 'rgba(255,255,255,0.85)', 'center');
    }
  };

  // ---------------------------------------------------------------- CONFIGURACIÓN
  DB.Scenes.settings = {
    enter(g) {
      const S = DB.Settings, yn = v => v ? 'SÍ' : 'NO', save = () => { S.apply(); S.save(); };
      this.menu = new DB.Menu([
        { label: 'VOLUMEN', value: () => '◄ ' + Math.round(S.volume * 100) + '% ►', change: d => { S.volume = Math.max(0, Math.min(1, Math.round((S.volume + d * 0.1) * 10) / 10)); save(); DB.Audio.play('hit'); } },
        { label: 'MÚSICA DE LOS MENÚS', value: () => '◄ ' + (S.music ? Math.round(S.music * 100) + '%' : 'NO') + ' ►', change: d => { S.music = Math.max(0, Math.min(1, Math.round(((S.music ?? 0.5) + d * 0.1) * 10) / 10)); save(); } },
        { label: 'CARGAR CANCIONES (TU EQUIPO)', value: () => DB.Music.user.length ? DB.Music.user.length + ' ♪ (◄ BORRAR)' : 'ELEGIR…', action: () => DB.Music.pickFiles(), change: d => { if (d < 0) DB.Music.clearUser(); else DB.Music.pickFiles(); } },
        { label: 'SONIDO', value: () => yn(!S.muted), change: () => { S.muted = !S.muted; save(); } },
        { label: 'SACUDIDA DE CÁMARA', value: () => yn(S.shake), change: () => { S.shake = !S.shake; save(); } },
        { label: 'DIFICULTAD', value: () => '◄ ' + S.difficultyName() + ' ►', change: d => { S.difficulty = (S.difficulty + d + 3) % 3; save(); } },
        { label: 'AYUDA DE CONTROLES', value: () => yn(S.showHints), change: () => { S.showHints = !S.showHints; save(); } },
        { label: 'ESCENAS DEL ANIME', value: () => yn(S.anime !== false), change: () => { S.anime = S.anime === false; save(); } },
        { label: 'CONTROLES TÁCTILES', value: () => ['◄ AUTO ►', '◄ SIEMPRE ►', '◄ NUNCA ►'][S.touchMode], change: d => { S.touchMode = (S.touchMode + d + 3) % 3; save(); } },
        { label: 'MOSTRAR HITBOXES', value: () => yn(S.showBoxes), change: () => { S.showBoxes = !S.showBoxes; save(); } },
        { label: 'VOLVER', action: () => g.go(g.settingsReturn || 'menu') }]);
    },
    update(g) { this.menu.update(); if (DB.Input.wasPressed('back')) g.go(g.settingsReturn || 'menu'); },
    draw(g, ctx) {
      if (g.settingsReturn === 'paused' && g.world) { g.world.draw(ctx); ctx.fillStyle = 'rgba(0,0,10,0.7)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); } else U.background(ctx, g.t);
      U.text(ctx, 'CONFIGURACIÓN', W / 2, 78, 46, ['#fff7b0', '#ffc46a'], 'center'); this.menu.draw(ctx, 200, 94, 560, 33, 3, g.t);
      U.plain(ctx, '↑↓ elegir · ← → cambiar · ENTER aceptar · ESC volver · los cambios se guardan solos', W / 2, H - 14, 13, 'rgba(255,255,255,0.85)', 'center');
    }
  };

  // ---------------------------------------------------------------- CONTROLES + LISTA DE MOVIMIENTOS DE CADA PERSONAJE
  DB.Scenes.controls = {
    enter() { this.page = 0; },
    update(g) {
      const I = DB.Input, n = 1 + DB.PLAYABLE.length; this.page = Math.min(Math.max(this.page | 0, 0), n - 1);
      if (I.wasPressed('left')) { this.page = (this.page + n - 1) % n; DB.Audio.play('block'); } if (I.wasPressed('right')) { this.page = (this.page + 1) % n; DB.Audio.play('block'); }
      if (I.wasPressed('back') || (I.wasPressed('confirm') && this.page === 0)) g.go(g.controlsReturn || 'menu');
    },
    draw(g, ctx) {
      if (g.controlsReturn === 'paused' && g.world) { g.world.draw(ctx); ctx.fillStyle = 'rgba(0,0,10,0.75)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); } else U.background(ctx, g.t);
      const n = 1 + DB.PLAYABLE.length; this.page = Math.min(Math.max(this.page | 0, 0), n - 1);   // la página nunca puede salirse de la lista (era el crash de la pantalla de controles)
      U.text(ctx, this.page === 0 ? 'CONTROLES' : 'MOVIMIENTOS · ' + DB.Characters[DB.PLAYABLE[this.page - 1]].name, W / 2, 58, 40, ['#fff7b0', '#ffc46a'], 'center');
      for (let i = 0; i < n; i++) { ctx.fillStyle = i === this.page ? '#ffd27a' : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(W / 2 - (n - 1) * 12 + i * 24, 78, 5, 0, 6.283); ctx.fill(); }
      if (this.page === 0) this.general(ctx); else this.moves(ctx, DB.Characters[DB.PLAYABLE[this.page - 1]]);
      U.plain(ctx, '← → cambiar de página (controles / movimientos de cada personaje) · ESC volver', W / 2, H - 4, 11, 'rgba(255,255,255,0.75)', 'center');
    },
    general(ctx) {
      const col = (x, title, rows) => { U.panel(ctx, x, 92, 430, 395); U.text(ctx, title, x + 24, 126, 19, '#ffd27a');
        rows.forEach((r, i) => { let kx = x + 24; for (const k of r[0]) { kx += U.key(ctx, kx, 138 + i * 29, k, 23) + 5; } U.plain(ctx, r[1], x + 176, 155 + i * 29, 13, '#fff', 'left', true); }); };
      col(40, 'MANO IZQUIERDA · MOVER Y ESTADOS', [[['W', 'A', 'S', 'D'], 'Mover (también flechas)'], [['SHIFT'], 'Esquivar (invulnerable un instante)'], [['SHIFT', 'J'], 'Ataque en carrera (J durante la esquiva)'], [['Q'], 'Cargar Ki · con el Ki lleno: ¡SPARKING!'], [['Q', 'J'], 'Explosión de Ki: aparta a todos (20 Ki)'], [['L', '⇧'], 'Esquiva Z: justo antes del golpe (25 Ki)'], [['L', 'Q'], '1 VS 1: Estallido al recibir un combo (50 Ki)'], [['E'], 'Transformar / volver a base'], [['ESC'], 'Pausa'], [['M'], 'Sonido (silenciar)'], [['F'], 'Pantalla completa']]);
      col(490, 'MANO DERECHA · ACCIONES', [[['J'], 'Ataque: J J J J = combo'], [['K'], 'Saltar (J en el aire = golpe aéreo)'], [['K', 'K'], '1 VS 1: volar (W/S altura) · K = bajar'], [['L'], 'Bloquear (mantener, de frente)'], [['L', 'J'], 'Rompeguardia (12 Ki)'], [['G'], '1 VS 1: agarre y lanzamiento'], [['H'], 'Golpe fuerte · justo antes de una bola: desviarla'], [['U'], 'Disparo de Ki'], [['I'], 'Técnica especial'], [['O'], 'Técnica de movimiento'], [['ESPACIO'], 'Ataque definitivo'], [['S', '+'], 'Abajo + U/I/O/ESP: técnica alternativa']]);
      U.plain(ctx, 'MANDO: A golpe · X fuerte · B salto · Y técnica · RT especial · R3 especial 2 · LT cargar · LT+RT definitivo · RB dash · LB guardia · SELECT transformar · L3 agarre', W / 2, 503, 11, '#bfe0ff', 'center', true);
      U.plain(ctx, '2 JUGADORES: el jugador 2 usa flechas + teclado numérico (1 golpe · 2 salto · 3 guardia · 4 fuerte · 5 agarre · 0 dash · 7 8 9 técnicas · INTRO definitivo · + cargar · − transformar) o un mando', W / 2, 518, 11, '#bfe0ff', 'center', true);
    },
    moves(ctx, ch) {
      const forms = Object.keys(ch.forms), keys = [['U', 'skill'], ['I', 'special'], ['O', 'special2'], ['ESPACIO', 'ultimate']];
      forms.forEach((fid, fi) => {
        const f = ch.forms[fid], x = forms.length === 1 ? 140 : 40 + fi * 450, w = forms.length === 1 ? 680 : 430; U.panel(ctx, x, 92, w, 330);
        U.text(ctx, f.name, x + 24, 128, 20, fi ? '#ffe14d' : '#fff');
        keys.forEach(([k, slot], i) => { const sk = DB.Skills[(f.skills && f.skills[slot]) || ch.skills[slot]], kw = U.key(ctx, x + 24, 150 + i * 46, k, 28);
          U.plain(ctx, sk ? sk.name : '—', x + 24 + kw + 14, 169 + i * 46, 16, '#fff', 'left', true); if (sk) U.plain(ctx, `${sk.cost} Ki`, x + w - 24, 169 + i * 46, 15, '#ffc46a', 'right', true); });
        U.plain(ctx, `Combo de ${ch.attacks.length} golpes · el último derriba`, x + 24, 160 + 4 * 46 + 12, 14, '#ffd27a', 'left', true);
        U.plain(ctx, f.next ? `E: transformar en ${ch.forms[f.next].name} (${ch.forms[f.next].cost} Ki)` : (fi ? 'E: volver a la forma base' : 'Sin transformaciones'), x + 24, 160 + 4 * 46 + 36, 14, '#ffe08a', 'left', true);
      });
      U.panel(ctx, 40, 432, 880, 56); U.plain(ctx, ch.desc, W / 2, 466, 14, '#fff', 'center', true);
    }
  };

  // ---------------------------------------------------------------- VISOR DE ANIMACIONES + GALERÍA DE SPRITES
  DB.Scenes.viewer = {
    enter() {
      this.ents = []; for (const id of ['goku', 'kidbuu', 'saibaman']) for (const f in DB.Characters[id].forms) this.ents.push({ id, f, label: `${DB.Characters[id].name} · ${DB.Characters[id].forms[f].name}`, set: DB.Characters[id].forms[f].spriteSet });
      this.ei = 0; this.ai = 0; this.gallery = false; this.page = 0; this.anim = new DB.Animator(); this.idle = 0; this.sync();
    },
    form() { const e = this.ents[this.ei]; return DB.Characters[e.id].forms[e.f]; },
    names() { const f = this.form(); return Object.keys(f.anims).filter(k => f.anims[k]); },
    sync() { const n = this.names(); this.ai = Math.max(0, Math.min(this.ai, n.length - 1)); this.anim.play(this.ents[this.ei].set, this.form().anims[n[this.ai]], true); this.idle = 0; },
    update(g, dt) {
      const I = DB.Input; if (I.wasPressed('back')) { g.go('menu'); return; }
      if (I.wasPressed('confirm')) this.gallery = !this.gallery;
      const pages = Math.ceil(Object.keys(DB.SPRITE_MANIFEST[this.ents[this.ei].set]).length / 24);
      if (I.wasPressed('left')) { if (this.gallery) this.page = (this.page + pages - 1) % pages; else { this.ei = (this.ei + this.ents.length - 1) % this.ents.length; this.ai = 0; this.sync(); } this.page = Math.min(this.page, pages - 1); }
      if (I.wasPressed('right')) { if (this.gallery) this.page = (this.page + 1) % pages; else { this.ei = (this.ei + 1) % this.ents.length; this.ai = 0; this.sync(); } }
      if (this.gallery && (I.wasPressed('up') || I.wasPressed('down'))) { this.ei = (this.ei + (I.wasPressed('down') ? 1 : this.ents.length - 1)) % this.ents.length; this.page = 0; }
      else if (I.wasPressed('up')) { this.ai = (this.ai + this.names().length - 1) % this.names().length; this.sync(); } else if (I.wasPressed('down')) { this.ai = (this.ai + 1) % this.names().length; this.sync(); }
      this.anim.update(dt); if (this.anim.done) { this.idle += dt; if (this.idle > 0.7) { this.anim.play(this.ents[this.ei].set, this.form().anims[this.names()[this.ai]], true); this.idle = 0; } }
    },
    draw(g, ctx) {
      U.background(ctx, g.t); ctx.fillStyle = 'rgba(12,10,14,0.55)'; ctx.fillRect(-DB.Config.OX, 0, DB.Config.VIEW_W, H); const e = this.ents[this.ei], man = DB.SPRITE_MANIFEST[e.set];
      U.text(ctx, this.gallery ? 'GALERÍA DE SPRITES' : 'VISOR DE ANIMACIONES', W / 2, 44, 32, ['#fff7b0', '#ffc46a'], 'center'); U.plain(ctx, e.label + `  (set: ${e.set})`, W / 2, 66, 15, '#ffe08a', 'center', true);
      if (this.gallery) {
        const keys = Object.keys(man).sort(), pages = Math.ceil(keys.length / 24), part = keys.slice(this.page * 24, this.page * 24 + 24);
        part.forEach((k, i) => { const cx = 18 + (i % 6) * 154, cy = 86 + Math.floor(i / 6) * 100, m = man[k], sc = m.w > 60 || m.h > 60 ? 1 : 2;
          ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(cx, cy, 146, 94); const fy = m.m === 'fx' ? cy + 42 : cy + 80;
          ctx.save(); ctx.beginPath(); ctx.rect(cx, cy, 146, 94); ctx.clip(); DB.drawFrame(ctx, e.set, parseInt(k, 10), cx + 73, fy, 1, { scale: sc }); ctx.restore(); U.plain(ctx, String(parseInt(k, 10)), cx + 6, cy + 14, 14, '#ffd27a', 'left', true); });
        U.plain(ctx, `Página ${this.page + 1}/${pages} · ← → página · ↑↓ cambiar personaje · ENTER volver al visor · ESC salir`, W / 2, H - 12, 13, '#fff', 'center');
      } else {
        const names = this.names(); U.panel(ctx, 20, 85, 250, 410);
        const first = Math.max(0, Math.min(this.ai - 8, names.length - 17));
        names.slice(first, first + 17).forEach((n, i) => { const sel = first + i === this.ai; if (sel) { ctx.fillStyle = 'rgba(255,200,40,0.35)'; ctx.fillRect(34, 98 + i * 23, 224, 22); } U.plain(ctx, n, 44, 114 + i * 23, 15, sel ? '#fff' : '#bcd', 'left', sel); });
        U.panel(ctx, 290, 85, 650, 410); glow(ctx, 600, 330, 150, 'rgba(255,255,255,0.12)');
        const def = this.form().anims[names[this.ai]]; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(310, 420, 610, 2);
        DB.drawFrame(ctx, e.set, this.anim.frameNumber, 600, 420, 1, { scale: def && this.anim.frameNumber && DB.SPRITE_MANIFEST[this.anim.set][String(this.anim.frameNumber).padStart(3, '0')].w > 60 ? 3 : 5 });
        U.text(ctx, names[this.ai].toUpperCase(), 315, 130, 30, ['#fff7b0', '#ffc46a']);
        U.plain(ctx, `Fotogramas: [${def.frames.join(', ')}]`, 315, 160, 16, '#fff', 'left', true); U.plain(ctx, `Tiempo: ${def.dur ? def.dur.join(' / ') + ' ms' : def.fps + ' fps'}${def.loop ? ' · en bucle' : ''}`, 315, 184, 15, '#ffe08a');
        U.plain(ctx, `Fotograma actual: ${this.anim.frameNumber}`, 315, 208, 16, '#ffd27a', 'left', true);
        U.plain(ctx, '← → personaje/forma · ↑↓ animación · ENTER galería de sprites · ESC salir', W / 2, H - 12, 13, '#fff', 'center');
      }
    }
  };
})();
