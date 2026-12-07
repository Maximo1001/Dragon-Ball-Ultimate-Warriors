/* ARENA 3D del modo 1 VS 1: plataforma del Torneo del Poder dibujada en PERSPECTIVA REAL (cámara con proyección, dolly y zoom dinámicos).
   La simulación sigue siendo la del juego (x = lateral, y = profundidad, z = altura), pero aquí la profundidad es un plano completo:
   los luchadores rodean, esquivan de lado y si salen despedidos se estampan contra la BARRERA de energía (daño). Incluye el CHOQUE DE RAYOS (machacar teclas para ganar el pulso).
   Los sprites se dibujan como "billboards": cada entidad se escala según su distancia a la cámara. */
/** Escenarios del 1 VS 1. tp: Torneo del Poder (plataforma elíptica en el vacío, barrera de energía). cell: Juegos de Cell (ring cuadrado de losas sobre el páramo; si un golpe fuerte te saca del ring, RING OUT). */
DB.ARENAS = { tp: { name: 'TORNEO DEL PODER' }, cell: { name: 'JUEGOS DE CELL' } };
DB.Arena3D = class {
  constructor(world) {
    this.w = world; this.cx = 700; this.cy = 450; this.rx = 1500; this.ry = 560;   // plataforma elíptica (unidades del mundo)
    this.theme = DB.ARENAS[world.stageKey] ? world.stageKey : 'tp'; this.N = 0; this.rx = this.ry = 1000; if (this.theme === 'cell') { this.rx = this.ry = 860; this.N = 1; }   // Torneo del Poder: plataforma CIRCULAR · Juegos de Cell: ring CUADRADO (N = 1)
    this.camX = this.cx; this.camY = this.cy; this.zoom = 1.1; this.DIST = 620; this.CAMH = 235; this.FEET = 432; this.clash = null; this.t = 0; this.craters = []; this.ripples = []; this.scorch = []; this.lifts = [];
    // PILARES de decoración fuera del círculo (no se ponen en el arco más cercano a la cámara para no tapar el combate)
    this.pillars = []; if (this.theme !== 'cell') for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + 0.2, s = Math.sin(a); this.pillars.push(new DB.ArenaPillar(this.cx + Math.cos(a) * this.rx * 1.2, this.cy + s * this.ry * 1.2, 300 + DB.Stage.n(i, 21) * 220, i)); }
    this.debris = Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7 + 0.3, r: 1.25 + DB.Stage.n(i, 11) * 0.5, s: 14 + DB.Stage.n(i, 13) * 30, ph: i * 1.3, h: 40 + DB.Stage.n(i, 17) * 160 }));   // rocas flotando en el vacío
    this.rocks = Array.from({ length: 64 }, (_, i) => { const a = i * 2.39996, r = 0.35 + DB.Stage.n(i, 4) * 0.55; return { x: this.cx + Math.cos(a) * this.rx * r, y: this.cy + Math.sin(a) * this.ry * r, s: 6 + DB.Stage.n(i, 7) * 12 }; });
    this.cracks = Array.from({ length: 30 }, (_, i) => { const a = i * 1.7 + 0.4, r = 0.2 + DB.Stage.n(i, 9) * 0.7; return { x: this.cx + Math.cos(a) * this.rx * r, y: this.cy + Math.sin(a) * this.ry * r, a: DB.Stage.n(i, 3) * 6.28, l: 40 + DB.Stage.n(i, 5) * 70 }; });
    if (this.theme === 'cell') this.cellInit();
    this.resetFrame();
  }
  // ---------- Geometría ----------
  /** ¿Está (x,y) dentro de la plataforma? m = margen hacia dentro. */
  /** Marca de quemadura en el suelo (explosiones de Ki). */
  addScorch(x, y, r, c) { if (!this.inside(x, y, 10)) return; if (this.scorch.length >= 18) this.scorch.shift(); [x, y] = this.toW(x, y); this.scorch.push({ x, y, r, c: c || '60,40,30', t: 0 }); }
  inside(x, y, m) { [x, y] = this.toW(x, y); m = m || 0; const a = (x - this.cx) / (this.rx - m), b = (y - this.cy) / (this.ry - m); return this.N ? Math.max(Math.abs(a), Math.abs(b)) <= 1 : a * a + b * b <= 1; }
  edgeK(x, y) { [x, y] = this.toW(x, y); const a = (x - this.cx) / this.rx, b = (y - this.cy) / this.ry; return this.N ? Math.max(Math.abs(a), Math.abs(b)) : Math.sqrt(a * a + b * b); }
  /** Mantiene al luchador sobre la plataforma; si un golpe fuerte lo estampa contra la barrera, recibe daño. */
  /** BARRERA DE ENERGÍA en el borde de la plataforma: nadie sale (tampoco volando). Si un luchador sale despedido con fuerza contra ella,
      rebota, pierde un poco de vida (3% + según la velocidad) y la barrera se ilumina en el punto del choque. */
  constrain(f) {
    if (f.ringOut) return; const k = this.edgeK(f.x, f.y); if (k <= 1) return;
    if (this.theme === 'cell' && this.w.v && this.w.v.phase === 'fight' && !this.w.practice && (f.state === 'hurt' || f.state === 'knockdown') && f.z < 40 && Math.abs(f.kbx || 0) > 380) { this.ringOut(f); return; }   // JUEGOS DE CELL: fuera del ring = RING OUT
    { const [wx, wy] = this.toW(f.x, f.y); [f.x, f.y] = this.toS(this.cx + (wx - this.cx) / k, this.cy + (wy - this.cy) / k); }
    const sp = Math.abs(f.kbx || 0), v = this.w.v;
    if (sp > 260 && (f.state === 'hurt' || f.state === 'knockdown') && !(f.wallCd > 0) && v && v.phase === 'fight') {
      const w = this.w, dmg = Math.round(f.stats.maxHp * (0.03 + Math.min(0.03, (sp - 260) / 15000)));
      f.hp = Math.max(f.immortal ? 1 : 0, f.hp - dmg); f.kbx = -f.kbx * 0.35; f.wallCd = 0.5; if (f.hp <= 0 && f.alive) { f.alive = false; f.setState('dying'); f.play('death', true); }
      const [rwx, rwy] = this.toW(f.x, f.y), a = Math.atan2((rwy - this.cy) / this.ry, (rwx - this.cx) / this.rx); this.ripples.push({ a, t: 0, z: f.z });
      w.effects.impact(f.x, f.y - f.z - 70, 4); w.effects.shockwave(f.x, f.y - f.z - 70, 170, '150,220,255'); w.effects.kiBoom(f.x, f.y - f.z - 60, 40 + Math.min(40, sp / 30), '120,200,255'); w.effects.flash(0.22, '200,235,255'); w.cameraShake(11); w.hitStop = 0.12; this.punch = Math.max(this.punch || 0, 0.12); DB.Audio.play('bigBoom');
      if (f.blownT > 0) { f.blownT = 0; f.vz = Math.max(f.vz || 0, 260); f.z = Math.max(f.z, 2); f.setState('knockdown'); f.kdGround = null; f.play(f.form.anims.wallHit ? 'wallHit' : 'down', true); f.wallPose = 0.25; }   // se estampa contra la barrera (pose de impacto) y cae
      w.effects.popup(f.x, f.y - f.z - f.stats.hurtH - 14, `¡CHOQUE! -${dmg}`, '#9fe0ff', 22);
    }
  }
  ringOut(f) {
    const w = this.w; f.ringOut = true; f.rofall = 0; f.rovz = this.theme === 'cell' ? -60 : -120; f.kbx = 0; w.effects.flash(0.35); w.cameraShake(5); DB.Audio.play('bigBoom');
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
  get pan() { return (this.camX - this.cx) - (this.th || 0) * 900; }
  get panA() { let a = (this.th || 0) % 6.2832; if (a > 3.1416) a -= 6.2832; if (a < -3.1416) a += 6.2832; return a * 760; }   /* px de pantalla por el giro (envuelto a ±π) */   // capas que no se repiten (planetas, gradas, el sol): solo se ven mirando hacia su lado   // desplazamiento del fondo: se mueve al avanzar y al girar la cámara
  /** Gira el marco para que los luchadores vuelvan a quedar de perfil. Rota sus posiciones (y las de las bolas en vuelo) alrededor de su punto medio
      y compone ese giro en la transformación del mundo, así que respecto al escenario nadie se mueve: lo que gira es la cámara. */
  orbit(dt) {
    const w = this.w, p = w.player, o = w.opp; if (this.th == null) this.resetFrame();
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
    const w = this.w, p = w.player, o = w.opp; this.t += dt; if (!p || !o) return; this.orbit(dt);
    const live = [p, o].filter(f => !f.ringOut), mx = live.length ? live.reduce((s, f) => s + f.x, 0) / live.length : this.cx, my = live.length ? live.reduce((s, f) => s + f.y, 0) / live.length : this.cy;
    const ady = Math.abs(p.y - o.y), dx = Math.abs(p.x - o.x) + ady * 1.7 + Math.abs(p.z - o.z) * 1.3, W = DB.Config.VIEW_W;
    let zt = Math.max(0.62, Math.min(1.12, (W * 0.52) / Math.max(150, dx + 160)));   // zoom más contenido: siempre se ve el escenario alrededor
    if (this.clash) zt = Math.min(zt * 1.12, 1.5); const v = w.v, kof = v && v.phase === 'ko' && v.t < 2 && w.koFocus; if (v && v.phase === 'ko' && v.t < 2) zt = Math.min(1.8, zt * (kof ? 1.6 : 1.35)); this.punch = (this.punch || 0) * Math.pow(0.004, dt); zt += this.punch;   // zoom dramático en el K.O.
    const k = Math.min(1, (this.punch > 0.02 ? 9 : 2.4) * dt);   // cámara más suave
    this.roll = (this.roll || 0) * Math.pow(0.0015, dt);   // inclinación de cámara (golpes fuertes): vuelve sola a cero
    this.zoom += (zt - this.zoom) * k; this.camX += ((kof ? (mx + w.koFocus.x) / 2 : mx) - this.camX) * k; this.camY += (my + ady * 0.3 - this.camY) * k;   // si uno está muy cerca de la cámara, ésta retrocede para que se vean los dos
    const az = live.length ? live.reduce((a, f) => a + Math.max(0, f.z), 0) / live.length : 0; this.lift = (this.lift || 0) + (az * 0.85 - (this.lift || 0)) * k;   // la cámara sube con el combate aéreo
    for (const f of [p, o]) { const kd = f.state === 'knockdown' && f.z <= 0; if (kd && !f._kd && !f.ringOut && this.inside(f.x, f.y) && this.craters.length < 14) { { const [wx, wy] = this.toW(f.x, f.y); this.craters.push({ x: wx, y: wy, r: 34 + Math.random() * 16, t: 0 }); } w.effects.dust(f.x, f.y); w.effects.dust(f.x + 20, f.y); } f._kd = kd; }   // cráteres donde caen los derribos
    for (const c of this.craters) c.t += dt; for (let i = this.ripples.length - 1; i >= 0; i--) if ((this.ripples[i].t += dt) > 0.8) this.ripples.splice(i, 1);
    for (const f of [p, o]) if (f.wallCd > 0) f.wallCd -= dt;
    for (let i = this.scorch.length - 1; i >= 0; i--) if ((this.scorch[i].t += dt) > 14) this.scorch.splice(i, 1);
    for (const f of [p, o]) if ((f.state === 'charge' || f.state === 'transform' || f.state === 'powerup') && f.z < 10 && this.lifts.length < 40 && Math.random() < dt * 14)   // al cargar Ki se levantan piedrecitas
      this.lifts.push({ ...(([x, y]) => ({ x, y }))(this.toW(f.x + (Math.random() - 0.5) * 150, f.y + (Math.random() - 0.5) * 60)), z: 0, vz: 40 + Math.random() * 90, s: 3 + Math.random() * 6, r: Math.random() * 6, t: 0, life: 1.2 + Math.random() * 0.8 });
    for (let i = this.lifts.length - 1; i >= 0; i--) { const L = this.lifts[i]; L.t += dt; L.z += L.vz * dt; L.r += dt * 3; if (L.t > L.life) this.lifts.splice(i, 1); }
    for (const f of [p, o]) if (f.ringOut) { f.rovz -= 1400 * dt; f.rofall -= f.rovz * dt; if (this.theme === 'cell' && f.rofall > 46) { f.rofall = 46; f.rovz = 0; } }   // en los Juegos de Cell cae al suelo del páramo (el ring está algo elevado)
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
    if (this.theme === 'cell') this.drawSkyCell(ctx); else this.drawSky(ctx);
    const ents = []; for (const f of w.fighters) ents.push(f); for (const q of w.projectiles) if (q.on) ents.push(q); for (const b of w.beams) if (b.on) ents.push(b); if (w.genki.on) ents.push(w.genki);
    const cY = this.toS(this.cx, this.cy)[1];   // profundidad (en cámara) del centro del escenario
    for (const pl of this.pillars) { const [qx, qy] = this.toS(pl.wx, pl.wy); pl.x = qx; pl.y = qy; const d = this.camY - qy + this.DIST;   // distancia a la cámara
      pl.fadeA = qy <= cY ? 1 : Math.max(0, Math.min(1, (d - 230) / 420)) * Math.max(0.35, 1 - (qy - cY) / 900);   // los del lado de la cámara se DESVANECEN poco a poco (sin parpadeos) y quedan translúcidos para no tapar
      if (pl.fadeA > 0.02) ents.push(pl); }
    const behind = ents.filter(e => (e.ringOut || e.pillar) && e.y < cY), front = ents.filter(e => !((e.ringOut || e.pillar) && e.y < cY));
    behind.sort((a, b) => a.y - b.y);
    for (const e of behind) this.drawEnt(ctx, e);
    if (this.theme === 'cell') this.drawPlatformCell(ctx); else { this.drawPlatform(ctx); this.drawDebris(ctx, true); }
    if (this.theme === 'cell') for (const b of this.boulders) if (this.toS(b.x, b.y)[1] >= cY) this.boulder(ctx, b);
    front.sort((a, b) => a.y - b.y); for (const e of front) this.drawEnt(ctx, e);
    if (this.clash) this.drawClash(ctx);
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
    if (e.pillar) { const [qx, qy] = this.toS(e.wx, e.wy); e.x = qx; e.y = qy; }   // pilares y postes: viven en el mundo, se pasan a coordenadas de cámara
    const x0 = e instanceof DB.Beam ? e.x0 : e.x, [sx, sy, s] = this.proj(x0, e.y, 0); ctx.save(); ctx.translate(sx, sy + (e.rofall || 0) * s); ctx.scale(s, s); ctx.translate(0, -e.y);
    if (e.pillar && e.fadeA < 1) ctx.globalAlpha = e.fadeA;
    if (e.ringOut && this.theme !== 'cell') ctx.globalAlpha = Math.max(0, 1 - (e.rofall || 0) / 600);
    e.draw(ctx, x0, this.w.effects); ctx.restore();
  }
  /** Lienzo del cosmos (se genera una sola vez): nebulosas de colores, polvo estelar y estrellas con destello. */
  buildSky() {
    const c = document.createElement('canvas'), W = c.width = 1800, H = c.height = 1000, x = c.getContext('2d'); let seed = 7; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    x.globalCompositeOperation = 'lighter';
    const neb = [['150,60,255', 0.16], ['255,70,170', 0.12], ['60,140,255', 0.14], ['40,220,220', 0.07], ['255,150,80', 0.05]];
    for (let i = 0; i < 70; i++) { const [col, a] = neb[i % neb.length], cx = r() * W, cy = H * (0.15 + r() * 0.75), R = 80 + r() * 260, g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, R * (1.2 + r()), R * (0.5 + r() * 0.4), r() * 3, 0, 6.283); x.fill(); }
    for (let i = 0; i < 900; i++) { const a = 0.25 + r() * 0.75, s = r() < 0.93 ? 0.8 : 1.6; x.fillStyle = `rgba(${r() < 0.2 ? '200,220,255' : r() < 0.3 ? '255,220,240' : '255,255,255'},${a})`; x.fillRect(r() * W, r() * H, s, s); }
    for (let i = 0; i < 24; i++) { const sx = r() * W, sy = r() * H, L = 4 + r() * 9; x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(sx - 1, sy - 1, 2, 2); x.fillStyle = 'rgba(200,220,255,0.5)'; x.fillRect(sx - L, sy - 0.5, L * 2, 1); x.fillRect(sx - 0.5, sy - L, 1, L * 2); }
    return c;
  }
  /** GRADAS DE LOS DIOSES del Torneo del Poder (se dibujan una sola vez en un lienzo): el palco de los dos Zeno-sama con el Gran Sacerdote
      en lo alto del centro y, a los lados, los palcos flotantes de cada universo (dios de la destrucción, ángel, Kaioshin y guerreros)
      con su número, barandilla dorada, estandarte del color del universo y un cristal de energía bajo cada uno. */
  buildStands() {
    const c = document.createElement('canvas'), W = c.width = 2600, H = c.height = 560, x = c.getContext('2d'); let seed = 11; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const OL = '#1b1426'; x.lineJoin = 'round'; x.lineCap = 'round'; this.standLights = [];
    const shape = (pts, fill, ol) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); if (ol !== false) { x.strokeStyle = OL; x.lineWidth = 1.6; x.stroke(); } };
    const ell = (cx, cy, rx, ry, fill, ol) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.283); x.fillStyle = fill; x.fill(); if (ol !== false) { x.strokeStyle = OL; x.lineWidth = 1.5; x.stroke(); } };
    /** Figuras (pies en fx,fy; s = escala, 1 ≈ 44 px de alto). */
    const fig = (fx, fy, type, s, col, skin) => {
      const h = 44 * s, hw = 10.5 * s, top = fy - h;
      if (type === 'god') {   // dios de la destrucción: orejas de gato, cuerpo delgado, faja dorada
        shape([[fx - hw * 1.1, fy], [fx - hw * 0.8, top + h * 0.38], [fx + hw * 0.8, top + h * 0.38], [fx + hw * 1.1, fy]], col);
        x.fillStyle = '#f0c95a'; x.fillRect(fx - hw * 0.9, top + h * 0.55, hw * 1.8, 3 * s);
        ell(fx, top + h * 0.24, hw * 0.75, hw * 0.85, skin); shape([[fx - hw * 0.65, top + h * 0.18], [fx - hw * 0.85, top - h * 0.06], [fx - hw * 0.2, top + h * 0.12]], skin); shape([[fx + hw * 0.65, top + h * 0.18], [fx + hw * 0.85, top - h * 0.06], [fx + hw * 0.2, top + h * 0.12]], skin);
        x.fillStyle = '#fff'; x.fillRect(fx - hw * 0.35, top + h * 0.22, 2 * s, 1.6 * s); x.fillRect(fx + hw * 0.15, top + h * 0.22, 2 * s, 1.6 * s);
      } else if (type === 'angel') {   // ángel: alto, túnica oscura, pelo blanco vertical y aro azul al cuello
        shape([[fx - hw, fy], [fx - hw * 0.7, top + h * 0.4], [fx + hw * 0.7, top + h * 0.4], [fx + hw, fy]], col);
        ell(fx, top + h * 0.3, hw * 0.6, hw * 0.7, skin); shape([[fx - hw * 0.45, top + h * 0.22], [fx - hw * 0.3, top - h * 0.22], [fx + hw * 0.3, top - h * 0.22], [fx + hw * 0.45, top + h * 0.22]], '#eef2ff');
        x.strokeStyle = '#7fe0ff'; x.lineWidth = 2.5 * s; x.beginPath(); x.ellipse(fx, top + h * 0.44, hw * 1.15, hw * 0.35, 0, 0, 6.283); x.stroke();
      } else if (type === 'kai') {   // Kaioshin: bajito, cresta blanca
        const k = 0.78; shape([[fx - hw * k, fy], [fx - hw * 0.6 * k, top + h * (1 - k) + h * 0.4 * k], [fx + hw * 0.6 * k, top + h * (1 - k) + h * 0.4 * k], [fx + hw * k, fy]], col);
        const ht = top + h * (1 - k); ell(fx, ht + h * 0.25 * k, hw * 0.6, hw * 0.65, skin); shape([[fx - 2 * s, ht + h * 0.1 * k], [fx, ht - h * 0.12], [fx + 2 * s, ht + h * 0.1 * k]], '#f4f4f4');
      } else {   // guerrero: torso, brazos y pelo en punta
        shape([[fx - hw * 0.7, fy], [fx - hw * 0.4, top + h * 0.55], [fx + hw * 0.4, top + h * 0.55], [fx + hw * 0.7, fy]], '#2a2a3a');
        shape([[fx - hw * 1.05, top + h * 0.62], [fx - hw * 0.8, top + h * 0.32], [fx + hw * 0.8, top + h * 0.32], [fx + hw * 1.05, top + h * 0.62], [fx, top + h * 0.7]], col);
        ell(fx, top + h * 0.22, hw * 0.55, hw * 0.62, skin); const hc = r() < 0.3 ? '#ffd84a' : r() < 0.5 ? '#ffffff' : '#141018';
        shape([[fx - hw * 0.7, top + h * 0.2], [fx - hw * 0.9, top - h * 0.02], [fx - hw * 0.3, top + h * 0.05], [fx, top - h * 0.1], [fx + hw * 0.3, top + h * 0.05], [fx + hw * 0.9, top - h * 0.02], [fx + hw * 0.7, top + h * 0.2]], hc);
      }
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(fx + hw * 0.1, top + h * 0.4, hw * 0.8, h * 0.6);   // sombra lateral
    };
    /** Palco flotante de un universo. */
    const balcony = (bx, by, bw, s, n, col, crew) => {
      const bh = 18 * s, cx = bx + bw / 2;
      shape([[bx + bw * 0.12, by + bh], [bx + bw * 0.88, by + bh], [cx + bw * 0.08, by + bh + 70 * s], [cx, by + bh + 92 * s], [cx - bw * 0.08, by + bh + 70 * s]], '#6d6478');   // estructura inferior
      shape([[cx, by + bh], [bx + bw * 0.88, by + bh], [cx + bw * 0.08, by + bh + 70 * s], [cx, by + bh + 92 * s]], '#4b4358', false);
      const gy = by + bh + 92 * s; if (s >= 1) this.standLights.push([cx, gy, 8 * s, col]); ell(cx, gy, 5 * s, 9 * s, `rgb(${col})`);
      shape([[bx + bw * 0.16, by - 78 * s], [bx + bw * 0.84, by - 78 * s], [bx + bw * 0.9, by], [bx + bw * 0.1, by]], `rgba(${col},0.5)`);   // estandarte
      x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(bx + bw * 0.16, by - 78 * s, bw * 0.68, 6 * s); shape([[cx - 16 * s, by - 100 * s], [cx + 16 * s, by - 100 * s], [cx + 12 * s, by - 74 * s], [cx - 12 * s, by - 74 * s]], '#2a2440');
      x.font = `italic 900 ${Math.round(22 * s)}px "Saira Condensed", Arial`; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = OL; x.strokeText(String(n), cx, by - 79 * s); x.fillStyle = '#fff6d0'; x.fillText(String(n), cx, by - 79 * s);
      const step = bw * 0.72 / crew.length; crew.forEach((cr, i) => fig(bx + bw * 0.14 + step * (i + 0.5), by + 4 * s, cr[0], s * (cr[0] === 'angel' ? 1.45 : 1.3), cr[1], cr[2]));
      shape([[bx, by], [bx + bw, by], [bx + bw - 6 * s, by + bh], [bx + 6 * s, by + bh]], '#d9d1c0');   // losa
      x.fillStyle = '#a99f8c'; x.fillRect(bx + 6 * s, by + bh * 0.55, bw - 12 * s, bh * 0.45); x.fillStyle = '#efc65a'; x.fillRect(bx, by - 1, bw, 3 * s);
      x.strokeStyle = '#efc65a'; x.lineWidth = 2 * s; x.beginPath(); x.moveTo(bx + 4 * s, by - 12 * s); x.lineTo(bx + bw - 4 * s, by - 12 * s); for (let k = 0; k <= 10; k++) { const px = bx + 4 * s + (bw - 8 * s) * k / 10; x.moveTo(px, by - 12 * s); x.lineTo(px, by); } x.stroke();   // barandilla
    };
    const GODS = [['#5a2a8a', '#9b6bd8'], ['#2a5a8a', '#7aa0e0'], ['#8a2a2a', '#d88a6b'], ['#2a7a5a', '#8fd0a0'], ['#7a6a2a', '#e0c070'], ['#3a3a8a', '#a0a0ff']];
    const col = ['255,90,90', '90,170,255', '255,200,70', '120,230,120', '200,110,255', '90,230,230', '255,130,200', '255,160,80', '160,200,255', '230,230,120', '140,255,200', '255,110,150'];
    const crew = i => { const g = GODS[i % GODS.length]; return [['god', g[0], g[1]], ['angel', '#24304a', '#7fb0e8'], ['kai', '#d8c060', '#f0c6a0'], ['fighter', `rgb(${col[i]})`, '#f0c6a0'], ['fighter', '#e04a2a', '#f0c6a0']].slice(0, 3 + (i % 3)); };
    // palcos lejanos (fila alta, pequeños) y cercanos (fila baja, grandes); el centro queda para Zeno-sama
    const far = [[160, 1], [470, 3], [780, 5], [1740, 8], [2050, 10], [2360, 12]], near = [[20, 2], [380, 4], [740, 6], [1640, 7], [2000, 9], [2340, 11]];
    for (const [bx, n] of far) balcony(bx, 250, 150, 0.7, n, col[n - 1], crew(n - 1));
    for (const [bx, n] of near) balcony(bx, 360, 230, 1, n, col[n - 1], crew(n - 1));
    // PALCO DE ZENO-SAMA
    { const cx = W / 2, by = 205; shape([[cx - 170, by + 26], [cx + 170, by + 26], [cx + 40, by + 160], [cx, by + 200], [cx - 40, by + 160]], '#6d6478'); shape([[cx, by + 26], [cx + 170, by + 26], [cx + 40, by + 160], [cx, by + 200]], '#4b4358', false);
      this.standLights.push([cx, by + 200, 16, '255,230,150']); ell(cx, by + 200, 10, 16, '#ffe9a0');
      shape([[cx - 120, by], [cx - 128, by - 120], [cx - 90, by - 170], [cx, by - 196], [cx + 90, by - 170], [cx + 128, by - 120], [cx + 120, by]], '#2c2a6a');   // respaldo del trono
      shape([[cx - 100, by], [cx - 106, by - 112], [cx - 76, by - 152], [cx, by - 174], [cx + 76, by - 152], [cx + 106, by - 112], [cx + 100, by]], '#4a3fa0', false);
      x.strokeStyle = '#efc65a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 120, by); x.lineTo(cx - 128, by - 120); x.lineTo(cx - 90, by - 170); x.lineTo(cx, by - 196); x.lineTo(cx + 90, by - 170); x.lineTo(cx + 128, by - 120); x.lineTo(cx + 120, by); x.stroke();
      for (let i = 0; i < 7; i++) ell(cx - 90 + i * 30, by - 120 - Math.sin(i / 6 * Math.PI) * 40, 5, 5, '#efc65a');
      ell(cx, by - 150, 18, 18, '#e8e2ff'); x.fillStyle = '#4a3fa0'; x.beginPath(); x.arc(cx, by - 150, 9, 0, 6.283); x.fill();   // emblema
      const zeno = zx => { shape([[zx - 13, by], [zx - 10, by - 26], [zx + 10, by - 26], [zx + 13, by]], '#f2d45a'); shape([[zx - 10, by - 14], [zx - 8, by - 26], [zx + 8, by - 26], [zx + 10, by - 14]], '#7d4ab8');
        ell(zx, by - 44, 20, 22, '#cfe0ff'); shape([[zx - 19, by - 52], [zx - 24, by - 72], [zx - 6, by - 64]], '#9a6ad8'); shape([[zx + 19, by - 52], [zx + 24, by - 72], [zx + 6, by - 64]], '#9a6ad8');   // cabeza grande
        ell(zx - 7, by - 44, 3.5, 4.5, '#1b1426', false); ell(zx + 7, by - 44, 3.5, 4.5, '#1b1426', false); x.fillStyle = '#fff'; x.fillRect(zx - 8, by - 47, 2, 2); x.fillRect(zx + 6, by - 47, 2, 2); };
      zeno(cx - 30); zeno(cx + 30);
      fig(cx - 150, by + 4, 'angel', 1.35, '#24304a', '#7fb0e8');   // Gran Sacerdote
      fig(cx + 150, by + 4, 'fighter', 1.1, '#2a2a5a', '#f0c6a0');
      shape([[cx - 175, by], [cx + 175, by], [cx + 168, by + 26], [cx - 168, by + 26]], '#e3dccb'); x.fillStyle = '#b0a691'; x.fillRect(cx - 168, by + 14, 336, 12); x.fillStyle = '#efc65a'; x.fillRect(cx - 175, by - 1, 350, 4);
      x.strokeStyle = '#efc65a'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(cx - 170, by - 16); x.lineTo(cx + 170, by - 16); for (let k = 0; k <= 16; k++) { const px = cx - 170 + 340 * k / 16; x.moveTo(px, by - 16); x.lineTo(px, by); } x.stroke(); }
    // bruma de distancia (los palcos lejanos quedan más apagados)
    x.globalCompositeOperation = 'source-atop'; const hz = x.createLinearGradient(0, 0, 0, H); hz.addColorStop(0, 'rgba(40,20,90,0.35)'); hz.addColorStop(0.55, 'rgba(40,20,90,0.18)'); hz.addColorStop(1, 'rgba(30,20,70,0.1)'); x.fillStyle = hz; x.fillRect(0, 0, W, H);
    return c;
  }
  /** Fondo épico del Vacío del Torneo del Poder: espacio con nebulosas en paralaje, un planeta lejano con anillo, cintas de aurora,
      estrellas que titilan, islas de roca flotando y un resplandor de energía bajo la plataforma. */
  drawSky(ctx) {
    const C = DB.Config, W = C.VIEW_W, H = C.VIEW_H, hor = this.hor, t = this.t;
    const g = ctx.createLinearGradient(0, -900, 0, H); g.addColorStop(0, '#020109'); g.addColorStop(0.5, '#0a0620'); g.addColorStop(0.8, '#1a0b38'); g.addColorStop(1, '#2a1150'); ctx.fillStyle = g; ctx.fillRect(0, -900, W, H + 900);
    const sky = this.sky || (this.sky = this.buildSky()), sw = sky.width, sh = sky.height, ox = ((this.pan * 0.05 * this.zoom) % sw + sw) % sw, oy = Math.round(hor - sh * 0.7);
    for (let i = -1; i <= Math.ceil(W / sw) + 1; i++) ctx.drawImage(sky, Math.round(i * sw - ox), oy);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const yb = hor - 230 - i * 70, gg = ctx.createLinearGradient(0, yb - 60, 0, yb + 60), col = ['120,90,255', '60,200,255', '255,90,200'][i];   // cintas de aurora
      gg.addColorStop(0, `rgba(${col},0)`); gg.addColorStop(0.5, `rgba(${col},${0.08 + 0.04 * Math.sin(t * 0.7 + i)})`); gg.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, yb);
      for (let x = 0; x <= W; x += 40) ctx.lineTo(x, yb + Math.sin(x * 0.006 + t * 0.4 + i * 2) * 30 - 50); for (let x = W; x >= 0; x -= 40) ctx.lineTo(x, yb + Math.sin(x * 0.006 + t * 0.4 + i * 2) * 30 + 50); ctx.closePath(); ctx.fill(); }
    for (let i = 0; i < 40; i++) { const v = Math.sin((i + 1) * 91.7) * 43758.5, rr = v - Math.floor(v), sx = (rr * 9973 - this.pan * 0.08) % W, x = (sx + W) % W, y = hor - 60 - ((rr * 7919) % 520), a = 0.3 + 0.7 * Math.abs(Math.sin(t * (1 + rr * 2) + i)); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(x, y, 2, 2); }
    ctx.restore();
    { const px = W * 0.78 - (this.camX - this.cx) * 0.03 + this.panA, py = hor - 250, R = 80;   // planeta lejano con anillo
      const pg = ctx.createRadialGradient(px - R * 0.4, py - R * 0.4, R * 0.1, px, py, R); pg.addColorStop(0, '#9d7bff'); pg.addColorStop(0.6, '#4a2c9a'); pg.addColorStop(1, '#170b36'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill();
      const halo = ctx.createRadialGradient(px, py, R, px, py, R * 1.6); halo.addColorStop(0, 'rgba(160,120,255,0.35)'); halo.addColorStop(1, 'rgba(160,120,255,0)'); ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(px, py, R * 1.6, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(210,190,255,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(px, py, R * 1.7, R * 0.32, -0.25, 0, 6.283); ctx.stroke(); }
    { const px = W * 0.16 - (this.camX - this.cx) * 0.02 + this.panA, py = hor - 330, R = 26, pg = ctx.createRadialGradient(px - 8, py - 8, 2, px, py, R); pg.addColorStop(0, '#ffd2a8'); pg.addColorStop(1, '#7a3a2a'); ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill(); }
    for (let i = 0; i < 6; i++) { const v = Math.sin((i + 3) * 51.3) * 9999, rr = v - Math.floor(v), x = ((i * 310 + 120 - this.pan * (0.12 + rr * 0.08)) % (W + 400) + W + 400) % (W + 400) - 200, y = hor - 40 - rr * 120 + Math.sin(t * 0.5 + i) * 8, s = 18 + rr * 30;   // islas de roca flotando
      ctx.fillStyle = '#2a1e3e'; ctx.beginPath(); ctx.moveTo(x - s * 1.6, y); ctx.lineTo(x + s * 1.5, y - s * 0.1); ctx.lineTo(x + s * 0.6, y + s * 0.9); ctx.lineTo(x - s * 0.3, y + s * 1.4); ctx.lineTo(x - s * 1.1, y + s * 0.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6b5a8a'; ctx.beginPath(); ctx.ellipse(x, y, s * 1.6, s * 0.28, 0, 0, 6.283); ctx.fill(); }
    { const st = this.stands || (this.stands = this.buildStands()), k = Math.max(0.55, Math.min(0.72, 0.4 * this.zoom + 0.22)), sw = st.width * k, sh = st.height * k, x0 = W / 2 - sw / 2 - (this.camX - this.cx) * 0.09 + this.panA * 1.4, fe = this.projW(this.cx, this.cy - this.ry, 0)[1], y0 = fe - 440 * k;   // gradas de los dioses
      ctx.drawImage(st, x0, y0, sw, sh);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [lx, ly, lr, lc] of this.standLights || []) { const px = x0 + lx * k, py = y0 + ly * k, R = lr * k * (2.6 + 0.5 * Math.sin(t * 3 + lx)), gl = ctx.createRadialGradient(px, py, 0, px, py, R); gl.addColorStop(0, `rgba(${lc},0.8)`); gl.addColorStop(1, `rgba(${lc},0)`); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(${lc},0.12)`; ctx.beginPath(); ctx.moveTo(px - 3, py); ctx.lineTo(px + 3, py); ctx.lineTo(px + 10, py + 160 * k); ctx.lineTo(px - 10, py + 160 * k); ctx.fill(); } ctx.restore(); }
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sx = W / 2 - (this.camX - this.cx) * 0.09 + this.panA * 1.4, sy = hor - 330;   // haces de luz que bajan del palco de Zeno-sama
      for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25 + Math.sin(t * 0.3 + i) * 0.03, L = 900, wd = 70 + i % 2 * 50, al = 0.045 + 0.02 * Math.sin(t * 0.8 + i * 1.7);
        const g2 = ctx.createLinearGradient(sx, sy, sx + Math.sin(a) * L, sy + Math.cos(a) * L); g2.addColorStop(0, `rgba(255,235,190,${al * 2})`); g2.addColorStop(1, 'rgba(255,235,190,0)'); ctx.fillStyle = g2;
        ctx.beginPath(); ctx.moveTo(sx - 8, sy); ctx.lineTo(sx + 8, sy); ctx.lineTo(sx + Math.sin(a) * L + wd, sy + Math.cos(a) * L); ctx.lineTo(sx + Math.sin(a) * L - wd, sy + Math.cos(a) * L); ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < 26; i++) { const v = Math.sin((i + 7) * 12.9898) * 43758.5, r = v - Math.floor(v), x = ((r * 4000 - this.pan * 0.2) % W + W) % W, y = hor - 20 - ((r * 977 + t * (8 + r * 14)) % 380), a = 0.25 + 0.35 * Math.sin(t * 2 + i);   // motas de energía que suben
        ctx.fillStyle = `rgba(170,210,255,${Math.max(0, a)})`; ctx.beginPath(); ctx.arc(x, y, 1.2 + r * 1.8, 0, 6.283); ctx.fill(); }
      ctx.restore(); }
    const fy = Math.max(hor, this.farNear()[0] - 40), glow = ctx.createLinearGradient(0, fy - 40, 0, H);   // resplandor de energía del vacío bajo la plataforma
    glow.addColorStop(0, 'rgba(120,80,255,0)'); glow.addColorStop(0.25, 'rgba(120,80,255,0.25)'); glow.addColorStop(1, 'rgba(60,200,255,0.35)'); ctx.fillStyle = glow; ctx.fillRect(0, fy - 40, W, H - fy + 40);
  }
  /** Punto del borde en el MUNDO (t = ángulo 0..2π, k = fracción del radio). En el ring cuadrado recorre el perímetro del cuadrado (esquinas exactas). */
  ringW(t, k) { let c, s; if (this.N) { let u = ((t / 6.2832) % 1 + 1) % 1 * 8; const P = [[1, 0], [1, 1], [-1, 1], [-1, -1], [1, -1], [1, 0]], L = [1, 2, 2, 2, 1]; let i = 0; while (i < 4 && u > L[i]) { u -= L[i]; i++; } const f = u / L[i]; c = P[i][0] + (P[i + 1][0] - P[i][0]) * f; s = P[i][1] + (P[i + 1][1] - P[i][1]) * f; } else { c = Math.cos(t); s = Math.sin(t); }
    return [this.cx + c * this.rx * k, this.cy + s * this.ry * k]; }
  ring(t, k, z) { const [wx, wy] = this.ringW(t, k), [x, y] = this.projW(wx, wy, z || 0); return [x, y]; }
  /** Canto (grosor) del borde: solo los tramos que miran a la cámara, cada uno con su tono según cómo le da la luz. */
  rim(ctx, TH, kBot, colA, colB, n) {
    n = n || 96; const cS = this.toS(this.cx, this.cy), segs = [];
    for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832, a1 = (i + 1) / n * 6.2832, [mx, my] = this.ringW((a0 + a1) / 2, 1), m = this.toS(mx, my); if (m[1] <= cS[1] + 4) continue; segs.push([a0, a1, (m[0] - cS[0]) / this.rx]); }
    for (const [a0, a1, side] of segs) { const p0 = this.ring(a0, 1, 0), p1 = this.ring(a1, 1, 0), p2 = this.ring(a1, kBot, -TH), p3 = this.ring(a0, kBot, -TH);
      ctx.fillStyle = side > 0.2 ? colB : colA; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1; ctx.stroke(); }
    return segs; }
  /** Altura de pantalla del borde más lejano y del más cercano (para los degradados del suelo). */
  farNear() { let a = 1e9, b = -1e9; for (let i = 0; i < 48; i++) { const y = this.ring(i / 48 * 6.2832, 1, 0)[1]; a = Math.min(a, y); b = Math.max(b, y); } return [a, b]; }
  path(ctx, k, z, n) { n = n || 72; ctx.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = this.ring(i / n * 6.2832, k, z); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
  /** Rocas que flotan en el vacío alrededor de la plataforma (suben y bajan despacio). */
  drawDebris(ctx, front) {
    for (const d of this.debris) { const a = d.a + this.t * 0.03, sy = Math.sin(a) > 0; if (sy !== front) continue;
      const wx = this.cx + Math.cos(a) * this.rx * d.r, wy = this.cy + Math.sin(a) * this.ry * d.r, z = -d.h + Math.sin(this.t * 0.8 + d.ph) * 14, [x, y, s] = this.projW(wx, wy, z), w = d.s * s, h = d.s * s * 0.7;
      ctx.fillStyle = '#8a8170'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.5, y - h); ctx.lineTo(x + w * 0.6, y - h * 0.8); ctx.lineTo(x + w, y); ctx.lineTo(x + w * 0.3, y + h * 0.9); ctx.lineTo(x - w * 0.4, y + h * 0.7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#bdb39c'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.5, y - h); ctx.lineTo(x + w * 0.6, y - h * 0.8); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill(); }
  }
  drawPlatform(ctx) {
    this.drawDebris(ctx, false);
    const TH = 110;   // grosor de la plataforma (se ve más volumétrica)
    // canto (parte frontal visible) en dos tonos
    { const segs = this.rim(ctx, TH, 0.97, '#7a705e', '#5f5748');
      ctx.strokeStyle = 'rgba(40,34,26,0.35)'; ctx.lineWidth = 1.2; for (const zz of [-TH * 0.33, -TH * 0.66]) for (const [a0, a1] of segs) { const p = this.ring(a0, 0.99 - 0.02 * (-zz / TH), zz), q = this.ring(a1, 0.99 - 0.02 * (-zz / TH), zz); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }   // hiladas de piedra
      ctx.strokeStyle = 'rgba(40,34,26,0.5)'; ctx.lineWidth = 1.5; segs.forEach(([a0], i) => { if (i % 5) return; const p = this.ring(a0, 1, 0), q = this.ring(a0, 0.97, -TH); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }); }
    // superficie: baldosas en perspectiva con dos tonos, sombreado por profundidad, borde de piedra y un CÍRCULO CENTRAL de losas azuladas
    const [yFar, yNear] = this.farNear(), g = ctx.createLinearGradient(0, yFar, 0, yNear); g.addColorStop(0, '#a39b84'); g.addColorStop(1, '#ddd5bb');
    this.path(ctx, 1, 0); ctx.fillStyle = g; ctx.fill();
    ctx.save(); this.path(ctx, 1, 0); ctx.clip();
    const TW = 100, TD = 70, quad = (x0, y0, x1, y1) => { const a = this.projW(x0, y0, 0), b = this.projW(x1, y0, 0), c = this.projW(x1, y1, 0), d = this.projW(x0, y1, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    const xL = -1e9, xR = 1e9;
    for (let y = this.cy - this.ry, j = 0; y < this.cy + this.ry; y += TD, j++) for (let x = Math.floor((Math.max(this.cx - this.rx, xL) - this.cx) / TW) * TW + this.cx, i = 0; x < Math.min(this.cx + this.rx, xR); x += TW, i++) {
      const ii = Math.round((x - this.cx) / TW), v = DB.Stage.n(ii * 7 + j * 13, 3); if ((ii + j) % 2 === 0 || v > 0.8) { quad(x + 2, y + 2, x + TW - 2, y + TD - 2); ctx.fillStyle = (ii + j) % 2 === 0 ? `rgba(255,250,235,${0.10 + v * 0.06})` : `rgba(80,70,50,${0.06 + v * 0.05})`; ctx.fill(); }
      for (let k = 0; k < 2; k++) { const mx = x + 10 + DB.Stage.n(ii * 31 + j * 17 + k, 7) * (TW - 20), my = y + 8 + DB.Stage.n(ii * 11 + j * 29 + k, 9) * (TD - 16), [sx, sy, s] = this.projW(mx, my, 0); ctx.fillStyle = k ? 'rgba(255,255,240,0.25)' : 'rgba(90,80,60,0.25)'; ctx.fillRect(sx, sy, 3.5 * s, 1.6 * s); }   // motas de piedra
    }
    ctx.strokeStyle = 'rgba(92,82,62,0.42)'; ctx.lineWidth = 1.2;   // juntas
    for (let x = this.cx - this.rx; x <= this.cx + this.rx; x += TW) { const [a, b] = this.projW(x, this.cy - this.ry, 0), [c, d] = this.projW(x, this.cy + this.ry, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    for (let y = this.cy - this.ry; y <= this.cy + this.ry; y += TD) { const [a, b] = this.projW(this.cx - this.rx, y, 0), [c, d] = this.projW(this.cx + this.rx, y, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    // borde de piedra más oscuro
    ctx.lineWidth = 1; this.path(ctx, 1, 0); for (let i = 72; i >= 0; i--) { const [x, y] = this.ring(i / 72 * 6.2832, 0.93, 0); ctx.lineTo(x, y); } ctx.fillStyle = 'rgba(70,60,45,0.28)'; ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(255,250,230,0.35)'; this.path(ctx, 0.93, 0); ctx.stroke();
    for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, [x1, y1] = this.ring(a, 0.93, 0), [x2, y2] = this.ring(a, 1, 0); ctx.strokeStyle = 'rgba(60,52,38,0.35)'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    // círculo central: anillo de losas azul pizarra alternas + disco interior claro + emblema
    const K1 = 0.38, K0 = 0.16, N = 20;
    for (let i = 0; i < N; i++) { const a0 = i / N * 6.2832, a1 = (i + 1) / N * 6.2832; ctx.beginPath(); for (let k = 0; k <= 4; k++) { const [x, y] = this.ring(a0 + (a1 - a0) * k / 4, K1, 0); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } for (let k = 4; k >= 0; k--) { const [x, y] = this.ring(a0 + (a1 - a0) * k / 4, K0, 0); ctx.lineTo(x, y); } ctx.closePath();
      ctx.fillStyle = i % 2 ? '#7f93ad' : '#6d819c'; ctx.fill(); ctx.strokeStyle = 'rgba(30,40,60,0.45)'; ctx.stroke(); }
    this.path(ctx, K0, 0, 48); ctx.fillStyle = '#d9dfe8'; ctx.fill(); ctx.strokeStyle = 'rgba(40,50,70,0.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5; this.path(ctx, K1, 0, 60); ctx.stroke(); ctx.strokeStyle = 'rgba(30,40,60,0.6)'; ctx.lineWidth = 1.5; this.path(ctx, K1 + 0.012, 0, 60); ctx.stroke();
    { ctx.fillStyle = 'rgba(70,95,130,0.32)'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = (i % 2 ? 0.018 : 0.07) * this.rx, [x, y] = this.projW(this.cx + Math.cos(a) * r, this.cy + Math.sin(a) * r, 0); ctx.lineTo(x, y); } ctx.closePath(); ctx.fill(); }   // estrella de cuatro puntas grabada (en perspectiva)
    // luz: zona lejana en sombra y un brillo diagonal que da volumen
    const lg = ctx.createLinearGradient(0, yFar, 0, yNear); lg.addColorStop(0, 'rgba(20,24,40,0.28)'); lg.addColorStop(0.45, 'rgba(20,24,40,0)'); lg.addColorStop(1, 'rgba(255,245,220,0.08)'); ctx.fillStyle = lg; ctx.fillRect(0, yFar - 10, DB.Config.VIEW_W, yNear - yFar + 20);
    ctx.strokeStyle = 'rgba(70,60,44,0.55)'; ctx.lineWidth = 2;   // grietas del combate
    for (const k of this.cracks) { ctx.beginPath(); let x = k.x, y = k.y, a = k.a; let [px, py] = this.projW(x, y, 0); ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { a += (DB.Stage.n(j, k.l) - 0.5) * 1.4; x += Math.cos(a) * k.l / 4; y += Math.sin(a) * k.l / 8; [px, py] = this.projW(x, y, 0); ctx.lineTo(px, py); } ctx.stroke(); }
    ctx.restore();
    for (const c of this.craters) { const [x, y, s] = this.projW(c.x, c.y, 0), k = Math.min(1, c.t * 8), rx = c.r * s * 1.4 * k, ry = c.r * s * 0.42 * k;   // cráteres
      ctx.fillStyle = 'rgba(70,58,40,0.45)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(40,32,22,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.15, rx * 0.65, ry * 0.6, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(240,232,210,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    for (const c of this.scorch) { const [x, y, s] = this.projW(c.x, c.y, 0), a = Math.min(1, c.t * 6) * Math.max(0, 1 - c.t / 14), rx = c.r * s * 1.5, ry = c.r * s * 0.45;   // quemaduras de Ki
      const g2 = ctx.createRadialGradient(x, y, 0, x, y, rx); g2.addColorStop(0, `rgba(30,22,16,${0.55 * a})`); g2.addColorStop(0.55, `rgba(60,44,30,${0.3 * a})`); g2.addColorStop(1, 'rgba(60,44,30,0)');
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); ctx.translate(-x, -y); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, rx, 0, 6.283); ctx.fill(); ctx.restore();
      if (c.t < 2.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(${c.c},${(1 - c.t / 2.5) * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.55, ry * 0.55, 0, 0, 6.283); ctx.stroke(); ctx.restore(); } }
    { ctx.save(); ctx.globalCompositeOperation = 'lighter';   // runas de energía del ring: el emblema central late y emite ondas suaves
      const pulse = 0.5 + 0.5 * Math.sin(this.t * 2.2); ctx.strokeStyle = `rgba(120,200,255,${0.12 + 0.12 * pulse})`; ctx.lineWidth = 3; this.path(ctx, 0.36, 0, 48); ctx.stroke();
      for (let i = 0; i < 2; i++) { const k = ((this.t * 0.22 + i * 0.5) % 1); ctx.strokeStyle = `rgba(140,215,255,${(1 - k) * 0.22})`; ctx.lineWidth = 2; this.path(ctx, 0.36 + k * 0.6, 0, 60); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + this.t * 0.15, [x, y, s] = this.projW(this.cx + Math.cos(a) * this.rx * 0.82, this.cy + Math.sin(a) * this.ry * 0.82, 0); ctx.fillStyle = `rgba(150,220,255,${0.18 + 0.2 * Math.max(0, Math.sin(this.t * 3 + i))})`; ctx.beginPath(); ctx.ellipse(x, y, 7 * s, 2.4 * s, 0, 0, 6.283); ctx.fill(); }
      ctx.restore(); }
    // emblema central: anillos concéntricos grabados
    ctx.strokeStyle = 'rgba(120,108,80,0.55)'; for (const [k, lw] of [[0.36, 3], [0.3, 1.5], [0.12, 2]]) { ctx.lineWidth = lw; this.path(ctx, k, 0, 48); ctx.stroke(); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, [x1, y1] = this.ring(a, 0.12), [x2, y2] = this.ring(a, 0.3); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    // borde con brillo y escombros
    ctx.strokeStyle = '#f2ecd6'; ctx.lineWidth = 3; this.path(ctx, 1, 0); ctx.stroke(); ctx.strokeStyle = 'rgba(120,110,86,0.7)'; ctx.lineWidth = 2; this.path(ctx, 0.965, 0); ctx.stroke();
    for (const r of this.rocks) { const [x, y, s] = this.projW(r.x, r.y, 0), w = r.s * s * 1.6, h = r.s * s; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(x, y + 2, w * 0.9, h * 0.35, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#9d9480'; ctx.beginPath(); ctx.moveTo(x - w * 0.8, y); ctx.lineTo(x - w * 0.4, y - h); ctx.lineTo(x + w * 0.5, y - h * 0.8); ctx.lineTo(x + w * 0.8, y); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c4bba3'; ctx.beginPath(); ctx.moveTo(x - w * 0.4, y - h); ctx.lineTo(x + w * 0.5, y - h * 0.8); ctx.lineTo(x + w * 0.1, y - h * 0.45); ctx.closePath(); ctx.fill(); }
    for (const L of this.lifts) { const [x, y, s] = this.projW(L.x, L.y, L.z), a = Math.min(1, (L.life - L.t) * 3), w = L.s * s; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(L.r); ctx.fillStyle = '#8d8470'; ctx.fillRect(-w / 2, -w / 2, w, w * 0.8); ctx.fillStyle = '#b8ae96'; ctx.fillRect(-w / 2, -w / 2, w, w * 0.3); ctx.restore(); }
    { ctx.save(); ctx.globalCompositeOperation = 'lighter';   // motas de energía que flotan sobre la arena
      for (let i = 0; i < 34; i++) { const sx = DB.KiFx.rnd(i + 1), sy = DB.KiFx.rnd(i + 50), wx = this.cx + (sx * 2 - 1) * this.rx * 0.95, wy = this.cy + (sy * 2 - 1) * this.ry * 0.9, zz = (this.t * (14 + 10 * DB.KiFx.rnd(i + 9)) + DB.KiFx.rnd(i + 3) * 260) % 260;
        const [x, y, s] = this.projW(wx + Math.sin(this.t * 0.7 + i) * 20, wy, zz), a = Math.sin(Math.PI * zz / 260) * 0.5; ctx.fillStyle = `rgba(${i % 3 ? '170,225,255' : '255,220,160'},${a})`; ctx.beginPath(); ctx.arc(x, y, (1.2 + (i % 3)) * s, 0, 6.283); ctx.fill(); }
      ctx.restore(); }
    // BARRERA de energía: cortina translúcida en el borde (más visible cerca de los luchadores) y ondas donde alguien choca
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 64; i++) { const a0 = i / 64 * 6.2832, a1 = (i + 1) / 64 * 6.2832, [x0, y0] = this.ring(a0, 1, 0), [x1, y1] = this.ring(a1, 1, 0), [x2, y2] = this.ring(a1, 1, 160), [x3, y3] = this.ring(a0, 1, 160);
      let near = 0; for (const f of [this.w.player, this.w.opp]) if (f) { const [fwx, fwy] = this.toW(f.x, f.y), fa = Math.atan2((fwy - this.cy) / this.ry, (fwx - this.cx) / this.rx); let da = Math.abs(((a0 - fa + 9.42) % 6.2832) - 3.1416); near = Math.max(near, Math.max(0, 1 - da / 0.5) * Math.max(0, (this.edgeK(f.x, f.y) - 0.7) / 0.3)); }
      for (const r of this.ripples) { let da = Math.abs(((a0 - r.a + 9.42) % 6.2832) - 3.1416); near = Math.max(near, Math.max(0, 1 - da / (0.15 + r.t * 0.8)) * (1 - r.t / 0.8) * 2); }
      const al = 0.03 + 0.25 * near; if (al < 0.035 && y0 > this.projW(this.cx, this.cy, 0)[1]) continue;   // el arco cercano a la cámara casi invisible para no tapar
      const g = ctx.createLinearGradient(0, y0, 0, y3); g.addColorStop(0, `rgba(120,200,255,${al})`); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = 'rgba(150,220,255,0.55)'; ctx.lineWidth = 2; this.path(ctx, 1, 2); ctx.stroke(); ctx.restore();
  }
  // ---------- JUEGOS DE CELL ----------
  /** Decorado del páramo: postes en las esquinas del ring, rocas y peñascos alrededor, grietas. */
  cellInit() {
    const n = (i, k) => DB.Stage.n(i, k), cx = this.cx, cy = this.cy;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) this.pillars.push(new DB.CellPost(cx + sx * this.rx * 0.985, cy + sy * this.ry * 0.985, sx));   // las 4 esquinas; las del lado de la cámara se desvanecen
    this.boulders = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996 + 0.3, r = 1.18 + n(i, 5) * 1.6, x = cx + Math.cos(a) * this.rx * r, y = cy + Math.sin(a) * this.ry * r * 1.05; if (y > cy + this.ry * 1.1) continue; this.boulders.push({ x, y, s: 16 + n(i, 7) * 46, k: n(i, 9), ph: n(i, 13) }); }
    this.boulders.sort((a, b) => a.y - b.y);
    this.debris = []; this.rocks = Array.from({ length: 22 }, (_, i) => { const a = i * 2.39996, r = 0.3 + n(i, 4) * 0.6; return { x: cx + Math.cos(a) * this.rx * r, y: cy + Math.sin(a) * this.ry * r, s: 5 + n(i, 7) * 8 }; });
    this.cracks = this.cracks.slice(0, 16);
  }
  /** Lienzo de nubes (una sola vez): cúmulos de dibujo animado con su cara en sombra. */
  buildClouds() {
    const c = document.createElement('canvas'), W = c.width = 2400, H = c.height = 420, x = c.getContext('2d'); let seed = 23; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 16; i++) { const cx = r() * W, cy = 70 + r() * 260, s = 0.5 + r() * 1.1, puffs = [];
      for (let k = 0; k < 7; k++) puffs.push([cx + (k - 3) * 38 * s + (r() - 0.5) * 20 * s, cy - Math.sin(k / 6 * Math.PI) * 34 * s + (r() - 0.5) * 10, (30 + r() * 26) * s]);
      x.fillStyle = 'rgba(150,180,220,0.9)'; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px, py + pr * 0.18, pr, 0, 6.283); x.fill(); }   // base en sombra
      x.fillStyle = '#ffffff'; for (const [px, py, pr] of puffs) { x.beginPath(); x.arc(px - pr * 0.08, py - pr * 0.06, pr * 0.9, 0, 6.283); x.fill(); }
      x.fillStyle = 'rgba(205,225,250,0.95)'; x.fillRect(cx - 150 * s, cy + 2, 300 * s, 12 * s); }
    return c;
  }
  /** Cielo azul, nubes, cordilleras lejanas, mesetas del páramo y el suelo de tierra hasta el horizonte. */
  drawSkyCell(ctx) {
    const C = DB.Config, W = C.VIEW_W, H = C.VIEW_H, hor = this.hor, t = this.t, px = k => this.pan * k;
    const g = ctx.createLinearGradient(0, hor - 700, 0, hor); g.addColorStop(0, '#1f5fc8'); g.addColorStop(0.6, '#5aa2ea'); g.addColorStop(1, '#cfe8ff'); ctx.fillStyle = g; ctx.fillRect(0, -900, W, hor + 900);
    { const sx = W * 0.82 - (this.camX - this.cx) * 0.02 + this.panA, sy = hor - 430, sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 260); sg.addColorStop(0, 'rgba(255,252,220,0.95)'); sg.addColorStop(0.15, 'rgba(255,245,200,0.5)'); sg.addColorStop(1, 'rgba(255,245,200,0)'); ctx.fillStyle = sg; ctx.fillRect(sx - 260, sy - 260, 520, 520); }   // sol
    const cl = this.clouds || (this.clouds = this.buildClouds()), cw = cl.width, ox = ((px(0.04) + t * 6) % cw + cw) % cw;
    for (let i = -1; i <= Math.ceil(W / cw) + 1; i++) ctx.drawImage(cl, Math.round(i * cw - ox), Math.round(hor - 560));
    const range = (seed, base, amp, step, col, par, snow) => {   // cordillera: picos deterministas con su sombra
      const o = px(par); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, hor + 2);
      const pts = []; for (let x = -200; x <= W + 200; x += step) { const k = Math.floor((x + o) / step), v = DB.Stage.n(k, seed), y = hor - base - v * amp; pts.push([x - ((o % step) + step) % step, y]); }
      for (const [x, y] of pts) ctx.lineTo(x, y); ctx.lineTo(W + 10, hor + 2); ctx.closePath(); ctx.fill();
      if (snow) { ctx.fillStyle = snow; for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; if (y < pts[i - 1][1] && y < pts[i + 1][1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + step * 0.22, y + 18); ctx.lineTo(x - step * 0.22, y + 18); ctx.closePath(); ctx.fill(); } } }
      return pts; };
    range(31, 40, 90, 90, '#9ab8dc', 0.05, 'rgba(240,248,255,0.85)'); range(37, 18, 55, 70, '#86a6cc', 0.08);
    { const hx = ((t * 22 + 300 - px(0.03)) % (W + 400) + W + 400) % (W + 400) - 200, hy = hor - 250 + Math.sin(t * 0.8) * 8;   // el helicóptero de la televisión que retransmite los Juegos de Cell
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.05 + Math.sin(t * 0.8) * 0.03); ctx.fillStyle = 'rgba(40,52,78,0.75)'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 8, 0, 0, 6.283); ctx.fill(); ctx.fillRect(-36, -2, 24, 3); ctx.fillRect(-38, -7, 3, 9);
      ctx.fillRect(-8, 8, 18, 1.5); ctx.fillRect(-1, -10, 2, 3); const rw = 30 * Math.abs(Math.cos(t * 40)); ctx.fillRect(-rw, -11, rw * 2, 1.5); ctx.fillStyle = 'rgba(180,220,255,0.6)'; ctx.beginPath(); ctx.ellipse(8, -1, 6, 4, 0, 0, 6.283); ctx.fill(); ctx.restore(); }
    { const o = px(0.14);   // MESETAS del páramo (rocas de cima plana, típicas de los Juegos de Cell)
      for (let i = 0; i < 9; i++) { const v = DB.Stage.n(i, 41), wdt = 60 + v * 120, h = 26 + DB.Stage.n(i, 43) * 60, x = ((i * 260 + 60 - o) % (W + 500) + W + 500) % (W + 500) - 250, y = hor + 4;
        ctx.fillStyle = '#b98a5c'; ctx.beginPath(); ctx.moveTo(x - wdt * 0.6, y); ctx.lineTo(x - wdt * 0.42, y - h); ctx.lineTo(x + wdt * 0.42, y - h); ctx.lineTo(x + wdt * 0.6, y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#946a42'; ctx.beginPath(); ctx.moveTo(x + wdt * 0.1, y); ctx.lineTo(x + wdt * 0.12, y - h); ctx.lineTo(x + wdt * 0.42, y - h); ctx.lineTo(x + wdt * 0.6, y); ctx.closePath(); ctx.fill();   // cara en sombra
        ctx.fillStyle = '#d6aa76'; ctx.fillRect(x - wdt * 0.42, y - h, wdt * 0.84, 6);   // cima iluminada
        ctx.strokeStyle = 'rgba(110,76,46,0.5)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - wdt * (0.42 + 0.18 * k / 4), y - h + h * k / 4); ctx.lineTo(x + wdt * (0.42 + 0.18 * k / 4), y - h + h * k / 4); ctx.stroke(); } } }   // estratos
    const fe = Math.max(hor, this.projW(this.cx, this.cy - this.ry * 3.2, 0)[1]), gg = ctx.createLinearGradient(0, hor, 0, H + 200);   // suelo de tierra del páramo
    gg.addColorStop(0, '#d8b98c'); gg.addColorStop(0.35, '#caa575'); gg.addColorStop(1, '#a9814f'); ctx.fillStyle = gg; ctx.fillRect(0, hor, W, H - hor + 400);
    const hz = ctx.createLinearGradient(0, hor - 30, 0, hor + 40); hz.addColorStop(0, 'rgba(230,240,255,0)'); hz.addColorStop(0.5, 'rgba(235,225,210,0.55)'); hz.addColorStop(1, 'rgba(235,225,210,0)'); ctx.fillStyle = hz; ctx.fillRect(0, hor - 30, W, 70);   // calima del horizonte
    for (let j = 0; j < 7; j++) { const yy = this.cy - this.ry * (3.4 - j * 0.42), a = this.projW(this.cx - 6000, yy, 0), b = this.projW(this.cx + 6000, yy, 0); if (a[1] < hor) continue; ctx.strokeStyle = 'rgba(150,110,70,0.18)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }   // surcos del terreno
    void fe;
  }
  /** Peñasco del páramo en perspectiva (k = forma). */
  boulder(ctx, b) {
    const [x, y, s] = this.projW(b.x, b.y, 0); if (y < this.hor - 4) return; const w = b.s * s * 1.5, h = b.s * s * (0.9 + b.k * 0.7);
    ctx.fillStyle = 'rgba(90,60,30,0.28)'; ctx.beginPath(); ctx.ellipse(x + w * 0.2, y + 2, w * 1.1, w * 0.22, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#a07a52'; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x - w * 0.8, y - h * 0.6); ctx.lineTo(x - w * 0.3, y - h); ctx.lineTo(x + w * 0.4, y - h * 0.9); ctx.lineTo(x + w * 0.95, y - h * 0.4); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7d5b3a'; ctx.beginPath(); ctx.moveTo(x + w * 0.1, y); ctx.lineTo(x + w * 0.15, y - h * 0.85); ctx.lineTo(x + w * 0.4, y - h * 0.9); ctx.lineTo(x + w * 0.95, y - h * 0.4); ctx.lineTo(x + w, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c69d6f'; ctx.beginPath(); ctx.moveTo(x - w * 0.8, y - h * 0.6); ctx.lineTo(x - w * 0.3, y - h); ctx.lineTo(x + w * 0.1, y - h * 0.95); ctx.lineTo(x - w * 0.45, y - h * 0.62); ctx.closePath(); ctx.fill();
  }
  /** RING de los Juegos de Cell: losas blancas, borde con escalón y canto visible, grietas y cráteres del combate. */
  drawPlatformCell(ctx) {
    { const cY = this.toS(this.cx, this.cy)[1]; for (const b of this.boulders.slice().sort((a, c) => this.toS(a.x, a.y)[1] - this.toS(c.x, c.y)[1])) if (this.toS(b.x, b.y)[1] < cY) this.boulder(ctx, b); }
    const TH = 46;
    { const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); void sh; ctx.fillStyle = 'rgba(80,55,30,0.35)'; ctx.beginPath(); for (let i = 0; i <= 64; i++) { const [x, y] = this.ring(i / 64 * 6.2832, 1.04, -TH); i ? ctx.lineTo(x, y + 6) : ctx.moveTo(x, y + 6); } ctx.closePath(); ctx.fill(); }   // sombra del ring en el suelo
    { const segs = this.rim(ctx, TH, 1, '#c3bdae', '#a59f90', 128); ctx.strokeStyle = 'rgba(90,82,66,0.55)'; ctx.lineWidth = 1.2; segs.forEach(([a0], i) => { if (i % 4) return; const p = this.ring(a0, 1, 0), q = this.ring(a0, 1, -TH); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); });   // canto con juntas
      ctx.fillStyle = 'rgba(60,50,35,0.22)'; for (const [a0, a1] of segs) { const p0 = this.ring(a0, 1, -TH * 0.5), p1 = this.ring(a1, 1, -TH * 0.5), p2 = this.ring(a1, 1, -TH), p3 = this.ring(a0, 1, -TH); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill(); } }
    const [yFar, yNear] = this.farNear(), g = ctx.createLinearGradient(0, yFar, 0, yNear); g.addColorStop(0, '#d9d5c8'); g.addColorStop(1, '#f6f3ea');
    this.path(ctx, 1, 0, 96); ctx.fillStyle = g; ctx.fill();
    ctx.save(); this.path(ctx, 1, 0, 96); ctx.clip();
    const TW = 128, TD = 92, quad = (x0, y0, x1, y1) => { const a = this.projW(x0, y0, 0), b = this.projW(x1, y0, 0), c = this.projW(x1, y1, 0), d = this.projW(x0, y1, 0); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); };
    for (let y = this.cy - this.ry, j = 0; y < this.cy + this.ry; y += TD, j++) for (let x = this.cx - this.rx, i = 0; x < this.cx + this.rx; x += TW, i++) {   // losas con tono propio y motas de piedra
      const v = DB.Stage.n(i * 7 + j * 13, 3); quad(x + 3, y + 3, x + TW - 3, y + TD - 3); ctx.fillStyle = v > 0.5 ? `rgba(255,255,250,${(v - 0.5) * 0.35})` : `rgba(120,110,90,${(0.5 - v) * 0.22})`; ctx.fill();
      for (let k = 0; k < 3; k++) { const mx = x + 14 + DB.Stage.n(i * 31 + j * 17 + k, 7) * (TW - 28), my = y + 10 + DB.Stage.n(i * 11 + j * 29 + k, 9) * (TD - 20), [sx, sy, s] = this.projW(mx, my, 0); ctx.fillStyle = 'rgba(110,100,82,0.28)'; ctx.fillRect(sx, sy, 3 * s, 1.6 * s); } }
    ctx.strokeStyle = 'rgba(120,110,92,0.55)'; ctx.lineWidth = 1.4;   // juntas
    for (let x = this.cx - this.rx; x <= this.cx + this.rx + 1; x += TW) { const [a, b] = this.projW(x, this.cy - this.ry, 0), [c, d] = this.projW(x, this.cy + this.ry, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    for (let y = this.cy - this.ry; y <= this.cy + this.ry + 1; y += TD) { const [a, b] = this.projW(this.cx - this.rx, y, 0), [c, d] = this.projW(this.cx + this.rx, y, 0); ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(95,85,68,0.6)'; ctx.lineWidth = 2; for (const k of this.cracks) { ctx.beginPath(); let x = k.x, y = k.y, a = k.a; let [px, py] = this.projW(x, y, 0); ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { a += (DB.Stage.n(j, k.l) - 0.5) * 1.4; x += Math.cos(a) * k.l / 4; y += Math.sin(a) * k.l / 8; [px, py] = this.projW(x, y, 0); ctx.lineTo(px, py); } ctx.stroke(); }
    const lg = ctx.createLinearGradient(0, yFar, 0, yNear); lg.addColorStop(0, 'rgba(60,70,90,0.18)'); lg.addColorStop(0.5, 'rgba(60,70,90,0)'); lg.addColorStop(1, 'rgba(255,250,230,0.1)'); ctx.fillStyle = lg; ctx.fillRect(0, yFar - 10, DB.Config.VIEW_W, yNear - yFar + 20);
    ctx.restore();
    ctx.lineWidth = 1; this.path(ctx, 1, 0, 96); for (let i = 96; i >= 0; i--) { const [x, y] = this.ring(i / 96 * 6.2832, 0.955, 0); ctx.lineTo(x, y); } ctx.fillStyle = 'rgba(150,140,118,0.35)'; ctx.fill('evenodd');   // escalón del borde
    ctx.strokeStyle = 'rgba(255,255,250,0.8)'; ctx.lineWidth = 2; this.path(ctx, 1, 0, 96); ctx.stroke(); ctx.strokeStyle = 'rgba(110,100,80,0.5)'; ctx.lineWidth = 1.5; this.path(ctx, 0.955, 0, 96); ctx.stroke();
    for (const c of this.craters) { const [x, y, s] = this.projW(c.x, c.y, 0), k = Math.min(1, c.t * 8), rx = c.r * s * 1.4 * k, ry = c.r * s * 0.42 * k;
      ctx.fillStyle = 'rgba(120,104,80,0.5)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(80,66,48,0.4)'; ctx.beginPath(); ctx.ellipse(x, y + ry * 0.15, rx * 0.65, ry * 0.6, 0, 0, 6.283); ctx.fill();
      ctx.strokeStyle = 'rgba(255,252,240,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
    for (const c of this.scorch) { const [x, y, s] = this.projW(c.x, c.y, 0), a = Math.min(1, c.t * 6) * Math.max(0, 1 - c.t / 14), rx = c.r * s * 1.5, ry = c.r * s * 0.45;
      ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g2.addColorStop(0, `rgba(40,30,22,${0.5 * a})`); g2.addColorStop(1, 'rgba(60,44,30,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.283); ctx.fill(); ctx.restore(); }
    for (const r of this.rocks) { const [x, y, s] = this.projW(r.x, r.y, 0), w = r.s * s * 1.6, h = r.s * s; ctx.fillStyle = '#c9c2b0'; ctx.beginPath(); ctx.moveTo(x - w * 0.8, y); ctx.lineTo(x - w * 0.4, y - h); ctx.lineTo(x + w * 0.5, y - h * 0.8); ctx.lineTo(x + w * 0.8, y); ctx.closePath(); ctx.fill(); }
    for (const L of this.lifts) { const [x, y, s] = this.projW(L.x, L.y, L.z), w = L.s * s; ctx.fillStyle = '#d9d2c0'; ctx.save(); ctx.translate(x, y); ctx.rotate(L.r); ctx.fillRect(-w / 2, -w / 2, w, w * 0.7); ctx.restore(); }
  }
  // ---------- CHOQUE DE RAYOS ----------
  /** Si los dos rayos se encuentran de frente, empieza el pulso: ambos quedan bloqueados y gana quien machaque más rápido. */
  checkClash() {
    const w = this.w, p = w.player, o = w.opp; if (this.clash || !p.alive || !o.alive) return;
    const bp = w.beams.find(b => b.on && b.owner === p), bo = w.beams.find(b => b.on && b.owner === o); if (!bp || !bo || bp.dir === bo.dir) return;
    if ((Math.abs(bp.y - bo.y) > 70 && !(bp.ky || bo.ky)) || bp.dir * (bo.x0 - bp.x0) <= 0) return;   /* rayos apuntados el uno al otro: se encuentran aunque estén a distinta profundidad */
    const tp = bp.x0 + bp.dir * bp.len, to = bo.x0 + bo.dir * bo.len; if (bp.dir * (tp - to) < 0) return;
    const m = (tp + to) / 2; this.clash = { bp, bo, x: m, x0: m, power: 0, t: 0, cpu: 0, presses: 0 }; if (DB.ImpactFrame) DB.ImpactFrame.start(this.w, 'clash', { x: m, y: (bp.y + bo.y) / 2, z: bp.z, stats: { hurtH: 0 } });   // CHOQUE DE RAYOS: impact frame
    w.effects.flash(0.5); w.cameraShake(6); DB.Audio.play('bigBoom'); w.v.text = '';
  }
  /** El rayo b alcanza a t mientras t carga su propio rayo: t dispara al instante y empieza el choque. */
  forceClash(b, t) {
    const sk = t.currentSkill, tl = sk.timeline || [], fi = tl.findIndex(e => e.fire); if (fi < 0) return false;
    t.castIdx = fi - 1; t.stateTime = Math.max(t.stateTime, tl[fi].t); t.updateCast(0, this.w);
    const tb = this.w.beams.find(q => q.on && q.owner === t); if (!tb) return false;
    const m = b.x0 + b.dir * Math.max(30, Math.abs(t.x - b.x0) - 70); tb.len = Math.max(10, Math.abs(m - tb.x0)); b.len = Math.max(10, Math.abs(m - b.x0));
    const [bp, bo] = b.owner === this.w.player ? [b, tb] : [tb, b]; this.clash = { bp, bo, x: m, x0: (bp.x0 + bo.x0) / 2, power: 0, t: 0, cpu: 0, presses: 0 }; if (DB.ImpactFrame) DB.ImpactFrame.start(this.w, 'clash', { x: m, y: (bp.y + bo.y) / 2, z: bp.z, stats: { hurtH: 0 } });
    this.clash.power = Math.max(-0.6, Math.min(0.6, (m - this.clash.x0) / (Math.abs(bo.x0 - bp.x0) / 2 * 0.9) * (bp.dir > 0 ? 1 : -1)));   // empieza donde se encontraron (ventaja para quien disparó antes)
    this.w.effects.flash(0.5); this.w.cameraShake(6); DB.Audio.play('bigBoom'); return true;
  }
  /** Actualiza el pulso. Devuelve true mientras dure (el combate normal se congela). */
  updateClash(dt) {
    const c = this.clash; if (!c) return false; const w = this.w, p = w.player, o = w.opp, I = DB.Input, d = w.diff == null ? 1 : w.diff; c.t += dt;
    let mine = 0; for (const a of ['attack', 'skill', 'special', 'special2', 'ultimate', 'jump']) if (I.wasPressed(a)) mine++;
    if (mine) { c.presses++; c.flash = 0.08; }
    c.cpu += dt * [4.6, 6.0, 7.6][d] * (0.8 + 0.4 * Math.random());   // la CPU machaca a un ritmo humano según la dificultad
    let cpuP = 0; while (c.cpu >= 1) { c.cpu -= 1; cpuP++; }
    const kiBias = (p.ki - o.ki) / 4000;   // un poco de ventaja para quien tenga más Ki
    c.power = Math.max(-1, Math.min(1, c.power + (Math.min(1, mine) - cpuP) * 0.07 + kiBias * dt));
    const L = c.bp.x0, R = c.bo.x0; c.x = c.x0 + c.power * (c.bp.dir > 0 ? 1 : -1) * Math.abs(R - L) / 2 * 0.9;
    c.bp.len = Math.max(10, Math.abs(c.x - c.bp.x0)); c.bo.len = Math.max(10, Math.abs(c.x - c.bo.x0));
    for (const f of [p, o]) { f.anim.update(dt); f.auraT = Math.max(f.auraT || 0, 0.6); } if (c.flash) c.flash -= dt;
    if (Math.floor(c.t * 10) !== Math.floor((c.t - dt) * 10)) { w.effects.shockwave(c.x, (p.y + o.y) / 2, 40 + Math.random() * 30, '255,255,255'); w.cameraShake(1.5); }
    if (c.power >= 1 || c.power <= -1 || c.t > 8) this.resolveClash(c.power > 0.08 ? 0 : c.power < -0.08 ? 1 : -1);
    return true;
  }
  resolveClash(win) {
    const c = this.clash, w = this.w, p = w.player, o = w.opp; this.clash = null; w.effects.flash(1); w.cameraShake(9); w.hitStop = 0.12; DB.Audio.play('bigBoom');
    w.effects.shockwave(c.x, (p.y + o.y) / 2, 260, '255,240,180');
    if (win < 0) { for (const [f, b] of [[p, c.bp], [o, c.bo]]) { b.on = false; f.invuln = 0; f.takeHit({ damage: b.damage * 0.8, dir: -b.dir, knockback: 260, knockdown: true }); } w.vClashText = { t: 1.4, text: '¡EMPATE DE PODER!' }; return; }
    const [wf, wb, lf, lb] = win === 0 ? [p, c.bp, o, c.bo] : [o, c.bo, p, c.bp];
    lb.on = false; wb.len = Math.abs(lf.x - wb.x0) + 40; wb.t = Math.max(0, wb.sk.life - 0.5); lf.invuln = 0;
    lf.takeHit({ damage: wb.damage * 1.5 + lb.damage * 0.7, dir: wb.dir, knockback: 380, knockdown: true, unblockable: true });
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
  /** Interfaz del choque (en pantalla): barra de pulso y la orden de machacar. */
  drawUI(ctx) {
    const U = DB.UI, C = DB.Config, W = C.VIEW_W, w = this.w;
    if (w.vClashText && (w.vClashText.t -= 1 / 60) > 0) U.text(ctx, w.vClashText.text, W / 2, 200, 46, ['#fff7b0', '#ff9a14'], 'center');
    const c = this.clash; if (!c) return;
    const oy = w.practice ? 70 : 0, bw = 460, bx = (W - bw) / 2, by = 150 + oy, mid = bx + bw / 2 + c.power * bw / 2;
    U.text(ctx, '¡CHOQUE DE ENERGÍA!', W / 2, 128 + oy, 34, ['#ffffff', '#8fd0ff'], 'center');
    ctx.fillStyle = 'rgba(0,0,20,0.7)'; ctx.fillRect(bx - 4, by - 4, bw + 8, 26);
    const gl = ctx.createLinearGradient(bx, 0, mid, 0); gl.addColorStop(0, '#2a8cf0'); gl.addColorStop(1, '#bff0ff'); ctx.fillStyle = gl; ctx.fillRect(bx, by, mid - bx, 18);
    const gr = ctx.createLinearGradient(mid, 0, bx + bw, 0); gr.addColorStop(0, '#ffd0c0'); gr.addColorStop(1, '#e0301a'); ctx.fillStyle = gr; ctx.fillRect(mid, by, bx + bw - mid, 18);
    ctx.fillStyle = '#fff'; ctx.fillRect(mid - 3, by - 6, 6, 30); ctx.strokeStyle = '#3fa9ff'; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, 18);
    const blink = Math.floor(c.t * 8) % 2 === 0, touch = DB.Touch && DB.Touch.visible();
    U.text(ctx, touch ? '¡MACHACA EL BOTÓN J!' : '¡MACHACA  J !', W / 2, by + 62, blink ? 34 : 31, blink ? ['#ffffff', '#ff7a14'] : ['#fff2a0', '#ffb81c'], 'center');
    U.plain(ctx, w.player.name, bx, by + 40, 13, '#bff0ff', 'left', true); U.plain(ctx, w.opp.name, bx + bw, by + 40, 13, '#ffb0a0', 'right', true);
  }
};

/** Pilar de piedra con anillos dorados y una esfera de energía en lo alto (decoración de la arena; se dibuja como billboard). */
DB.ArenaPillar = class {
  constructor(x, y, h, i) { this.x = this.wx = x; this.y = this.wy = y; this.h = h; this.i = i; this.pillar = true; this.broken = i % 3 === 1; }
  draw(ctx, camX) {
    const x = this.x - camX, y = this.y, h = this.broken ? this.h * 0.62 : this.h, w = 58, top = y - h, base = y + 140;
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#8d8572'); g.addColorStop(0.35, '#ece5cf'); g.addColorStop(0.7, '#c9c0a7'); g.addColorStop(1, '#7c7462');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, top, w, base - top);   // fuste (baja por debajo de la plataforma, como si flotara en el vacío)
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = -1; k <= 1; k++) ctx.fillRect(x + k * 15 - 2, top, 4, base - top);   // estrías
    const ring = (yy, hh) => { const rg = ctx.createLinearGradient(x - w / 2 - 8, 0, x + w / 2 + 8, 0); rg.addColorStop(0, '#9a6a10'); rg.addColorStop(0.4, '#ffe27a'); rg.addColorStop(1, '#8a5a08'); ctx.fillStyle = rg; ctx.fillRect(x - w / 2 - 8, yy, w + 16, hh); };
    ring(y - 26, 18); ring(top + 30, 12);
    if (this.broken) { ctx.fillStyle = '#ece5cf'; ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x - 10, top - 26); ctx.lineTo(x + 6, top - 8); ctx.lineTo(x + w / 2, top - 30); ctx.lineTo(x + w / 2, top); ctx.closePath(); ctx.fill(); }
    else { ring(top - 18, 20); ctx.fillStyle = '#d8d0b8'; ctx.fillRect(x - w / 2 - 14, top - 30, w + 28, 12);   // capitel
      const t = performance.now() / 1000, r = 20 + Math.sin(t * 3 + this.i) * 2, oy = top - 64 + Math.sin(t * 1.5 + this.i) * 6;   // esfera de energía flotante
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const og = ctx.createRadialGradient(x, oy, 2, x, oy, r * 2.4); og.addColorStop(0, 'rgba(255,255,255,0.95)'); og.addColorStop(0.35, 'rgba(160,210,255,0.7)'); og.addColorStop(1, 'rgba(120,160,255,0)'); ctx.fillStyle = og; ctx.beginPath(); ctx.arc(x, oy, r * 2.4, 0, 6.283); ctx.fill(); ctx.restore(); }
    const fade = ctx.createLinearGradient(0, y + 40, 0, base); fade.addColorStop(0, 'rgba(236,234,246,0)'); fade.addColorStop(1, 'rgba(236,234,246,1)'); ctx.fillStyle = fade; ctx.fillRect(x - w / 2 - 1, y + 40, w + 2, base - y - 40);   // la base se pierde en la bruma
  }
};

/** Poste de esquina del ring de los Juegos de Cell: columna blanca con remate (billboard). */
DB.CellPost = class {
  constructor(x, y, side) { this.x = this.wx = x; this.y = this.wy = y; this.side = side; this.pillar = true; }
  draw(ctx, camX) {
    const x = this.x - camX, y = this.y, w = 30, h = 120, top = y - h;
    ctx.fillStyle = 'rgba(70,55,40,0.3)'; ctx.beginPath(); ctx.ellipse(x + 10, y + 2, 34, 8, 0, 0, 6.283); ctx.fill();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#a8a293'); g.addColorStop(0.35, '#fbf8ef'); g.addColorStop(1, '#9d9788'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, top, w, h);
    ctx.fillStyle = '#e8e3d6'; ctx.fillRect(x - w / 2 - 8, y - 14, w + 16, 14); ctx.fillRect(x - w / 2 - 6, top - 10, w + 12, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + w / 2 - 8, top, 8, h); ctx.fillStyle = '#d7d1c1'; ctx.beginPath(); ctx.moveTo(x - w / 2 - 6, top - 10); ctx.lineTo(x, top - 30); ctx.lineTo(x + w / 2 + 6, top - 10); ctx.closePath(); ctx.fill();
  }
};
