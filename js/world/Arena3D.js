/* ARENA 3D del modo 1 VS 1: cámara con proyección en perspectiva real, dolly y zoom dinámicos, y un marco que gira con los luchadores.
   La simulación sigue siendo la del juego (x = lateral, y = profundidad, z = altura), pero aquí la profundidad es un plano completo:
   los luchadores rodean, esquivan de lado y si salen despedidos se estampan contra la BARRERA de energía (daño). Incluye el CHOQUE DE RAYOS.
   El ESCENARIO es 3D de verdad (WebGL: ver ArenaGL.js) y la cámara de three.js usa esta misma proyección, así que los sprites (billboards
   escalados según su distancia), sus sombras, los cráteres y los efectos 2D encajan encima sin deformarse al moverse o girar la cámara. */
/** Escenarios del 1 VS 1 (el aspecto de cada uno está en DB.ArenaGLBuild.P). R = radio o medio lado · N = 1 ring cuadrado · TH = grosor
    (altura sobre el agua o el suelo) · below = qué hay alrededor (water: mar · ground: suelo · plane: suelo infinito · void: vacío) ·
    ro = RING OUT al salir · fall = profundidad hasta el suelo · water = color del agua (salpicón) · img = miniatura de los menús. */
DB.ARENAS = {
  tp: { name: 'TORNEO DEL PODER', R: 1250, TH: 170, below: 'void' },
  cell: { name: 'JUEGOS DE CELL', img: 'px_desert', R: 1050, N: 1, TH: 60, below: 'ground', ro: true, fall: 60 },
  namek: { name: 'PLANETA NAMEK', img: 'px_namek', R: 1150, TH: 0, below: 'land', ro: false, fall: 0, water: ['#3fb8a8'] },
  kame: { name: 'ISLA KAME', img: 'px_kame', R: 1100, TH: 0, below: 'land', ro: false, fall: 0, water: ['#2a90e0'] },
  time: { name: 'SALA DEL TIEMPO', img: 'px_time', R: 1300, N: 1, TH: 0, below: 'plane', ro: false },
  space: { name: 'ÓRBITA TERRESTRE', img: 'px_space', R: 1150, TH: 120, below: 'void', ro: true },
  hell: { name: 'INFIERNO', img: 'px_hell', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  desert: { name: 'PÁRAMO', img: 'px_desert', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  budokai: { name: 'TORNEO DE ARTES MARCIALES', R: 1000, N: 1, TH: 60, below: 'ground', ro: true, fall: 60 },
  city: { name: 'CIUDAD DEL OESTE', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  vegeta: { name: 'PLANETA VEGETA', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  bills: { name: 'PLANETA DE BILLS', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  ice: { name: 'PLANETA HELADO', R: 1150, TH: 0, below: 'land', ro: false, fall: 0, water: ['#4a8ab0'] },
  lookout: { name: 'ATALAYA DE KAMISAMA', R: 1150, TH: 200, below: 'void', ro: true },
  metro: { name: 'CIUDAD ABIERTA', R: 5200, TH: 0, below: 'land', ro: false, fall: 0, exclusive: true, open: true },
  ocean: { name: 'FONDO DEL OCÉANO', R: 1150, TH: 0, below: 'land', ro: false, fall: 0 },
  rnd: { name: 'ALEATORIO', random: true },
};
DB.Arena3D = class {
  constructor(world) {
    this.w = world; this.cx = 700; this.cy = 450;
    this.theme = DB.ARENAS[world.stageKey] && !DB.ARENAS[world.stageKey].random ? world.stageKey : 'tp'; this.G = DB.ARENAS[this.theme]; this.rx = this.ry = this.G.R; this.N = this.G.N || 0;   // circular o cuadrado (N = 1)
    this.camX = this.cx; this.camY = this.cy; this.zoom = 0.7; this.DIST = 1000; this.CAMH = 340; this.FEET = 420; this.clash = null; this.t = 0; this.craters = []; this.scorch = []; this.ripples = []; this.lifts = [];
    this.resetFrame(); this.gl = DB.ArenaGL.get(this);   // escenario 3D (null si el navegador no tiene WebGL: entonces se dibuja uno 2D sencillo)
  }
  // ---------- Geometría ----------
  /** Marca de quemadura en el suelo (explosiones de Ki). */
  addScorch(x, y, r, c) { if (!this.inside(x, y, 10)) return; if (this.scorch.length >= 18) this.scorch.shift(); [x, y] = this.toW(x, y); this.scorch.push({ x, y, r, c: c || '60,40,30', t: 0 }); }
  /** DESTRUCCIÓN: explosión en el suelo (x,y en coordenadas de combate; r = radio; pow 1 bola · 2 bola grande o rayo · 3 definitivo).
      Deja cráter y quemadura (los de los definitivos no se borran), humo que sigue saliendo un rato y rompe el decorado que alcanza (ArenaGL.smash). */
  blast(x, y, r, pow, c) {
    const w = this.w; pow = pow || 1; const [wx, wy] = this.toW(x, y), inA = this.inside(x, y, -40);
    if (inA && pow >= 2) { if (this.craters.length >= 22) { const i = this.craters.findIndex(q => !q.big); this.craters.splice(i >= 0 ? i : 0, 1); } this.craters.push({ x: wx, y: wy, r: r * (pow >= 3 ? 0.75 : 0.5), t: 0, big: pow >= 3 }); }
    if (inA) { if (this.scorch.length >= 18) { const i = this.scorch.findIndex(q => !q.keep); this.scorch.splice(i >= 0 ? i : 0, 1); } this.scorch.push({ x: wx, y: wy, r: r * (pow >= 3 ? 1.1 : 0.8), c: c || '60,40,30', t: 0, keep: pow >= 3 }); }
    if (pow >= 2) { (this.fumes = this.fumes || []).push({ x: wx, y: wy, t: 0, life: pow >= 3 ? 14 : 5, r: r * 0.5 }); if (this.fumes.length > 10) this.fumes.shift(); }
    if (this.gl && DB.ArenaGLBuild.smash) { const n = DB.ArenaGLBuild.smash(this.gl, wx, wy, r * (pow >= 3 ? 1.5 : pow >= 2 ? 1.1 : 0.8), pow); if (n) { w.cameraShake(4 + n); DB.Audio.play('explosion'); } }
  }
  /** ¿Está (x,y) dentro de la plataforma? m = margen hacia dentro. */
  inside(x, y, m) { [x, y] = this.toW(x, y); m = m || 0; const a = (x - this.cx) / (this.rx - m), b = (y - this.cy) / (this.ry - m); return this.N ? Math.max(Math.abs(a), Math.abs(b)) <= 1 : a * a + b * b <= 1; }
  edgeK(x, y) { [x, y] = this.toW(x, y); const a = (x - this.cx) / this.rx, b = (y - this.cy) / this.ry; return this.N ? Math.max(Math.abs(a), Math.abs(b)) : Math.sqrt(a * a + b * b); }
  /** Mantiene al luchador sobre la plataforma; si un golpe fuerte lo estampa contra la barrera, recibe daño. */
  /** BARRERA DE ENERGÍA en el borde de la plataforma: nadie sale (tampoco volando). Si un luchador sale despedido con fuerza contra ella,
      rebota, pierde un poco de vida (3% + según la velocidad) y la barrera se ilumina en el punto del choque. */
  constrain(f) {
    if (f.ringOut) return; const k = this.edgeK(f.x, f.y); if (k <= 1) return;
    if ((this.G.ro || this.w.royale) && !this.w.bossCfg && this.w.v && this.w.v.phase === 'fight' && !this.w.practice && !(this.w.rules && this.w.rules.story) && (f.state === 'hurt' || f.state === 'knockdown') && f.z < 40 && Math.abs(f.kbx || 0) > 380) { this.ringOut(f); return; }   // JUEGOS DE CELL: fuera del ring = RING OUT
    { const [wx, wy] = this.toW(f.x, f.y); [f.x, f.y] = this.toS(this.cx + (wx - this.cx) / k, this.cy + (wy - this.cy) / k); }
    const sp = Math.abs(f.kbx || 0), v = this.w.v;
    if (sp > 260 && (f.state === 'hurt' || f.state === 'knockdown') && !(f.wallCd > 0) && v && v.phase === 'fight') {
      const w = this.w, dmg = Math.round(f.stats.maxHp * (0.03 + Math.min(0.03, (sp - 260) / 15000)));
      f.hp = Math.max(f.immortal ? 1 : 0, f.hp - dmg); f.kbx = -f.kbx * 0.35; f.wallCd = 0.5; if (f === w.opp && w.vsStats) w.vsStats.wall = (w.vsStats.wall || 0) + 1; if (f.hp <= 0 && f.alive) { f.alive = false; f.setState('dying'); f.play('death', true); }
      const [rwx, rwy] = this.toW(f.x, f.y), a = Math.atan2((rwy - this.cy) / this.ry, (rwx - this.cx) / this.rx); this.ripples.push({ a, t: 0, z: f.z });
      w.effects.impact(f.x, f.y - f.z - 70, 4); w.effects.shockwave(f.x, f.y - f.z - 70, 170, '150,220,255'); w.effects.kiBoom(f.x, f.y - f.z - 60, 40 + Math.min(40, sp / 30), '120,200,255'); w.effects.flash(0.22, '200,235,255'); w.cameraShake(11); w.hitStop = 0.12; this.punch = Math.max(this.punch || 0, 0.12); DB.Audio.play('bigBoom');
      if (f.blownT > 0) { f.blownT = 0; f.vz = Math.max(f.vz || 0, 260); f.z = Math.max(f.z, 2); f.setState('knockdown'); f.kdGround = null; f.play(f.form.anims.wallHit ? 'wallHit' : 'down', true); f.wallPose = 0.25; }   // se estampa contra la barrera (pose de impacto) y cae
      w.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 14, `¡CHOQUE! -${dmg}`, '#9fe0ff', 22);
    }
  }
  ringOut(f) {
    const w = this.w; f.ringOut = true; f.rofall = 0; f.rovz = this.G.fall ? -60 : -120; f.splashed = false; f.kbx = 0; w.effects.flash(0.35); w.cameraShake(5); DB.Audio.play('bigBoom');
    w.msgRO = { t: 1.6, who: f };
  }
  // ---------- Cámara que gira ----------
  /* El combate se simula en un MARCO que gira con los luchadores: la línea que los une se mantiene siempre horizontal en pantalla (de perfil),
     así que la cámara orbita alrededor de ellos cuando uno rodea al otro (como en los juegos de lucha 3D). El escenario vive en el MUNDO:
     mundo = W + R(th)·(combate − S). toW/toS convierten; proj proyecta coordenadas de combate y projW las del mundo. */
  resetFrame() { this.th = 0; this.Wx = this.Sx = this.cx; this.Wy = this.Sy = this.cy; }
  toW(x, y) { const th = this.th || 0; if (!th && this.Wx === this.Sx && this.Wy === this.Sy) return [x, y]; const c = Math.cos(th), s = Math.sin(th), dx = x - this.Sx, dy = y - this.Sy; return [this.Wx + dx * c - dy * s, this.Wy + dx * s + dy * c]; }
  toS(x, y) { const th = this.th || 0; if (!th && this.Wx === this.Sx && this.Wy === this.Sy) return [x, y]; const c = Math.cos(th), s = Math.sin(th), dx = x - this.Wx, dy = y - this.Wy; return [this.Sx + dx * c + dy * s, this.Sy - dx * s + dy * c]; }
  projW(x, y, z) { const [a, b] = this.toS(x, y); return this.proj(a, b, z); }
  /** Gira el marco para que los luchadores vuelvan a quedar de perfil. Rota sus posiciones (y las de las bolas en vuelo) alrededor de su punto medio
      y compone ese giro en la transformación del mundo, así que respecto al escenario nadie se mueve: lo que gira es la cámara. */
  orbit(dt) {
    const w = this.w, p = w.player, o = w.opp; if (this.th == null) this.resetFrame();
    if (w.royale || w.bossCfg) return;   // TORNEO DEL PODER y JEFES: la cámara no gira (el escenario y las zonas de ataque quedan fijos)
    if (!p || !o || p.ringOut || o.ringOut || this.clash || w.beams.some(b => b.on) || p.grabbedBy || o.grabbedBy || p.state === 'grab' || o.state === 'grab') return;
    const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy); if (d < 70) return;
    let phi = Math.atan2(dy, dx); if (phi > Math.PI / 2) phi -= Math.PI; else if (phi < -Math.PI / 2) phi += Math.PI;   // alinear con el eje (sin dar la vuelta a nadie)
    if (Math.abs(phi) < 0.002) return; const del = phi * Math.min(1, dt * 3.2), mx = (p.x + o.x) / 2, my = (p.y + o.y) / 2;
    const c = Math.cos(-del), s = Math.sin(-del), rot = e => { const ex = e.x - mx, ey = e.y - my; e.x = mx + ex * c - ey * s; e.y = my + ex * s + ey * c; };
    const [wmx, wmy] = this.toW(mx, my); this.Wx = wmx; this.Wy = wmy; this.Sx = mx; this.Sy = my; this.th = (this.th || 0) + del;
    rot(p); rot(o); for (const q of w.projectiles) if (q.on) rot(q); if (w.genki && w.genki.on) rot(w.genki);
  }
  // ---------- Cámara ----------
  update(dt) {
    const w = this.w, p = w.player, o = w.opp; this.t += dt; this.dtLast = dt; if (!p || !o) return; this.orbit(dt);
    const live = [p, o].filter(f => !f.ringOut), mx = live.length ? live.reduce((s, f) => s + f.x, 0) / live.length : this.cx, my = live.length ? live.reduce((s, f) => s + f.y, 0) / live.length : this.cy;
    const ady = Math.abs(p.y - o.y), dx = Math.abs(p.x - o.x) + ady * 1.7 + Math.abs(p.z - o.z) * 1.3, W = DB.Config.VIEW_W;
    // ENCUADRE: plano general por defecto (se ve el escenario alrededor) y se abre mucho más cuando se separan, en horizontal y en altura (vuelo)
    const adz = Math.abs(p.z - o.z); let zt = Math.max(0.36, Math.min(0.78, (W * 0.42) / (dx + 260), 330 / (adz + 230)));
    const Dt = Math.max(950, Math.min(2500, 950 + dx * 0.9 + adz * 0.6));   // DOLLY: la cámara retrocede de verdad (no solo amplía): menos deformación de perspectiva y más escenario a la vista
    const v = w.v, ev = v && v.phase === 'event' && v.ev, evL = ev && (ev.e.lines || [])[ev.i], evF = evL && (evL[0] === p.character.id ? p : evL[0] === o.character.id ? o : null);   // SUCESO: la cámara se acerca a quien habla
    if (ev) zt = Math.min(1.05, zt * (evF ? 1.35 : 1.15));
    if (this.clash) zt = Math.min(zt * 1.12, 1);
    if (p.cine || o.cine) zt = Math.min(1, Math.max(zt * 1.35, 0.6));   // definitivo cinemático: plano más cerrado
    const lead = live.reduce((a, f) => a + ((f.state === 'hurt' || f.state === 'knockdown') ? (f.kbx || 0) * 0.12 : 0), 0) / Math.max(1, live.length);   // la cámara se adelanta hacia donde sale despedido el golpeado
    const kof = v && v.phase === 'ko' && v.t < 2 && w.koFocus; if (v && v.phase === 'ko' && v.t < 2) zt = Math.min(1.25, zt * (kof ? 1.6 : 1.35)); this.punch = (this.punch || 0) * Math.pow(0.004, dt); zt += this.punch;   // zoom dramático en el K.O.
    const k = Math.min(1, (this.punch > 0.02 ? 9 : 2.4) * dt), kz = this.punch > 0.02 ? k : Math.min(1, (zt < this.zoom ? 4 : 1.8) * dt);   // cámara suave; se abre antes de lo que se cierra (nadie se sale del plano)
    this.roll = (this.roll || 0) * Math.pow(0.0015, dt);   // inclinación de cámara (golpes fuertes): vuelve sola a cero
    this.zoom += (zt - this.zoom) * kz; this.DIST += (Dt - this.DIST) * Math.min(1, dt * 2.5); this.CAMH = this.DIST * 0.34; this.camX += ((kof ? (mx + w.koFocus.x) / 2 : evF ? mx * 0.45 + evF.x * 0.55 : mx + lead) - this.camX) * (ev ? Math.min(1, dt * 1.6) : k); this.camY += (my + ady * 0.3 - this.camY) * k;   // si uno está muy cerca de la cámara, ésta retrocede para que se vean los dos
    const az = live.length ? live.reduce((a, f) => a + Math.max(0, f.z), 0) / live.length : 0; this.lift = (this.lift || 0) + (az * 0.85 - (this.lift || 0)) * k;   // la cámara sube con el combate aéreo
    for (const f of (w.royale ? w.fighters : [p, o])) { const kd = f.state === 'knockdown' && f.z <= 0; if (kd && !f._kd && !f.ringOut && this.inside(f.x, f.y) && this.craters.length < 14) { { const [wx, wy] = this.toW(f.x, f.y); this.craters.push({ x: wx, y: wy, r: 34 + Math.random() * 16, t: 0 }); } w.effects.dust(f.x, f.y); w.effects.dust(f.x + 20, f.y); } f._kd = kd; }   // cráteres donde caen los derribos
    this.updAmbient(dt);
    if (this.G.open && this.gl && this.gl.brk) for (const f of (w.royale ? w.fighters : [p, o])) {   // CIUDAD ABIERTA: el que sale despedido contra un edificio lo atraviesa y lo derrumba
      const sp = Math.abs(f.kbx || 0); if (sp < 300 || !(f.state === 'hurt' || f.state === 'knockdown') || f.z > 4200 || f.ringOut) {   // si no, los edificios son sólidos: se rodean o se vuela por encima
        if (f.ringOut) continue; const [fx, fy] = this.toW(f.x, f.y);
        for (const b of this.gl.brk) { if (b.dead || b.kind !== 'collapse' || f.z > (b.h || 600) - 10) continue; const hw = (b.w || b.r * 2) / 2 + 26, hd = (b.d || b.r * 2) / 2 + 26, dx = fx - b.x, dy = fy - b.z; if (Math.abs(dx) >= hw || Math.abs(dy) >= hd) continue;
          const px = hw - Math.abs(dx), py = hd - Math.abs(dy); let nx = fx, ny = fy; if (px < py) nx = b.x + Math.sign(dx || 1) * hw; else ny = b.z + Math.sign(dy || 1) * hd; [f.x, f.y] = this.toS(nx, ny); break; }
        continue; } const [fx, fy] = this.toW(f.x, f.y);
      for (const b of this.gl.brk) { if (b.dead || b.kind !== 'collapse' || f.z > (b.h || 600)) continue; if (Math.abs(fx - b.x) > (b.w || b.r * 2) / 2 + 30 || Math.abs(fy - b.z) > (b.d || b.r * 2) / 2 + 30) continue;
        DB.ArenaGLBuild.smash(this.gl, b.x, b.z, 10, 2); const dmg = Math.round(f.stats.maxHp * 0.04); f.hp = Math.max(f.immortal ? 1 : 1, f.hp - dmg); f.kbx *= 0.25;
        w.effects.kiBoom(f.x, f.y - f.z - 60, 70, '200,190,170', true); w.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 14, `¡DERRUMBE! -${dmg}`, '#ffd27a', 24); w.cameraShake(12); w.hitStop = Math.max(w.hitStop, 0.12); DB.Audio.play('bigBoom'); this.punch = Math.max(this.punch || 0, 0.15); break; } }
    if (this.gl && DB.ArenaGL.ok && DB.ArenaGLBuild.decal) {   // CRÁTERES Y QUEMADURAS en 3D (calcomanías en el suelo de la escena): perspectiva real y tapados por lo que tienen delante
      const GB = DB.ArenaGLBuild, ins = q => this.inside(...this.toS(q.x, q.y), -10);
      for (const c of this.craters) if (!c.d) c.d = GB.decal(this.gl, c.x, c.y, c.r * (c.big ? 1.9 : 1.5), c.big ? 'bigcrater' : 'crater', ins(c), true);
      for (const q of this.scorch) { if (!q.d) q.d = GB.decal(this.gl, q.x, q.y, q.r * 1.5, 'scorch', ins(q), true); q.d.material.opacity = Math.min(1, q.t * 6) * Math.max(0, 1 - q.t / 14); }
      if (this._dk) for (const q of this._dk) if (!this.craters.includes(q) && !this.scorch.includes(q) && q.d) { this.gl.scene.remove(q.d); q.d.geometry.dispose(); q.d.material.dispose(); q.d = null; }
      this._dk = this.craters.concat(this.scorch); }
    for (const c of this.craters) c.t += dt; for (let i = this.ripples.length - 1; i >= 0; i--) if ((this.ripples[i].t += dt) > 0.8) this.ripples.splice(i, 1);
    for (const f of (w.royale ? w.fighters : [p, o])) if (f.wallCd > 0) f.wallCd -= dt;
    for (let i = this.scorch.length - 1; i >= 0; i--) { const q = this.scorch[i]; q.t += dt; if (q.keep && q.t > 10) q.t = 10; if (q.t > 14) this.scorch.splice(i, 1); }
    if (this.fumes) for (let i = this.fumes.length - 1; i >= 0; i--) { const F = this.fumes[i]; F.t += dt; if (F.t > F.life) { this.fumes.splice(i, 1); continue; }   // HUMO que sigue saliendo de los cráteres y de lo que se ha roto
      if (Math.random() < dt * 5 * (1 - F.t / F.life) && w.effects.smoke.length < 50) { const [sx, sy] = this.toS(F.x + (Math.random() - 0.5) * F.r, F.y + (Math.random() - 0.5) * F.r * 0.5), L = 2 + Math.random() * 1.5; w.effects.smoke.push({ x: sx, y: sy, vx: (Math.random() - 0.5) * 20, vy: -30 - Math.random() * 30, r0: 20 + F.r * 0.15, r1: 70 + F.r * 0.4, life: L, max: L, c: Math.random() < 0.5 ? '70,64,62' : '96,90,86' }); }
      if (F.life > 6 && Math.random() < dt * 3 * (1 - F.t / F.life)) { const [sx, sy] = this.toS(F.x + (Math.random() - 0.5) * F.r, F.y); w.effects.emit(sx, sy - 10, { vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 80, g: -10, life: 1.2, size: 3, color: Math.random() < 0.5 ? '#ffb040' : '#ff6a20' }); } }
    for (const f of (w.royale ? w.fighters : [p, o])) if ((f.state === 'charge' || f.state === 'transform' || f.state === 'powerup') && f.z < 10 && this.lifts.length < 40 && Math.random() < dt * 14)   // al cargar Ki se levantan piedrecitas
      this.lifts.push({ ...(([x, y]) => ({ x, y }))(this.toW(f.x + (Math.random() - 0.5) * 150, f.y + (Math.random() - 0.5) * 60)), z: 0, vz: 40 + Math.random() * 90, s: 3 + Math.random() * 6, r: Math.random() * 6, t: 0, life: 1.2 + Math.random() * 0.8 });
    for (let i = this.lifts.length - 1; i >= 0; i--) { const L = this.lifts[i]; L.t += dt; L.z += L.vz * dt; L.r += dt * 3; if (L.t > L.life) this.lifts.splice(i, 1); }
    for (const f of (w.royale ? w.fighters : [p, o])) if (f.ringOut) { f.rovz -= 1400 * dt; f.rofall -= f.rovz * dt; const G = this.G;
      if (G.below === 'water' && !f.splashed && f.rofall > (G.TH || 0) + 10) { f.splashed = true; const c = G.water[0].match(/\w\w/g).map(h => parseInt(h, 16)).join(','); w.effects.kiBoom(f.x, f.y - 20, 70, c); w.effects.shockwave(f.x, f.y - 10, 160, '255,255,255'); w.effects.ground('landDust', f.x, f.y, 1, 1.4); w.effects.ground('landDust', f.x, f.y, -1, 1.4); DB.Audio.play('bigBoom'); }   // ¡al agua!
      if (G.fall && f.rofall > G.fall) { f.rofall = G.fall; f.rovz = 0; } }   // cae al suelo (o se hunde en el agua)   // en los Juegos de Cell cae al suelo del páramo (el ring está algo elevado)
    if (w.msgRO && (w.msgRO.t -= dt) <= 0) w.msgRO = null;
  }
  sc(y) { return this.zoom * this.DIST / Math.max(160, this.camY - y + this.DIST); }   // mayor y = más cerca de la cámara
  get hor() { return this.FEET - this.CAMH * this.zoom; }
  /** Proyección de un punto del mundo a la pantalla (coordenadas del lienzo completo). */
  proj(x, y, z) { const s = this.sc(y); return [DB.Config.VIEW_W / 2 + (x - this.camX) * s, this.hor + (this.CAMH - (z || 0)) * s, s]; }
  // ---------- Dibujo ----------
  draw(ctx) {
    const w = this.w, C = DB.Config, cam = w.camera; ctx.save(); ctx.translate(-C.OX + (cam.ox | 0), (cam.oy | 0) + (this.lift || 0) * this.zoom * 0.9);
    if (Math.abs(this.roll || 0) > 0.0005) { const cxs = C.VIEW_W / 2 + C.OX, cys = C.VIEW_H * 0.55, zs = 1 + Math.abs(this.roll) * 2.2; ctx.translate(cxs, cys); ctx.rotate(this.roll); ctx.scale(zs, zs); ctx.translate(-cxs, -cys); }   // plano holandés en los impactos
    const GL = DB.ArenaGL.ok && this.gl === DB.ArenaGL.cur ? this.gl : null, ents = []; for (const f of w.fighters) ents.push(f); for (const q of w.projectiles) if (q.on) ents.push(q); for (const b of w.beams) if (b.on) ents.push(b); if (w.genki.on) ents.push(w.genki);
    const cY = this.toS(this.cx, this.cy)[1];   // profundidad (en cámara) del centro del escenario
    const behind = ents.filter(e => e.ringOut && e.y < cY), front = ents.filter(e => !(e.ringOut && e.y < cY)); behind.sort((a, b) => a.y - b.y);
    // ESCENARIO 3D: si alguien cae por el lado lejano, se dibuja entre el fondo y la plataforma (la plataforma lo tapa)
    if (GL) { DB.ArenaGL.frame(this, GL); if (behind.length) { DB.ArenaGL.draw(ctx, 1); for (const e of behind) this.drawEnt(ctx, e); DB.ArenaGL.draw(ctx, 2); } else DB.ArenaGL.draw(ctx, 3); }
    else { this.drawFallback(ctx, 0); for (const e of behind) this.drawEnt(ctx, e); this.drawFallback(ctx, 1); }
    this.drawAmbient(ctx, false, cY);   // AMBIENTE: partículas 3D lejanas
    this.drawDecals(ctx); if (!GL) this.drawLights(ctx);   // cráteres, quemaduras, piedras que se levantan y barrera (con WebGL la luz del Ki ilumina el escenario de verdad)
    front.sort((a, b) => a.y - b.y); for (const e of front) this.drawEnt(ctx, e);
    if (GL && GL.occ.some(o => o.lay === 2)) DB.ArenaGL.draw(ctx, 4);   // pilares, árboles o postes que quedan entre la cámara y el combate: delante y translúcidos
    if (this.clash) this.drawClash(ctx);
    this.drawAmbient(ctx, true, cY);   // y las cercanas a la cámara, por delante de todo (profundidad)
    // efectos (partículas, ondas): se proyectan a la profundidad media del combate
    const my = (w.player.y + w.opp.y) / 2, [ex, ey, es] = this.proj(this.camX, my, 0); ctx.save(); ctx.translate(ex, ey); ctx.scale(es, es); ctx.translate(0, -my); w.effects.draw(ctx, this.camX); ctx.restore();
    ctx.restore(); w.effects.drawFlash(ctx);
  }
  /** Billboard: la entidad se dibuja con su propio código, trasladada y escalada a su posición proyectada. */
  drawEnt(ctx, e) {
    if (e instanceof DB.Beam && (e.ky || e.kz)) {   // rayo apuntado: se proyectan su inicio y su final y se dibuja girado entre ambos
      const L = e.len, ex = e.x0 + e.dir * L, [ax, ay, as] = this.proj(e.x0, e.y, e.z), [bx, by] = this.proj(ex, e.y + e.ky * L, e.z + e.kz * L), sl = Math.hypot(bx - ax, by - ay) / as;
      const o = { x0: e.x0, y: e.y, z: e.z, len: e.len, dir: e.dir }; ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(by - ay, bx - ax)); ctx.scale(as, as);
      e.x0 = 0; e.y = 0; e.z = 0; e.len = sl; e.dir = 1; try { e.draw(ctx, 0, this.w.effects); } finally { Object.assign(e, o); ctx.restore(); } return;
    }
    const x0 = e instanceof DB.Beam ? e.x0 : e.x, [sx, sy, s] = this.proj(x0, e.y, 0); ctx.save(); ctx.translate(sx, sy + (e.rofall || 0) * s); ctx.scale(s, s); ctx.translate(0, -e.y);
    if (e.ringOut && this.G.below === 'water') ctx.globalAlpha = Math.max(0.15, 1 - Math.max(0, (e.rofall || 0) - (this.G.TH || 0)) / 110); else if (e.ringOut && this.theme !== 'cell' && this.G.below !== 'ground') ctx.globalAlpha = Math.max(0, 1 - (e.rofall || 0) / 600);
    e.draw(ctx, x0, this.w.effects); ctx.restore();
  }
  /** Punto del borde en el MUNDO (t = ángulo 0..2π, k = fracción del radio). En el ring cuadrado recorre el perímetro del cuadrado (esquinas exactas). */
  ringW(t, k) { let c, s; if (this.N) { let u = ((t / 6.2832) % 1 + 1) % 1 * 8; const P = [[1, 0], [1, 1], [-1, 1], [-1, -1], [1, -1], [1, 0]], L = [1, 2, 2, 2, 1]; let i = 0; while (i < 4 && u > L[i]) { u -= L[i]; i++; } const f = u / L[i]; c = P[i][0] + (P[i + 1][0] - P[i][0]) * f; s = P[i][1] + (P[i + 1][1] - P[i][1]) * f; } else { c = Math.cos(t); s = Math.sin(t); }
    return [this.cx + c * this.rx * k, this.cy + s * this.ry * k]; }
  ring(t, k, z) { const [wx, wy] = this.ringW(t, k), [x, y] = this.projW(wx, wy, z || 0); return [x, y]; }
  path(ctx, k, z, n) { n = n || 72; ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = this.ring(i / n * 6.2832, k, z); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
  /** Marcas del combate sobre el suelo (cráteres de las caídas, quemaduras de Ki, piedrecitas que se levantan al cargar) y, en el Torneo del Poder,
      la BARRERA de energía del borde (cortina translúcida, más visible cerca de los luchadores, con ondas donde alguien choca). */
  /** Cuánto se aplasta un círculo del suelo en (wx,wy) del mundo visto desde la cámara (altura / distancia). */
  flat(wx, wy) { return Math.min(0.8, this.CAMH / Math.max(160, this.camY - this.toS(wx, wy)[1] + this.DIST)); }
  drawDecals(ctx) {
    for (const F of (this.w.bossFx || [])) { if (F.t < 0) continue; const q = Math.min(1, F.t / F.dur), hit = F.t >= F.dur, a = hit ? Math.max(0, 1 - (F.t - F.dur - (F.spin || 0)) / 0.4) : 1;   // ZONAS DE ATAQUE DEL JEFE (avisos rojos en el suelo)
      ctx.save(); ctx.globalAlpha = a;
      if (F.k === 'sweep') { const [ox, oy] = this.proj(F.x, F.y, 0), sp = F.t - F.dur, live = sp >= 0, aa = live ? 1 : Math.min(1, F.t / F.dur);   // BARRIDO: aviso en abanico y luego el rayo girando
        if (!live) { ctx.beginPath(); ctx.moveTo(ox, oy); for (let i = 0; i <= 24; i++) { const an = F.a0 + F.dir * F.arc * i / 24, [px, py] = this.proj(F.x + Math.cos(an) * F.len, F.y + Math.sin(an) * F.len, 0); ctx.lineTo(px, py); } ctx.closePath(); ctx.fillStyle = `rgba(255,40,30,${0.1 + 0.15 * aa})`; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,70,50,0.8)'; ctx.stroke(); }
        else if (sp <= F.spin) { const dx = Math.cos(F.a), dy = Math.sin(F.a), nx = -dy * F.w / 2, ny = dx * F.w / 2, P = [[F.x + nx, F.y + ny], [F.x + dx * F.len + nx, F.y + dy * F.len + ny], [F.x + dx * F.len - nx, F.y + dy * F.len - ny], [F.x - nx, F.y - ny]].map(([x, y]) => this.proj(x, y, 40));
          ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = 'rgba(255,190,120,0.55)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,230,0.9)'; ctx.stroke(); }
        ctx.restore(); continue; }
      if (F.k === 'line') { const dx = Math.cos(F.a), dy = Math.sin(F.a), nx = -dy * F.w / 2, ny = dx * F.w / 2, P = [[F.x + nx, F.y + ny], [F.x + dx * F.len + nx, F.y + dy * F.len + ny], [F.x + dx * F.len - nx, F.y + dy * F.len - ny], [F.x - nx, F.y - ny]].map(([x, y]) => this.proj(x, y, 0));
        ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = hit ? 'rgba(255,240,200,0.55)' : `rgba(255,40,30,${0.16 + 0.16 * q})`; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,60,40,0.9)'; ctx.stroke(); }
      else { const [x, y, s] = this.proj(F.x, F.y, 0), rx = F.r * s, ry = rx * this.flat(...this.toW(F.x, F.y));
        ctx.fillStyle = hit ? 'rgba(255,230,180,0.5)' : 'rgba(255,40,30,0.16)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); if (!hit) { ctx.fillStyle = 'rgba(255,60,40,0.32)'; ctx.beginPath(); ctx.ellipse(x, y, rx * q, ry * q, 0, 0, 6.283); ctx.fill(); }
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,70,50,0.95)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.stroke(); }
      ctx.restore(); }
    if (!(this.gl && DB.ArenaGL.ok)) for (const c of this.craters) { const [x, y, s] = this.projW(c.x, c.y, 0), k = Math.min(1, c.t * 8), rx = c.r * s * 1.4 * k, ry = rx * this.flat(c.x, c.y);
      if (c.big) { ctx.fillStyle = 'rgba(40,30,22,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, rx * 1.25, ry * 1.25, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(16,12,10,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.2, rx * 0.5, ry * 0.45, 0, 0, 6.283); ctx.fill(); for (let i = 0; i < 9; i++) { const an = i * 0.698 + c.r, d = 1.1 + (i % 3) * 0.08; ctx.fillStyle = i % 2 ? 'rgba(120,104,88,0.85)' : 'rgba(80,68,56,0.85)'; ctx.fillRect(x + Math.cos(an) * rx * d - 3 * s * 4, y + Math.sin(an) * ry * d - 2 * s * 4, 6 * s * 4, 4 * s * 4); } }
      ctx.fillStyle = 'rgba(50,40,30,0.4)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(30,24,18,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.15, rx * 0.65, ry * 0.6, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,235,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    if (!(this.gl && DB.ArenaGL.ok)) for (const c of this.scorch) { const [x, y, s] = this.projW(c.x, c.y, 0), a = Math.min(1, c.t * 6) * Math.max(0, 1 - c.t / 14), rx = c.r * s * 1.5, ry = rx * this.flat(c.x, c.y);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(30,22,16,${0.55 * a})`); g.addColorStop(0.55, `rgba(60,44,30,${0.3 * a})`); g.addColorStop(1, 'rgba(60,44,30,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.283); ctx.fill();
      if (c.t < 2.5) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${c.c},${(1 - c.t / 2.5) * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, rx * 0.55, 0, 6.283); ctx.stroke(); } ctx.restore(); }
    for (const L of this.lifts) { const [x, y, s] = this.projW(L.x, L.y, L.z), a = Math.min(1, (L.life - L.t) * 3), q = L.s * s; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(L.r); ctx.fillStyle = '#7d7466'; ctx.fillRect(-q / 2, -q / 2, q, q * 0.8); ctx.fillStyle = '#b8ae96'; ctx.fillRect(-q / 2, -q / 2, q, q * 0.3); ctx.restore(); }
    const TP = this.theme === 'tp'; if (!TP && this.G.below !== 'land') return;   // A RAS DE SUELO: la barrera solo se ve cuando alguien se acerca al límite o choca
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 72; i++) { const a0 = i / 72 * 6.2832, a1 = (i + 1) / 72 * 6.2832, [x0, y0] = this.ring(a0, 1, 0), [x1, y1] = this.ring(a1, 1, 0), [x2, y2] = this.ring(a1, 1, 170), [x3, y3] = this.ring(a0, 1, 170);
      let near = 0; for (const f of [this.w.player, this.w.opp]) if (f) { const [fwx, fwy] = this.toW(f.x, f.y), fa = Math.atan2((fwy - this.cy) / this.ry, (fwx - this.cx) / this.rx); const da = Math.abs(((a0 - fa + 9.42) % 6.2832) - 3.1416); near = Math.max(near, Math.max(0, 1 - da / 0.5) * Math.max(0, (this.edgeK(f.x, f.y) - 0.7) / 0.3)); }
      for (const r of this.ripples) { const da = Math.abs(((a0 - r.a + 9.42) % 6.2832) - 3.1416); near = Math.max(near, Math.max(0, 1 - da / (0.15 + r.t * 0.8)) * (1 - r.t / 0.8) * 2); }
      const al = (TP ? 0.03 : 0) + 0.25 * near; if (al < 0.035 && (!TP || y0 > this.projW(this.cx, this.cy, 0)[1])) continue;   // el arco cercano a la cámara casi invisible para no tapar
      const g = ctx.createLinearGradient(0, y0, 0, y3); g.addColorStop(0, `rgba(120,200,255,${al})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
    if (TP) { ctx.strokeStyle = 'rgba(150,220,255,0.5)'; ctx.lineWidth = 2; this.path(ctx, 1, 2, 120); ctx.stroke(); } ctx.restore();
  }
  /** Escenario 2D sencillo si el navegador no tiene WebGL. part 0: cielo · 1: plataforma. */
  drawFallback(ctx, part) {
    const C = DB.Config, P = DB.ArenaGLBuild.P[this.theme] || DB.ArenaGLBuild.P.tp;
    if (!part) { const g = ctx.createLinearGradient(0, this.hor - 400, 0, this.hor + 200); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); ctx.fillStyle = g; ctx.fillRect(-200, -900, C.VIEW_W + 400, C.VIEW_H + 1800); return; }
    this.path(ctx, 1, 0, 96); ctx.fillStyle = P.stone; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.stroke(); this.path(ctx, 0.4, 0, 64); ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.stroke();
  }
  /** Luz dinámica: rayos, bolas de Ki y auras iluminan el suelo bajo ellos (se dibuja sobre la plataforma, debajo de los luchadores). */
  drawLights(ctx) {
    const w = this.w, L = []; for (const b of w.beams) if (b.on && !b.ky) { const c = (b.pieces && b.pieces.proc && b.pieces.proc.c) || '150,200,255', n = Math.max(2, Math.round(b.len / 120)); for (let i = 0; i <= n; i++) L.push([b.x0 + b.dir * b.len * i / n, b.y, b.z, 150, c, 0.5]); }
    for (const q of w.projectiles) if (q.on) L.push([q.x, q.y, q.z || 60, 80, (q.sk && q.sk.color) ? q.sk.color : '180,220,255', 0.45]);
    for (const f of w.fighters) if (f.alive && !f.ringOut && (f.state === 'charge' || f.sparkT > 0 || f.state === 'transform')) L.push([f.x, f.y, f.z, f.state === 'charge' ? 170 : 130, f.auraColor || '255,230,150', f.state === 'charge' ? 0.5 : 0.35]);
    if (w.genki && w.genki.on) L.push([w.genki.x, w.genki.y || this.cy, w.genki.z || 200, 320, '170,220,255', 0.6]);
    if (!L.length) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, z, r, c, a] of L) { const [sx, sy, s] = this.proj(x, y, 0), R = r * s * (1 + Math.min(1, (z || 0) / 300)), al = a * Math.max(0.15, 1 - (z || 0) / 500); if (R < 2) continue;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, R); g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.34); ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  // ---------- AMBIENTE ----------
  /** Partículas de ambiente que viven en el mundo 3D (se proyectan como todo lo demás, así hay paralaje real al moverse y girar la cámara):
      esporas en Namek, brasas en el Infierno, arena en el Páramo, polvo de estrellas en la órbita, chispas de Ki en el Torneo del Poder… */
  updAmbient(dt) {
    if (!this.amb) { const A = { namek: ['200,255,210', 56, 18, 10, 5, 'up'], kame: ['255,255,255', 34, 10, 26, 4, 'up'], hell: ['255,190,90', 70, 80, 8, 4.5, 'ember'], space: ['215,228,255', 60, 4, 6, 3.5, 'up'], time: ['255,255,255', 54, -12, 14, 5.5, 'down'],
        desert: ['205,170,115', 60, 2, 160, 3.4, 'wind'], tp: ['200,225,255', 56, 28, 4, 4.5, 'up'], cell: ['200,180,140', 48, 2, 120, 3, 'wind'], budokai: ['255,190,210', 34, -26, 30, 4.5, 'leaf'], vegeta: ['255,150,90', 50, 30, 60, 3.6, 'ember'], city: ['255,250,240', 22, 10, 30, 4, 'up'], bills: ['220,190,255', 50, 16, 8, 4.5, 'up'], ice: ['255,255,255', 80, -34, 14, 4.2, 'down'], lookout: ['255,255,255', 30, 6, 30, 3, 'up'], ocean: ['210,245,255', 70, 46, 6, 3.6, 'bubble'], metro: ['255,250,240', 60, 10, 30, 4, 'up'] }[this.theme] || ['220,230,255', 30, 10, 8, 2, 'up'];
      this.ambC = A; this.amb = []; const n = 2.2 * A[1]; for (let i = 0; i < n; i++) this.amb.push({ x: this.cx + (Math.random() - 0.5) * this.rx * 2.4, y: this.cy + (Math.random() - 0.5) * this.ry * 2.4, z: Math.random() * 460, p: Math.random() * 6.283, k: 0.6 + Math.random() * 0.8 }); }
    const [, n, vz, wx] = this.ambC, X = this.rx * 1.2;
    for (const a of this.amb) { a.z += vz * a.k * dt; a.x += (wx * a.k + Math.sin(this.t * 0.8 + a.p) * 10) * dt; a.y += Math.cos(this.t * 0.6 + a.p) * 6 * dt;
      if (a.z > 470) a.z = 0; if (a.z < 0) a.z = 470; if (a.x > this.cx + X) a.x -= 2 * X; if (a.x < this.cx - X) a.x += 2 * X; }
  }
  drawAmbient(ctx, near, cY) {
    if (!this.amb) return; const [col, , , , sz, kind] = this.ambC, t = this.t; ctx.save(); ctx.globalCompositeOperation = kind === 'wind' || kind === 'leaf' || kind === 'ember' || kind === 'bubble' ? 'source-over' : 'lighter';
    for (const a of this.amb) { const sy0 = this.toS(a.x, a.y)[1]; if ((sy0 >= cY) !== near) continue; const [sx, sy, s] = this.projW(a.x, a.y, a.z); if (sx < -60 || sx > DB.Config.VIEW_W + 60 || sy < -60 || sy > DB.Config.VIEW_H + 60) continue;
      const r = Math.min(kind === 'ember' ? 7 : 12, sz * a.k * s * (near ? 1.3 : 1)), fl = kind === 'ember' ? 0.5 + 0.5 * Math.sin(t * 9 + a.p * 5) : 0.65 + 0.35 * Math.sin(t * 2 + a.p), al = (near ? 0.55 : 0.75) * fl * Math.min(1, a.z / 60, (470 - a.z) / 60);
      if (al <= 0.02) continue; ctx.globalAlpha = al;
      if (kind === 'wind') { ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = Math.max(1.2, r * 0.5); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - r * 12, sy + r * 0.6); ctx.stroke(); continue; }
      if (kind === 'ember') { ctx.fillStyle = `rgba(${col},1)`; ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r); ctx.fillStyle = 'rgba(255,250,220,1)'; ctx.fillRect(sx - r * 0.2, sy - r * 0.2, r * 0.4, r * 0.4); ctx.globalAlpha = al * 0.35; ctx.fillStyle = `rgba(${col},1)`; ctx.fillRect(sx - r * 0.25, sy, r * 0.5, r * 2.5); continue; }
      if (kind === 'bubble') { const rr = r * 0.9 * (1 + 0.1 * Math.sin(t * 6 + a.p)); ctx.strokeStyle = `rgba(${col},0.9)`; ctx.lineWidth = Math.max(1, rr * 0.22); ctx.beginPath(); ctx.arc(sx, sy, rr, 0, 6.283); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(sx - rr * 0.45, sy - rr * 0.5, rr * 0.35, rr * 0.3); continue; }
      if (kind === 'leaf') { ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 2 + a.p); ctx.scale(1, 0.45 + 0.4 * Math.sin(t * 3 + a.p)); ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.6, r, 0, 0, 6.283); ctx.fill(); ctx.restore(); continue; }
      if (!this.ambSpr) { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.3, `rgba(${col},0.6)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, 32, 32); this.ambSpr = c; }   // punto luminoso en caché
      ctx.drawImage(this.ambSpr, sx - r * 2.4, sy - r * 2.4, r * 4.8, r * 4.8); }
    ctx.restore();
  }
  // ---------- CHOQUE DE RAYOS ----------
  /** Si los dos rayos se encuentran de frente, empieza el pulso: ambos quedan bloqueados y gana quien machaque más rápido. */
  /** Rayo de un definitivo 'q' (su energía es parte del sprite) visto como un rayo para el choque. */
  qPseudo(f) { const c = f.cine, sk = c.sk; return { q: true, owner: f, on: true, x0: f.x + f.facing * 70, y: f.y, z: f.z + 90, dir: f.facing, len: 100, damage: sk.damage, sk, pieces: { proc: { c: sk.flash || f.auraColor || '200,220,255' } } }; }
  /** Un rayo normal llega a quien está soltando (o a punto de soltar) un definitivo de rayo de frente: chocan. */
  qClashBeam(b, t) { const w = this.w, c = t.cine; if (!c) return false; if (c.T < c.sk.q.open.t) c.T = c.sk.q.open.t;
    const tb = this.qPseudo(t), m = b.x0 + b.dir * Math.max(30, Math.abs(tb.x0 - b.x0) - 60); this.startClash(b.owner === w.player ? b : tb, b.owner === w.player ? tb : b, m); return true; }
  checkClash() {
    const w = this.w, p = w.player, o = w.opp; if (this.clash || !p.alive || !o.alive) return;
    // dos definitivos de rayo (o uno y un rayo normal) de frente y en línea: ¡CHOQUE!
    const lp = p.qBeamLive && p.qBeamLive(), lo = o.qBeamLive && o.qBeamLive();
    if ((lp || lo) && p.facing === -o.facing && p.facing * (o.x - p.x) > 0 && Math.abs(p.y - o.y) < 110) {
      const bp = lp ? this.qPseudo(p) : w.beams.find(b => b.on && b.owner === p && b.dir === p.facing), bo = lo ? this.qPseudo(o) : w.beams.find(b => b.on && b.owner === o && b.dir === o.facing);
      if (bp && bo) { this.startClash(bp, bo, (bp.x0 + bo.x0) / 2); return; } }
    // ESFERA CONTRA ESFERA: si dos esferas lanzadas se encuentran en el aire, estallan las dos (se anulan)
    { const orbOf = f => { const GB = w.genki, q = f.qOrbFly && f.qOrbFly(); return q ? q : GB && GB.on && GB.thrown && GB.owner === f ? { gb: GB, x: GB.x, y: GB.y, z: GB.z } : null; }, a = orbOf(p), b = orbOf(o);
      if (a && b && Math.abs(a.x - b.x) < 150 && Math.abs(a.y - b.y) < 130) { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
        for (const [ob, f] of [[a, p], [b, o]]) { if (ob.gb) ob.gb.on = false; else { if (ob.c.pjS) ob.c.pjS.life = 0; ob.c.pj = null; ob.c.res = 2; } }
        w.effects.kiBoom(mx, my - mz, 140, '255,240,200', true); w.effects.shockwave(mx, my, 240, '255,240,180'); w.effects.flash(0.8); w.cameraShake(10); w.hitStop = 0.12; DB.Audio.play('bigBoom'); w.vClashText = { t: 1.4, text: '¡SE ANULAN!' }; return; } }
    // RAYO CONTRA ESFERA (Genkidama, Death Ball…): si la esfera en vuelo se mete en el rayo, chocan; quien gane el pulso la empuja
    for (const [g, f] of [[p, o], [o, p]]) { const GB = w.genki, ob = (f.qOrbFly && f.qOrbFly()) || (GB && GB.on && GB.thrown && GB.owner === f ? { gb: GB, x: GB.x, y: GB.y, z: GB.z, c: { sk: GB.sk } } : null); if (!ob) continue;
      const qb = g.qBeamLive && g.qBeamLive(), nb = !qb && w.beams.find(b => b.on && b.owner === g), dir = g.facing, x0 = g.x + dir * 70;
      const tip = qb ? x0 + dir * Math.max(0, (qb.br || 0) - 70) : nb ? nb.x0 + nb.dir * nb.len : null; if (tip == null || (nb && nb.dir !== dir)) continue;
      const along = dir * (ob.x - x0); if (along < 0 || along > Math.abs(tip - x0) + 40 || Math.abs(ob.y - g.y) > 120 || Math.abs(ob.z - (g.z + 90)) > 190) continue;
      const bb = qb ? this.qPseudo(g) : nb, oo = { orb: true, gb: ob.gb, owner: f, on: true, x0: f.x, y: ob.y, z: ob.z, dir: -dir, len: 100, damage: ob.c.sk.damage || 60, sk: ob.c.sk, spr: ob.c.pjS, pieces: { proc: { c: ob.c.sk.flash || f.auraColor || '255,160,90' } } };
      this.startClash(g === p ? bb : oo, g === p ? oo : bb, ob.x); return; }
    const bp = w.beams.find(b => b.on && b.owner === p), bo = w.beams.find(b => b.on && b.owner === o); if (!bp || !bo || bp.dir === bo.dir) return;
    if ((Math.abs(bp.y - bo.y) > 70 && !(bp.ky || bo.ky)) || bp.dir * (bo.x0 - bp.x0) <= 0) return;   /* rayos apuntados el uno al otro: se encuentran aunque estén a distinta profundidad */
    const tp = bp.x0 + bp.dir * bp.len, to = bo.x0 + bo.dir * bo.len; if (bp.dir * (tp - to) < 0) return;
    this.startClash(bp, bo, (tp + to) / 2);
  }
  /** El rayo b alcanza a t mientras t carga (o ya lanza) su propio rayo de frente: t dispara al instante y empieza el choque.
      Si t ya tenía su rayo fuera se usa ese (antes se disparaba otro y quedaban dos rayos superpuestos). */
  forceClash(b, t) {
    let tb = this.w.beams.find(q => q.on && q.owner === t);
    if (!tb) { const sk = t.currentSkill, tl = sk.timeline || [], fi = tl.findIndex(e => e.fire); if (fi < 0) return false;
      t.castIdx = fi - 1; t.stateTime = Math.max(t.stateTime, tl[fi].t); t.updateCast(0, this.w); tb = this.w.beams.find(q => q.on && q.owner === t); if (!tb) return false; }
    const m = b.x0 + b.dir * Math.max(30, Math.abs(tb.x0 - b.x0) - 60);   // casi en las manos del que llegó tarde: ventaja para quien disparó antes
    this.startClash(b.owner === this.w.player ? b : tb, b.owner === this.w.player ? tb : b, m); return true;
  }
  /** Empieza el pulso en el punto m (acotado entre las dos manos). power ∈ [−1, 1]: + = gana el jugador (el choque avanza hacia el rival).
      La posición mostrada (shown) persigue a power con suavizado: la barra y los rayos se mueven sin saltos. */
  startClash(bp, bo, m) {
    const w = this.w, L = bp.x0, R = bo.x0, cx = (L + R) / 2, half = Math.max(40, Math.abs(R - L) / 2 - 24), sgn = bp.dir > 0 ? 1 : -1;
    m = cx + Math.max(-half, Math.min(half, m - cx)); const s0 = (m - cx) * sgn / half, p0 = Math.max(-0.55, Math.min(0.55, s0));   // se muestra donde se encontraron y se desliza hacia ±0.55
    this.clash = { bp, bo, cx, half, sgn, power: p0, vel: 0, shown: s0, x: m, t: 0, presses: 0, flash: 0, seed: Math.random() * 6, pp: 0 };
    bp.len = Math.max(10, Math.abs(m - bp.x0)); bo.len = Math.max(10, Math.abs(m - bo.x0));
    if (DB.ImpactFrame) DB.ImpactFrame.start(w, 'clash', { x: m, y: (bp.y + bo.y) / 2, z: bp.z, stats: { hurtH: 0 } });   // CHOQUE DE RAYOS: impact frame
    w.effects.flash(0.5); w.cameraShake(6); DB.Audio.play('bigBoom'); w.v.text = '';
  }
  /** Actualiza el pulso. Devuelve true mientras dure (el combate normal se congela).
      Cada pulsación da un impulso (no un salto): el empuje se frena solo, así el punto de choque se desliza. La CPU empuja de forma
      continua a un ritmo humano que sube y baja. */
  updateClash(dt) {
    const c = this.clash; if (!c) return false; const w = this.w, p = w.player, o = w.opp, I = DB.Input, d = w.diff == null ? 1 : w.diff; c.t += dt;
    let mine = 0; for (const a of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump']) if (I.wasPressed(a)) mine++;
    const go = c.t > 0.45;   // medio segundo de impacto antes de empezar a empujar
    if (mine && go) { c.presses++; c.flash = 0.12; c.vel += 0.36; c.pp = 1; }
    const SL = w.storyLock; if (go) { const rate = (SL ? 0.6 : 1) * [4.6, 6.0, 7.6][d] * (0.85 + 0.3 * Math.sin(c.t * 1.9 + c.seed)); c.vel -= rate * 0.36 * dt; c.vel += (p.ki - o.ki) / 4000 * dt * 5; }
    c.vel *= Math.exp(-5 * dt); c.power = Math.max(SL ? -0.85 : -1, Math.min(1, c.power + c.vel * dt));   // suceso final: el héroe no pierde este choque
    c.shown += (c.power - c.shown) * Math.min(1, dt * 10); c.pp = Math.max(0, c.pp - dt * 4);
    c.x = c.cx + c.shown * c.sgn * c.half;
    c.bp.len = Math.max(10, Math.abs(c.x - c.bp.x0)); c.bo.len = Math.max(10, Math.abs(c.x - c.bo.x0));
    for (const b of [c.bp, c.bo]) if (b.orb && b.gb) { const bo = (b === c.bp ? c.bo : c.bp).owner; b.gb.x = c.x; b.gb.z += ((bo.z + bo.stats.hurtH * 0.5) - b.gb.z) * Math.min(1, dt * 8); }
    for (const b of [c.bp, c.bo]) if (b.orb && b.spr) { const bo = (b === c.bp ? c.bo : c.bp).owner; b.spr.x = c.x; b.spr.y += ((bo.y - bo.z - bo.stats.hurtH * 0.5) - b.spr.y) * Math.min(1, dt * 8); b.spr.life = Math.max(b.spr.life, b.spr.t + 0.5); }   // la esfera se queda en el punto de choque, a la altura del rayo
    for (const f of (w.royale ? w.fighters : [p, o])) { f.anim.update(dt); f.auraT = Math.max(f.auraT || 0, 0.6); } if (c.flash > 0) c.flash -= dt;
    if (Math.floor(c.t * 8) !== Math.floor((c.t - dt) * 8)) { w.effects.shockwave(c.x, (p.y + o.y) / 2, 36 + Math.random() * 30, '255,255,255'); w.cameraShake(1.2 + Math.abs(c.vel) * 2); }
    if ((Math.abs(c.power) >= 1 && Math.abs(c.shown) > 0.96) || c.t > (SL ? 10 : 9)) this.resolveClash(SL ? 0 : c.shown > 0.08 ? 0 : c.shown < -0.08 ? 1 : -1);
    return true;
  }
  resolveClash(win) {
    const c = this.clash, w = this.w, p = w.player, o = w.opp; this.clash = null; if (win === 0 && w.vsStats) w.vsStats.clashWon = (w.vsStats.clashWon || 0) + 1; w.effects.flash(1); w.cameraShake(9); w.hitStop = 0.12; DB.Audio.play('bigBoom');
    w.effects.shockwave(c.x, (p.y + o.y) / 2, 260, '255,240,180');
    const qEnd = f => { if (f.cine && f.cine.q) { f.cine.done = true; f.qEnd(w); } };   // un definitivo 'q' que pierde (o empata) se acaba
    if (win < 0) { for (const [f, b] of [[p, c.bp], [o, c.bo]]) { b.on = false; if (b.q) qEnd(f); f.invuln = 0; f.takeHit({ damage: b.damage * (b.q ? 0.4 : 0.8), dir: -b.dir, knockback: 260, knockdown: true, hard: true }); } w.vClashText = { t: 1.4, text: '¡EMPATE DE PODER!' }; return; }
    if (c.bp.orb || c.bo.orb) {   // RAYO CONTRA ESFERA
      const ob = c.bp.orb ? c.bp : c.bo, bb = c.bp.orb ? c.bo : c.bp, of = ob.owner, bf = bb.owner, oc = of.cine, orbWins = (win === 0) === (ob === c.bp), y = ob.y, z = ob.z;
      const endBeam = () => { bb.on = false; if (bb.q && bf.cine && bf.cine.q) { bf.cine.done = true; bf.qEnd(w); } bf.invuln = 0; };
      if (win < 0) {   // empate: la esfera estalla en medio y el rayo se apaga; los dos se llevan la onda expansiva
        endBeam(); if (ob.spr) ob.spr.life = 0; if (ob.gb) ob.gb.on = false; if (oc && oc.q) { oc.pj = null; oc.done = true; } w.effects.kiBoom(c.x, y - z, 120, ob.pieces.proc.c, true);
        for (const f of [of, bf]) { f.invuln = 0; f.takeHit({ damage: 0.3 * Math.max(ob.damage, bb.damage), dir: f.x >= c.x ? 1 : -1, knockback: 300, knockdown: true, hard: true }); } w.vClashText = { t: 1.4, text: '¡EMPATE DE PODER!' }; return; }
      if (orbWins) {   // la esfera se traga el rayo y sigue hasta el que lo disparó
        endBeam(); if (ob.gb) { ob.gb.dir = bf.x >= c.x ? 1 : -1; ob.gb.travel = 0; } else if (oc && oc.q) { oc.res = 0; of.qOrbRetarget(w, c.x, y, z, bf); } }
      else {   // el rayo la devuelve: la esfera estalla encima del que la lanzó y el rayo lo atrapa
        if (ob.spr) ob.spr.life = 0; if (ob.gb) ob.gb.on = false; if (oc && oc.q) { oc.pj = null; oc.done = true; of.qEnd(w); } of.invuln = 0; w.effects.kiBoom(of.x, of.y - of.z - of.stats.hurtH * 0.5, 120, ob.pieces.proc.c, true);
        of.takeHit({ damage: ob.damage * 0.5, dir: bb.dir, knockback: 0, stun: 0.6, unblockable: true, hard: true, cine: !!bb.q, src: bf });
        if (bb.q && bf.cine && bf.cine.q) { const bc = bf.cine; bc.foe = of; bc.res = 0; bf.qGot(w); const H = bc.sk.q.hits || []; while (bc.hit < H.length && H[bc.hit] < bc.T) bc.hit++; }
        else if (!bb.q) { bb.len = Math.abs(of.x - bb.x0) + 40; bb.t = Math.max(0, bb.sk.life - 0.5); of.takeHit({ damage: bb.damage * 1.2, dir: bb.dir, knockback: 380, knockdown: true, unblockable: true, hard: true }); } }
      const wf = orbWins ? of : bf, lf = orbWins ? bf : of; w.combat.onHit && w.combat.onHit(wf, lf, 6, 0.1, 3, orbWins ? ob.damage : bb.damage, true);
      w.vClashText = { t: 1.4, text: win === 0 ? '¡GANAS EL CHOQUE!' : '¡PIERDES EL CHOQUE!' }; return; }
    if (c.bp.q || c.bo.q) {   // choque con definitivo 'q': el ganador sigue con su técnica y atrapa al perdedor (su animación y su daño); el perdedor la pierde
      const [wf, wb, lf, lb] = win === 0 ? [p, c.bp, o, c.bo] : [o, c.bo, p, c.bp]; lb.on = false; if (lb.q) qEnd(lf); lf.invuln = 0;
      if (wb.q && wf.cine && wf.cine.q) { const wc = wf.cine; wc.res = 0; wf.qGot(w); const H = wc.sk.q.hits || []; while (wc.hit < H.length && H[wc.hit] < wc.T) wc.hit++; lf.takeHit({ damage: lb.damage * 0.4, dir: wb.dir, knockback: 0, stun: 0.6, unblockable: true, hard: true, cine: true, src: wf }); }
      else { wb.len = Math.abs(lf.x - wb.x0) + 40; wb.t = Math.max(0, wb.sk.life - 0.5); lf.takeHit({ damage: wb.damage * 1.5 + lb.damage * 0.4, dir: wb.dir, knockback: 380, knockdown: true, unblockable: true, hard: true }); }
      w.combat.onHit && w.combat.onHit(wf, lf, 6, 0.1, 3, wb.damage, true); w.vClashText = { t: 1.4, text: win === 0 ? '¡GANAS EL CHOQUE!' : '¡PIERDES EL CHOQUE!' }; return; }
    const [wf, wb, lf, lb] = win === 0 ? [p, c.bp, o, c.bo] : [o, c.bo, p, c.bp];
    lb.on = false; wb.len = Math.abs(lf.x - wb.x0) + 40; wb.t = Math.max(0, wb.sk.life - 0.5); lf.invuln = 0;
    lf.takeHit({ damage: wb.damage * 1.5 + lb.damage * 0.7, dir: wb.dir, knockback: 380, knockdown: true, unblockable: true, hard: true });
    w.combat.onHit && w.combat.onHit(wf, lf, 6, 0.1, 3, wb.damage, true);
    w.vClashText = { t: 1.4, text: win === 0 ? '¡GANAS EL CHOQUE!' : '¡PIERDES EL CHOQUE!' };
  }
  drawClash(ctx) {
    const c = this.clash, w = this.w, y = (c.bp.y + c.bo.y) / 2, z = (c.bp.z + c.bo.z) / 2, [sx, sy, s] = this.proj(c.x, y, z), r = (46 + Math.sin(this.t * 40) * 6) * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r * 2.4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,240,170,0.85)'); g.addColorStop(0.6, 'rgba(255,160,80,0.35)'); g.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r * 2.4, 0, 6.283); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,0.9)'; ctx.lineWidth = 2;   // rayos eléctricos que saltan del punto de choque
    for (let i = 0; i < 6; i++) { let a = Math.random() * 6.283, x = sx, yy = sy; ctx.beginPath(); ctx.moveTo(x, yy); for (let j = 0; j < 4; j++) { a += (Math.random() - 0.5) * 1.2; x += Math.cos(a) * r * 0.5; yy += Math.sin(a) * r * 0.5; ctx.lineTo(x, yy); } ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, sy, r * 0.55, 0, 6.283); ctx.fill(); ctx.restore();
  }
  /** Interfaz del choque (en pantalla), estilo manga: viñeta inclinada con los dos colores de Ki empujándose y el punto de choque en medio. */
  drawUI(ctx) {
    const U = DB.UI, C = DB.Config, W = C.VIEW_W, w = this.w;
    if (w.vClashText && !this.clash) { if (w.vClashText.t > 0) { w.vClashText.t -= 1 / 60; const k = Math.min(1, (1.4 - w.vClashText.t) * 6); ctx.save(); ctx.translate(W / 2, 200); ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); (U.sfx || U.text)(ctx, w.vClashText.text, 0, 0, 46, ['#fff7b0', '#ff9a14'], 'center'); ctx.restore(); } }
    const c = this.clash; if (!c) return;
    const oy = w.practice ? 70 : 0, bw = 540, bh = 30, bx = (W - bw) / 2, by = 150 + oy, mid = bx + bw / 2 + c.shown * (bw / 2 - 14), t = c.t, ink = U.ink || ((cx) => { cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.stroke(); });
    const cp = c.bp.pieces && c.bp.pieces.proc ? c.bp.pieces.proc.c : '90,170,255', co = c.bo.pieces && c.bo.pieces.proc ? c.bo.pieces.proc.c : '255,90,70';
    const intro = Math.min(1, t * 5); ctx.save(); ctx.globalAlpha = intro;
    const sfx = U.sfx || ((cx, s, x, y, z, f, al) => U.text(cx, s, x, y, z, f, al));
    ctx.save(); ctx.translate(W / 2, 124 + oy); const sc = 1 + Math.sin(t * 9) * 0.03; ctx.scale(sc, sc); sfx(ctx, '¡CHOQUE DE ENERGÍA!', 0, 0, 36, ['#ffffff', '#ffd23c'], 'center'); ctx.restore();
    const path = () => U.slant ? U.slant(ctx, bx, by, bw, bh, 14, 4) : (ctx.beginPath(), ctx.rect(bx, by, bw, bh));
    path(); ctx.fillStyle = '#0b0b10'; ctx.fill(); ctx.save(); path(); ctx.clip();
    let g = ctx.createLinearGradient(bx, 0, mid, 0); g.addColorStop(0, `rgba(${cp},0.9)`); g.addColorStop(0.75, `rgba(${cp},1)`); g.addColorStop(1, '#ffffff'); ctx.fillStyle = g; ctx.fillRect(bx, by, mid - bx, bh);
    g = ctx.createLinearGradient(mid, 0, bx + bw, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, `rgba(${co},1)`); g.addColorStop(1, `rgba(${co},0.9)`); ctx.fillStyle = g; ctx.fillRect(mid, by, bx + bw - mid, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(bx, by + 3, bw, 5);   // brillo superior
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const k = ((t * 1.6 + i / 7) % 1), xl = mid - k * (mid - bx), xr = mid + k * (bx + bw - mid);   // flujo de energía hacia el choque
      ctx.fillStyle = `rgba(255,255,255,${0.22 * (1 - k)})`; ctx.fillRect(xl - 10, by + 4, 10, bh - 8); ctx.fillRect(xr, by + 4, 10, bh - 8); }
    ctx.restore(); path(); ink(ctx, 3.5);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx + bw / 2 - 1, by + bh + 3, 2, 6);   // marca del centro
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const r = 22 + Math.sin(t * 30) * 3 + c.pp * 8, gl = ctx.createRadialGradient(mid, by + bh / 2, 1, mid, by + bh / 2, r * 2);
    gl.addColorStop(0, 'rgba(255,255,255,1)'); gl.addColorStop(0.35, 'rgba(255,240,170,0.8)'); gl.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(mid, by + bh / 2, r * 2, 0, 6.283); ctx.fill(); ctx.restore();
    if (U.burst) { U.burst(ctx, mid, by + bh / 2, 15 + c.pp * 5, 19 + c.pp * 6, 9, 0.45, Math.floor(t * 12)); ctx.fillStyle = '#ffffff'; ctx.fill(); ink(ctx, 2.5, false); }
    const tag = (x, name, col, al) => { ctx.font = 'italic 800 15px "Saira Condensed", Arial, sans-serif'; const tw = ctx.measureText(name).width + 22, x0 = al ? x - tw : x; U.slant ? U.slant(ctx, x0, by + bh + 8, tw, 22, 7, 3) : ctx.rect(x0, by + bh + 8, tw, 22); ctx.fillStyle = col; ctx.fill(); ink(ctx, 2.5); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(name, x0 + tw / 2, by + bh + 25); };
    tag(bx, w.player.name, '#2f9bff', false); tag(bx + bw, w.opp.name, '#ff3b4f', true);
    const touch = DB.Touch && DB.Touch.visible(), pz = 1 + (c.flash > 0 ? c.flash * 1.6 : 0) + Math.sin(t * 14) * 0.025;
    ctx.save(); ctx.translate(W / 2, by + 74); ctx.scale(pz, pz); sfx(ctx, t < 0.45 ? '¡PREPÁRATE!' : touch ? '¡MACHACA EL BOTÓN J!' : '¡MACHACA  J !', 0, 0, 30, ['#ffffff', '#ff8a1c'], 'center'); ctx.restore();
    ctx.restore();
  }
};
