'use strict';
/* ESCENARIO 3D REAL del 1 VS 1 (WebGL con three.js r128, MIT).
   Todo el decorado (cielo, plataforma, mar o suelo, pilares, árboles, gradas, montañas) es geometría 3D de verdad con luz, sombras y niebla,
   así que al moverse o girar la cámara no se deforma nada. La cámara de three.js copia EXACTAMENTE la proyección de Arena3D.proj
   (agujero estenopeico sin inclinación con el horizonte desplazado), por eso los sprites, sombras, cráteres y efectos que se siguen
   dibujando en 2D encajan píxel a píxel encima de la imagen 3D.
   Capas: 0 = fondo (cielo, mar, lejanía) · 1 = plataforma · 2 = objetos que quedan DELANTE de los luchadores (se dibujan después, translúcidos).
   Coordenadas: X = x del mundo, Y = altura (z del juego), Z = y del mundo (profundidad). */
DB.ArenaGL = {
  ok: null, cur: null, M: 48,
  init() {
    if (this.ok !== null) return this.ok;
    try {
      if (!window.THREE) throw new Error('sin three.js');
      const c = this.canvas = document.createElement('canvas'), r = this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, powerPreference: 'high-performance' });
      r.setClearColor(0x000000, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
      this.cam = new THREE.PerspectiveCamera(); this.cam.matrixAutoUpdate = true; this.ok = true;
    } catch (e) { console.warn('[ArenaGL] WebGL no disponible, escenario 2D sencillo:', e.message); this.ok = false; }
    return this.ok;
  },
  /** Escena del escenario (se reutiliza si es el mismo; si no, se libera la anterior). */
  get(A) {
    if (!this.init()) return null; const key = A.theme + ':' + A.rx + ':' + A.N;
    if (this.cur && this.cur.key === key) return this.cur;
    if (this.cur) this.free(this.cur);
    try { this.cur = DB.ArenaGLBuild.build(A); this.cur.key = key; this.r.shadowMap.needsUpdate = true; this.cam.layers.enableAll(); this.r.render(this.cur.scene, this.cam); /* sombras: una sola vez (el decorado no se mueve) */ } catch (e) { console.error('[ArenaGL] error al construir el escenario', e); this.cur = null; this.ok = false; }
    return this.cur;
  },
  free(S) { S.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) for (const q of Array.isArray(m) ? m : [m]) { for (const k of ['map', 'bumpMap', 'normalMap', 'emissiveMap']) if (q[k]) q[k].dispose(); q.dispose(); } }); },
  /** Coloca la cámara, anima el escenario y decide qué objetos quedan delante de los luchadores. Una vez por fotograma. */
  frame(A, S) {
    const C = DB.Config, cam = this.cam, w = A.w, sh = w.camera, M = this.M;
    const lift = (A.lift || 0) * A.zoom * 0.9, L = -(sh.ox | 0) - M, T = -(sh.oy | 0) - lift - M, Wr = C.VIEW_W + 2 * M, Hr = C.VIEW_H + 2 * M;
    const gc = DB.Game.canvas, Q = Math.min(2, Math.max(1, (gc && gc.width / C.VIEW_W) || 1)), pw = Math.round(Wr * Q), ph = Math.round(Hr * Q);
    if (this.canvas.width !== pw || this.canvas.height !== ph) this.r.setSize(pw, ph, false);
    this.rect = [L, T, Wr, Hr];
    const f = A.zoom * A.DIST, N = 30, F = 120000, a = 2 * f / Wr, b = 2 * (C.VIEW_W / 2 - L) / Wr - 1, c = 2 * f / Hr, e = 1 - 2 * (A.hor - T) / Hr;
    cam.projectionMatrix.set(a, 0, -b, 0, 0, c, -e, 0, 0, 0, -(F + N) / (F - N), -2 * F * N / (F - N), 0, 0, -1, 0); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const [wx, wy] = A.toW(A.camX, A.camY + A.DIST); cam.position.set(wx, A.CAMH, wy); cam.rotation.set(0, -(A.th || 0), 0); cam.updateMatrixWorld(true);
    S.sky.position.copy(cam.position); S.skyU.uT.value = A.t;
    for (const u of S.anim) u(A.t, A);
    // luces de Ki: rayos, bolas, auras y Genkidama iluminan el escenario de verdad
    const Ls = []; for (const q of w.beams) if (q.on && !q.ky) { const col = (q.pieces && q.pieces.proc && q.pieces.proc.c) || '150,200,255'; Ls.push([q.x0 + q.dir * q.len * 0.5, q.y, q.z + 40, 1.6, col, 520 + q.len * 0.4]); }
    for (const q of w.projectiles) if (q.on) Ls.push([q.x, q.y, (q.z || 60) + 20, 1.1, (q.sk && q.sk.color) || '180,220,255', 380]);
    for (const p of w.fighters) if (p.alive && !p.ringOut && (p.state === 'charge' || p.state === 'transform' || p.sparkT > 0 || p.state === 'powerup')) Ls.push([p.x, p.y, p.z + 90, p.state === 'charge' ? 1.3 : 0.9, p.auraColor || '255,230,150', 460]);
    if (w.genki && w.genki.on) Ls.push([w.genki.x, w.genki.y || A.cy, w.genki.z || 300, 2.2, '170,220,255', 1400]);
    S.ki.forEach((l, i) => { const q = Ls[i]; if (!q) { l.intensity = 0; return; } const [lx, ly] = A.toW(q[0], q[1]), rgb = q[4].split(',').map(v => +v / 255); l.position.set(lx, q[2], ly); l.color.setRGB(rgb[0], rgb[1], rgb[2]); l.intensity = q[3]; l.distance = q[5]; });
    // lo que queda entre la cámara y los luchadores pasa a la capa de delante y se vuelve translúcido (sin saltos: la opacidad se suaviza)
    const live = w.fighters.filter(p => !p.ringOut), fy = live.length ? Math.max(...live.map(p => p.y)) : A.cy, dt = Math.min(0.05, A.dtLast || 0.016);
    for (const o of S.occ) { if (o.g.userData.broken === 2) { o.g.visible = false; continue; } const sy = A.toS(o.x, o.z)[1], d = A.camY + A.DIST - sy, front = sy - o.r * 0.4 > fy + 30;
      const want = front ? (d < 1500 || o.full ? 0 : Math.min(0.2, (d - 1500) / 3000)) : 1; o.a += (want - o.a) * Math.min(1, dt * 8); if (Math.abs(o.a - want) < 0.01) o.a = want;   // delante del combate: casi invisible (y del todo si está pegado a la cámara)
      const lay = front || o.a < 0.98 ? 2 : 0; if (lay !== o.lay) { o.lay = lay; o.g.traverse(m => m.layers.set(lay)); } o.g.visible = o.a > 0.01;
      for (const m of o.mats) { m.opacity = o.a; m.transparent = o.a < 0.995; m.depthWrite = o.a > 0.6; } }
  },
  /** Dibuja las capas pedidas (bits: 1 fondo · 2 plataforma · 4 delante) en el contexto 2D, ya transformado como el mundo. */
  draw(ctx, mask, alpha) {
    const cam = this.cam, S = this.cur; cam.layers.mask = mask; this.r.render(S.scene, cam);
    const [L, T, Wr, Hr] = this.rect; if (alpha !== undefined) { ctx.save(); ctx.globalAlpha = alpha; }
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(this.canvas, L, T, Wr, Hr); ctx.imageSmoothingEnabled = sm; if (alpha !== undefined) ctx.restore();
  },
};

/* ---------------- Constructor de escenarios ---------------- */
DB.ArenaGLBuild = {
  /** Ruido de valor TILEABLE (0-1) de S×S con «cells» celdas en la octava base. */
  noise(S, cells, oct, seed) {
    const out = new Float32Array(S * S); let amp = 1, tot = 0, rs = seed || 1; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    for (let o = 0; o < oct; o++) { const n = cells << o, g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = rnd(); const k = n / S;
      for (let y = 0; y < S; y++) { const fy = y * k, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % n;
        for (let x = 0; x < S; x++) { const fx = x * k, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % n;
          const a = g[y0 * n + x0], b = g[y0 * n + x1], c = g[y1 * n + x0], d = g[y1 * n + x1]; out[y * S + x] += amp * (a + (b - a) * sx + (c - a + (a - b - c + d) * sx) * sy); } }
      tot += amp; amp *= 0.5; }
    for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
  },
  /** Lienzo a partir de ruido: fn(v, x, y) → [r, g, b]. */
  canvasFrom(S, nz, fn) { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    for (let i = 0; i < S * S; i++) { const [r, g, b] = fn(nz[i], i % S, (i / S) | 0); d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return c; },
  tex(c, rx, ry, aniso) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); t.anisotropy = aniso || 8; return t; },
  hex(c) { return new THREE.Color(c); },
  css(col, k, a) { const q = new THREE.Color(col).multiplyScalar(k); return `rgba(${Math.round(Math.min(1, q.r) * 255)},${Math.round(Math.min(1, q.g) * 255)},${Math.round(Math.min(1, q.b) * 255)},${a === undefined ? 1 : a})`; },

  /** Parámetros de cada escenario: cielo, luz, niebla, suelo y decorado. */
  P: {
    tp: { sky: ['#07031a', '#3c1870', '#120830', '#d6b8ff'], sunDir: [0.25, 0.32, -1], stars: 1.6, neb: 1, clouds: 0, hemi: ['#c9b8ff', '#40305a', 0.85], sun: ['#fff0dc', 0.95], ldir: [-0.45, 0.85, 0.3], fog: ['#2a1450', 5000, 46000],
      floor: 'rings', stone: '#d2c9b2', side: '#857b6b', TH: 170, below: 'void', under: '#5a5068', deco: ['pillars', 'stands', 'rocks', 'glow', 'crystals', 'rays'] },
    cell: { sky: ['#2f7fd6', '#cfe9ff', '#a8c8e0', '#fff4d8'], sunDir: [-0.5, 0.5, -0.7], stars: 0, clouds: 0.8, hemi: ['#dcecff', '#8a7050', 0.75], sun: ['#fff6e4', 1.0], ldir: [-0.5, 0.8, 0.35], fog: ['#cfe2f0', 6000, 40000],
      floor: 'tiles', tile: 150, stone: '#f2eee2', side: '#bab3a2', TH: 60, below: 'ground', ground: '#c6a272', ranges: ['#b89a72', 0.8, 'mesa'], deco: ['posts', 'boulders', 'mesas', 'spires', 'rubble', 'craterField', 'cprops', 'ranges'] },
    namek: { sky: ['#3d9e7a', '#d6f2c8', '#8cc8a8', '#fffbe0'], sunDir: [0.4, 0.42, -0.8], suns: 3, stars: 0, clouds: 0.55, hemi: ['#d8ffe0', '#3a6a5a', 0.8], sun: ['#fffbe8', 0.95], ldir: [0.45, 0.8, -0.3], fog: ['#c9ecd0', 5000, 36000],
      floor: 'grass', stone: '#5fae48', side: '#8a6a48', TH: 0, below: 'land', sea: 2.3, ground: '#5aa846', grass: 1, shore: '#8a7a58', rimCol: '#7a9a8a', mark: [['rgba(50,32,18,0.22)', 22, 0.985], ['rgba(255,255,255,0.08)', 6, 0.95]], water: '#1d8a80', ranges: ['#5a9a8a', 0.9, 'mesa'], deco: ['ntrees', 'nmesas', 'nhouses', 'waterRocks', 'tufts', 'nprops', 'ranges'] },
    kame: { sky: ['#1f78e0', '#c8ecff', '#9fd4f0', '#fff8e0'], sunDir: [-0.3, 0.55, -0.8], stars: 0, clouds: 0.75, hemi: ['#e0f4ff', '#8a7a5a', 0.8], sun: ['#fff8e8', 1.0], ldir: [-0.4, 0.85, 0.3], fog: ['#c8e8fa', 6000, 42000],
      floor: 'sand', stone: '#f4d48a', side: '#d0b078', TH: 0, below: 'land', sea: 1.5, ground: '#efd08c', shore: '#d8b878', rim: false, mark: [['rgba(150,110,60,0.25)', 16, 0.985]], water: '#1f86d6', deco: ['palms', 'islands', 'house', 'waterRocks', 'gulls', 'boat', 'kprops'] },
    time: { sky: ['#f4f2ec', '#ffffff', '#ffffff', '#ffffff'], sunDir: [0, 1, 0], stars: 0, clouds: 0, hemi: ['#ffffff', '#c8ccd6', 0.95], sun: ['#ffffff', 0.55], ldir: [0.3, 0.9, 0.2], fog: ['#f8f8f6', 2500, 16000],
      floor: 'tiles', tile: 170, stone: '#eceef2', side: '#d8dce4', TH: 0, below: 'plane', ground: '#e6e9ef', deco: ['building', 'tpillars', 'motes'] },
    space: { sky: ['#000004', '#0a0a24', '#000000', '#fff6e0'], sunDir: [0.7, 0.3, -0.6], stars: 2, neb: 0.35, clouds: 0, hemi: ['#a8b8e0', '#30282a', 0.6], sun: ['#fff4e0', 1.2], ldir: [0.7, 0.55, -0.3], fog: ['#05061a', 9000, 90000],
      floor: 'rock', stone: '#a49888', side: '#6e6259', TH: 120, below: 'void', under: '#4e443c', deco: ['earth', 'rocks', 'belt', 'satellite'] },
    hell: { sky: ['#4a0808', '#ff7a32', '#f2eb98', '#ffe0a0'], sunDir: [-0.4, 0.2, -0.9], stars: 0, clouds: 0.9, cloudCol: '#ffd27a', hemi: ['#ffb48a', '#4a1a10', 0.75], sun: ['#ffd8a8', 0.85], ldir: [-0.5, 0.7, -0.4], fog: ['#e88a4a', 5000, 38000],
      floor: 'rock', stone: '#a8604a', side: '#6e3328', TH: 0, below: 'land', ground: '#934a36', mark: [['rgba(50,32,18,0.22)', 22, 0.985], ['rgba(255,255,255,0.08)', 6, 0.95]], ranges: ['#5a1a12', 1.2, 'needle'], deco: ['spikes', 'lava', 'hgate', 'hprops', 'ranges'] },
    desert: { sky: ['#4a8ad0', '#ffe2b0', '#e8c090', '#fff0c8'], sunDir: [0.5, 0.35, -0.8], stars: 0, clouds: 0.35, hemi: ['#ffe8c8', '#8a5a30', 0.8], sun: ['#fff0d8', 1.05], ldir: [0.5, 0.75, -0.35], fog: ['#f0d0a0', 5000, 38000],
      floor: 'rock', stone: '#d8b07c', side: '#a8804c', TH: 0, below: 'land', ground: '#d0a268', mark: [['rgba(50,32,18,0.22)', 22, 0.985], ['rgba(255,255,255,0.08)', 6, 0.95]], ranges: ['#c09060', 0.8, 'mesa'], deco: ['boulders', 'mesas', 'spires', 'deadtrees', 'rubble', 'craterField', 'dprops', 'ranges'] },
    budokai: { sky: ['#2a80e0', '#d4eeff', '#a8d0ea', '#fffae8'], sunDir: [-0.35, 0.6, -0.7], stars: 0, clouds: 0.7, hemi: ['#e8f4ff', '#5a7a3a', 0.8], sun: ['#fffaf0', 1.0], ldir: [-0.4, 0.85, 0.3], fog: ['#d0e8f8', 6000, 42000],
      floor: 'tiles', tile: 160, stone: '#fbf9f2', side: '#c9c2b2', TH: 60, below: 'ground', ground: '#6aa84e', grass: 1, ranges: ['#5a8a5a', 0.8, 'hill'], deco: ['grandstands', 'temple', 'palms', 'flags', 'lanterns', 'tufts', 'ranges'] },
    city: { sky: ['#2f7ee6', '#bfe0ff', '#ffffff', '#fff3dc'], sunDir: [-0.4, 0.42, -0.8], stars: 0, clouds: 0.62, hemi: ['#eaf4ff', '#8a8478', 0.82], sun: ['#fff4e0', 1.1], ldir: [-0.55, 0.8, 0.25], fog: ['#cfe3f6', 9000, 72000],
      floor: 'plaza', stone: '#d9d2c4', side: '#9a9488', TH: 0, below: 'land', ground: '#c4c0b6', rim: false, fadeIn: 0.985, noGround: true, deco: ['city', 'gulls'] },
    vegeta: { sky: ['#2a0608', '#ff7a3a', '#8a2a18', '#ffd0a0'], sunDir: [-0.45, 0.28, -0.85], stars: 0, clouds: 0.55, cloudCol: '#ffb080', hemi: ['#ffc0a0', '#5a2018', 0.8], sun: ['#ffd8b0', 1.05], ldir: [-0.5, 0.75, -0.35], fog: ['#c8583a', 5000, 38000],
      floor: 'rock', stone: '#a8644c', side: '#6a3a2a', TH: 0, below: 'land', ground: '#94442e', mark: [['rgba(50,32,18,0.22)', 22, 0.985], ['rgba(255,255,255,0.08)', 6, 0.95]], ranges: ['#6a2418', 1.1, 'peak'], deco: ['bigmoon', 'domes', 'spires', 'boulders', 'rubble', 'craterField', 'vprops', 'ranges'] },
    bills: { sky: ['#140830', '#c89aff', '#5a3a8a', '#fff0ff'], sunDir: [0.4, 0.4, -0.8], stars: 0.7, neb: 0.5, clouds: 0.45, cloudCol: '#e8c8ff', hemi: ['#e8d0ff', '#3a2a5a', 0.85], sun: ['#fff0ff', 0.95], ldir: [0.45, 0.8, -0.3], fog: ['#8a62c4', 5000, 40000],
      floor: 'grass', stone: '#6cae5c', side: '#8a7a9a', TH: 0, below: 'land', ground: '#62a454', grass: 1, rimCol: '#8a7a9a', mark: [['rgba(50,32,18,0.22)', 22, 0.985], ['rgba(255,255,255,0.08)', 6, 0.95]], ranges: ['#5a8a6a', 0.9, 'hill'], deco: ['floaters', 'bigtrees', 'bpyramid', 'glowshrooms', 'bigmoon', 'bprops', 'ranges'] },
    ice: { sky: ['#020a24', '#5aa8d8', '#2a5a8a', '#e8f6ff'], sunDir: [0.3, 0.25, -0.9], stars: 1.3, clouds: 0, hemi: ['#d8f0ff', '#3a5a7a', 0.9], sun: ['#e8f4ff', 0.95], ldir: [0.35, 0.8, -0.4], fog: ['#9cc8e8', 5000, 36000],
      floor: 'sand', stone: '#e6f0f8', side: '#9ab8d0', TH: 0, below: 'land', sea: 2.0, ground: '#e2eef8', shore: '#b8d4e8', rimCol: '#a8cce4', mark: [['rgba(120,160,200,0.25)', 18, 0.985]], water: '#2a5a7a', ranges: ['#dfeefa', 1.1, 'peak'], deco: ['aurora', 'icebergs', 'icespikes', 'iceshards', 'iprops', 'ranges'] },
    lookout: { sky: ['#2a7ae0', '#d8f0ff', '#ffffff', '#fffbe8'], sunDir: [-0.3, 0.6, -0.75], stars: 0, clouds: 0.5, hemi: ['#f0f8ff', '#a0a8b0', 0.85], sun: ['#fffaf0', 1.0], ldir: [-0.4, 0.85, 0.3], fog: ['#e8f4ff', 6000, 46000],
      floor: 'tiles', tile: 150, stone: '#f4f0e6', side: '#d8d0c0', TH: 200, below: 'void', under: '#c8c0b0', deco: ['palms', 'kami', 'whiteclouds', 'pots'] },
    metro: { sky: ['#2f7ee6', '#c8e4ff', '#ffffff', '#fff3dc'], sunDir: [-0.4, 0.45, -0.8], stars: 0, clouds: 0.6, hemi: ['#eaf4ff', '#8a8478', 0.82], sun: ['#fff4e0', 1.1], ldir: [-0.55, 0.8, 0.25], fog: ['#cfe3f6', 12000, 60000],
      floor: 'none', stone: '#9a9a96', side: '#9a9488', TH: 0, below: 'open', ground: '#8a8a86', ranges: ['#7a9ab8', 1.3, 'peak'], deco: ['metro', 'gulls', 'ranges'] },
    ocean: { sky: ['#5ac8f0', '#0a4a7a', '#03223e', '#e8fbff'], sunDir: [0.1, 1, -0.2], stars: 0, clouds: 0, hemi: ['#8ad8f8', '#06263e', 0.8], sun: ['#a8e4ff', 0.75], ldir: [0.2, 0.9, -0.3], fog: ['#0c5680', 2200, 15000],
      floor: 'sand', stone: '#b8b08c', side: '#9a8a68', TH: 0, below: 'land', ground: '#a8a684', shore: '#9a8a68', rimCol: '#7a8a8a', mark: [['rgba(40,90,120,0.25)', 18, 0.985]], ranges: ['#2a6a7a', 0.7, 'mesa'],
      deco: ['caustics', 'godrays', 'kelp', 'coral', 'wreck', 'fish', 'oprops', 'ranges'] },
  },

  build(A) {
    const P = this.P[A.theme] || this.P.tp, R = A.rx, cx = A.cx, cz = A.cy, sq = !!A.N, S = { scene: new THREE.Scene(), anim: [], occ: [], ki: [] }, sc = S.scene;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; this.rnd = rnd; this.A = A; this.S = S;
    sc.fog = new THREE.Fog(P.fog[0], P.fog[1], P.fog[2]);
    // CIELO (shader propio: degradado, sol(es), nubes, estrellas y nebulosa)
    const U = S.skyU = { uTop: { value: this.hex(P.sky[0]) }, uHor: { value: this.hex(P.sky[1]) }, uLow: { value: this.hex(P.sky[2]) }, uSun: { value: this.hex(P.sky[3]) }, uDir: { value: new THREE.Vector3(...P.sunDir).normalize() },
      uT: { value: 0 }, uStars: { value: P.stars || 0 }, uNeb: { value: P.neb || 0 }, uCl: { value: P.clouds || 0 }, uClC: { value: this.hex(P.cloudCol || '#ffffff') }, uSuns: { value: P.suns || 1 } };
    S.sky = new THREE.Mesh(new THREE.SphereGeometry(100000, 48, 24), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uTop, uHor, uLow, uSun, uDir, uClC; uniform float uT, uStars, uNeb, uCl, uSuns; varying vec3 vD;
        float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * n2(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }
        vec3 sunC(vec3 d, vec3 dir, float k){ float s = max(dot(d, dir), 0.0); return uSun * (smoothstep(0.9993, 0.9997, s) * 2.2 * k + pow(s, 14.0) * 0.28 * k + pow(s, 3.0) * 0.06); }
        void main(){ vec3 d = normalize(vD); float y = d.y;
          vec3 c = y > 0.0 ? mix(uHor, uTop, pow(smoothstep(0.0, 0.85, y), 0.65)) : mix(uHor, uLow, smoothstep(0.0, -0.25, y));
          c += sunC(d, uDir, 1.0);
          if (uSuns > 1.5) { c += sunC(d, normalize(uDir + vec3(0.28, 0.12, 0.1)), 0.55); c += sunC(d, normalize(uDir + vec3(-0.22, 0.2, 0.18)), 0.45); }
          if (uNeb > 0.0) { vec2 q = d.xz / (abs(d.y) + 0.6) * 1.4 + vec2(d.y * 2.0, 0.0); float n = fbm(q * 1.3 + 3.0), m = fbm(q * 2.6 - 7.0 + n);
            vec3 nc = mix(vec3(0.55, 0.15, 0.9), vec3(0.95, 0.25, 0.6), m) * smoothstep(0.45, 0.85, n) + vec3(0.15, 0.45, 1.0) * smoothstep(0.55, 0.9, m) * 0.6;
            c += nc * uNeb * 0.55 * (0.4 + 0.6 * (1.0 - abs(d.y))); }
          if (uStars > 0.0) { vec3 g = floor(d * 260.0); float st = step(0.9965, h3(g)) * (0.55 + 0.45 * sin(uT * 2.5 + h3(g + 3.0) * 60.0)); c += vec3(st) * uStars * smoothstep(-0.3, 0.2, y); vec3 g2 = floor(d * 90.0); c += vec3(0.8, 0.85, 1.0) * step(0.9985, h3(g2)) * uStars * 0.8; }
          if (uCl > 0.0 && y > 0.0) { vec2 q = d.xz / (y + 0.18); float cl = fbm(q * 0.9 + vec2(uT * 0.006, 0.0)); float a = smoothstep(0.5, 0.78, cl) * smoothstep(0.0, 0.22, y) * uCl;
            vec3 cc = mix(uClC, uHor, 0.25) * (0.82 + 0.3 * smoothstep(0.5, 0.9, cl)) + uSun * pow(max(dot(d, uDir), 0.0), 6.0) * 0.3; c = mix(c, cc, a); }
          gl_FragColor = vec4(c, 1.0); }` }));
    S.sky.renderOrder = -10; sc.add(S.sky);
    // LUZ: cielo/suelo, sol con sombras y luces de Ki (siempre existen: así no se recompilan los shaders en mitad del combate)
    const hemi = new THREE.HemisphereLight(this.hex(P.hemi[0]), this.hex(P.hemi[1]), P.hemi[2]); hemi.layers.enableAll(); sc.add(hemi);
    const sun = new THREE.DirectionalLight(this.hex(P.sun[0]), P.sun[1]), ld = new THREE.Vector3(...P.ldir).normalize(); sun.position.set(cx + ld.x * R * 3, ld.y * R * 3, cz + ld.z * R * 3); sun.target.position.set(cx, 0, cz);
    sun.castShadow = true; const shc = sun.shadow.camera, E = R > 3000 ? R * 1.25 : R * 1.9; shc.left = shc.bottom = -E; shc.right = shc.top = E; shc.near = R * 0.5; shc.far = R * 7; sun.shadow.mapSize.set(R > 3000 ? 4096 : 2048, R > 3000 ? 4096 : 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 2.5;
    sun.layers.enableAll(); sc.add(sun); sc.add(sun.target);
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight(0xffffff, 0, 500, 1.6); l.layers.enableAll(); sc.add(l); S.ki.push(l); }
    // texturas comunes
    const rockN = this.noise(256, 8, 5, 3); this.rockC = this.canvasFrom(256, rockN, v => { const k = 120 + v * 135; return [k, k, k]; });
    this.platform(P, R, cx, cz, sq);
    this.Y0 = S.Y0 = -(P.TH || 0); for (const d of P.deco) this['d_' + d](P, R, cx, cz);
    if (this.mergeStatic) this.mergeStatic(S);
    sc.traverse(o => { if (o.isMesh && o !== S.sky && o.layers.mask === 1 && o.userData.plat) o.layers.set(1); });
    return S;
  },
  std(col, o) { o = o || {}; const m = new THREE.MeshStandardMaterial({ color: this.hex(col), roughness: o.rough === undefined ? 0.9 : o.rough, metalness: o.metal || 0, flatShading: !!o.flat });
    if (o.map) m.map = o.map; if (o.bump) { m.bumpMap = o.bump; m.bumpScale = o.bs || 1; } if (o.em) { m.emissive = this.hex(o.em); m.emissiveIntensity = o.ei === undefined ? 1 : o.ei; } if (o.side) m.side = o.side; if (o.nofog) m.fog = false; return m; },
  rockTex(rx, ry) { return this.tex(this.rockC, rx, ry, 4); },
  mesh(geo, mat, x, y, z, parent, o) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); o = o || {}; m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false; if (o.plat) m.userData.plat = 1; (parent || this.S.scene).add(m); return m; },
  /** Desplaza los vértices de una geometría con ruido (rocas, montañas, conos): da volumen orgánico. */
  rough(geo, k, seed) { const p = geo.attributes.position, v = new THREE.Vector3(); let s = seed || 3; const h = (x, y, z) => { const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + s) * 43758.5453; return n - Math.floor(n); };
    const map = new Map(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const key = v.x.toFixed(2) + ',' + v.y.toFixed(2) + ',' + v.z.toFixed(2); let r = map.get(key); if (r === undefined) { r = 1 + (h(v.x * 0.01, v.y * 0.01, v.z * 0.01) - 0.5) * k; map.set(key, r); } p.setXYZ(i, v.x * r, v.y * (1 + (r - 1) * 0.5), v.z * r); }
    geo.computeVertexNormals(); return geo; },
  /** DESTRUCTIBLE: g (grupo con el origen en su base, o malla) se derriba ('topple': árboles, farolas, postes) o salta en pedazos ('shatter': rocas, bancos, coches) si una explosión lo alcanza.
      tough: solo lo rompe un definitivo. */
  brk(g, x, z, r, col, kind, tough) { (this.S.brk = this.S.brk || []).push({ g, x, z, r, col: col || '#8a8070', kind: kind || 'shatter', tough: !!tough }); return g; },
  /** Explosión en (x,z) del mundo: rompe lo que alcanza y devuelve cuántas cosas ha roto. */
  smash(S, x, z, R, pow) {
    if (!S || !S.brk) return 0; let n = 0; const rnd = Math.random, Y0 = S.Y0 || 0, W = () => DB.Game.world;
    if (!S.debris) { S.debris = []; S.anim.push((t, A) => { const dt = Math.min(0.05, (A && A.dtLast) || 1 / 60); let moving = false;
        for (let i = S.debris.length - 1; i >= 0; i--) { const d = S.debris[i];
          if (!d.rest) { moving = true; d.vy -= 1500 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += d.vz * dt; d.m.rotation.x += d.w * dt; d.m.rotation.z += d.w * 0.7 * dt;
            if (d.m.position.y <= d.s * 0.4 + Y0) { d.m.position.y = d.s * 0.4 + Y0; if (Math.abs(d.vy) < 160) { d.rest = true; d.rt = 0; } d.vy = -d.vy * 0.3; d.vx *= 0.6; d.vz *= 0.6; d.w *= 0.5; } continue; }
          if (d.keep) continue; d.rt += dt; if (d.rt > 4) { moving = true; d.m.position.y -= dt * d.s * 0.8; if (d.m.position.y < Y0 - d.s) { S.scene.remove(d.m); d.m.geometry.dispose(); S.debris.splice(i, 1); } } }   // los pedazos se hunden y desaparecen
        for (const b of S.brk) { const F = b.fall; if (!F || F.gone) continue; moving = true;
          if (F.k < 1) { F.v += 6 * dt; const k0 = F.k; F.k = Math.min(1, F.k + F.v * dt); b.g.rotateOnWorldAxis(F.ax, (F.k - k0) * F.ang); if (F.sink) { b.g.position.y = F.y0 - F.sink * F.k * F.k; b.g.position.x = b.x + Math.sin(F.k * 60) * 6 * (1 - F.k); }
            if (F.k >= 1 && !F.thud) { F.thud = true; const w = W(); if (w && w.cameraShake) w.cameraShake(3); if (w && w.effects && w.arena) { const [sx, sy] = w.arena.toS(b.x, b.z); w.effects.dust(sx, sy); w.effects.dust(sx + 30, sy); } } continue; }
          F.after = (F.after || 0) + dt; if (F.after > (F.sink ? 0.2 : 2.5)) { if (!F.sink) b.g.position.y -= dt * 90; if (F.sink || F.after > 4.5) { F.gone = true; b.g.visible = false; b.g.userData.broken = 2; this.rubble(S, b, F.sink ? 1 : 0.5); } } } });   // lo derribado se hunde y deja escombros
      }
    for (const b of S.brk) { if (b.dead) continue; const d = Math.hypot(b.x - x, b.z - z); if (d > R + b.r || (b.tough && pow < 3)) continue;
      b.dead = true; n++; const dir = Math.atan2(b.z - z, b.x - x), cs = Math.cos(dir), sn = Math.sin(dir);
      if (b.kind === 'collapse') { b.g.userData.broken = 1; b.fall = { k: 0, v: 0.25, ax: new THREE.Vector3(sn, 0, -cs).normalize(), ang: -0.25, sink: (b.h || b.r * 2) * 1.02, y0: b.g.position.y }; const w = W(); if (w && w.arena) w.arena.fumes = (w.arena.fumes || []).concat([{ x: b.x, y: b.z, t: 0, life: 20, r: b.r * 1.6 }]).slice(-14); }
      else if (b.kind === 'topple') { b.g.userData.broken = 1; b.fall = { k: 0, v: 0.4, ax: new THREE.Vector3(sn, 0, -cs).normalize(), ang: -(Math.PI / 2) * (0.88 + rnd() * 0.08) }; }
      else { b.g.userData.broken = 2; b.g.visible = false; this.rubble(S, b, 0.6); }
      this.decal(S, b.x, b.z, b.r * (b.kind === 'collapse' ? 2.2 : 1.5), 'scorch', false, true);
      const mat = this.debrisMat(b.col), k = b.kind === 'topple' ? 4 : b.kind === 'collapse' ? 14 : 8;
      while (S.debris.length > 120) { const q = S.debris.shift(); S.scene.remove(q.m); q.m.geometry.dispose(); }
      for (let i = 0; i < k; i++) { const s = 6 + rnd() * (Math.min(b.r, 160) * 0.18 + 8), m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat); m.castShadow = true; m.receiveShadow = true;
        m.position.set(b.x + (rnd() - 0.5) * b.r * 0.6, Y0 + 20 + rnd() * 60, b.z + (rnd() - 0.5) * b.r * 0.6); S.scene.add(m); const sp = 250 + rnd() * 450 * pow * 0.5; S.debris.push({ m, s, vx: cs * sp + (rnd() - 0.5) * 200, vz: sn * sp + (rnd() - 0.5) * 200, vy: 300 + rnd() * 500, w: (rnd() - 0.5) * 14 }); } }
    return n;
  },
  debrisMat(col) { return (this._dm = this._dm || {})[col] || (this._dm[col] = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(0.8), roughness: 0.95, flatShading: true })); },
  /** Escombros que se quedan donde estaba lo roto (montículo en los edificios). */
  rubble(S, b, k) { const Y0 = S.Y0 || 0, mat = this.debrisMat(b.col), dark = this.debrisMat('#4a4440'), r = Math.min(b.r, 400);
    if (b.kind === 'collapse') { const m = new THREE.Mesh(this.rough(new THREE.ConeGeometry(r * 1.1, r * 0.55, 9, 3), 0.35, b.x), dark); m.position.set(b.x, Y0 + r * 0.2, b.z); m.receiveShadow = true; m.castShadow = true; S.scene.add(m); }
    const n = Math.round(3 + 4 * k); for (let i = 0; i < n; i++) { const s = (8 + Math.random() * 16) * (0.6 + k), m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), i % 2 ? mat : dark); m.position.set(b.x + (Math.random() - 0.5) * r, Y0 + s * 0.35, b.z + (Math.random() - 0.5) * r); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); m.receiveShadow = true; S.scene.add(m); S.debris.push({ m, s, rest: true, keep: true }); }
    if (DB.ArenaGL.r) DB.ArenaGL.r.shadowMap.needsUpdate = true; },
  /** CALCOMANÍA en el suelo (cráter, cráter grande o quemadura), en 3D: con perspectiva real y tapada por lo que tenga delante.
      inArena: sobre el círculo de combate (se dibuja con el suelo de la arena). Devuelve la malla (su material.opacity se puede animar). */
  decal(S, x, z, r, kind, inArena, keep) {
    const T = this._decT || (this._decT = {}); if (!T[kind]) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), m = 128;
      if (kind === 'scorch') { const gr = g.createRadialGradient(m, m, 0, m, m, m); gr.addColorStop(0, 'rgba(20,14,10,0.85)'); gr.addColorStop(0.5, 'rgba(40,28,20,0.5)'); gr.addColorStop(1, 'rgba(40,28,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, L = 40 + Math.random() * 80; g.strokeStyle = 'rgba(15,10,8,0.5)'; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(m + Math.cos(a) * 20, m + Math.sin(a) * 20); g.lineTo(m + Math.cos(a + 0.2) * L, m + Math.sin(a + 0.2) * L); g.stroke(); } }
      else { const big = kind === 'bigcrater'; const gr = g.createRadialGradient(m, m * 1.05, 0, m, m, m); gr.addColorStop(0, 'rgba(12,9,7,0.95)'); gr.addColorStop(0.45, 'rgba(45,34,26,0.9)'); gr.addColorStop(0.72, 'rgba(70,55,42,0.75)'); gr.addColorStop(0.8, 'rgba(210,195,170,0.55)'); gr.addColorStop(0.9, 'rgba(120,100,80,0.45)'); gr.addColorStop(1, 'rgba(60,45,35,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < (big ? 30 : 16); i++) { let a = Math.random() * 6.28, px = m + Math.cos(a) * 70, py = m + Math.sin(a) * 70; g.strokeStyle = 'rgba(20,14,10,0.7)'; g.lineWidth = 1.5 + Math.random() * 2; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 4; k++) { a += (Math.random() - 0.5) * 0.8; px += Math.cos(a) * 14; py += Math.sin(a) * 14; g.lineTo(px, py); } g.stroke(); }
        for (let i = 0; i < (big ? 40 : 18); i++) { const a = Math.random() * 6.28, d = 82 + Math.random() * 30, s = 2 + Math.random() * 5; g.fillStyle = Math.random() < 0.5 ? 'rgba(90,75,60,0.9)' : 'rgba(150,135,115,0.9)'; g.fillRect(m + Math.cos(a) * d, m + Math.sin(a) * d, s, s); } }
      T[kind] = new THREE.CanvasTexture(c); }
    const mat = new THREE.MeshStandardMaterial({ map: T[kind], transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const me = new THREE.Mesh(new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2), mat); me.rotation.y = Math.random() * 6.28; me.position.set(x, (inArena ? 0 : S.Y0 || 0) + 0.9, z); me.receiveShadow = true; me.renderOrder = 2; if (inArena) me.layers.set(1); S.scene.add(me);
    (S.decals = S.decals || []).push(me); if (!keep && S.decals.length > 40) { const q = S.decals.shift(); S.scene.remove(q); q.geometry.dispose(); q.material.dispose(); } return me;
  },
  /** Objeto que puede quedar entre la cámara y los luchadores (pilar, árbol, poste): sus materiales son propios para poder hacerlo translúcido. */
  occ(g, x, z, r, full) { const mats = []; g.traverse(o => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone(); mats.push(...[].concat(o.material)); } }); this.S.occ.push({ g, x, z, r, a: 1, lay: 0, mats, full }); },

  /* ---------- PLATAFORMA ---------- */
  platform(P, R, cx, cz, sq) {
    const TH = P.TH;
    if (P.below === 'plane') {   // Sala del Tiempo: suelo de baldosas infinito; la zona de combate se marca con un filo de luz
      const gc = this.tileCanvas(P, 4), gt = this.tex(gc, 80000 / (4 * P.tile), 80000 / (4 * P.tile), 16); this.mesh(new THREE.PlaneGeometry(80000, 80000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: gt, bump: gt, bs: 0.8, rough: 0.55 }), cx, 0, cz, null, { cast: false, plat: 1 });
      const em = this.std('#bcd8ff', { em: '#9cc4ff', ei: 0.5 }); for (const [w, d, x, z] of [[2 * R, 8, 0, R], [2 * R, 8, 0, -R], [8, 2 * R, R, 0], [8, 2 * R, -R, 0]]) this.mesh(new THREE.BoxGeometry(w, 2, d), em, cx + x, 0.5, cz + z, null, { cast: false, plat: 1 }); return; }
    if (P.below === 'land') { this.land(P, R, cx, cz); return; }
    if (P.below === 'open') return;   // CIUDAD ABIERTA: el suelo lo pone el decorado; el límite es la barrera
    const fc = this.floorCanvas(P, R, sq), ft = this.tex(fc, 1, 1, 16); ft.wrapS = ft.wrapT = THREE.ClampToEdgeWrapping;
    const floorM = this.std('#ffffff', { map: ft, bump: ft, bs: 1.6, rough: P.floor === 'tiles' ? 0.62 : 0.92 });
    const sideM = this.std(P.side, { map: this.rockTex(sq ? 10 : 22, 1), bump: this.rockTex(sq ? 10 : 22, 1), bs: 3, rough: 0.95 });
    if (sq) { const g = new THREE.BoxGeometry(2 * R, TH, 2 * R); this.mesh(g, [sideM, sideM, floorM, sideM, sideM, sideM], cx, -TH / 2, cz, null, { plat: 1 });
      const trim = this.std(this.css(P.stone, 0.82), { rough: 0.7 }); for (const [w, d, x, z] of [[2 * R + 16, 14, 0, R], [2 * R + 16, 14, 0, -R], [14, 2 * R, R, 0], [14, 2 * R, -R, 0]]) this.mesh(new THREE.BoxGeometry(w, 6, d), trim, cx + x, 0, cz + z, null, { plat: 1 });
      const step = this.std(P.side, { map: this.rockTex(12, 1), rough: 0.95 }); this.mesh(new THREE.BoxGeometry(2 * R + 70, TH * 0.45, 2 * R + 70), step, cx, -TH + TH * 0.225, cz, null, { plat: 1 }); }   // escalón al pie del ring
    else {
      this.mesh(new THREE.CircleGeometry(R, 160).rotateX(-Math.PI / 2), floorM, cx, 0, cz, null, { cast: false, plat: 1 });
      const below = P.below === 'water' ? TH + 260 : TH, kb = P.below === 'water' ? 1.14 : 0.985;
      this.mesh(new THREE.CylinderGeometry(R, R * kb, below, 160, 3, true), sideM, cx, -below / 2, cz, null, { plat: 1 });
      this.mesh(new THREE.TorusGeometry(R, P.below === 'water' ? 5 : 9, 6, 160).rotateX(Math.PI / 2), this.std(this.css(P.stone, 0.9), { rough: 0.8 }), cx, 0, cz, null, { plat: 1 });
      if (P.below === 'void') {   // roca que cuelga bajo la plataforma flotante
        const D = R * 0.95, g = this.rough(new THREE.ConeGeometry(R * kb, D, 40, 8), 0.22, 5).rotateX(Math.PI); this.mesh(g, this.std(P.under, { map: this.rockTex(18, 6), bump: this.rockTex(18, 6), bs: 6, flat: true }), cx, -TH - D / 2 + 4, cz, null, { plat: 1 }); } }
    // lo que hay alrededor
    if (P.below === 'water') this.water(P, R, cx, cz);
    if (P.below === 'ground') { const gc = this.groundCanvas(P), gt = this.tex(gc, 120, 120, 16); this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: gt, bump: gt, bs: 1.5, rough: 1 }), cx, -TH, cz, null, { cast: false }); }
  },
  /** A RAS DE SUELO: la zona de combate es un círculo del propio terreno (sin plataforma ni borde de piedra): su dibujo se funde con el suelo de alrededor,
      que sigue hasta el horizonte (o hasta la orilla si hay mar: P.sea = radio de tierra en R). El límite lo marcan un desgaste circular, piedras sueltas y la barrera de energía al chocar. */
  land(P, R, cx, cz) {
    const L = R * (P.sea || 0), gc = this.groundCanvas(P), gt = this.tex(gc, L ? L / 420 : 120, L ? L / 420 : 120, 16), gm = this.std('#ffffff', { map: gt, bump: gt, bs: 1.4, rough: 1 });
    if (P.noGround) { /* el decorado pone su propio suelo (ciudad) */ }
    else if (L) { this.mesh(new THREE.CircleGeometry(L, 128).rotateX(-Math.PI / 2), gm, cx, -0.5, cz, null, { cast: false });
      const shore = this.std(this.css(P.shore || P.ground, 0.9), { map: this.rockTex(40, 1), rough: 1 }); this.mesh(new THREE.CylinderGeometry(L, L * 1.06, 60, 128, 1, true), shore, cx, -30, cz, null, { cast: false });
      this.water(Object.assign({}, P, { TH: 40 }), L * 0.94, cx, cz); }
    else this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), gm, cx, -0.5, cz, null, { cast: false });
    const f0 = this.floorCanvas(P, R, false), S2 = 2048, fc = document.createElement('canvas'); fc.width = fc.height = S2; { const g = fc.getContext('2d'), m = S2 / 2, k = 1 / 1.18, rr = m * k;   // el dibujo del suelo ocupa el círculo R y se desvanece hacia fuera
      g.drawImage(f0, m - rr, m - rr, rr * 2, rr * 2); if (P.mark) for (const [col, w, r] of P.mark) { g.beginPath(); g.arc(m, m, rr * r, 0, 6.2832); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
      g.globalCompositeOperation = 'destination-in'; const fg = g.createRadialGradient(m, m, rr * (P.fadeIn || 0.86), m, m, rr * 1.02); fg.addColorStop(0, 'rgba(0,0,0,1)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = fg; g.fillRect(0, 0, S2, S2); g.globalCompositeOperation = 'source-over'; }
    const ft = this.tex(fc, 1, 1, 16); ft.wrapS = ft.wrapT = THREE.ClampToEdgeWrapping;
    const fm = this.std('#ffffff', { map: ft, bump: ft, bs: 1.5, rough: P.floor === 'plaza' ? 0.8 : 0.95 }); fm.transparent = true; fm.depthWrite = false;
    this.mesh(new THREE.CircleGeometry(R * 1.18, 160).rotateX(-Math.PI / 2), fm, cx, 0.4, cz, null, { cast: false, plat: 1 });
    if (P.rim !== false) { const rm = this.std(this.css(P.rimCol || P.ground, 0.8), { map: this.rockTex(1, 1), flat: true }), rm2 = this.std(this.css(P.rimCol || P.ground, 0.62), { flat: true });   // piedras sueltas que señalan el límite (con huecos)
      for (let i = 0; i < 70; i++) { const a = this.rnd() * 6.2832, r = R * (1.03 + this.rnd() * 0.12), s = 10 + this.rnd() * 26; if (this.rnd() < 0.3) continue;
        const m = this.mesh(this.rough(new THREE.DodecahedronGeometry(s, 0), 0.35, i), i % 3 ? rm : rm2, cx + Math.cos(a) * r, s * 0.25, cz + Math.sin(a) * r, null, { cast: true }); m.rotation.set(this.rnd() * 3, this.rnd() * 3, 0); m.scale.y = 0.6; this.brk(m, m.position.x, m.position.z, s, this.css(P.rimCol || P.ground, 0.75)); } }
  },
  water(P, R, cx, cz) {
    const nz = this.noise(256, 6, 4, 11), nc = this.canvasFrom(256, nz, (v, x, y) => { const a = nz[y * 256 + (x + 1) % 256], b = nz[((y + 1) % 256) * 256 + x]; return [128 + (v - a) * 900, 128 + (v - b) * 900, 255]; });
    const nt = this.tex(nc, 160, 160, 8), m = this.std(P.water, { rough: 0.18, metal: 0.1 }); m.normalMap = nt; m.normalScale.set(0.6, 0.6);
    const sea = this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), m, cx, -P.TH - 2, cz, null, { cast: false });
    this.S.anim.push(t => { nt.offset.set(t * 0.012, t * 0.007); });
    // espuma en la orilla
    const fc = document.createElement('canvas'); fc.width = 512; fc.height = 32; const g = fc.getContext('2d'); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + this.rnd() * 0.6})`; g.beginPath(); g.ellipse(this.rnd() * 512, 6 + this.rnd() * 20, 3 + this.rnd() * 10, 2 + this.rnd() * 3, 0, 0, 6.28); g.fill(); }
    const ft = this.tex(fc, 18, 1), foam = new THREE.Mesh(new THREE.RingGeometry(R * 1.12, R * 1.2, 160, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: ft, transparent: true, opacity: 0.75, depthWrite: false }));
    foam.position.set(cx, -P.TH + 0.5, cz); this.S.scene.add(foam); this.S.anim.push(t => { ft.offset.x = t * 0.01; foam.material.opacity = 0.55 + 0.2 * Math.sin(t * 1.4); });
    return sea;
  },

  /* ---------- TEXTURAS DEL SUELO (lienzo único de toda la plataforma) ---------- */
  grain(S, k, seed) { const nz = this.noise(256, 16, 4, seed || 21), c = this.canvasFrom(256, nz, v => { const q = 255 - (1 - v) * k; return [q, q, q]; }); return c; },
  floorCanvas(P, R, sq) {
    const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S / 2, rnd = this.rnd, css = (k, a) => this.css(P.stone, k, a);
    g.fillStyle = css(0.95); g.fillRect(0, 0, S, S);
    if (P.floor === 'rings') {   // Torneo del Poder: anillos de losas, círculo central de pizarra y emblema
      const rings = [1, 0.93, 0.8, 0.66, 0.52, 0.38];
      for (let r = 0; r < rings.length - 1; r++) { const r0 = rings[r] * m, r1 = rings[r + 1] * m, n = [72, 60, 50, 40, 30][r];
        for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + r * 0.21, a1 = (i + 1) / n * 6.2832 + r * 0.21; g.beginPath(); g.arc(m, m, r0, a0, a1); g.arc(m, m, r1, a1, a0, true); g.closePath(); g.fillStyle = r === 0 ? css(0.78 + rnd() * 0.1) : css(0.86 + rnd() * 0.18); g.fill(); g.lineWidth = 5; g.strokeStyle = css(0.5); g.stroke(); } }
      for (let i = 0; i < 24; i++) { const a0 = i / 24 * 6.2832, a1 = (i + 1) / 24 * 6.2832; g.beginPath(); g.arc(m, m, 0.38 * m, a0, a1); g.arc(m, m, 0.17 * m, a1, a0, true); g.closePath(); g.fillStyle = i % 2 ? '#8196b0' : '#6c819d'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a4760'; g.stroke(); }
      g.beginPath(); g.arc(m, m, 0.17 * m, 0, 6.2832); g.fillStyle = '#dfe4ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#46526a'; g.stroke();
      g.save(); g.translate(m, m); for (const [R0, r0, col] of [[0.15, 0.05, '#7f93ad'], [0.1, 0.035, '#c9d2e0']]) { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, q = (i % 2 ? r0 : R0) * m; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3a4760'; g.stroke(); }
      g.beginPath(); g.arc(0, 0, 0.025 * m, 0, 6.2832); g.fillStyle = '#3a4760'; g.fill(); g.restore();
      for (const [r, w, col] of [[0.995, 14, css(0.45)], [0.93, 8, css(0.55)], [0.385, 10, '#e9edf4'], [0.4, 5, '#3a4760']]) { g.beginPath(); g.arc(m, m, r * m, 0, 6.2832); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
    } else if (P.floor === 'plaza') {   // CIUDAD: plaza de granito con anillos de losas, rosa de los vientos y el círculo de combate pintado
      const rings = [1, 0.9, 0.78, 0.64, 0.5, 0.36, 0.22]; for (let r = 0; r < rings.length - 1; r++) { const r0 = rings[r] * m, r1 = rings[r + 1] * m, n = [96, 84, 70, 56, 42, 28][r];
        for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + r * 0.13, a1 = (i + 1) / n * 6.2832 + r * 0.13; g.beginPath(); g.arc(m, m, r0 - 3, a0 + 0.004, a1 - 0.004); g.arc(m, m, r1 + 3, a1 - 0.004, a0 + 0.004, true); g.closePath(); g.fillStyle = (r % 2 ? css(0.82 + rnd() * 0.12) : css(0.96 + rnd() * 0.08)); g.fill(); } }
      g.save(); g.translate(m, m); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, L = (i % 2 ? 0.16 : 0.22) * m; g.fillStyle = i % 2 ? '#8a6a4a' : '#5a5a66'; g.beginPath(); g.moveTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + 0.4) * 0.05 * m, Math.sin(a + 0.4) * 0.05 * m); g.lineTo(Math.cos(a - 0.4) * 0.05 * m, Math.sin(a - 0.4) * 0.05 * m); g.closePath(); g.fill(); } g.restore();
      g.beginPath(); g.arc(m, m, 0.06 * m, 0, 6.2832); g.fillStyle = '#c8a050'; g.fill();
      for (const [r, w, col] of [[0.982, 40, '#f4f1ea'], [0.948, 18, '#c8342a'], [0.93, 6, '#f4f1ea'], [0.22, 10, '#f4f1ea'], [0.5, 4, css(0.6)]]) { g.beginPath(); g.arc(m, m, r * m, 0, 6.2832); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(40,36,30,${0.05 + rnd() * 0.08})`; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 20 + rnd() * 80, 12 + rnd() * 40, rnd() * 3, 0, 6.28); g.fill(); }   // manchas de uso
    } else if (P.floor === 'tiles') { const n = Math.max(6, Math.round(2 * R / P.tile)), w = S / n;   // losas cuadradas: tono propio, juntas, desconchones
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = css(0.86 + rnd() * 0.16); g.fillRect(i * w + 3, j * w + 3, w - 6, w - 6); g.fillStyle = css(1.08, 0.35); g.fillRect(i * w + 3, j * w + 3, w - 6, 4); g.fillStyle = css(0.7, 0.3); g.fillRect(i * w + 3, j * w + w - 7, w - 6, 4);
        if (rnd() < 0.25) { g.fillStyle = css(0.72, 0.5); g.beginPath(); const x = i * w + rnd() * w, y = j * w + rnd() * w; g.ellipse(x, y, 6 + rnd() * 18, 4 + rnd() * 10, rnd() * 3, 0, 6.28); g.fill(); } }
      g.strokeStyle = css(0.52); g.lineWidth = 6; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, S); g.moveTo(0, i * w); g.lineTo(S, i * w); g.stroke(); }
      if (P.below !== 'plane') { g.lineWidth = 26; g.strokeStyle = css(0.78); g.strokeRect(13, 13, S - 26, S - 26); } else { g.lineWidth = 10; g.strokeStyle = 'rgba(150,165,195,0.55)'; g.strokeRect(5, 5, S - 10, S - 10); }
    } else {   // suelo natural: hierba (Namek), arena (Kame) o roca (espacio, Infierno)
      const gr = P.floor === 'grass', sand = P.floor === 'sand';
      for (let i = 0; i < 900; i++) { const x = rnd() * S, y = rnd() * S, r = 20 + rnd() * 120; g.fillStyle = css(0.78 + rnd() * 0.4, 0.18); g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, 6.28); g.fill(); }
      if (gr) for (let i = 0; i < 14000; i++) { const x = rnd() * S, y = rnd() * S, l = 6 + rnd() * 12; g.strokeStyle = css(0.7 + rnd() * 0.6, 0.6); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - l); g.stroke(); }
      if (sand) { for (let i = 0; i < 60; i++) { const y = rnd() * S; g.strokeStyle = css(0.85, 0.35); g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= S; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 14); g.stroke(); } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(rnd() * S, rnd() * S, 3 + rnd() * 4, 0, 6.28); g.fill(); } }
      if (!gr && !sand) for (let i = 0; i < 26; i++) { const x = rnd() * S, y = rnd() * S, r = 14 + rnd() * 60; g.fillStyle = css(0.62, 0.55); g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.28); g.fill(); g.lineWidth = 3 + r * 0.08; g.strokeStyle = css(1.18, 0.7); g.beginPath(); g.arc(x, y, r * 1.08, 3.6, 6.0); g.stroke(); g.strokeStyle = css(0.45, 0.6); g.beginPath(); g.arc(x, y, r * 1.08, 0.5, 2.6); g.stroke(); }   // cráteres
      if (!gr && !sand) for (let i = 0; i < 160; i++) { let x = rnd() * S, y = rnd() * S; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 70; y += (rnd() - 0.5) * 70; g.lineTo(x, y); } g.lineWidth = 2 + rnd() * 3; g.strokeStyle = css(0.45, 0.6); g.stroke(); }
      for (let i = 0; i < 500; i++) { const x = rnd() * S, y = rnd() * S, r = 3 + rnd() * 9; g.fillStyle = gr ? css(0.55, 0.5) : css(0.6 + rnd() * 0.5, 0.8); g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, 6.28); g.fill(); }
      const eg = g.createRadialGradient(m, m, m * 0.82, m, m, m); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, gr ? 'rgba(70,50,25,0.55)' : 'rgba(40,25,15,0.35)'); g.fillStyle = eg; g.fillRect(0, 0, S, S);   // borde más oscuro (tierra o canto)
    }
    if (P.floor !== 'tiles' || P.below !== 'plane') for (let i = 0; i < 90; i++) { let x = m + (rnd() - 0.5) * S * 0.9, y = m + (rnd() - 0.5) * S * 0.9; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 60; y += (rnd() - 0.5) * 60; g.lineTo(x, y); } g.lineWidth = 1.5 + rnd() * 2; g.strokeStyle = 'rgba(40,30,25,' + (0.18 + rnd() * 0.25) + ')'; g.stroke(); }   // grietas
    g.globalCompositeOperation = 'multiply'; const pat = g.createPattern(this.grain(256, 70, 31), 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over';
    return c;
  },
  tileCanvas(P, n) { const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), w = S / n, css = (k, a) => this.css(P.ground || P.stone, k, a);
    g.fillStyle = css(0.96); g.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = css(0.9 + this.rnd() * 0.1); g.fillRect(i * w + 2, j * w + 2, w - 4, w - 4); }
    g.strokeStyle = 'rgba(120,132,160,0.6)'; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo(i * w, S); g.moveTo(0, i * w); g.lineTo(S, i * w); g.stroke(); } return c; },
  groundCanvas(P) { const nz = this.noise(512, 8, 5, 17), base = new THREE.Color(P.ground), gr = P.grass;
    const c = this.canvasFrom(512, nz, (v, x, y) => { const k = 0.72 + v * 0.5 + ((x * 7 + y * 13) % 5) * 0.012; return [base.r * 255 * k, base.g * 255 * k, base.b * 255 * k]; }), g = c.getContext('2d');
    for (let i = 0; i < (gr ? 2600 : 260); i++) { const x = this.rnd() * 512, y = this.rnd() * 512; if (gr) { g.strokeStyle = this.css(P.ground, 0.7 + this.rnd() * 0.6, 0.7); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (this.rnd() - 0.5) * 3, y - 4 - this.rnd() * 5); g.stroke(); } else { g.fillStyle = this.css(P.ground, 0.6 + this.rnd() * 0.6, 0.7); g.beginPath(); g.arc(x, y, 1 + this.rnd() * 2.5, 0, 6.28); g.fill(); } }
    return c; },

  /* ---------- DECORADO ---------- */
  /** Pilares del Torneo del Poder: unos enteros con capitel, otros rotos; cada uno sobre su roca flotante. */
  d_pillars(P, R, cx, cz) {
    const st = this.std('#d8d0be', { map: this.rockTex(2, 4), bump: this.rockTex(2, 4), bs: 2, rough: 0.85, flat: true }), dk = this.std('#8d8474', { map: this.rockTex(2, 1), rough: 0.9, flat: true }), rk = this.std(P.under, { map: this.rockTex(3, 3), flat: true });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + 0.2, r = R * 1.28, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, broken = i % 3 === 1, h = broken ? 140 + this.rnd() * 120 : 360 + this.rnd() * 220, rr = 34, g = new THREE.Group(); g.position.set(x, -60, z); this.S.scene.add(g);
      this.mesh(new THREE.CylinderGeometry(rr, rr * 1.12, h, 16, 4), st, 0, h / 2, 0, g); this.mesh(new THREE.BoxGeometry(rr * 3, 28, rr * 3), dk, 0, 14, 0, g);
      if (!broken) { this.mesh(new THREE.BoxGeometry(rr * 2.8, 26, rr * 2.8), st, 0, h + 13, 0, g); this.mesh(new THREE.CylinderGeometry(rr * 1.25, rr, 22, 16), dk, 0, h - 8, 0, g); }
      else for (let k = 0; k < 4; k++) { const gg = this.rough(new THREE.ConeGeometry(rr * 0.5, 30 + this.rnd() * 40, 5), 0.3, i + k); this.mesh(gg, st, Math.cos(k * 1.6) * rr * 0.5, h + 10, Math.sin(k * 1.6) * rr * 0.5, g); }
      const isl = this.rough(new THREE.ConeGeometry(rr * 3, 260, 7, 3), 0.3, i).rotateX(Math.PI); this.mesh(isl, rk, 0, -130, 0, g);
      this.occ(g, x, z, rr * 3); }
  },
  /** Rocas que flotan alrededor subiendo y bajando. */
  d_rocks(P, R, cx, cz) {
    const mats = [this.std(P.under || P.side, { map: this.rockTex(2, 2), flat: true }), this.std(this.css(P.side, 1.15), { map: this.rockTex(2, 2), flat: true })], list = [];
    for (let i = 0; i < 46; i++) { const a = this.rnd() * 6.2832, r = R * (1.6 + this.rnd() * 5), s = 30 + this.rnd() * 140, y = -400 + this.rnd() * 1300, m = this.mesh(this.rough(new THREE.IcosahedronGeometry(s, 1), 0.45, i), mats[i % 2], cx + Math.cos(a) * r, y, cz + Math.sin(a) * r, null, { cast: false });
      m.scale.y = 0.6 + this.rnd() * 0.6; m.rotation.set(this.rnd() * 3, this.rnd() * 3, 0); list.push([m, y, this.rnd() * 6, 0.2 + this.rnd() * 0.3]); }
    this.S.anim.push(t => { for (const [m, y, p, v] of list) { m.position.y = y + Math.sin(t * v + p) * 30; m.rotation.y = p + t * v * 0.2; } });
  },
  /** Resplandor de energía bajo la plataforma del Torneo del Poder. */
  d_glow(P, R, cx, cz) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(170,120,255,0.9)'); gr.addColorStop(0.4, 'rgba(110,60,220,0.35)'); gr.addColorStop(1, 'rgba(60,20,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(R * 6, R * 6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.tex(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.position.set(cx, -R * 1.3, cz); this.S.scene.add(m);
    this.S.anim.push(t => { m.material.opacity = 0.7 + 0.3 * Math.sin(t * 0.9); }); },
  /** GRADAS DE LOS DIOSES (Torneo del Poder): palcos flotantes en 3D con asientos, barandilla dorada, estandarte con el número del universo
      y cristal de energía debajo, y el gran palco de Zeno-sama. Sin personajes: solo el decorado. */
  d_stands(P, R, cx, cz) {
    const col = ['#ff5a5a', '#5aaaff', '#ffc846', '#78e678', '#c86eff', '#5ae6e6', '#ff82c8', '#ffa050', '#a0c8ff', '#e6e678', '#8cffc8', '#ff6e96'];
    const slab = this.std('#ddd5c4', { map: this.rockTex(3, 1), rough: 0.7 }), under = this.std('#6d6478', { flat: true, rough: 0.8 }), gold = this.std('#efc65a', { rough: 0.35, metal: 0.6, em: '#5a4010', ei: 0.4 }), seatDk = this.std('#4a4358', { rough: 0.8 });
    const balcony = (ang, dist, y, w, n, c, big) => {
      const g = new THREE.Group(); g.position.set(cx + Math.cos(ang) * dist, y, cz + Math.sin(ang) * dist); g.lookAt(cx, y, cz); this.S.scene.add(g); const d = w * 0.5;
      this.mesh(new THREE.BoxGeometry(w, 34, d), slab, 0, 0, 0, g); this.mesh(new THREE.BoxGeometry(w + 10, 8, 8), gold, 0, 19, d / 2, g);
      for (let k = 0; k < 3; k++) { const tz = d / 2 - d * (0.28 + k * 0.22), ty = 17 + 16 + k * 22; this.mesh(new THREE.BoxGeometry(w * 0.86, 22 + k * 22, d * 0.2), seatDk, 0, ty - (11 + k * 11) + 6, tz, g);   // gradas escalonadas con asientos
        const seat = this.std(c, { rough: 0.6 }); for (let s = 0; s < (big ? 10 : 6); s++) { const sx = -w * 0.38 + s * (w * 0.76) / ((big ? 10 : 6) - 1); this.mesh(new THREE.BoxGeometry(w * 0.05, 14, d * 0.1), seat, sx, ty + 13, tz + d * 0.03, g); this.mesh(new THREE.BoxGeometry(w * 0.05, 24, 4), seat, sx, ty + 22, tz - d * 0.05, g); } }
      for (let k = 0; k <= 8; k++) this.mesh(new THREE.BoxGeometry(4, 30, 4), gold, -w / 2 + 6 + k * (w - 12) / 8, 34, d / 2 - 4, g); this.mesh(new THREE.BoxGeometry(w - 4, 5, 5), gold, 0, 50, d / 2 - 4, g);
      this.mesh(this.rough(new THREE.ConeGeometry(w * 0.34, w * 0.75, 6, 2), 0.18, n).rotateX(Math.PI), under, 0, -17 - w * 0.375, 0, g);
      const cry = this.mesh(new THREE.OctahedronGeometry(w * 0.06), this.std(c, { em: c, ei: 1.6, rough: 0.3 }), 0, -17 - w * 0.8, 0, g, { cast: false }); this.S.anim.push(t => { cry.rotation.y = t * 0.8 + n; });
      const bc = document.createElement('canvas'); bc.width = 128; bc.height = 192; const bg = bc.getContext('2d'); bg.fillStyle = c; bg.fillRect(0, 0, 128, 192); bg.fillStyle = 'rgba(255,255,255,0.25)'; bg.fillRect(0, 0, 128, 14); bg.fillStyle = 'rgba(0,0,0,0.25)'; bg.fillRect(0, 160, 128, 32);
      bg.font = 'italic 900 92px "Saira Condensed", Arial'; bg.textAlign = 'center'; bg.lineWidth = 8; bg.strokeStyle = '#1b1426'; bg.strokeText(String(n), 64, 120); bg.fillStyle = '#fff6d0'; bg.fillText(String(n), 64, 120);
      this.mesh(new THREE.PlaneGeometry(w * 0.32, w * 0.48), this.std('#ffffff', { map: this.tex(bc), em: '#ffffff', ei: 0.25, side: THREE.DoubleSide }), 0, 34 + w * 0.3, -d / 2 + 6, g, { cast: false });
      this.mesh(new THREE.BoxGeometry(6, w * 0.62, 6), gold, -w * 0.17, 34 + w * 0.26, -d / 2 + 4, g); this.mesh(new THREE.BoxGeometry(6, w * 0.62, 6), gold, w * 0.17, 34 + w * 0.26, -d / 2 + 4, g);
      return g; };
    // palcos de los 12 universos en dos alturas alrededor de toda la arena (gira la cámara: se ven desde cualquier lado)
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 6.2832, hi = i % 2; balcony(a, R * (hi ? 5.4 : 4.2), hi ? 1300 : 650, hi ? 560 : 640, i + 1, col[i]); }
    // palco de Zeno-sama: trono doble con respaldo alto, emblema y luz dorada
    const a = -Math.PI / 2, zg = balcony(a, R * 6.6, 2100, 1400, 0, '#7a5ad8', true), throne = this.std('#3a3290', { rough: 0.5 }), throne2 = this.std('#5446b8', { rough: 0.5 });
    zg.children.filter(o => o.geometry && o.geometry.type === 'PlaneGeometry').forEach(o => o.visible = false);
    this.mesh(new THREE.BoxGeometry(760, 520, 60), throne, 0, 290, -230, zg); this.mesh(new THREE.CylinderGeometry(380, 380, 60, 40, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), throne, 0, 550, -230, zg);
    this.mesh(new THREE.BoxGeometry(660, 460, 20), throne2, 0, 280, -195, zg); this.mesh(new THREE.TorusGeometry(380, 12, 6, 40, Math.PI), gold, 0, 550, -196, zg);
    this.mesh(new THREE.CylinderGeometry(70, 70, 16, 32).rotateX(Math.PI / 2), this.std('#e8e2ff', { em: '#a090ff', ei: 0.6 }), 0, 640, -186, zg, { cast: false });
    for (let k = 0; k < 7; k++) this.mesh(new THREE.SphereGeometry(16, 10, 8), gold, -330 + k * 110, 760 - Math.sin(k / 6 * Math.PI) * 60 - 60, -196, zg);
  },
  /** Juegos de Cell: los cuatro postes de las esquinas del ring. */
  d_posts(P, R, cx, cz) {
    const m = this.std('#f4f0e6', { rough: 0.6 }), b = this.std('#bab3a2', { rough: 0.8 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + sx * (R - 30), z = cz + sz * (R - 30), g = new THREE.Group(); g.position.set(x, 0, z); this.S.scene.add(g);
      this.mesh(new THREE.BoxGeometry(70, 40, 70), b, 0, 20, 0, g); this.mesh(new THREE.CylinderGeometry(18, 22, 190, 12), m, 0, 135, 0, g); this.mesh(new THREE.SphereGeometry(34, 16, 12), m, 0, 250, 0, g); this.occ(g, x, z, 60); }
  },
  /** Peñascos sobre el suelo, alrededor del ring (no estorban: están fuera de la zona de combate). */
  d_boulders(P, R, cx, cz) { const m = this.std(this.css(P.ground, 0.9), { map: this.rockTex(1, 1), bump: this.rockTex(1, 1), bs: 4, flat: true });
    for (let i = 0; i < 60; i++) { const a = i * 2.39996 + 0.3, r = R * (1.45 + this.rnd() * 3.5), s = 30 + this.rnd() * (r > R * 3 ? 240 : 120), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = this.rough(new THREE.DodecahedronGeometry(s, 1), 0.5, i);
      const o = this.mesh(g, m, x, -P.TH + s * 0.25, z); o.scale.y = 0.5 + this.rnd() * 0.5; o.rotation.y = this.rnd() * 6; } },
  /** Mesetas y peñones lejanos (Páramo, Juegos de Cell), con estratos de color. */
  d_mesas(P, R, cx, cz) { const sc = document.createElement('canvas'); sc.width = 64; sc.height = 256; const g = sc.getContext('2d'); for (let y = 0; y < 256; y += 4) { g.fillStyle = this.css(P.ground, 0.62 + 0.3 * Math.sin(y * 0.09) * Math.sin(y * 0.031) + this.rnd() * 0.08); g.fillRect(0, y, 64, 4); }
    const m = this.std('#ffffff', { map: this.tex(sc, 6, 1), bump: this.rockTex(6, 3), bs: 8, flat: true });
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832 + this.rnd() * 0.2, r = 9000 + this.rnd() * 9000, h = 900 + this.rnd() * 2400, w = 700 + this.rnd() * 1600, geo = this.rough(new THREE.CylinderGeometry(w * 0.72, w, h, 9, 4), 0.25, i);
      this.mesh(geo, m, cx + Math.cos(a) * r, h / 2 - P.TH - 40, cz + Math.sin(a) * r, null, { cast: false, recv: false }).rotation.y = this.rnd() * 6; } },
  /** Árbol de Namek: tronco fino y copa redonda. */
  ntree(h, s, parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); (parent || this.S.scene).add(g);
    const trunk = this.std('#8a7a5a', { rough: 0.9 }), leaf = this.std(this.rnd() < 0.5 ? '#86d870' : '#6ec462', { rough: 0.85, flat: true }), cur = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3((this.rnd() - 0.5) * 30 * s, h * 0.5, (this.rnd() - 0.5) * 30 * s), new THREE.Vector3((this.rnd() - 0.5) * 40 * s, h, 0)]);
    this.mesh(new THREE.TubeGeometry(cur, 8, 9 * s, 6), trunk, 0, 0, 0, g); const top = cur.getPoint(1);
    for (let k = 0; k < 5; k++) { const r = (52 + this.rnd() * 30) * s; this.mesh(new THREE.IcosahedronGeometry(r, 1), leaf, top.x + (this.rnd() - 0.5) * 70 * s, top.y + 30 * s + (this.rnd() - 0.3) * 40 * s, top.z + (this.rnd() - 0.5) * 70 * s, g); } return g; },
  d_ntrees(P, R, cx, cz) {
    const cliff = this.std('#7a8a74', { map: this.rockTex(3, 1), bump: this.rockTex(3, 1), bs: 3, flat: true }), grass = this.std('#79c06a', { rough: 0.95 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.25 + this.rnd() * 0.2, r = R * (1.5 + this.rnd() * 0.5), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, ir = 110 + this.rnd() * 90, g = new THREE.Group(); g.position.set(x, -P.TH, z); this.S.scene.add(g);
      this.mesh(this.rough(new THREE.CylinderGeometry(ir, ir * 1.3, 90, 10, 2), 0.2, i), cliff, 0, 20, 0, g); this.mesh(new THREE.CylinderGeometry(ir * 0.98, ir * 0.98, 6, 12), grass, 0, 66, 0, g);
      this.ntree(320 + this.rnd() * 220, 1, g, 0, 66, 0); if (this.rnd() < 0.5) this.ntree(200 + this.rnd() * 120, 0.7, g, ir * 0.5, 66, ir * 0.3); this.occ(g, x, z, ir); }
  },
  /** Mesetas altas de Namek con árboles encima, perdidas en la bruma. */
  d_nmesas(P, R, cx, cz) { const m = this.std('#6a9a90', { map: this.rockTex(4, 2), bump: this.rockTex(4, 2), bs: 6, flat: true }), top = this.std('#7cc06a', { rough: 1 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + this.rnd() * 0.25, r = 6000 + this.rnd() * 9000, h = 700 + this.rnd() * 1800, w = 400 + this.rnd() * 800, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      this.mesh(this.rough(new THREE.CylinderGeometry(w, w * 1.25, h, 9, 3), 0.18, i), m, x, h / 2 - P.TH - 20, z, null, { cast: false, recv: false }); this.mesh(new THREE.CylinderGeometry(w * 1.02, w * 1.02, 20, 9), top, x, h - P.TH - 20, z, null, { cast: false, recv: false });
      for (let k = 0; k < 3; k++) this.ntree(500 + this.rnd() * 300, 2.2, null, x + (this.rnd() - 0.5) * w, h - P.TH - 20, z + (this.rnd() - 0.5) * w); } },
  /** Palmera: tronco curvo anillado y hojas que caen. */
  palm(h, s, parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); (parent || this.S.scene).add(g); const lean = (this.rnd() - 0.5) * 140 * s, rot = this.rnd() * 6.28; g.rotation.y = rot;
    if (!this.barkT) { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const q = c.getContext('2d'); for (let yy = 0; yy < 128; yy += 8) { q.fillStyle = '#8c6c48'; q.fillRect(0, yy, 32, 8); q.fillStyle = '#5e4630'; q.fillRect(0, yy + 6, 32, 2); } this.barkT = c; }
    const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.2, h * 0.4, 0), new THREE.Vector3(lean * 0.6, h * 0.75, 0), new THREE.Vector3(lean, h, 0)]);
    this.mesh(new THREE.TubeGeometry(cur, 12, 11 * s, 7), this.std('#ffffff', { map: this.tex(this.barkT, 6, 3) }), 0, 0, 0, g);
    const top = cur.getPoint(1), L = 240 * s, lm = this.std(this.rnd() < 0.5 ? '#3f9a3a' : '#4aa846', { side: THREE.DoubleSide, rough: 0.8, flat: true });
    for (let k = 0; k < 8; k++) { const geo = new THREE.PlaneGeometry(L, 56 * s, 8, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + L / 2) / L, w = p.getY(i) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1)), 0.7); p.setXYZ(i, u * L, -u * u * 110 * s + Math.abs(w) * 0.25, w); } geo.computeVertexNormals();
      const lf = this.mesh(geo, lm, top.x, top.y, top.z, g); lf.rotation.y = k / 8 * 6.2832 + this.rnd() * 0.3; lf.rotation.z = 0.15 + this.rnd() * 0.25; }
    for (let k = 0; k < 3; k++) this.mesh(new THREE.SphereGeometry(10 * s, 8, 6), this.std('#6a4a26'), top.x + Math.cos(k * 2.1) * 12 * s, top.y - 12 * s, top.z + Math.sin(k * 2.1) * 12 * s, g);
    return g; },
  /* ---------- CIUDAD DEL OESTE: el ring es la plaza central de la ciudad ---------- */
  facade(style) { this._fac = this._fac || {}; if (this._fac[style]) return this._fac[style]; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = this.rnd, n = 4, w = S / n;
    const ST = { glass: ['#4e6680', '#8fb4d8', '#2c4058'], beige: ['#d8cbb0', '#3a5070', '#b8aa90'], brick: ['#9a5444', '#e8e4dc', '#6a3428'], white: ['#eef0f2', '#7ab0d8', '#c8ccd2'], teal: ['#3f8f8a', '#d8f0ee', '#2a6460'], cream: ['#f0e2c0', '#5a7a9a', '#d0bc94'] }[style];
    g.fillStyle = ST[0]; g.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * w, y = j * w, lit = r() < 0.18;
      if (style === 'white') { g.fillStyle = ST[1]; g.fillRect(0, y + w * 0.3, S, w * 0.42); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, y + w * 0.3, S, w * 0.08); continue; }
      const gr = g.createLinearGradient(x, y, x + w, y + w); gr.addColorStop(0, lit ? '#ffe9b0' : ST[1]); gr.addColorStop(1, lit ? '#e8b860' : this.css(ST[1], 0.55)); g.fillStyle = gr;
      const px = style === 'glass' ? 4 : 14, py = style === 'glass' ? 4 : 16; g.fillRect(x + px, y + py, w - px * 2, w - py * 1.6);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + px, y + py, (w - px * 2) * 0.35, w - py * 1.6);   // reflejo
      if (style !== 'glass') { g.fillStyle = ST[2]; g.fillRect(x + px - 3, y + w - py * 0.6, w - px * 2 + 6, 5); }   // alféizar
      if (style === 'brick') { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1; for (let k = 0; k < w; k += 6) { g.beginPath(); g.moveTo(x, y + k); g.lineTo(x + w, y + k); g.stroke(); } } }
    if (style === 'glass') { g.fillStyle = ST[2]; for (let i = 0; i <= n; i++) g.fillRect(i * w - 2, 0, 4, S); for (let j = 0; j <= n; j++) g.fillRect(0, j * w - 2, S, 4); }
    const t = this.tex(c, 1, 1, 8); return (this._fac[style] = this.std('#ffffff', { map: t, rough: style === 'glass' ? 0.25 : 0.8, metal: style === 'glass' ? 0.35 : 0 })); },
  /** Caja con las ventanas a escala real (las UV se estiran según el tamaño del edificio). */
  bldGeo(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, TW = 240, TH = 300;
    for (let f = 0; f < 6; f++) { if (f === 2 || f === 3) continue; const su = (f < 2 ? d : w) / TW, sv = h / TH; for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); } }
    uv.needsUpdate = true; return g; },
  building(x, z, w, d, h, style, y0, parent, lite) { const roof = this._roof || (this._roof = this.std('#8a8880', { map: this.tex(this.grain(256, 90, 77), 6, 6), rough: 1 })), F = this.facade(style), g = new THREE.Group(); g.position.set(x, y0, z); (parent || this.S.scene).add(g);
    this.mesh(this.bldGeo(w, h, d), lite > 1 ? F : [F, F, roof, roof, F, F], 0, h / 2, 0, g, lite ? { cast: lite > 1 ? false : true, recv: false } : null);   // (lejos: un solo material, así se pueden juntar)
    if (lite) { if (lite < 2) this.mesh(new THREE.BoxGeometry(w + 10, 10, d + 10), this.std('#cfcac0', { rough: 0.8 }), 0, h + 5, 0, g, { cast: false }); return g; }   // lejos: solo el bloque
    const base = this._shop || (this._shop = this.std('#2a3440', { rough: 0.3, metal: 0.3 })); this.mesh(new THREE.BoxGeometry(w + 6, 70, d + 6), base, 0, 35, 0, g);   // planta baja: escaparates
    const aw = ['#d84a3a', '#3a8ad8', '#e8b030', '#3aa86a', '#e86aa0'][Math.floor(this.rnd() * 5)]; this.mesh(new THREE.BoxGeometry(w + 30, 8, d + 30), this.std(aw, { rough: 0.7 }), 0, 74, 0, g);   // toldo
    this.mesh(new THREE.BoxGeometry(w + 10, 10, d + 10), this.std('#cfcac0', { rough: 0.8 }), 0, h + 5, 0, g);   // cornisa
    if (h > 500) for (let k = 0; k < 2 + Math.floor(this.rnd() * 3); k++) this.mesh(new THREE.BoxGeometry(40 + this.rnd() * 50, 30 + this.rnd() * 30, 40 + this.rnd() * 50), this.std('#b8b8b0'), (this.rnd() - 0.5) * w * 0.6, h + 25, (this.rnd() - 0.5) * d * 0.6, g);   // aparatos del tejado
    if (this.rnd() < 0.35) { this.mesh(new THREE.CylinderGeometry(30, 30, 60, 12), this.std('#8a6a4a'), w * 0.25, h + 50, -d * 0.2, g); this.mesh(new THREE.ConeGeometry(34, 26, 12), this.std('#6a4a3a'), w * 0.25, h + 93, -d * 0.2, g); }   // depósito de agua
    if (h > 900 && this.rnd() < 0.5) { this.mesh(new THREE.CylinderGeometry(3, 5, 260, 6), this.std('#d0d0d0', { metal: 0.6 }), 0, h + 130, 0, g); this.mesh(new THREE.SphereGeometry(8, 8, 6), this.std('#ff3a2a', { em: '#ff3a2a', ei: 1.5 }), 0, h + 262, 0, g); }   // antena con luz
    return g; },
  dome(x, z, s, y0) { const g = new THREE.Group(); g.position.set(x, y0, z); this.S.scene.add(g); const wht = this._dw || (this._dw = this.std('#f6f4ee', { rough: 0.45 })), win = this._dwin || (this._dwin = this.std('#2a4a6a', { rough: 0.2, metal: 0.4 }));   // casa-cúpula al estilo de la serie
    this.mesh(new THREE.CylinderGeometry(s, s * 1.04, s * 0.55, 32), wht, 0, s * 0.275, 0, g); this.mesh(new THREE.SphereGeometry(s, 32, 16, 0, 6.2832, 0, Math.PI / 2), wht, 0, s * 0.55, 0, g);
    this.mesh(new THREE.TorusGeometry(s * 1.01, s * 0.035, 6, 40).rotateX(Math.PI / 2), this.std(['#e8b030', '#3a8ad8', '#d84a3a'][Math.floor(this.rnd() * 3)]), 0, s * 0.56, 0, g);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; const m = this.mesh(new THREE.CircleGeometry(s * 0.11, 16), win, Math.cos(a) * s * 1.045, s * 0.3, Math.sin(a) * s * 1.045, g, { cast: false }); m.lookAt(g.position.x + Math.cos(a) * s * 3, y0 + s * 0.3, g.position.z + Math.sin(a) * s * 3); }
    return g; },
  car(col, parent, x, y, z, ry) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry || 0; (parent || this.S.scene).add(g); const body = this.std(col, { rough: 0.3, metal: 0.4 }), glass = this._cg || (this._cg = this.std('#1a2430', { rough: 0.1, metal: 0.6 })), tire = this._ct || (this._ct = this.std('#141414'));
    this.mesh(new THREE.BoxGeometry(190, 46, 84), body, 0, 38, 0, g); this.mesh(new THREE.BoxGeometry(100, 38, 76), glass, -8, 78, 0, g); this.mesh(new THREE.BoxGeometry(104, 6, 80), body, -8, 99, 0, g);
    for (const [wx, wz] of [[62, 44], [62, -44], [-62, 44], [-62, -44]]) this.mesh(new THREE.CylinderGeometry(19, 19, 14, 14).rotateX(Math.PI / 2), tire, wx, 19, wz, g, { cast: false });
    this.mesh(new THREE.BoxGeometry(4, 10, 60), this.std('#fff6d0', { em: '#fff6d0', ei: 0.6 }), 96, 46, 0, g, { cast: false }); return g; },
  d_city(P, R, cx, cz) {
    const G0 = -P.TH, rnd = this.rnd, AV = 760, PL = R * 1.95;   // avenidas de 760 de ancho, la plaza llega a 1,95 R
    // SUELO: acera de baldosas por todas partes; asfalto en las avenidas; plaza de losas claras alrededor del ring
    const sw = (() => { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#c4c0b6'; g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = this.css('#c4c0b6', 0.9 + rnd() * 0.15); g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } return this.tex(c, 300, 300, 8); })();
    this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: sw, rough: 0.95 }), cx, G0 - 1, cz, null, { cast: false });
    const asph = (() => { const nz = this.noise(256, 24, 4, 91), c = this.canvasFrom(256, nz, v => { const q = 52 + v * 26; return [q, q, q + 4]; }); return c; })();
    const rc = document.createElement('canvas'); rc.width = 256; rc.height = 256; { const g = rc.getContext('2d'); g.drawImage(asph, 0, 0); g.fillStyle = '#f4f1e8'; g.fillRect(124, 0, 8, 150); g.fillStyle = '#f0c030'; g.fillRect(8, 0, 5, 256); g.fillRect(243, 0, 5, 256); g.fillStyle = 'rgba(244,241,232,0.7)'; g.fillRect(62, 0, 3, 90); g.fillRect(191, 0, 3, 90); }   // asfalto con las líneas pintadas
    const roadM = (len) => this.std('#ffffff', { map: this.tex(rc, 1, len / 760, 8), rough: 0.9 }), line = this.std('#f4f1e8', { rough: 0.6 });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.cos(a), dz = Math.sin(a), L = 38000, mx = cx + dx * (PL + L / 2), mz = cz + dz * (PL + L / 2), rot = k % 2 ? 0 : Math.PI / 2;
      const rd = this.mesh(new THREE.PlaneGeometry(AV, L).rotateX(-Math.PI / 2), roadM(L), mx, G0, mz, null, { cast: false }); rd.rotation.y = rot;
      for (let i = 0; i < 9; i++) { const o = -AV / 2 + 60 + i * (AV - 120) / 8, m = this.mesh(new THREE.BoxGeometry(46, 1, 220), line, cx + dx * (PL + 160) + (k % 2 ? o : 0), G0 + 0.7, cz + dz * (PL + 160) + (k % 2 ? 0 : o), null, { cast: false }); m.rotation.y = rot; }   // paso de cebra
      for (const sd of [-1, 1]) { const m = this.mesh(new THREE.BoxGeometry(18, 16, L), this.std('#a8a49a'), mx + (k % 2 ? sd * AV / 2 : 0), G0 + 8, mz + (k % 2 ? 0 : sd * AV / 2), null, { cast: false }); if (!(k % 2)) { m.rotation.y = Math.PI / 2; } } }   // bordillos
    // PLAZA: anillo de losas, bordillo, farolas, árboles en jardineras, bancos, fuentes
    const pz = (() => { const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#d6cfc0'; g.fillRect(0, 0, S, S); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = this.css((i + j) % 2 ? '#d6cfc0' : '#b8ae9c', 0.92 + rnd() * 0.12); g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } return this.tex(c, 18, 18, 8); })();
    this.mesh(new THREE.CircleGeometry(PL, 128).rotateX(-Math.PI / 2), this.std('#ffffff', { map: pz, rough: 0.85 }), cx, G0 + 0.3, cz, null, { cast: false });
    this.mesh(new THREE.TorusGeometry(PL, 10, 6, 128).rotateX(Math.PI / 2), this.std('#a8a49a'), cx, G0 + 4, cz, null, { cast: false });
    const pole = this.std('#3a4048', { rough: 0.5, metal: 0.5 }), bulb = this.std('#fff6d8', { em: '#fff2c0', ei: 0.7 });
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * 6.2832, r = R * 1.16, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, G0, z); this.S.scene.add(g);   // FAROLAS
      this.mesh(new THREE.CylinderGeometry(6, 10, 360, 8), pole, 0, 180, 0, g); this.mesh(new THREE.BoxGeometry(70, 6, 6), pole, 28, 356, 0, g); this.mesh(new THREE.SphereGeometry(16, 10, 8), bulb, 60, 346, 0, g, { cast: false }); g.rotation.y = -a; this.occ(g, x, z, 40); this.brk(g, x, z, 40, '#3a4048', 'topple'); }
    const leaf = [this.std('#3f8a3a', { flat: true }), this.std('#5aa04a', { flat: true }), this.std('#2f7a3a', { flat: true })], bark = this.std('#6a4a32');
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.13, r = R * 1.55, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, G0, z); this.S.scene.add(g);   // ÁRBOLES en jardinera
      this.mesh(new THREE.CylinderGeometry(70, 74, 46, 16), this.std('#8a8478', { rough: 0.8 }), 0, 23, 0, g); this.mesh(new THREE.CylinderGeometry(64, 64, 4, 16), this.std('#4a3a2a'), 0, 47, 0, g);
      this.mesh(new THREE.CylinderGeometry(10, 14, 260, 7), bark, 0, 170, 0, g); for (let k = 0; k < 5; k++) { const b = k / 5 * 6.2832; this.mesh(this.rough(new THREE.IcosahedronGeometry(70 + rnd() * 30, 1), 0.2, i + k), leaf[k % 3], Math.cos(b) * 50, 300 + rnd() * 50, Math.sin(b) * 50, g); }
      this.mesh(this.rough(new THREE.IcosahedronGeometry(90, 1), 0.2, i), leaf[1], 0, 350, 0, g); this.occ(g, x, z, 110); this.brk(g, x, z, 80, '#5aa04a', 'topple'); }
    const wood = this.std('#9a6a3a', { rough: 0.8 });
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * 6.2832 + 0.13, r = R * 1.42, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, G0, z); g.rotation.y = -a + Math.PI / 2; this.S.scene.add(g);   // BANCOS
      this.mesh(new THREE.BoxGeometry(150, 8, 40), wood, 0, 40, 0, g); this.mesh(new THREE.BoxGeometry(150, 34, 6), wood, 0, 64, -18, g); for (const sx of [-60, 60]) this.mesh(new THREE.BoxGeometry(8, 40, 36), pole, sx, 20, 0, g); this.brk(g, x, z, 70, '#9a6a3a'); }
    const water = new THREE.MeshStandardMaterial({ color: 0x6ab4e0, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 }), jets = [];
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2, r = R * 1.62, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;   // FUENTES en las diagonales
      this.mesh(new THREE.CylinderGeometry(150, 160, 50, 32), this.std('#d8d2c4', { rough: 0.6 }), x, G0 + 25, z); this.mesh(new THREE.CylinderGeometry(136, 136, 4, 32), water, x, G0 + 46, z, null, { cast: false });
      this.mesh(new THREE.CylinderGeometry(20, 28, 120, 12), this.std('#d8d2c4'), x, G0 + 100, z); this.mesh(new THREE.CylinderGeometry(60, 40, 16, 20), this.std('#d8d2c4'), x, G0 + 165, z);
      const jt = new THREE.Mesh(new THREE.ConeGeometry(26, 140, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xdaf2ff, transparent: true, opacity: 0.5, depthWrite: false })); jt.position.set(x, G0 + 240, z); this.S.scene.add(jt); jets.push(jt); }
    this.S.anim.push(t => { for (let i = 0; i < jets.length; i++) { const k = 1 + 0.12 * Math.sin(t * 6 + i); jets[i].scale.set(k, 1 / k, k); } });
    // SEMÁFOROS a la entrada de cada avenida y VALLAS PUBLICITARIAS de colores (sin marcas) sobre algunos tejados
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.cos(a), dz = Math.sin(a), side = AV / 2 + 40, x = cx + dx * (PL + 60) - dz * side, z = cz + dz * (PL + 60) + dx * side, g = new THREE.Group(); g.position.set(x, G0, z); g.rotation.y = -a; this.S.scene.add(g);
      this.mesh(new THREE.CylinderGeometry(7, 9, 300, 8), pole, 0, 150, 0, g); this.mesh(new THREE.BoxGeometry(30, 80, 30), this.std('#22262c'), 0, 300, 0, g);
      for (const [yy, c] of [[324, '#ff3a2a'], [300, '#ffb020'], [276, '#3aff6a']]) this.mesh(new THREE.SphereGeometry(9, 10, 8), this.std(c, { em: c, ei: c === '#3aff6a' ? 1.4 : 0.15 }), 16, yy, 0, g, { cast: false }); }
    this._bill = (x, z, h, ry) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const gg = c.getContext('2d'), hue = Math.floor(rnd() * 360), gr = gg.createLinearGradient(0, 0, 256, 128); gr.addColorStop(0, `hsl(${hue},80%,55%)`); gr.addColorStop(1, `hsl(${(hue + 60) % 360},80%,45%)`); gg.fillStyle = gr; gg.fillRect(0, 0, 256, 128);
      gg.fillStyle = 'rgba(255,255,255,0.85)'; gg.beginPath(); gg.arc(64, 64, 38, 0, 6.28); gg.fill(); gg.fillRect(120, 40, 110, 14); gg.fillRect(120, 66, 80, 10); gg.fillRect(120, 86, 96, 10);
      const g = new THREE.Group(); g.position.set(x, G0 + h, z); g.rotation.y = ry; this.S.scene.add(g); this.mesh(new THREE.PlaneGeometry(420, 210), this.std('#ffffff', { map: this.tex(c, 1, 1), em: '#ffffff', ei: 0.25, side: THREE.DoubleSide }), 0, 150, 0, g, { cast: false });
      for (const sx of [-150, 150]) this.mesh(new THREE.BoxGeometry(10, 60, 10), pole, sx, 20, 0, g); };
    // MANZANAS DE EDIFICIOS entre las avenidas: más altos cuanto más lejos (el horizonte de la ciudad)
    const styles = ['glass', 'beige', 'brick', 'white', 'teal', 'cream'];
    for (let q = 0; q < 4; q++) { const a0 = q * Math.PI / 2 + Math.PI / 4;   // centro de cada cuadrante
      for (let row = 0; row < 7; row++) for (let col = -3; col <= 3; col++) {
        const dist = PL + 500 + row * 820, along = col * 760, ux = Math.cos(a0), uz = Math.sin(a0), vx = -uz, vz = ux, x = cx + ux * dist + vx * along, z = cz + uz * dist + vz * along;
        const ax = Math.abs(x - cx), az = Math.abs(z - cz); if (Math.min(ax, az) < AV / 2 + 330 || Math.hypot(x - cx, z - cz) < PL + 380) continue;   // fuera de las avenidas y de la plaza
        const w = 380 + rnd() * 260, d = 380 + rnd() * 260, h = Math.min(3600, 260 + row * 260 + rnd() * (row * 340 + 300));
        if (row < 2 && rnd() < 0.3) { this.dome(x, z, 170 + rnd() * 90, G0); continue; }
        const b = this.building(x, z, w, d, h, styles[Math.floor(rnd() * styles.length)], G0, null, row < 2 ? 0 : row < 4 ? 1 : 2); b.rotation.y = Math.round(Math.atan2(z - cz, x - cx) / (Math.PI / 2)) * Math.PI / 2; if (row >= 1 && row <= 2 && rnd() < 0.3) this._bill(x, z, h, -Math.atan2(z - cz, x - cx) - Math.PI / 2); if (row < 2) this.occ(b, x, z, 260); } }
    // HORIZONTE LEJANO (más edificios entre la niebla) y montañas
    for (let i = 0; i < 90; i++) { const a = rnd() * 6.2832, r = 9500 + rnd() * 14000, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (Math.min(Math.abs(x - cx), Math.abs(z - cz)) < AV) continue;
      this.building(x, z, 500 + rnd() * 600, 500 + rnd() * 600, 1200 + rnd() * 4200, styles[i % styles.length], G0, null, 2).traverse(o => { if (o.isMesh) o.userData.st = 1; }); }
    const mt = this.std('#7a9ab8', { flat: true, nofog: false }); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, r = 46000; this.mesh(this.rough(new THREE.ConeGeometry(6000 + rnd() * 5000, 5000 + rnd() * 6000, 7, 3), 0.18, i), mt, cx + Math.cos(a) * r, G0 + 2000, cz + Math.sin(a) * r, null, { cast: false, recv: false }); }
    // COCHES: aparcados en las avenidas y circulando; aerodeslizadores volando entre los edificios
    const cols = ['#d83a2a', '#2a6ad8', '#f0c030', '#f4f4f4', '#2a2a2a', '#3aa86a', '#e86aa0', '#8a5ad8'], moving = [];
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, dx = Math.cos(a), dz = Math.sin(a), rot = -a;
      for (let i = 0; i < 3; i++) { const s = PL + 700 + i * 900 + rnd() * 200, side = (i % 2 ? 1 : -1) * (AV / 2 - 70); this.car(cols[Math.floor(rnd() * cols.length)], null, cx + dx * s - dz * side, G0, cz + dz * s + dx * side, rot); }   // aparcados
      for (let i = 0; i < 2; i++) { const lane = (i % 2 ? 1 : -1) * 150, c = this.car(cols[Math.floor(rnd() * cols.length)], null, 0, G0, 0, rot + (i % 2 ? Math.PI : 0)); moving.push({ c, dx, dz, lane, s: PL + 600 + rnd() * 7000, v: (i % 2 ? -1 : 1) * (600 + rnd() * 500) }); } }
    const hover = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(), col = cols[i % cols.length]; this.mesh(new THREE.SphereGeometry(60, 16, 10).scale(1.9, 0.7, 1), this.std(col, { rough: 0.25, metal: 0.5 }), 0, 0, 0, g); this.mesh(new THREE.SphereGeometry(40, 14, 8, 0, 6.2832, 0, Math.PI / 2).scale(1.2, 0.8, 1), this.std('#9ad0ff', { rough: 0.05, metal: 0.4 }), 10, 20, 0, g);
      this.mesh(new THREE.CylinderGeometry(28, 36, 10, 14), this.std('#7af0ff', { em: '#7af0ff', ei: 1.2 }), 0, -26, 0, g, { cast: false }); this.S.scene.add(g); hover.push({ g, r: R * 2.6 + rnd() * R * 4, h: 900 + rnd() * 1500, w: (rnd() < 0.5 ? -1 : 1) * (0.05 + rnd() * 0.06), p: rnd() * 6.28 }); }
    this.S.anim.push(t => { const dt = 1 / 60;
      for (const m of moving) { m.s += m.v * dt; const lo = PL + 500, hi = PL + 12000; if (m.s > hi) m.s = lo; if (m.s < lo) m.s = hi; m.c.position.set(cx + m.dx * m.s - m.dz * m.lane, G0, cz + m.dz * m.s + m.dx * m.lane); }
      for (const h of hover) { const a = h.p + t * h.w; h.g.position.set(cx + Math.cos(a) * h.r, G0 + h.h + Math.sin(t * 0.7 + h.p) * 40, cz + Math.sin(a) * h.r); h.g.rotation.y = -a + (h.w > 0 ? -Math.PI / 2 : Math.PI / 2); } });
  },
  /* ---------- ESCENARIOS NUEVOS: Planeta Vegeta, Planeta de Bills, Planeta helado y Atalaya de Kamisama ---------- */
  /** Luna o planeta enorme en el cielo (rojo en el Planeta Vegeta, lila en el de Bills). */
  d_bigmoon(P, R, cx, cz) { const red = this.A.theme === 'vegeta', S = 512, nz = this.noise(S, 8, 6, red ? 51 : 61), c = this.canvasFrom(S, nz, v => red ? [200 + v * 55, 70 + v * 60, 40 + v * 30] : [190 + v * 50, 160 + v * 60, 230 + v * 25]);
    const m = this.mesh(new THREE.SphereGeometry(red ? 7000 : 5200, 48, 32), this.std('#ffffff', { map: this.tex(c, 1, 1), rough: 1, nofog: true, em: red ? '#802010' : '#6a4a9a', ei: 0.45 }), cx - 16000, red ? 9000 : 11000, cz - 42000, null, { cast: false, recv: false });
    this.S.anim.push(t => { m.rotation.y = t * 0.01; }); },
  /** Planeta Vegeta: ciudad saiyan de cúpulas sobre rocas, con ventanas iluminadas. */
  d_domes(P, R, cx, cz) { const wall = this.std('#e8dcc8', { rough: 0.6 }), dark = this.std('#5a3a2a', { map: this.rockTex(2, 2), flat: true }), win = this.std('#ffd27a', { em: '#ffb040', ei: 1.2 });
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 13 - 0.5) * 3.4 + this.rnd() * 0.12, r = R * (2.6 + this.rnd() * 2.4), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 120 + this.rnd() * 420, w = 260 + this.rnd() * 360, g = new THREE.Group(); g.position.set(x, -P.TH, z); this.S.scene.add(g);
      this.mesh(this.rough(new THREE.CylinderGeometry(w * 0.7, w * 0.95, h, 10, 3), 0.18, i), dark, 0, h / 2, 0, g);
      this.mesh(new THREE.SphereGeometry(w * 0.6, 24, 12, 0, 6.2832, 0, Math.PI / 2), wall, 0, h, 0, g); this.mesh(new THREE.CylinderGeometry(w * 0.61, w * 0.61, 40, 24), this.std('#b0805a', { rough: 0.7 }), 0, h + 10, 0, g);
      for (let k = 0; k < 6; k++) { const b = k / 6 * 6.2832; this.mesh(new THREE.BoxGeometry(26, 16, 6), win, Math.cos(b) * w * 0.6, h + 34, Math.sin(b) * w * 0.6, g, { cast: false }).lookAt(x, h + 34 - P.TH, z); }
      if (i % 3 === 0) { const tw = this.mesh(new THREE.CylinderGeometry(22, 34, 420, 8), wall, 0, h + 210, 0, g); this.mesh(new THREE.SphereGeometry(70, 16, 10), wall, 0, h + 420, 0, g); this.mesh(new THREE.TorusGeometry(90, 10, 6, 24).rotateX(Math.PI / 2), win, 0, h + 420, 0, g, { cast: false }); } } },
  /** Planeta de Bills: rocas flotantes con hierba violeta y cascadas, que suben y bajan despacio. */
  d_floaters(P, R, cx, cz) { const rock = this.std('#7a6a8a', { map: this.rockTex(2, 2), bump: this.rockTex(2, 2), bs: 5, flat: true }), top = this.std('#9a6ad0', { rough: 1 }), fall = new THREE.MeshBasicMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.55, depthWrite: false }), L = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + this.rnd() * 0.3, r = R * (2.2 + this.rnd() * 3.2), s = 160 + this.rnd() * 380, g = new THREE.Group(), y = 300 + this.rnd() * 1800; g.position.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r); this.S.scene.add(g);
      this.mesh(this.rough(new THREE.ConeGeometry(s, s * 1.6, 9, 4), 0.25, i).rotateX(Math.PI), rock, 0, -s * 0.8, 0, g); this.mesh(this.rough(new THREE.CylinderGeometry(s, s * 0.98, 40, 9), 0.1, i + 3), top, 0, 0, 0, g);
      if (i % 3 === 0) this.mesh(new THREE.PlaneGeometry(s * 0.25, 1600), fall, s * 0.6, -800, 0, g, { cast: false, recv: false }).lookAt(cx, -800 + y, cz);
      L.push([g, y, i]); }
    this.S.anim.push(t => { for (const [g, y, i] of L) g.position.y = y + Math.sin(t * 0.35 + i) * 40; }); },
  /** Árboles gigantes de copa violeta (como los del jardín de Bills). */
  d_bigtrees(P, R, cx, cz) { const bark = this.std('#6a4a3a', { map: this.rockTex(1, 4), flat: true }), leaf = [this.std('#b46ae0', { flat: true }), this.std('#d890f0', { flat: true }), this.std('#8a4ac0', { flat: true })];
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 + 0.5, r = R * (1.45 + this.rnd() * 0.5), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 520 + this.rnd() * 380, g = new THREE.Group(); g.position.set(x, -P.TH * 0 - 0, z); this.S.scene.add(g);
      this.mesh(this.rough(new THREE.ConeGeometry(240, 520, 9, 4), 0.25, i + 9).rotateX(Math.PI), this.std(P.under, { map: this.rockTex(2, 2), flat: true }), 0, -270, 0, g); this.mesh(this.rough(new THREE.CylinderGeometry(240, 236, 30, 9), 0.1, i), this.std('#9a6ad0', { rough: 1 }), 0, -12, 0, g); this.mesh(this.rough(new THREE.CylinderGeometry(30, 55, h, 8, 4), 0.2, i), bark, 0, h / 2, 0, g);
      for (let k = 0; k < 7; k++) { const b = k / 7 * 6.2832, rr = 90 + this.rnd() * 120; this.mesh(this.rough(new THREE.IcosahedronGeometry(110 + this.rnd() * 90, 1), 0.2, k + i), leaf[k % 3], Math.cos(b) * rr, h + (this.rnd() - 0.3) * 120, Math.sin(b) * rr, g); }
      this.mesh(this.rough(new THREE.IcosahedronGeometry(170, 1), 0.2, i), leaf[0], 0, h + 90, 0, g); this.occ(g, x, z, 200); } },
  /** Palacio de Bills: pirámide escalonada lejana con su templo en lo alto. */
  d_bpyramid(P, R, cx, cz) { const g = new THREE.Group(), a = -Math.PI / 2 + 0.25, D = R * 6; g.position.set(cx + Math.cos(a) * D, 200, cz + Math.sin(a) * D); this.S.scene.add(g);
    const st = this.std('#e0d2b8', { map: this.rockTex(4, 2), rough: 0.8 }), gold = this.std('#f0c050', { metal: 0.6, rough: 0.3 }), rock = this.std('#6a5a7a', { map: this.rockTex(3, 3), flat: true });
    this.mesh(this.rough(new THREE.ConeGeometry(1800, 2400, 10, 5), 0.2, 7).rotateX(Math.PI), rock, 0, -1200, 0, g);
    for (let k = 0; k < 6; k++) { const w = 2400 - k * 360; this.mesh(new THREE.BoxGeometry(w, 200, w), st, 0, 100 + k * 200, 0, g); }
    this.mesh(new THREE.CylinderGeometry(220, 260, 380, 16), st, 0, 1390, 0, g); this.mesh(new THREE.SphereGeometry(240, 20, 12, 0, 6.2832, 0, Math.PI / 2), gold, 0, 1580, 0, g); },
  /** Setas y flores que brillan junto al borde. */
  d_glowshrooms(P, R, cx, cz) { const cols = ['#7af0ff', '#ff8af0', '#b0ff7a'], L = [];
    for (let i = 0; i < 26; i++) { const a = this.rnd() * 6.2832, r = R * (0.965 + this.rnd() * 0.025), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, c = cols[i % 3], s = 0.6 + this.rnd() * 0.8;
      this.mesh(new THREE.CylinderGeometry(5 * s, 7 * s, 40 * s, 6), this.std('#e8e0f0'), x, 20 * s, z, null, { cast: false }); const cap = this.mesh(new THREE.SphereGeometry(22 * s, 12, 8, 0, 6.2832, 0, Math.PI / 2), this.std(c, { em: c, ei: 1.2 }), x, 40 * s, z, null, { cast: false }); L.push([cap, i]); }
    this.S.anim.push(t => { for (const [m, i] of L) m.material.emissiveIntensity = 0.8 + 0.6 * Math.sin(t * 1.6 + i); }); },
  /** Planeta helado: aurora boreal ondeando en el cielo. */
  d_aurora(P, R, cx, cz) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    for (let x = 0; x < 256; x++) { const gr = g.createLinearGradient(0, 0, 0, 128), k = 0.5 + 0.5 * Math.sin(x * 0.07) * Math.sin(x * 0.023 + 1); gr.addColorStop(0, 'rgba(120,255,200,0)'); gr.addColorStop(0.55, `rgba(90,255,170,${0.55 * k})`); gr.addColorStop(0.8, `rgba(150,120,255,${0.4 * k})`); gr.addColorStop(1, 'rgba(150,120,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, 128); }
    const t0 = this.tex(c, 1, 1), L = [];
    for (let i = 0; i < 3; i++) { const geo = new THREE.PlaneGeometry(60000, 9000, 60, 1), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, opacity: 0.8 - i * 0.2 }));
      m.position.set(cx + (i - 1) * 6000, 9000 + i * 2500, cz - 30000 - i * 6000); this.S.scene.add(m); const p0 = geo.attributes.position.array.slice(); L.push([geo, p0, i]); }
    this.S.anim.push(t => { for (const [geo, p0, i] of L) { const p = geo.attributes.position.array; for (let k = 0; k < p.length; k += 3) p[k + 2] = p0[k + 2] + Math.sin(p0[k] * 0.00015 + t * 0.25 + i) * 2600; geo.attributes.position.needsUpdate = true; } }); },
  /** Icebergs y montañas de hielo en el mar helado. */
  d_icebergs(P, R, cx, cz) { const ice = this.std('#e8f6ff', { rough: 0.35, flat: true, em: '#6aa0c8', ei: 0.12 }), deep = this.std('#a8d0ec', { rough: 0.3, flat: true });
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832 + this.rnd() * 0.25, r = R * (1.6 + this.rnd() * 4.5), s = 160 + this.rnd() * (r > R * 3 ? 900 : 300), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      const m = this.mesh(this.rough(new THREE.ConeGeometry(s, s * (1.2 + this.rnd() * 1.4), 7, 4), 0.3, i), i % 3 ? ice : deep, x, -P.TH + s * 0.3, z, null, { recv: false }); m.rotation.y = this.rnd() * 6; } },
  /** Cristales de hielo alrededor del borde, translúcidos. */
  d_icespikes(P, R, cx, cz) { const m = this.std('#bfe6ff', { rough: 0.1, metal: 0.2, em: '#4a90c0', ei: 0.35 }); m.transparent = true; m.opacity = 0.85;
    for (let i = 0; i < 30; i++) { const a = this.rnd() * 6.2832, r = R * (1.04 + this.rnd() * 0.12), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 60 + this.rnd() * 170;
      const k = this.mesh(new THREE.ConeGeometry(14 + this.rnd() * 22, h, 5), m, x, h / 2 - P.TH, z, null, { cast: false }); k.rotation.set((this.rnd() - 0.5) * 0.5, this.rnd() * 6, (this.rnd() - 0.5) * 0.5); } },
  /** Placas de hielo flotando en el agua y una cúpula de cristal lejana. */
  d_iceshards(P, R, cx, cz) { const m = this.std('#f2faff', { rough: 0.4, flat: true });
    for (let i = 0; i < 40; i++) { const a = this.rnd() * 6.2832, r = R * (1.25 + this.rnd() * 1.6), s = 30 + this.rnd() * 90; const k = this.mesh(new THREE.CylinderGeometry(s, s * 1.05, 14, 6), m, cx + Math.cos(a) * r, -P.TH + 3, cz + Math.sin(a) * r, null, { cast: false }); k.rotation.y = this.rnd() * 6; }
    const dome = this.std('#cfeaff', { rough: 0.05, metal: 0.3, em: '#6ab0e0', ei: 0.25 }); dome.transparent = true; dome.opacity = 0.75; this.mesh(new THREE.SphereGeometry(900, 32, 16, 0, 6.2832, 0, Math.PI / 2), dome, cx + R * 4, -P.TH, cz - R * 5, null, { cast: false }); },
  /** Atalaya de Kamisama: terraza blanca alrededor, palacio con cúpulas y la torre que baja hasta la nube. */
  d_kami(P, R, cx, cz) { const wht = this.std('#f6f2e8', { map: this.rockTex(8, 1), rough: 0.6 }), gold = this.std('#f0c860', { metal: 0.5, rough: 0.35 }), green = this.std('#4a9a6a', { rough: 0.6 });
    this.mesh(new THREE.RingGeometry(R * 1.08, R * 2.5, 96, 1).rotateX(-Math.PI / 2), this.std('#ece6d6', { map: this.rockTex(30, 2), rough: 0.8 }), cx, -40, cz, null, { cast: false });   // terraza exterior
    this.mesh(new THREE.CylinderGeometry(R * 2.5, R * 0.6, 900, 64, 1, true), this.std('#d8d0c0', { map: this.rockTex(20, 3), rough: 0.9 }), cx, -40 - 450, cz);   // la base de la atalaya
    const g = new THREE.Group(), a = -Math.PI / 2, D = R * 1.9; g.position.set(cx + Math.cos(a) * D, -40, cz + Math.sin(a) * D); g.lookAt(cx, -40, cz); this.S.scene.add(g);
    this.mesh(new THREE.BoxGeometry(1500, 90, 700), wht, 0, 45, 0, g); this.mesh(new THREE.BoxGeometry(1100, 320, 460), wht, 0, 250, 0, g);
    for (const [x, s] of [[0, 1.4], [-420, 0.8], [420, 0.8]]) { this.mesh(new THREE.CylinderGeometry(150 * s, 170 * s, 160 * s, 20), wht, x, 410 + 80 * s, 0, g); this.mesh(new THREE.SphereGeometry(170 * s, 24, 12, 0, 6.2832, 0, Math.PI / 2), gold, x, 410 + 160 * s, 0, g); this.mesh(new THREE.ConeGeometry(14 * s, 120 * s, 8), gold, x, 410 + 160 * s + 220 * s, 0, g); }
    for (let i = 0; i < 9; i++) this.mesh(new THREE.CylinderGeometry(18, 18, 300, 10), wht, -480 + i * 120, 240, 240, g);
    for (let i = 0; i < 6; i++) { const b = 0.4 + i / 5 * 2.3, rr = R * 2.2, x = cx + Math.cos(b) * rr, z = cz + Math.sin(b) * rr; this.mesh(this.rough(new THREE.IcosahedronGeometry(90, 1), 0.2, i), green, x, 30, z); } },
  /** Mar de nubes blancas muy por debajo (la atalaya flota sobre la Tierra). */
  d_whiteclouds(P, R, cx, cz) { const nz = this.noise(512, 6, 5, 19), c = this.canvasFrom(512, nz, v => { const k = 0.82 + v * 0.25; return [255 * k, 255 * k, 255 * Math.min(1, k * 1.04)]; }), t = this.tex(c, 26, 26);
    this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: t, rough: 1, em: '#a0b0c8', ei: 0.4 }), cx, -2600, cz, null, { cast: false, recv: false }); this.S.anim.push(tt => { t.offset.set(tt * 0.003, tt * 0.001); }); },
  /** Macetas y arbustos en la terraza. */
  d_pots(P, R, cx, cz) { const pot = this.std('#c8784a', { rough: 0.8 }), bush = this.std('#5aaa5a', { flat: true });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + 0.2, r = R * 1.16, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; this.mesh(new THREE.CylinderGeometry(34, 24, 50, 10), pot, x, -15, z); this.mesh(this.rough(new THREE.IcosahedronGeometry(44, 1), 0.25, i), bush, x, 34, z); } },
  d_palms(P, R, cx, cz) { const kame = this.A.theme === 'kame';
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 + 0.3 + this.rnd() * 0.25, r = kame ? R * (1.28 + this.rnd() * 0.25) : R * (1.5 + this.rnd() * 0.7), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = kame ? -P.TH + 6 : -P.TH;
      if (kame) this.mesh(this.rough(new THREE.CylinderGeometry(110, 170, 40, 10), 0.15, i), this.std('#e8cc90', { rough: 1 }), x, y + 4, z);   // islote de arena (las palmeras ya no tapan la plataforma)
      const g = this.palm(kame ? 320 + this.rnd() * 160 : 380 + this.rnd() * 200, kame ? 0.85 : 1, null, x, this.A.theme === 'lookout' ? -40 : y, z); this.occ(g, x, z, 120); } },
  /** Islotes lejanos con palmeras (Isla Kame). */
  d_islands(P, R, cx, cz) { const sand = this.std('#ecd39a', { rough: 1, flat: true }), green = this.std('#5aa84a', { rough: 1, flat: true });
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832 + this.rnd() * 0.4, r = 5000 + this.rnd() * 9000, w = 500 + this.rnd() * 900, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, m = this.mesh(this.rough(new THREE.SphereGeometry(w, 16, 8, 0, 6.2832, 0, Math.PI / 2), 0.15, i), i % 3 ? sand : green, x, -P.TH - 10, z, null, { cast: false, recv: false });
      m.scale.y = 0.18 + this.rnd() * 0.25; for (let k = 0; k < 2; k++) this.palm(500, 1.6, null, x + (this.rnd() - 0.5) * w * 0.5, -P.TH - 10 + w * m.scale.y * 0.9, z + (this.rnd() - 0.5) * w * 0.5); } },
  /** La casa de la isla: rosa, con tejado rojo (sobre su propio islote, lejos de la zona de combate). */
  d_house(P, R, cx, cz) { const a = -Math.PI / 2 - 0.5, r = R * 2.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, -P.TH, z); g.lookAt(cx, -P.TH, cz); this.S.scene.add(g);
    this.mesh(this.rough(new THREE.CylinderGeometry(520, 640, 50, 14), 0.1, 3), this.std('#ecd39a', { rough: 1 }), 0, 10, 0, g);
    this.mesh(new THREE.BoxGeometry(380, 230, 300), this.std('#f08aa6', { rough: 0.7 }), 0, 150, 0, g); this.mesh(new THREE.ConeGeometry(300, 150, 4).rotateY(Math.PI / 4), this.std('#d6402e', { rough: 0.6 }), 0, 340, 0, g);
    this.mesh(new THREE.BoxGeometry(70, 120, 6), this.std('#6a4a30'), 0, 95, 152, g); for (const sx of [-120, 120]) this.mesh(new THREE.BoxGeometry(60, 50, 6), this.std('#8ad0ff', { em: '#204060', ei: 0.3 }), sx, 170, 152, g);
    this.palm(420, 1, g, -260, 35, -120); this.palm(360, 0.9, g, 250, 35, -160); },
  /** Sala del Tiempo: la casa de la entrada, blanca, con cúpula y columnas, perdida en el blanco infinito. */
  d_building(P, R, cx, cz) { const g = new THREE.Group(), x = cx, z = cz - R * 3.2; g.position.set(x, 0, z); this.S.scene.add(g); const w = this.std('#ffffff', { rough: 0.6 }), sh = this.std('#e6e8ee', { rough: 0.6 });
    this.mesh(new THREE.BoxGeometry(900, 60, 700), sh, 0, 30, 0, g); this.mesh(new THREE.BoxGeometry(800, 380, 600), w, 0, 250, 0, g); this.mesh(new THREE.SphereGeometry(340, 32, 16, 0, 6.2832, 0, Math.PI / 2), w, 0, 440, 0, g);
    for (const sx of [-260, 260]) { this.mesh(new THREE.CylinderGeometry(50, 50, 420, 16), w, sx, 270, 330, g); this.mesh(new THREE.ConeGeometry(70, 110, 16).rotateX(Math.PI), sh, sx, 120, 330, g); this.mesh(new THREE.ConeGeometry(70, 110, 16), sh, sx, 420, 330, g); }
    this.mesh(new THREE.BoxGeometry(160, 230, 8), this.std('#c8ccd6'), 0, 175, 302, g); },
  /** Órbita: la Tierra enorme abajo (con nubes y atmósfera) y la Luna a lo lejos. */
  d_earth(P, R, cx, cz) {
    const S = 1024, nz = this.noise(S, 6, 6, 41), cl = this.noise(S, 10, 5, 77), c = this.canvasFrom(S, nz, (v, x, y) => { const lat = Math.abs(y / S - 0.5) * 2, q = cl[y * S + x], ice = lat > 0.86;
      let col = v > 0.54 ? (v > 0.66 ? [150, 128, 90] : [78, 140, 64]) : [24, 72 + v * 80, 160 + v * 60]; if (ice) col = [235, 240, 248]; const k = Math.max(0, (q - 0.52) * 3.2); return col.map(u => u + (255 - u) * Math.min(1, k)); });
    const earth = this.mesh(new THREE.SphereGeometry(16000, 64, 48), this.std('#ffffff', { map: this.tex(c, 1, 1), rough: 0.8, nofog: true }), cx + 9000, -12500, cz - 38000, null, { cast: false, recv: false });
    const atm = new THREE.Mesh(new THREE.SphereGeometry(16800, 64, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(vec3(0.35,0.65,1.0) * f * 1.6, f); }' }));
    atm.position.copy(earth.position); this.S.scene.add(atm); this.S.anim.push(t => { earth.rotation.y = t * 0.004; });
    this.mesh(new THREE.SphereGeometry(2200, 32, 24), this.std('#c8c4bc', { map: this.rockTex(4, 2), bump: this.rockTex(4, 2), bs: 3, nofog: true }), cx - 30000, 9000, cz - 40000, null, { cast: false, recv: false });
  },
  /** Infierno: picos rojos que salen de un mar de nubes amarillas. */
  d_spikes(P, R, cx, cz) { const m = this.std('#7a2a1e', { map: this.rockTex(3, 6), bump: this.rockTex(3, 6), bs: 6, flat: true });
    for (let i = 0; i < 40; i++) { const a = this.rnd() * 6.2832, r = 4000 + this.rnd() * 14000, h = 1800 + this.rnd() * 4000, w = 200 + this.rnd() * 500; this.mesh(this.rough(new THREE.ConeGeometry(w, h, 6, 4), 0.25, i), m, cx + Math.cos(a) * r, h / 2 - (P.below === 'land' ? 60 : 2200), cz + Math.sin(a) * r, null, { cast: false, recv: false }); } },
  d_cloudsea(P, R, cx, cz) { const nz = this.noise(512, 6, 5, 9), c = this.canvasFrom(512, nz, v => { const k = 0.7 + v * 0.45; return [242 * k, 220 * k, 140 * k]; }), t = this.tex(c, 30, 30);
    const m = this.mesh(new THREE.PlaneGeometry(100000, 100000).rotateX(-Math.PI / 2), this.std('#ffffff', { map: t, rough: 1, em: '#806020', ei: 0.35 }), cx, -1800, cz, null, { cast: false, recv: false }); this.S.anim.push(tt => { t.offset.set(tt * 0.002, tt * 0.001); }); },

  /* ---------- MÁS DETALLE (todo fuera de la zona de combate) ---------- */
  /** Torneo del Poder: cristales de energía flotando alrededor del borde, girando y latiendo. */
  d_crystals(P, R, cx, cz) { const L = [];
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832 + 0.1, r = R * (1.12 + (i % 3) * 0.08), c = i % 2 ? '#b88cff' : '#7ac8ff', m = this.mesh(new THREE.OctahedronGeometry(26 + (i % 4) * 8, 0), this.std(c, { em: c, ei: 1.3, rough: 0.25, metal: 0.2 }), cx + Math.cos(a) * r, 40, cz + Math.sin(a) * r, null, { cast: false });
      m.scale.y = 1.8; L.push([m, i]); }
    this.S.anim.push(t => { for (const [m, i] of L) { m.position.y = 60 + Math.sin(t * 0.9 + i) * 26; m.rotation.y = t * 0.6 + i; m.material.emissiveIntensity = 1.0 + 0.5 * Math.sin(t * 2.2 + i); } }); },
  /** Haces de luz verticales a lo lejos (aditivos, sin niebla). */
  d_rays(P, R, cx, cz) { const c = document.createElement('canvas'); c.width = 32; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 32, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(220,200,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 256);
    const vg = g.createLinearGradient(0, 0, 0, 256); vg.addColorStop(0, 'rgba(0,0,0,1)'); vg.addColorStop(0.2, 'rgba(0,0,0,0)'); vg.addColorStop(0.8, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = vg; g.fillRect(0, 0, 32, 256);
    const t = this.tex(c), L = []; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + 0.4, r = R * (7 + this.rnd() * 6), m = new THREE.Mesh(new THREE.PlaneGeometry(260 + this.rnd() * 300, 9000), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.35, side: THREE.DoubleSide, color: i % 2 ? 0xc8a8ff : 0x9cd0ff }));
      m.position.set(cx + Math.cos(a) * r, 1500, cz + Math.sin(a) * r); m.lookAt(cx, 1500, cz); this.S.scene.add(m); L.push([m, i]); }
    this.S.anim.push(tt => { for (const [m, i] of L) m.material.opacity = 0.18 + 0.17 * Math.sin(tt * 0.5 + i * 1.7); }); },
  /** Agujas de roca altísimas a media distancia (páramo de Dragon Ball). */
  d_spires(P, R, cx, cz) { const m = this.std(this.css(P.ground, 0.85), { map: this.rockTex(2, 8), bump: this.rockTex(2, 8), bs: 7, flat: true }), top = this.std(this.css(P.ground, 1.05), { flat: true });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832 + this.rnd() * 0.3, r = R * (3.2 + this.rnd() * 4), h = 1400 + this.rnd() * 2600, w = 120 + this.rnd() * 220, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      const geo = this.rough(new THREE.CylinderGeometry(w * 0.55, w, h, 8, 6), 0.22, i + 40); this.mesh(geo, m, x, h / 2 - P.TH, z, null, { recv: false }); this.mesh(this.rough(new THREE.CylinderGeometry(w * 0.9, w * 0.55, h * 0.06, 8), 0.3, i), top, x, h - P.TH, z, null, { recv: false }); } },
  /** Cascotes y piedras sueltas por el suelo alrededor del ring. */
  d_rubble(P, R, cx, cz) { const m = this.std(this.css(P.ground || P.side, 0.8), { map: this.rockTex(1, 1), flat: true }), m2 = this.std(this.css(P.stone, 0.75), { flat: true });
    for (let i = 0; i < 90; i++) { const a = this.rnd() * 6.2832, r = R * (1.12 + this.rnd() * 1.6), s = 8 + this.rnd() * 26, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      const o = this.mesh(i % 3 ? this.rough(new THREE.IcosahedronGeometry(s, 0), 0.4, i) : new THREE.BoxGeometry(s * 2.2, s * 0.8, s * 1.4), i % 3 ? m : m2, x, -P.TH + s * 0.4, z); o.rotation.set(this.rnd(), this.rnd() * 6, this.rnd() * 0.5); } },
  /** Cráteres de combates anteriores en el suelo de alrededor. */
  d_craterField(P, R, cx, cz) { const m = this.std(this.css(P.ground, 0.62), { rough: 1, flat: true }), rim = this.std(this.css(P.ground, 1.1), { rough: 1, flat: true });
    for (let i = 0; i < 14; i++) { const a = this.rnd() * 6.2832, r = R * (1.6 + this.rnd() * 3), w = 90 + this.rnd() * 220, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      this.mesh(new THREE.CircleGeometry(w, 20).rotateX(-Math.PI / 2), m, x, -P.TH + 1.5, z, null, { cast: false }); this.mesh(this.rough(new THREE.TorusGeometry(w, w * 0.16, 5, 20), 0.35, i).rotateX(Math.PI / 2), rim, x, -P.TH + 3, z, null, { cast: false }); } },
  /** Árboles secos y retorcidos (páramo). */
  d_deadtrees(P, R, cx, cz) { const m = this.std('#6a5040', { rough: 1, flat: true });
    for (let i = 0; i < 12; i++) { const a = this.rnd() * 6.2832, r = R * (1.4 + this.rnd() * 2.5), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, h = 160 + this.rnd() * 160, g = new THREE.Group(); g.position.set(x, -P.TH, z); this.S.scene.add(g);
      const cur = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3((this.rnd() - 0.5) * 40, h * 0.5, (this.rnd() - 0.5) * 40), new THREE.Vector3((this.rnd() - 0.5) * 70, h, (this.rnd() - 0.5) * 70)]); this.mesh(new THREE.TubeGeometry(cur, 6, 9, 5), m, 0, 0, 0, g);
      for (let k = 0; k < 4; k++) { const p0 = cur.getPoint(0.5 + k * 0.15), b = new THREE.CatmullRomCurve3([p0, p0.clone().add(new THREE.Vector3((this.rnd() - 0.5) * 120, 40 + this.rnd() * 50, (this.rnd() - 0.5) * 120))]); this.mesh(new THREE.TubeGeometry(b, 3, 4, 4), m, 0, 0, 0, g); }
      this.occ(g, x, z, 60); } },
  /** Namek: casas namekianas (cúpulas blancas con ventanas redondas) en islotes del lago. */
  d_nhouses(P, R, cx, cz) { const w = this.std('#f2f4ea', { rough: 0.6 }), win = this.std('#2a3a44', { rough: 0.4 }), isl = this.std('#6a9a5a', { rough: 1, flat: true });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 + 0.5, r = R * (2.4 + this.rnd() * 2.2), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, -P.TH - 6, z); g.lookAt(cx, -P.TH, cz); this.S.scene.add(g);
      this.mesh(this.rough(new THREE.CylinderGeometry(260, 320, 50, 12), 0.15, i), isl, 0, 12, 0, g);
      for (let k = 0; k < 1 + (i % 3); k++) { const s = 0.7 + this.rnd() * 0.5, ox = (k - 1) * 170, d = this.mesh(new THREE.SphereGeometry(110 * s, 18, 12, 0, 6.2832, 0, Math.PI / 1.8), w, ox, 30, 0, g); d.scale.y = 1.25;
        for (let q = 0; q < 3; q++) this.mesh(new THREE.CircleGeometry(16 * s, 12), win, ox + Math.cos(q * 1.2 - 1.2) * 92 * s, 80 * s + 30, Math.sin(q * 1.2 - 1.2) * 0 + 98 * s, g, { cast: false }); } } },
  /** Rocas que asoman del agua. */
  d_waterRocks(P, R, cx, cz) { const m = this.std(this.A.theme === 'namek' ? '#5a8a80' : '#8a7a6a', { map: this.rockTex(1, 1), flat: true });
    for (let i = 0; i < 26; i++) { const a = this.rnd() * 6.2832, r = R * (1.35 + this.rnd() * 3), s = 30 + this.rnd() * 90, o = this.mesh(this.rough(new THREE.IcosahedronGeometry(s, 1), 0.4, i + 9), m, cx + Math.cos(a) * r, -P.TH - s * 0.35, cz + Math.sin(a) * r); o.scale.y = 0.7; } },
  /** Matas de hierba alrededor del borde. */
  d_tufts(P, R, cx, cz) { const col = this.A.theme === 'namek' ? ['#7cd06a', '#5fb050'] : ['#6ab84e', '#8ad06a'], mats = col.map(c => this.std(c, { rough: 1, side: THREE.DoubleSide })), y0 = this.A.theme === 'budokai' ? -P.TH : -P.TH + (P.below === 'water' ? P.TH : 0);
    for (let i = 0; i < 70; i++) { const a = this.rnd() * 6.2832, r = this.A.theme === 'budokai' ? R * (1.15 + this.rnd() * 1.4) : R * (0.96 + this.rnd() * 0.035), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = new THREE.Group(); g.position.set(x, y0, z); this.S.scene.add(g);
      for (let k = 0; k < 5; k++) { const b = this.mesh(new THREE.ConeGeometry(5, 30 + this.rnd() * 30, 3), mats[k % 2], (this.rnd() - 0.5) * 24, 16, (this.rnd() - 0.5) * 24, g, { cast: false }); b.rotation.set((this.rnd() - 0.5) * 0.6, 0, (this.rnd() - 0.5) * 0.6); } } },
  /** Gaviotas que cruzan el cielo (Isla Kame). */
  d_gulls(P, R, cx, cz) { const m = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: true }), L = [];
    for (let i = 0; i < 9; i++) { const g = new THREE.Group(); this.S.scene.add(g); const wl = this.mesh(new THREE.PlaneGeometry(60, 14), m, -30, 0, 0, g, { cast: false }), wr = this.mesh(new THREE.PlaneGeometry(60, 14), m, 30, 0, 0, g, { cast: false }); L.push([g, wl, wr, i, R * (2 + this.rnd() * 3), 900 + this.rnd() * 900]); }
    this.S.anim.push(t => { for (const [g, wl, wr, i, r, h] of L) { const a = t * 0.05 + i * 0.7; g.position.set(cx + Math.cos(a) * r, h + Math.sin(t + i) * 40, cz + Math.sin(a) * r); g.rotation.y = -a; const f = Math.sin(t * 7 + i) * 0.5; wl.rotation.z = f; wr.rotation.z = -f; } }); },
  /** Una barca de remos meciéndose cerca de la orilla. */
  d_boat(P, R, cx, cz) { const g = new THREE.Group(), a = 0.9, r = R * 1.7; g.position.set(cx + Math.cos(a) * r, -P.TH + 4, cz + Math.sin(a) * r); this.S.scene.add(g); const wood = this.std('#9a6a3a', { rough: 0.9 });
    this.mesh(new THREE.BoxGeometry(220, 34, 80), wood, 0, 0, 0, g); this.mesh(new THREE.BoxGeometry(200, 8, 64), this.std('#7a4a2a'), 0, 18, 0, g); this.mesh(new THREE.CylinderGeometry(4, 4, 200, 6).rotateZ(1.1), wood, 30, 30, 50, g);
    this.S.anim.push(t => { g.rotation.z = Math.sin(t * 1.3) * 0.06; g.position.y = -P.TH + 4 + Math.sin(t * 1.1) * 4; }); },
  /** Sala del Tiempo: columnas gigantes perdidas en la blancura y la escalera de la entrada. */
  d_tpillars(P, R, cx, cz) { const m = this.std('#ffffff', { rough: 0.5 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + 0.3, r = R * (3.5 + (i % 2) * 2.5); this.mesh(new THREE.CylinderGeometry(90, 110, 3000, 16), m, cx + Math.cos(a) * r, 1500, cz + Math.sin(a) * r, null, { recv: false }); }
    for (let k = 0; k < 6; k++) this.mesh(new THREE.BoxGeometry(400 - k * 30, 20, 60), this.std('#eef0f4'), cx, 10 + k * 20, cz - R * 3.2 + 360 + 60 * (6 - k), null); },
  /** Polvo luminoso suspendido en el aire. */
  d_motes(P, R, cx, cz) { const N = 160, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = this.rnd() * 6.2832, r = this.rnd() * R * 3; pos[i * 3] = cx + Math.cos(a) * r; pos[i * 3 + 1] = 40 + this.rnd() * 900; pos[i * 3 + 2] = cz + Math.sin(a) * r; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xc8d8ff, size: 10, transparent: true, opacity: 0.7, depthWrite: false })); this.S.scene.add(pts);
    this.S.anim.push(t => { pts.rotation.y = t * 0.01; pts.position.y = Math.sin(t * 0.3) * 30; }); },
  /** Órbita: cinturón de asteroides girando lejos. */
  d_belt(P, R, cx, cz) { const m = this.std('#7a6e64', { map: this.rockTex(1, 1), flat: true }), g = new THREE.Group(); g.position.set(cx, -600, cz); this.S.scene.add(g);
    for (let i = 0; i < 70; i++) { const a = this.rnd() * 6.2832, r = R * (6 + this.rnd() * 3), s = 40 + this.rnd() * 160, o = this.mesh(this.rough(new THREE.IcosahedronGeometry(s, 0), 0.4, i), m, Math.cos(a) * r, (this.rnd() - 0.5) * 500, Math.sin(a) * r, g, { cast: false, recv: false }); o.rotation.set(this.rnd() * 3, this.rnd() * 3, 0); }
    this.S.anim.push(t => { g.rotation.y = t * 0.01; }); },
  /** Un satélite artificial con paneles solares cruzando despacio. */
  d_satellite(P, R, cx, cz) { const g = new THREE.Group(); this.S.scene.add(g); const body = this.std('#d8d8e0', { metal: 0.6, rough: 0.35 }), pan = this.std('#2a4a9a', { metal: 0.4, rough: 0.3, em: '#101830', ei: 0.4 });
    this.mesh(new THREE.CylinderGeometry(60, 60, 200, 12).rotateZ(Math.PI / 2), body, 0, 0, 0, g); for (const sx of [-260, 260]) this.mesh(new THREE.BoxGeometry(300, 4, 120), pan, sx, 0, 0, g);
    this.S.anim.push(t => { const a = t * 0.02; g.position.set(cx + Math.cos(a) * R * 5, 1800, cz - R * 4 + Math.sin(a) * R * 2); g.rotation.y = t * 0.15; }); },
  /** Infierno: ríos y charcas de lava brillante sobre el mar de nubes y grietas incandescentes en las rocas. */
  d_lava(P, R, cx, cz) { const nz = this.noise(256, 6, 4, 55), c = this.canvasFrom(256, nz, v => { const k = Math.pow(v, 1.6); return [255, 90 + k * 160, 20 + k * 60]; }), t = this.tex(c, 3, 3), m = this.std('#ffffff', { map: t, em: '#ff5a10', ei: 1.4, rough: 0.6, emissiveMap: null }); m.emissiveMap = t;
    for (let i = 0; i < 10; i++) { const a = this.rnd() * 6.2832, r = R * (2 + this.rnd() * 4), w = 300 + this.rnd() * 600, o = this.mesh(this.rough(new THREE.CircleGeometry(w, 18), 0.25, i).rotateX(-Math.PI / 2), m, cx + Math.cos(a) * r, P.below === 'land' ? 1.5 : -1790, cz + Math.sin(a) * r, null, { cast: false, recv: false }); o.scale.z = 0.5 + this.rnd(); }   // (a ras de suelo: ríos de lava en el terreno)
    this._lavaM = m;
    this.S.anim.push(tt => { t.offset.set(tt * 0.01, tt * 0.006); m.emissiveIntensity = 1.2 + 0.35 * Math.sin(tt * 1.7); }); },
  /** La gran puerta del Infierno, a lo lejos. */
  d_hgate(P, R, cx, cz) { const g = new THREE.Group(), a = -Math.PI / 2 + 0.6, D = R * 6; { const gy = P.below === 'land' ? 0 : -800; g.position.set(cx + Math.cos(a) * D, gy, cz + Math.sin(a) * D); g.lookAt(cx, gy, cz); } this.S.scene.add(g); const st = this.std('#5a1a14', { map: this.rockTex(2, 4), flat: true }), gl = this.std('#ffb040', { em: '#ff7a10', ei: 1.2 });
    for (const sx of [-700, 700]) this.mesh(new THREE.BoxGeometry(260, 2600, 260), st, sx, 1300, 0, g); this.mesh(new THREE.BoxGeometry(1900, 260, 300), st, 0, 2700, 0, g); this.mesh(new THREE.BoxGeometry(1150, 2200, 40), this.std('#2a0806', { em: '#3a0a04', ei: 0.6 }), 0, 1100, 0, g);
    this.mesh(new THREE.TorusGeometry(260, 30, 8, 24), gl, 0, 1500, 30, g, { cast: false }); },
  /** Torneo de Artes Marciales: mástiles con banderas que ondean. */
  d_flags(P, R, cx, cz) { const pole = this.std('#e8e2d0', { rough: 0.6 }), cols = ['#e8261c', '#2f6fd8', '#ffd23c', '#2fb85a'], L = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + 0.39, r = R * 1.5, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; this.mesh(new THREE.CylinderGeometry(6, 8, 520, 8), pole, x, -P.TH + 260, z);
      const geo = new THREE.PlaneGeometry(180, 110, 12, 4), f = this.mesh(geo, this.std(cols[i % 4], { rough: 0.8, side: THREE.DoubleSide }), x + 90, -P.TH + 450, z, null, { cast: false }); f.rotation.y = this.rnd() * 6; L.push([geo, geo.attributes.position.array.slice(), i]); }
    this.S.anim.push(t => { for (const [geo, base, i] of L) { const p = geo.attributes.position.array; for (let k = 0; k < p.length; k += 3) { const u = (base[k] + 90) / 180; p[k + 2] = Math.sin(t * 4 + base[k] * 0.05 + i) * 18 * u; } geo.attributes.position.needsUpdate = true; } }); },
  /** Farolillos de papel colgando alrededor del ring (brillan un poco). */
  d_lanterns(P, R, cx, cz) { const m = this.std('#ff6a3a', { em: '#ff7a3a', ei: 0.8, rough: 0.6 }), L = [];
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832, r = R * 1.25, o = this.mesh(new THREE.SphereGeometry(26, 12, 8), m, cx + Math.cos(a) * r, -P.TH + 300, cz + Math.sin(a) * r, null, { cast: false }); o.scale.y = 1.3; L.push([o, i]); }
    this.S.anim.push(t => { for (const [o, i] of L) o.position.y = -P.TH + 300 + Math.sin(t * 1.2 + i) * 6; }); },
  /** Torneo de Artes Marciales: gradas escalonadas con asientos a los cuatro lados (sin público) */
  d_grandstands(P, R, cx, cz) {
    const conc = this.std('#d8d2c4', { map: this.rockTex(8, 1), rough: 0.9 }), seatC = ['#d84a3a', '#3a7ad8', '#e8c040'], wall = this.std('#c8baa0', { map: this.rockTex(10, 2), rough: 0.9 }), roof = this.std('#b8382a', { rough: 0.6 });
    for (let s = 0; s < 4; s++) { const a = s * Math.PI / 2 + Math.PI / 4, D = R * 2.6, L = R * 2.4, g = new THREE.Group(); g.position.set(cx + Math.cos(a) * D, -P.TH, cz + Math.sin(a) * D); g.lookAt(cx, -P.TH, cz); this.S.scene.add(g);
      for (let k = 0; k < 7; k++) { const y = 40 + k * 55, z = -k * 85; this.mesh(new THREE.BoxGeometry(L, 55, 90), conc, 0, y - 27, z, g, { cast: k > 4 });
        const seat = this.std(seatC[k % 3], { rough: 0.6 }), nS = 24; for (let i = 0; i < nS; i++) { const x = -L / 2 + 40 + i * (L - 80) / (nS - 1); this.mesh(new THREE.BoxGeometry(L / nS * 0.6, 16, 30), seat, x, y + 8, z + 18, g, { cast: false }); this.mesh(new THREE.BoxGeometry(L / nS * 0.6, 30, 6), seat, x, y + 22, z - 2, g, { cast: false }); } }
      this.mesh(new THREE.BoxGeometry(L + 40, 460, 30), wall, 0, 230, -640, g); this.mesh(new THREE.BoxGeometry(L + 120, 24, 420), roof, 0, 470, -470, g);
      for (const sx of [-L / 2 - 20, L / 2 + 20]) this.mesh(new THREE.BoxGeometry(40, 470, 640), wall, sx, 235, -320, g); }
  },
  /** El templo detrás de las gradas: base de piedra, columnas rojas y tres tejados de alero ancho. */
  d_temple(P, R, cx, cz) { const g = new THREE.Group(), a = -Math.PI / 2, D = R * 5.2; g.position.set(cx + Math.cos(a) * D, -P.TH, cz + Math.sin(a) * D); g.lookAt(cx, -P.TH, cz); this.S.scene.add(g);
    const stone = this.std('#d8d0be', { map: this.rockTex(6, 2) }), red = this.std('#c8382a', { rough: 0.6 }), roof = this.std('#2f6a5a', { rough: 0.5 }), wallW = this.std('#f2ead8', { rough: 0.8 });
    this.mesh(new THREE.BoxGeometry(2000, 160, 1400), stone, 0, 80, 0, g);
    for (let k = 0; k < 3; k++) { const w = 1500 - k * 380, y = 160 + k * 420, h = 330; this.mesh(new THREE.BoxGeometry(w * 0.78, h, w * 0.56), wallW, 0, y + h / 2, 0, g);
      for (let i = 0; i < 6; i++) this.mesh(new THREE.CylinderGeometry(22, 22, h, 10), red, -w * 0.36 + i * w * 0.72 / 5, y + h / 2, w * 0.3, g);
      this.mesh(new THREE.ConeGeometry(w * 0.78, 200, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.75), roof, 0, y + h + 90, 0, g); }
    this.mesh(new THREE.SphereGeometry(40, 12, 8), this.std('#efc65a', { metal: 0.6, rough: 0.3 }), 0, 160 + 2 * 420 + 330 + 230, 0, g); },
};
