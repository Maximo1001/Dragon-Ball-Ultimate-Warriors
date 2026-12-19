'use strict';
/* DECORADO EXTRA de los escenarios del 1 VS 1 (amplía DB.ArenaGLBuild): cordilleras lejanas por capas (la niebla les da profundidad)
   y objetos junto al círculo de combate. Casi todo lo que está cerca se puede ROMPER con las explosiones (ver brk/smash en ArenaGL.js). */
Object.assign(DB.ArenaGLBuild, {
  /** Mezcla dos colores (k = 0 → a, 1 → b). */
  mix(a, b, k) { const A = new THREE.Color(a), B = new THREE.Color(b); return '#' + A.lerp(B, k).getHexString(); },
  /** CORDILLERAS: 3 capas de montañas alrededor; cuanto más lejos, más del color de la niebla (perspectiva aérea). P.ranges = [color, altura, forma: 'peak'|'mesa'|'needle'|'hill'] */
  d_ranges(P, R, cx, cz) {
    const [col, H, kind] = P.ranges || [P.ground || P.stone, 1, 'peak'], fog = P.fog[0], rnd = this.rnd;
    [[0.25, 14000, 26, 1], [0.5, 24000, 22, 1.5], [0.72, 36000, 18, 2.2]].forEach(([k, D, n, sz], L) => {
      const m = this.std(this.mix(col, fog, k), { flat: true, rough: 1 });
      for (let i = 0; i < n; i++) { const a = (i + rnd() * 0.6) / n * 6.2832, r = D * (0.9 + rnd() * 0.2), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, w = (1800 + rnd() * 2600) * sz, h = (1200 + rnd() * 2400) * sz * H;
        let geo; if (kind === 'mesa') geo = this.rough(new THREE.CylinderGeometry(w * 0.55, w * 0.8, h * 0.6, 9, 3), 0.18, i + L * 40);
        else if (kind === 'needle') geo = this.rough(new THREE.ConeGeometry(w * 0.35, h * 1.6, 7, 4), 0.25, i + L * 40);
        else if (kind === 'hill') geo = this.rough(new THREE.SphereGeometry(w * 0.7, 12, 8, 0, 6.2832, 0, Math.PI / 2), 0.12, i + L * 40).scale(1, h / w * 0.7, 1);
        else geo = this.rough(new THREE.ConeGeometry(w, h, 9, 5), 0.22, i + L * 40);
        const mm = this.mesh(geo.scale(1.6, 1, 1), m, x, kind === 'hill' ? 0 : kind === 'mesa' ? h * 0.3 : (kind === 'needle' ? h * 0.8 : h / 2) - 40, z, null, { cast: false, recv: false }); mm.rotation.y = -a + Math.PI / 2; mm.userData.st = 1; } });
  },
  /** Grupo con el origen en el suelo. */
  grp(x, z, ry) { const g = new THREE.Group(); g.position.set(x, this.Y0 || 0, z); g.rotation.y = ry || 0; this.S.scene.add(g); return g; },
  /** Coloca n objetos entre los radios r0 y r1 (en R), sin repetir sitio: fn(x, z, i) los construye. */
  around(R, cx, cz, n, r0, r1, fn) { const pts = []; for (let i = 0, tries = 0; i < n && tries < n * 20; tries++) { const a = this.rnd() * 6.2832, r = R * (r0 + this.rnd() * (r1 - r0)), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (pts.some(([px, pz, pr]) => Math.hypot(px - x, pz - z) < 170 + pr)) continue; pts.push([x, z, 60]); fn(x, z, i++, a); } },
  rockClump(x, z, col, s, tough) { const g = this.grp(x, z, this.rnd() * 6), m = this.std(col, { map: this.rockTex(1, 1), bump: this.rockTex(1, 1), bs: 3, flat: true }), m2 = this.std(this.css(col, 0.78), { flat: true });
    for (let k = 0; k < 3 + Math.floor(this.rnd() * 3); k++) { const r = (26 + this.rnd() * 44) * s, mm = this.mesh(this.rough(new THREE.DodecahedronGeometry(r, 1), 0.3, k + x), k % 2 ? m : m2, (this.rnd() - 0.5) * 90 * s, r * 0.45, (this.rnd() - 0.5) * 90 * s, g); mm.scale.y = 0.7 + this.rnd() * 0.5; mm.rotation.set(this.rnd(), this.rnd() * 3, 0); }
    this.brk(g, x, z, 80 * s, this.css(col, 0.9), 'shatter', tough); return g; },
  bush(x, z, cols, s, fruit) { const g = this.grp(x, z), mats = cols.map(c => this.std(c, { flat: true }));
    for (let k = 0; k < 5; k++) { const b = k / 5 * 6.2832; this.mesh(this.rough(new THREE.IcosahedronGeometry((34 + this.rnd() * 22) * s, 1), 0.25, k + z), mats[k % mats.length], Math.cos(b) * 34 * s, (34 + this.rnd() * 20) * s, Math.sin(b) * 34 * s, g); }
    if (fruit) for (let k = 0; k < 6; k++) this.mesh(new THREE.SphereGeometry(8 * s, 8, 6), this.std(fruit, { em: fruit, ei: 0.25 }), (this.rnd() - 0.5) * 90 * s, (40 + this.rnd() * 40) * s, (this.rnd() - 0.5) * 90 * s, g, { cast: false });
    this.brk(g, x, z, 60 * s, cols[0]); return g; },
  spike(x, z, col, h, w, em) { const g = this.grp(x, z, this.rnd() * 6), m = this.std(col, em ? { em, ei: 0.5, rough: 0.3, flat: true } : { map: this.rockTex(1, 3), flat: true });
    const mm = this.mesh(this.rough(new THREE.ConeGeometry(w, h, 6, 3), 0.2, x), m, 0, h / 2, 0, g); mm.rotation.z = (this.rnd() - 0.5) * 0.3; this.brk(g, x, z, w * 1.2, col, 'topple'); return g; },
  crystalCluster(x, z, col, em, s) { const g = this.grp(x, z, this.rnd() * 6), m = this.std(col, { em, ei: 0.45, rough: 0.15, metal: 0.2, flat: true }); m.transparent = true; m.opacity = 0.9;
    for (let k = 0; k < 4 + Math.floor(this.rnd() * 3); k++) { const h = (60 + this.rnd() * 140) * s, mm = this.mesh(new THREE.ConeGeometry((10 + this.rnd() * 14) * s, h, 5), m, (this.rnd() - 0.5) * 50 * s, h * 0.45, (this.rnd() - 0.5) * 50 * s, g, { cast: false }); mm.rotation.set((this.rnd() - 0.5) * 0.9, 0, (this.rnd() - 0.5) * 0.9); }
    this.brk(g, x, z, 50 * s, col); return g; },
  deadTree(x, z, s) { const g = this.grp(x, z, this.rnd() * 6), m = this._dtm || (this._dtm = this.std('#6a5040', { rough: 1, flat: true }));
    this.mesh(new THREE.CylinderGeometry(6 * s, 12 * s, 220 * s, 6), m, 0, 110 * s, 0, g); for (let k = 0; k < 4; k++) { const b = this.mesh(new THREE.CylinderGeometry(2 * s, 6 * s, (70 + this.rnd() * 60) * s, 5), m, 0, (120 + k * 30) * s, 0, g); b.rotation.set(0, k * 1.7, 0.7 + this.rnd() * 0.4); b.position.x = Math.cos(k * 1.7) * 30 * s; b.position.z = -Math.sin(k * 1.7) * 30 * s; }
    this.brk(g, x, z, 40 * s, '#6a5040', 'topple'); this.occ(g, x, z, 50 * s); return g; },
  pool(x, z, r, col, em, anim) { const m = em && this._lavaM ? this._lavaM : this.std(col, { em: em || col, ei: em ? 1 : 0.1, rough: em ? 0.6 : 0.08, metal: em ? 0 : 0.3 }); const p = this.mesh(new THREE.CircleGeometry(r, 28).scale(1, 0.7, 1).rotateX(-Math.PI / 2), m, x, (this.Y0 || 0) + 1.2, z, null, { cast: false });
    this.mesh(new THREE.CircleGeometry(r * 1.1, 28).scale(1, 0.7, 1).rotateX(-Math.PI / 2), this.std(em ? '#3a1a10' : '#7a7058', { flat: true }), x, (this.Y0 || 0) + 0.8, z, null, { cast: false });   // orilla
    if (anim && m !== this._lavaM) this.S.anim.push(t => { m.emissiveIntensity = 0.8 + 0.35 * Math.sin(t * 2 + x); }); return p; },
  mushroom(x, z, cap, s) { const g = this.grp(x, z, this.rnd() * 6), st = this.std('#efe6d8', { rough: 0.8 }), cp = this.std(cap, { flat: true, em: cap, ei: 0.08 });
    this.mesh(new THREE.CylinderGeometry(18 * s, 26 * s, 200 * s, 8), st, 0, 100 * s, 0, g); this.mesh(new THREE.SphereGeometry(110 * s, 16, 8, 0, 6.2832, 0, Math.PI / 2).scale(1, 0.55, 1), cp, 0, 196 * s, 0, g);
    for (let k = 0; k < 6; k++) { const b = k / 6 * 6.2832; this.mesh(new THREE.SphereGeometry(12 * s, 8, 6), st, Math.cos(b) * 60 * s, 228 * s, Math.sin(b) * 60 * s, g, { cast: false }); }
    this.brk(g, x, z, 70 * s, cap, 'topple'); this.occ(g, x, z, 110 * s); return g; },
  snowMound(x, z, s) { const m = this._snw || (this._snw = this.std('#f4f8fc', { rough: 0.9 })); const mm = this.mesh(this.rough(new THREE.SphereGeometry(90 * s, 12, 6, 0, 6.2832, 0, Math.PI / 2), 0.2, x).scale(1.6, 0.45, 1), m, x, this.Y0 || 0, z, null, { cast: false }); mm.rotation.y = this.rnd() * 6; return mm; },
  /* ---- objetos junto al círculo, por escenario ---- */
  d_nprops(P, R, cx, cz) {   // NAMEK: árboles ajisa, matorrales azulados, rocas redondeadas y charcas
    this.around(R, cx, cz, 9, 1.25, 2.1, (x, z) => { const g = this.ntree(320 + this.rnd() * 200, 1.1, null, x, this.Y0 || 0, z); this.brk(g, x, z, 70, '#86d870', 'topple'); this.occ(g, x, z, 110); });
    this.around(R, cx, cz, 14, 1.1, 1.9, (x, z, i) => i % 2 ? this.bush(x, z, ['#6ec4a0', '#5aa88a'], 0.9) : this.rockClump(x, z, '#7aa898', 0.9));
    this.around(R, cx, cz, 3, 1.4, 2.0, (x, z) => this.pool(x, z, 120 + this.rnd() * 80, '#2aa89a')); },
  d_kprops(P, R, cx, cz) {   // ISLA KAME: palmeras cerca de la orilla, rocas y troncos
    this.around(R, cx, cz, 8, 1.2, 1.42, (x, z) => { const g = this.palm(300 + this.rnd() * 160, 1, null, x, this.Y0 || 0, z); this.brk(g, x, z, 50, '#8c6c48', 'topple'); this.occ(g, x, z, 90); });
    this.around(R, cx, cz, 8, 1.08, 1.4, (x, z) => this.rockClump(x, z, '#a8987a', 0.7)); },
  d_hprops(P, R, cx, cz) {   // INFIERNO: charcas de lava, agujas de roca y piedras rojas
    this.around(R, cx, cz, 6, 1.3, 2.3, (x, z) => this.pool(x, z, 140 + this.rnd() * 120, '#ff6a1a', '#ff5a10', true));
    this.around(R, cx, cz, 16, 1.08, 2.2, (x, z, i) => i % 3 ? this.spike(x, z, '#7a2a1e', 160 + this.rnd() * 260, 30 + this.rnd() * 30) : this.rockClump(x, z, '#8a3a2a', 1)); },
  d_dprops(P, R, cx, cz) {   // PÁRAMO: rocas, árboles secos y peñascos
    this.around(R, cx, cz, 14, 1.06, 2.0, (x, z, i) => i % 3 ? this.rockClump(x, z, '#b88a5a', 0.8 + this.rnd() * 0.6) : this.deadTree(x, z, 1 + this.rnd() * 0.4));
    this.around(R, cx, cz, 6, 1.6, 2.6, (x, z) => this.spike(x, z, '#a8784a', 260 + this.rnd() * 300, 70 + this.rnd() * 50)); },
  d_vprops(P, R, cx, cz) {   // PLANETA VEGETA: agujas, cristales rojizos y rocas
    this.around(R, cx, cz, 10, 1.1, 2.1, (x, z, i) => i % 2 ? this.spike(x, z, '#6a2a1e', 200 + this.rnd() * 260, 40 + this.rnd() * 30) : this.crystalCluster(x, z, '#ff8a5a', '#ff4a20', 1));
    this.around(R, cx, cz, 10, 1.06, 1.8, (x, z) => this.rockClump(x, z, '#8a4a34', 0.9)); },
  d_bprops(P, R, cx, cz) {   // PLANETA DE BILLS: setas gigantes, arbustos con frutos, rocas y estanque
    this.around(R, cx, cz, 7, 1.2, 1.9, (x, z, i) => this.mushroom(x, z, ['#e85aa0', '#8a6ad8', '#f0a040'][i % 3], 1 + this.rnd() * 0.5));
    this.around(R, cx, cz, 12, 1.08, 1.8, (x, z, i) => i % 2 ? this.bush(x, z, ['#4a9a4a', '#5aaa5a'], 1, ['#ff5a5a', '#ffd24a', '#5ab4ff'][i % 3]) : this.rockClump(x, z, '#8a7a9a', 0.8));
    this.pool(cx + R * 1.6, cz - R * 0.9, 260, '#4ab0d8'); },
  d_iprops(P, R, cx, cz) {   // PLANETA HELADO: cristales de hielo, montículos de nieve
    this.around(R, cx, cz, 12, 1.08, 1.85, (x, z) => this.crystalCluster(x, z, '#bfe6ff', '#4a90c0', 1 + this.rnd() * 0.6));
    this.around(R, cx, cz, 10, 1.05, 1.8, (x, z) => this.snowMound(x, z, 0.8 + this.rnd() * 0.8)); },
  d_cprops(P, R, cx, cz) {   // JUEGOS DE CELL: rocas sueltas alrededor del ring
    this.around(R, cx, cz, 12, 1.6, 2.5, (x, z) => this.rockClump(x, z, '#a8845a', 0.9 + this.rnd() * 0.5)); },
  /* ---- FONDO DEL OCÉANO ---- */
  /** Cáusticas: la luz que atraviesa las olas dibuja redes brillantes que se mueven por el suelo. */
  d_caustics(P, R, cx, cz) { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.strokeStyle = 'rgba(220,250,255,0.85)'; g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { let x = this.rnd() * S, y = this.rnd() * S; g.lineWidth = 1.5 + this.rnd() * 2.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (this.rnd() - 0.5) * 60; y += (this.rnd() - 0.5) * 60; g.quadraticCurveTo(x + (this.rnd() - 0.5) * 30, y + (this.rnd() - 0.5) * 30, x, y); } g.stroke(); }
    const L = [0, 1].map(i => { const t = this.tex(c, 14 + i * 5, 14 + i * 5), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false }); const me = this.mesh(new THREE.CircleGeometry(R * 3.2, 64).rotateX(-Math.PI / 2), m, cx, 2 + i, cz, null, { cast: false, recv: false }); me.userData.plat = 1; return t; });
    this.S.anim.push(t => { L[0].offset.set(t * 0.018, t * 0.011); L[1].offset.set(-t * 0.013, t * 0.016); }); },
  /** Rayos de luz que bajan desde la superficie. */
  d_godrays(P, R, cx, cz) { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(220,250,255,0.55)'); gr.addColorStop(1, 'rgba(220,250,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
    const sg = g.createLinearGradient(0, 0, 64, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, 64, 256);
    const t = this.tex(c, 1, 1), L = [];
    for (let i = 0; i < 16; i++) { const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.35 }), w = 200 + this.rnd() * 500, h = 5000;
      const a = this.rnd() * 6.2832, r = R * (0.3 + this.rnd() * 3), me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(cx + Math.cos(a) * r, h / 2 - 200, cz + Math.sin(a) * r); me.rotation.set(0, this.rnd() * 3, 0.18); this.S.scene.add(me); L.push([m, i]); }
    this.S.anim.push(tt => { for (const [m, i] of L) m.opacity = 0.18 + 0.16 * Math.sin(tt * 0.6 + i * 1.7); }); },
  /** Bosque de algas que se mece con la corriente. */
  d_kelp(P, R, cx, cz) { const mats = [this.std('#2f8a4a', { side: THREE.DoubleSide, flat: true }), this.std('#4aa85a', { side: THREE.DoubleSide, flat: true }), this.std('#6a9a2a', { side: THREE.DoubleSide, flat: true })], L = [];
    const one = (x, z, h, i) => { const geo = new THREE.PlaneGeometry(36, h, 1, 10).translate(0, h / 2, 0), me = this.mesh(geo, mats[i % 3], x, this.Y0, z, null, { cast: false }); me.rotation.y = this.rnd() * 3; this.occ(me, x, z, 40); L.push([geo, geo.attributes.position.array.slice(), i]); };
    for (let i = 0; i < 90; i++) { const a = this.rnd() * 6.2832, r = R * (1.12 + this.rnd() * 2.6); one(cx + Math.cos(a) * r, cz + Math.sin(a) * r, 260 + this.rnd() * 900, i); }
    this.S.anim.push(t => { for (const [geo, p0, i] of L) { const p = geo.attributes.position.array; for (let k = 0; k < p.length; k += 3) { const y = p0[k + 1]; p[k] = p0[k] + Math.sin(t * 1.1 + i + y * 0.006) * y * 0.08; p[k + 2] = p0[k + 2] + Math.cos(t * 0.8 + i) * y * 0.04; } geo.attributes.position.needsUpdate = true; } }); },
  /** Corales de colores (ramas y abanicos) y anémonas: se rompen. */
  d_coral(P, R, cx, cz) { const cols = ['#ff6a7a', '#ff9a4a', '#c86ad8', '#ffd24a', '#4ad8c8'];
    this.around(R, cx, cz, 18, 1.06, 2.0, (x, z, i) => { const g = this.grp(x, z, this.rnd() * 6), col = cols[i % cols.length], m = this.std(col, { flat: true, rough: 0.7, em: col, ei: 0.12 });
      if (i % 3 === 0) { const fan = this.mesh(new THREE.CircleGeometry(90 + this.rnd() * 60, 12, 0, Math.PI), m, 0, 0, 0, g); fan.material.side = THREE.DoubleSide; }
      else for (let k = 0; k < 6; k++) { const h = 60 + this.rnd() * 120, b = this.mesh(new THREE.CylinderGeometry(4, 10, h, 6), m, (this.rnd() - 0.5) * 50, h / 2, (this.rnd() - 0.5) * 50, g); b.rotation.set((this.rnd() - 0.5) * 0.9, 0, (this.rnd() - 0.5) * 0.9); this.mesh(new THREE.SphereGeometry(9, 6, 5), m, b.position.x + Math.sin(b.rotation.z) * -h / 2, h, b.position.z, g, { cast: false }); }
      this.brk(g, x, z, 60, col); }); },
  /** Barco hundido a lo lejos, medio enterrado en la arena. */
  d_wreck(P, R, cx, cz) { const g = new THREE.Group(), a = -Math.PI / 2 - 0.4, D = R * 3.2; g.position.set(cx + Math.cos(a) * D, -60, cz + Math.sin(a) * D); g.rotation.set(0.18, 0.9, -0.22); this.S.scene.add(g);
    const wood = this.std('#5a4a3a', { map: this.rockTex(6, 1), flat: true }), dark = this.std('#3a2e24', { flat: true }), moss = this.std('#4a7a5a', { flat: true });
    const hull = new THREE.CylinderGeometry(260, 160, 1800, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2); this.mesh(hull, wood, 0, 220, 0, g).material.side = THREE.DoubleSide;
    this.mesh(new THREE.BoxGeometry(1700, 20, 500), dark, 0, 230, 0, g); this.mesh(new THREE.CylinderGeometry(22, 28, 1300, 8), wood, -200, 820, 0, g).rotation.z = 0.5; this.mesh(new THREE.CylinderGeometry(18, 22, 700, 8), wood, 400, 560, 0, g);
    this.mesh(new THREE.BoxGeometry(600, 300, 20), this.std('#c8c0a8', { side: THREE.DoubleSide, flat: true }), -260, 900, 30, g).rotation.set(0.2, 0.3, 0.5); for (let i = 0; i < 6; i++) this.mesh(this.rough(new THREE.IcosahedronGeometry(60 + this.rnd() * 50, 1), 0.3, i), moss, (this.rnd() - 0.5) * 1400, 260, (this.rnd() - 0.5) * 300, g); },
  /** Bancos de peces que dan vueltas, y alguna raya grande pasando. */
  d_fish(P, R, cx, cz) { const cols = ['#ffd24a', '#4ab8ff', '#ff8a4a', '#e8f0ff'], schools = [];
    for (let s = 0; s < 6; s++) { const g = new THREE.Group(), m = this.std(cols[s % 4], { em: cols[s % 4], ei: 0.2, flat: true }); for (let i = 0; i < 16; i++) { const f = new THREE.Group(); this.mesh(new THREE.SphereGeometry(16, 8, 6).scale(1.8, 0.8, 0.6), m, 0, 0, 0, f, { cast: false }); this.mesh(new THREE.ConeGeometry(12, 22, 4).rotateZ(Math.PI / 2), m, -34, 0, 0, f, { cast: false }); f.position.set((this.rnd() - 0.5) * 300, (this.rnd() - 0.5) * 160, (this.rnd() - 0.5) * 300); g.add(f); }
      this.S.scene.add(g); schools.push({ g, r: R * (1.5 + this.rnd() * 2.5), h: 500 + this.rnd() * 1300, w: (this.rnd() < 0.5 ? -1 : 1) * (0.08 + this.rnd() * 0.08), p: this.rnd() * 6.28 }); }
    const ray = new THREE.Group(), rm = this.std('#3a4a5a', { flat: true, side: THREE.DoubleSide }); this.mesh(new THREE.CircleGeometry(260, 4).scale(1.4, 1, 1).rotateX(-Math.PI / 2), rm, 0, 0, 0, ray, { cast: false }); this.mesh(new THREE.CylinderGeometry(4, 10, 500, 5).rotateZ(Math.PI / 2), rm, -500, 0, 0, ray, { cast: false }); this.S.scene.add(ray);
    this.S.anim.push(t => { for (const S of schools) { const a = S.p + t * S.w; S.g.position.set(cx + Math.cos(a) * S.r, S.h + Math.sin(t * 0.5 + S.p) * 80, cz + Math.sin(a) * S.r); S.g.rotation.y = -a + (S.w > 0 ? -Math.PI / 2 : Math.PI / 2); S.g.children.forEach((f, i) => { f.position.y += Math.sin(t * 3 + i) * 0.4; }); }
      const a = t * 0.05; ray.position.set(cx + Math.cos(a) * R * 4, 1600 + Math.sin(t * 0.3) * 200, cz + Math.sin(a) * R * 4); ray.rotation.y = -a - Math.PI / 2; ray.rotation.z = Math.sin(t * 1.2) * 0.12; }); },
  d_oprops(P, R, cx, cz) {   // rocas con algas, conchas y cofre
    this.around(R, cx, cz, 12, 1.08, 1.9, (x, z) => this.rockClump(x, z, '#6a7a7a', 0.9 + this.rnd() * 0.5));
    { const a = 0.5, x = cx + Math.cos(a) * R * 1.3, z = cz + Math.sin(a) * R * 1.3, g = this.grp(x, z, 2.2), w = this.std('#7a5a3a', { flat: true }), gold = this.std('#f0c040', { metal: 0.7, rough: 0.3, em: '#a07010', ei: 0.3 });
      this.mesh(new THREE.BoxGeometry(110, 60, 70), w, 0, 30, 0, g); this.mesh(new THREE.CylinderGeometry(35, 35, 110, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), w, 0, 60, 0, g).rotation.x = -0.6; for (let k = 0; k < 8; k++) this.mesh(new THREE.CylinderGeometry(9, 9, 3, 10), gold, (this.rnd() - 0.5) * 120, 3, 40 + this.rnd() * 60, g); this.brk(g, x, z, 70, '#7a5a3a'); } },
  /* ---- CIUDAD ABIERTA (modo exclusivo): una ciudad entera en cuadrícula; los edificios se derrumban con los definitivos o si alguien sale despedido contra ellos ---- */
  d_metro(P, R, cx, cz) {
    const rnd = this.rnd, PIT = 1500, ST = 460, BL = PIT - ST, N = Math.ceil(R / PIT) + 1, FAR = N + 4;
    // calzada: una baldosa de la cuadrícula (cruce en las esquinas) repetida por todo el suelo
    { const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), nz = this.canvasFrom(256, this.noise(256, 24, 4, 93), v => { const q = 54 + v * 24; return [q, q, q + 4]; });
      g.fillStyle = g.createPattern(nz, 'repeat'); g.fillRect(0, 0, S, S); const k = S / PIT, e = ST / 2 * k;
      g.fillStyle = '#f0c030'; for (let x = 0; x < S; x += 22) { g.fillRect(x, -2, 12, 4); g.fillRect(x, S - 2, 12, 4); g.fillRect(-2, x, 4, 12); g.fillRect(S - 2, x, 4, 12); }   // línea central discontinua
      g.fillStyle = 'rgba(244,241,232,0.9)'; for (const [x0, y0, hz] of [[e + 6, 0, 0], [S - e - 6 - 40, 0, 0], [0, e + 6, 1], [0, S - e - 6 - 40, 1]]) for (let q = -e + 8; q < e - 8; q += 16) { if (hz) { g.fillRect(q < 0 ? S + q : q, y0, 9, 40); } else g.fillRect(x0, q < 0 ? S + q : q, 40, 9); }   // pasos de cebra
      const t = this.tex(c, 100000 / PIT, 100000 / PIT, 16); t.offset.set(-(cx - PIT / 2) / PIT, (cz - PIT / 2) / PIT);
      this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: t, rough: 0.92 }), cx, -0.5, cz, null, { cast: false }); }
    const swC = (() => { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#c4c0b6'; g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = this.css('#c4c0b6', 0.9 + rnd() * 0.15); g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } return c; })();
    const swM = this.std('#ffffff', { map: this.tex(swC, BL / 260, BL / 260, 8), rough: 0.9 }), grass = this.std('#5aa04a', { map: this.tex(this.groundCanvas({ ground: '#5aa04a', grass: 1 }), 6, 6), rough: 1 });
    const styles = ['glass', 'beige', 'brick', 'white', 'teal', 'cream'], pole = this.std('#3a4048', { rough: 0.5, metal: 0.5 }), bulb = this.std('#fff6d8', { em: '#fff2c0', ei: 0.7 });
    const leaf = [this.std('#3f8a3a', { flat: true }), this.std('#5aa04a', { flat: true })], bark = this.std('#6a4a32'), cols = ['#d83a2a', '#2a6ad8', '#f0c030', '#f4f4f4', '#2a2a2a', '#3aa86a', '#e86aa0'];
    const tree = (x, z, s) => { const g = this.grp(x, z); this.mesh(new THREE.CylinderGeometry(9 * s, 13 * s, 240 * s, 7), bark, 0, 120 * s, 0, g); for (let k = 0; k < 4; k++) { const b = k / 4 * 6.2832; this.mesh(this.rough(new THREE.IcosahedronGeometry((60 + rnd() * 30) * s, 1), 0.2, k + x), leaf[k % 2], Math.cos(b) * 40 * s, (270 + rnd() * 40) * s, Math.sin(b) * 40 * s, g); } this.brk(g, x, z, 70 * s, '#5aa04a', 'topple'); this.occ(g, x, z, 90 * s); };
    const lamp = (x, z, ry) => { const g = this.grp(x, z, ry); this.mesh(new THREE.CylinderGeometry(6, 10, 360, 8), pole, 0, 180, 0, g); this.mesh(new THREE.BoxGeometry(70, 6, 6), pole, 28, 356, 0, g); this.mesh(new THREE.SphereGeometry(16, 10, 8), bulb, 60, 346, 0, g, { cast: false }); this.brk(g, x, z, 40, '#3a4048', 'topple'); this.occ(g, x, z, 40); };
    for (let i = -FAR; i <= FAR; i++) for (let j = -FAR; j <= FAR; j++) {
      const bx = cx + i * PIT, bz = cz + j * PIT, d = Math.hypot(i, j) * PIT, near = d <= R + 700;   // dentro (o al lado) de la barrera: con detalle y destructible; fuera, solo silueta if (d > (FAR + 0.5) * PIT) continue;
      this.mesh(new THREE.BoxGeometry(BL, 16, BL), swM, bx, 8, bz, null, { cast: false }).userData.st = 1;   // acera de la manzana
      if (i === 0 && j === 0) {   // PLAZA CENTRAL con fuente (donde empieza la pelea)
        this.mesh(new THREE.CylinderGeometry(BL * 0.42, BL * 0.42, 4, 48), this.std('#d6cfc0', { rough: 0.8 }), bx, 17, bz, null, { cast: false });
        const g = this.grp(bx, bz); g.position.y = 16; const st = this.std('#d8d2c4', { rough: 0.6 }); this.mesh(new THREE.CylinderGeometry(180, 190, 60, 32), st, 0, 30, 0, g); this.mesh(new THREE.CylinderGeometry(166, 166, 4, 32), this.std('#6ab4e0', { rough: 0.1, metal: 0.2 }), 0, 56, 0, g, { cast: false }); this.mesh(new THREE.CylinderGeometry(24, 30, 150, 12), st, 0, 110, 0, g); this.mesh(new THREE.CylinderGeometry(70, 46, 18, 20), st, 0, 190, 0, g);
        this.brk(g, bx, bz, 200, '#d8d2c4', 'shatter', true); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; tree(bx + Math.cos(a) * BL * 0.38, bz + Math.sin(a) * BL * 0.38, 0.9); } continue; }
      const kind = near ? (Math.abs(i * 7 + j * 13) % 9 === 4 ? 'park' : Math.abs(i * 5 - j * 3) % 11 === 6 ? 'lot' : 'bld') : 'bld';
      if (kind === 'park') { this.mesh(new THREE.BoxGeometry(BL - 60, 6, BL - 60), grass, bx, 19, bz, null, { cast: false }); for (let k = 0; k < 6; k++) tree(bx + (rnd() - 0.5) * BL * 0.75, bz + (rnd() - 0.5) * BL * 0.75, 1 + rnd() * 0.3); continue; }
      if (kind === 'lot') { for (let k = 0; k < 6; k++) { const c = this.car(cols[Math.floor(rnd() * cols.length)], null, bx - BL * 0.3 + (k % 3) * BL * 0.3, 16, bz + (k < 3 ? -1 : 1) * BL * 0.2, Math.PI / 2); this.brk(c, c.position.x, c.position.z, 100, '#6a6a6a'); } continue; }
      // EDIFICIOS: 1-4 por manzana; más altos hacia fuera (horizonte)
      const n = near ? 1 + Math.floor(rnd() * 3.4) : 1, lite = !near ? 2 : Math.max(Math.abs(i), Math.abs(j)) <= 1 ? 0 : 1;
      for (let k = 0; k < n; k++) { const sub = n === 1 ? (k ? null : [0, 0, BL * 0.8, BL * 0.8]) : n === 2 ? [[-BL / 4, 0, BL * 0.42, BL * 0.8], [BL / 4, 0, BL * 0.42, BL * 0.8]][k] : [[-BL / 4, -BL / 4, BL * 0.42, BL * 0.42], [BL / 4, -BL / 4, BL * 0.42, BL * 0.42], [-BL / 4, BL / 4, BL * 0.42, BL * 0.42], [BL / 4, BL / 4, BL * 0.42, BL * 0.42]][k];
        if (!sub) break; const x = bx + sub[0], z = bz + sub[1], w = sub[2] * (0.8 + rnd() * 0.2), dd = sub[3] * (0.8 + rnd() * 0.2), h = Math.min(4200, (near ? 500 : 1400) + rnd() * (near ? 1500 + d * 0.15 : 3000));
        if (near && rnd() < 0.12) { const dm = this.dome(x, z, Math.min(w, dd) * 0.4, 16); this.brk(dm, x, z, Math.min(w, dd) * 0.4, '#f6f4ee', 'collapse'); continue; }
        const b = this.building(x, z, w, dd, h, styles[Math.floor(rnd() * styles.length)], near ? 16 : 0, null, lite); if (!near) b.traverse(o => { if (o.isMesh) o.userData.st = 1; });
        if (near) { this.occ(b, x, z, Math.max(w, dd) * 0.5, true); this.brk(b, x, z, Math.max(w, dd) * 0.5, '#9a968c', 'collapse'); this.S.brk[this.S.brk.length - 1].h = h; this.S.brk[this.S.brk.length - 1].w = w; this.S.brk[this.S.brk.length - 1].d = dd; } }
      if (near) { lamp(bx - BL / 2 - 20, bz - BL / 2 - 20, 0.8); if (rnd() < 0.5) { const c = this.car(cols[Math.floor(rnd() * cols.length)], null, bx + BL / 2 + 80, 0, bz + (rnd() - 0.5) * BL * 0.6, Math.PI / 2); this.brk(c, c.position.x, c.position.z, 100, '#6a6a6a'); } }
    }
    // aerodeslizadores sobre los tejados
    const hover = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(), col = cols[i % cols.length]; this.mesh(new THREE.SphereGeometry(60, 16, 10).scale(1.9, 0.7, 1), this.std(col, { rough: 0.25, metal: 0.5 }), 0, 0, 0, g); this.mesh(new THREE.CylinderGeometry(28, 36, 10, 14), this.std('#7af0ff', { em: '#7af0ff', ei: 1.2 }), 0, -26, 0, g, { cast: false }); this.S.scene.add(g); hover.push({ g, r: R * (0.3 + rnd() * 1.2), h: 1800 + rnd() * 2200, w: (rnd() < 0.5 ? -1 : 1) * (0.03 + rnd() * 0.04), p: rnd() * 6.28 }); }
    this.S.anim.push(t => { for (const h of hover) { const a = h.p + t * h.w; h.g.position.set(cx + Math.cos(a) * h.r, h.h + Math.sin(t * 0.7 + h.p) * 40, cz + Math.sin(a) * h.r); h.g.rotation.y = -a + (h.w > 0 ? -Math.PI / 2 : Math.PI / 2); } });
  },
  /** Junta en una sola malla por material todo lo marcado como fijo (userData.st: edificios lejanos, aceras, cordilleras): cientos de llamadas de dibujo menos. */
  mergeStatic(S) {
    const groups = new Map(); S.scene.updateMatrixWorld(true);
    S.scene.traverse(o => { if (!o.isMesh || !o.userData.st || Array.isArray(o.material)) return; const k = o.material.uuid + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : ''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(o); });
    for (const L of groups.values()) { if (L.length < 2) continue; const parts = [];
      for (const o of L) { let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (!g.attributes.uv) continue; parts.push(g); }
      let n = 0; for (const g of parts) n += g.attributes.position.count; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let q = 0;
      for (const g of parts) { pos.set(g.attributes.position.array, q * 3); nor.set(g.attributes.normal.array, q * 3); uv.set(g.attributes.uv.array, q * 2); q += g.attributes.position.count; g.dispose(); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; S.scene.add(m);
      for (const o of L) { o.parent.remove(o); o.geometry.dispose(); } }
  },
});
