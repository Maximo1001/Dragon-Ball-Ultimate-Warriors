/* Bucle principal (paso fijo 60 Hz independiente de los FPS) y gestor de escenas (DB.Scenes):
   loading -> title -> menu -> charselect -> playing <-> paused -> results · menu -> settings / controls / viewer */
DB.Game = {
  state: 'loading', world: null, progress: 0, fps: 0, t: 0, fade: 0, mode: 'arcade', charId: 'goku', result: null, fatal: null, _acc: 0, _last: 0, _fpsN: 0, _fpsT: 0,
  TIPS: ['En el 1 VS 1, pulsa K dos veces para volar.', 'SHIFT en mitad de un combo enemigo (con 30 de Ki) te saca de él.', 'Lanza tu rayo cuando el rival lance el suyo y machaca J: ¡choque de rayos!',
    'Los definitivos se pueden cortar mientras cargan: ¡ataca al que está cargando!', 'Las esferas gigantes se esquivan moviéndote en profundidad (W / S).', 'Gana con rango S o A y puede que encuentres una Bola de Dragón.',
    'En la Corporación Cápsula compras cápsulas que te dan pequeñas ventajas contra la CPU.', 'Con las 7 Bolas de Dragón, Shenron te concede un deseo.', 'Goku y Vegeta en el mismo equipo pueden fusionarse con la tecla F.',
    'En el Torneo del Poder, un golpe fuerte contra el borde echa al rival de la plataforma.', 'L + J rompe la guardia del rival.', 'Con la cápsula SEMILLA SENZU te recuperas una vez al quedarte casi sin vida.'],
  /** Prepara el canvas (separado de init para poder probar sin bucle de animación). */
  setup(canvas) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.resize(); canvas.width = DB.Config.VIEW_W; canvas.height = DB.Config.VIEW_H; this.ctx.imageSmoothingEnabled = false; if (window.addEventListener) window.addEventListener('resize', () => this.resize()); },
  /** Vista adaptable: la altura lógica es fija (540) y el ANCHO crece con la pantalla (16:9 → 960, 19.5:9 → 1170, ultrapanorámica → 1280).
      Así el juego llena monitores anchos y móviles sin barras negras ni deformar, y los personajes conservan su tamaño. */
  resize() {
    const C = DB.Config, iw = window.innerWidth || 960, ih = window.innerHeight || 540, asp = iw / ih;
    const VW = Math.max(C.UI_W, Math.min(1280, Math.round(C.VIEW_H * asp / 2) * 2)); const changed = VW !== C.VIEW_W;
    C.VIEW_W = VW; C.OX = (VW - C.UI_W) / 2;
    if (this.canvas && this.canvas.style) { const k = Math.min(iw / VW, ih / C.VIEW_H); this.canvas.style.width = Math.floor(VW * k) + 'px'; this.canvas.style.height = Math.floor(C.VIEW_H * k) + 'px'; }
    const w = this.world; if (changed && w) { if (w.stage.data.bg) w.stage.length = VW; const cam = w.camera; cam.maxX = Math.max(0, w.stage.length - VW); cam.minX = Math.min(cam.minX, cam.maxX); cam.x = Math.max(cam.minX, Math.min(cam.maxX, cam.x)); }
  },
  init(canvas) {
    this.setup(canvas); DB.Settings.load(); DB.Input.bindMouse(canvas);
    window.addEventListener('error', e => { this.fatal = `${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`; });
    DB.Assets.load(DB.SPRITE_MANIFEST, (d, n) => { this.progress = d / n; }).then(() => this.go('title'));
    this._last = performance.now(); requestAnimationFrame(t => this.frame(t));
  },
  /** Cambia de escena. keep = no llamar a enter() (se reanuda la misma escena, p. ej. al salir de la pausa). */
  go(name, keep) { this.state = name; this.fade = 0.25; const s = DB.Scenes[name]; if (s && s.enter && !keep) s.enter(this); },
  /** Empieza una partida. En Arcade empieza por la etapa 1 (con su cartel); en los demás modos va directo al combate. */
  startGame(charId, loadout) {
    this.charId = charId; this.loadout = loadout || DB.Settings.loadouts[charId] || {}; this.stageIndex = 0;
    this.story = this.mode === 'campaign' ? DB.Campaigns[charId] : null; this.list = this.mode === 'campaign' ? DB.storyList(charId) : DB.Campaign.map(id => ({ stage: id })); const wm = this.mode === 'campaign' ? 'arcade' : this.mode === 'practice' || this.mode === 'vstory' || this.mode === 'tour' || this.mode === 'royale' || this.mode === 'boss' ? 'versus' : this.mode;   // la Historia es una campaña Arcade con capítulos propios
    this.world = new DB.World({ mode: wm, charId, loadout: this.loadout, stageIndex: 0, list: this.list, stageId: this.stageId, royale: this.mode === 'royale', boss: this.mode === 'boss' ? this.bossId : null, oppId: this.oppId, practice: this.mode === 'practice', teams: this.mode === 'versus' && !this.p2 ? this.teams : null, p2: this.mode === 'versus' && !!this.p2, vsRules: this.mode === 'vstory' || this.mode === 'tour' || (this.vsRules && this.vsRules.open) ? this.vsRules : null }); const chIntro = DB.Characters[charId].intro; if (chIntro && this.world.player.character.forms[chIntro.to] && !(this.vsRules && this.vsRules.story)) this.world.player.setForm(chIntro.to);   // los personajes con animación inicial empiezan ya en su forma final
    const begin = () => { if (this.story && this.story.intro) DB.Dialogue.play(this, this.story.intro, { mode: 'scene', stage: this.list[0].stage, next: () => this.go('stagecard') }); else this.go(wm === 'arcade' ? 'stagecard' : 'playing', wm !== 'arcade'); };
    if (chIntro && DB.Intro.has(charId)) DB.Intro.play(this, charId, begin); else begin();
  },
  /** Pasa a la siguiente etapa del Arcade conservando nivel, puntos y estado. */
  /** Tras la cartela de etapa: en la Historia se juega primero la escena previa del capítulo. */
  startChapter() { const ent = this.world.entry; if (this.story && ent && ent.pre && ent.pre.length) DB.Dialogue.play(this, ent.pre, { mode: 'scene', stage: ent.stage, next: () => this.go('playing', true) }); else this.go('playing', true); },
  /** Fin de capítulo: escena posterior (y epílogo si es el último) y luego resumen o resultados. */
  finishChapter() {
    const w = this.world, ent = w.entry, last = this.stageIndex >= this.list.length - 1, done = () => { if (w.mode === 'arcade' && !last) this.go('stageclear'); else { this.result = { win: w.mode === 'versus' ? !!w.vWin : true }; this.go('results'); } };
    const seq = []; if (this.story && ent && ent.post && ent.post.length) seq.push(ent.post); if (this.story && last && this.story.ending) seq.push(this.story.ending);
    if (seq.length) DB.Dialogue.play(this, seq, { mode: 'scene', stage: ent.stage, next: done }); else done();
  },
  nextStage() { const prev = this.world; this.stageIndex++; this.world = new DB.World({ mode: 'arcade', charId: this.charId, loadout: this.loadout, stageIndex: this.stageIndex, carry: prev, list: this.list }); this.go('stagecard'); },
  /** Pide la tipografía antes de dibujar texto (el canvas no la carga solo). */
  loadFonts() { try { if (document.fonts && document.fonts.load) { document.fonts.load('40px "Bangers"'); document.fonts.load('16px "Saira Condensed"'); document.fonts.load('bold 16px "Saira Condensed"'); } } catch (e) { /* sin red: se usa Impact */ } },
  frame(now) {
    try {
      if (!this._fontReq) { this._fontReq = 1; this.loadFonts(); }
      const dt = Math.min(0.1, (now - this._last) / 1000); this._last = now; this._acc += dt;
      this._fpsT += dt; this._fpsN++; if (this._fpsT >= 0.5) { this.fps = Math.round(this._fpsN / this._fpsT); this._fpsN = 0; this._fpsT = 0; }
      while (this._acc >= DB.Config.FIXED_DT) { this.update(DB.Config.FIXED_DT); DB.Input.endFrame(); this._acc -= DB.Config.FIXED_DT; }
      this.render();
    } catch (e) {
      // Un error ya NO congela el juego entero: se muestra el mensaje, se registra y se vuelve al menú principal.
      console.error('[CRASH]', e); this.fatal = `${e.message} (${((e.stack || '').split('\n')[1] || '').trim().split('/').pop()})`; this._acc = 0; this.crashes = (this.crashes || 0) + 1;
      try { this.world = null; this.dlg = null; this.go('menu'); } catch (e2) { console.error(e2); }
    }
    requestAnimationFrame(t => this.frame(t));
  },
  /** Pantalla completa (tecla F o botón del menú). */
  toggleFullscreen() { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) { /* no permitido en este contexto */ } },
  update(dt) {
    DB.Input.poll && DB.Input.poll();   // mandos
    if (DB.Music) DB.Music.update(this, dt);   // música de los menús
    if (DB.Cinema && DB.Cinema.active) { this.t += dt; DB.Cinema.update(dt); return; }   // cinemática del anime: el juego espera
    if (DB.Input.wasPressed('fullscreen')) this.toggleFullscreen();
    const I = DB.Input; this.t += dt; if (this.fade > 0) this.fade -= dt;
    if (I.wasPressed('debug')) { DB.Settings.showBoxes = !DB.Settings.showBoxes; DB.Settings.apply(); DB.Settings.save(); }
    if (I.wasPressed('mute')) DB.Audio.toggleMute();
    const s = DB.Scenes[this.state]; if (s) s.update(this, dt);
  },
  render() {
    const ctx = this.ctx, C = DB.Config;
    // resolución interna adaptada a la pantalla real: se dibuja en coordenadas lógicas pero a más píxeles (nítido en monitores grandes y móviles)
    const cw = this.canvas.clientWidth || C.VIEW_W, Q = Math.max(1, Math.min(3, Math.round(cw * (window.devicePixelRatio || 1) / C.VIEW_W * 2) / 2));
    if (this.canvas.width !== Math.round(C.VIEW_W * Q) || this.canvas.height !== Math.round(C.VIEW_H * Q)) { this.canvas.width = Math.round(C.VIEW_W * Q); this.canvas.height = Math.round(C.VIEW_H * Q); }
    ctx.setTransform(Q, 0, 0, Q, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#05030f'; ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H); ctx.setTransform(Q, 0, 0, Q, C.OX * Q, 0);   // todo se dibuja en el espacio de diseño 960 centrado; mundo/HUD/táctil se extienden a los lados
    if (this.state === 'loading') {
      ctx.fillStyle = '#0b0618'; ctx.fillRect(-C.OX, 0, C.VIEW_W, C.VIEW_H); DB.UI.text(ctx, 'CARGANDO...', 480, 270, 34, '#ffd23c', 'center');
      ctx.fillStyle = '#ffd23c'; ctx.fillRect(280, 300, 400 * this.progress, 10); ctx.strokeStyle = '#fff'; ctx.strokeRect(280, 300, 400, 10);
      { const T = this.TIPS, tip = T[Math.floor(this.t / 4) % T.length]; DB.UI.plain(ctx, 'CONSEJO', 480, 350, 13, '#ffd27a', 'center', true); DB.UI.plain(ctx, tip, 480, 374, 15, '#ffffff', 'center', true);
        try { const P = DB.Progress && DB.Progress.P; if (P) DB.UI.plain(ctx, `${P.zeni} ZENI  ·  ${P.balls.filter(Boolean).length} / 7 BOLAS DE DRAGÓN  ·  ${Object.keys(P.ach).length} LOGROS`, 480, 430, 12, '#9fd8ff', 'center', true); } catch (e) { /* sin progreso */ } }
    } else { const s = DB.Scenes[this.state]; if (s) s.draw(this, ctx); const m = ctx.getTransform(); if (Math.abs(m.e - C.OX * Q) > 0.5 || Math.abs(m.a - Q) > 0.01) { if (!this._tw) { this._tw = 1; console.error('[render] save/restore desequilibrado en la escena ' + this.state); } ctx.setTransform(Q, 0, 0, Q, C.OX * Q, 0); } DB.Touch.draw(ctx, this.world); }   // vigilancia: un restore() de más desplazaba todo el dibujo
    if (DB.Music && this.state !== 'loading') DB.Music.draw(ctx, this);
    if (DB.Replay) DB.Replay.capture(this, 1 / 60);   // repetición del K.O.
    if (this.state !== 'loading' && DB.Touch && DB.Touch.drawBack) DB.Touch.drawBack(ctx);   // botón VOLVER en el móvil
    if (!(DB.UI.drawTrans && DB.UI.drawTrans(ctx, this)) && this.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, this.fade / 0.25)})`; ctx.fillRect(-C.OX, 0, C.VIEW_W, C.VIEW_H); }
    // Los errores NO se ocultan: se muestran en pantalla
    const errs = DB.Assets.errors.length; if (errs || this.fatal) {
      ctx.fillStyle = 'rgba(160,0,0,0.85)'; ctx.fillRect(-C.OX, 100, C.VIEW_W, 26); ctx.fillStyle = '#fff'; ctx.font = `bold 13px ${DB.UI.BODY}`; ctx.textAlign = 'left';
      ctx.fillText(this.fatal ? 'ERROR JS: ' + this.fatal : `ERRORES DE CARGA: ${errs} (ver consola F12)${DB.ATLAS ? '' : ' · esta es la versión de desarrollo (miles de imágenes sueltas): abre index.html, el juego construido'}`, 10, 118);
    }
    if (C.DEBUG_BOXES && this.world && (this.state === 'playing')) { ctx.fillStyle = '#0f0'; ctx.font = '12px monospace'; ctx.textAlign = 'right'; ctx.fillText(`FPS ${this.fps} · luchadores ${this.world.fighters.length}`, C.UI_W + C.OX - 8, 150); }
  }
};
