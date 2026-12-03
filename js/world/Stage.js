/* Escenario: fondo por capas con parallax + suelo con profundidad. Datos en DB.Stages. */
DB.Stage = class {
  constructor(data) { this.data = data; this.length = data.bg ? DB.Config.VIEW_W : data.length;   // mapas con imagen = una sola pantalla
    this.pending = data.encounters.map(e => Object.assign({ triggered: false, done: false }, e)); }
  // Ruido determinista (sin Math.random) para que el fondo sea estable entre fotogramas
  static n(i, seed) { const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); }
  /** Carga perezosa de imágenes de fondo (assets/backgrounds). Devuelve la imagen si ya está lista. */
  static img(path) {
    const c = DB.Stage._c || (DB.Stage._c = {}); if (!path) return null;
    if (!c[path]) { const im = new Image(); c[path] = { im, ok: false, err: false }; im.onload = () => { c[path].ok = true; }; im.onerror = () => { c[path].err = true; console.error('[Stage] no se pudo cargar', path); }; im.src = (DB.EMBEDDED_BG && DB.EMBEDDED_BG[path]) || path; }   // EMBEDDED_BG: fondos incrustados en la versión de una sola página (tools/build_single.py)
    return c[path].ok ? c[path].im : null;
  }
  /** Dibuja una franja de imagen en mosaico horizontal ESPEJADO (sin costuras) con desplazamiento off. src = [sy, sh] en px de la imagen. */
  tile(ctx, im, sy, sh, dy, dh, off) {
    const W = DB.Config.VIEW_W, k = dh / sh, tw = Math.round(im.width * k); if (tw < 8) return;
    const first = Math.floor(off / tw);
    for (let i = first; i <= first + Math.ceil(W / tw) + 1; i++) {
      const x = Math.round(i * tw - off);
      if (i & 1) { ctx.save(); ctx.translate(x + tw, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, sy, im.width, sh, 0, dy, tw, dh); ctx.restore(); }
      else ctx.drawImage(im, 0, sy, im.width, sh, x, dy, tw, dh);
    }
  }
  /** Fondo de imagen ESTÁTICO: cada mapa es una sola pantalla (la imagen ya incluye el suelo), así que no se desplaza ni se repite. */
  drawImageBg(ctx, camX) {
    const C = DB.Config, b = this.data.bg, im = DB.Stage.img(b.img); if (!im) return false;
    // Rectángulo de diseño (960x540) y ampliación uniforme para pantallas panorámicas, anclada en el centro del suelo (y=450) para que la zona de combate no se mueva
    const s = C.VIEW_W / C.UI_W, f = b.fit || { k: 1, ox: 0, oy: 0 }, x0 = f.ox, y0 = f.oy, w0 = C.UI_W * f.k, h0 = C.VIEW_H * f.k, AY = 450;
    if (b.fit) { ctx.fillStyle = b.fit.fill; ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H); }   // fit: amplía y desplaza el mapa para que su suelo caiga en la zona de combate
    ctx.drawImage(im, 0, 0, im.width, im.height, x0 * s, AY + (y0 - AY) * s, w0 * s, h0 * s);
    const g = ctx.createLinearGradient(0, C.HORIZON + 20, 0, C.VIEW_H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.22)'); ctx.fillStyle = g; ctx.fillRect(0, C.HORIZON + 20, C.VIEW_W, C.VIEW_H - C.HORIZON - 20);   // viñeta de profundidad
    return true;
  }
  draw(ctx, camX) {
    const C = DB.Config, d = this.data, W = C.VIEW_W, H = C.VIEW_H;
    if (d.bg && this.drawImageBg(ctx, camX)) return;   // si la imagen aún no está lista se usa el fondo de código como respaldo
    const sky = ctx.createLinearGradient(0, 0, 0, C.HORIZON + 40);
    sky.addColorStop(0, d.sky[0]); sky.addColorStop(0.6, d.sky[1]); sky.addColorStop(1, d.sky[2]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, C.HORIZON + 40);
    for (const L of d.layers) this.drawLayer(ctx, L, camX);
    const g = ctx.createLinearGradient(0, C.HORIZON + 20, 0, H);
    g.addColorStop(0, d.ground[0]); g.addColorStop(1, d.ground[1]);
    ctx.fillStyle = g; ctx.fillRect(0, C.HORIZON + 20, W, H - C.HORIZON - 20);
    // Líneas de profundidad del suelo (refuerzan la sensación de plano inclinado)
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    for (let i = 0; i < 9; i++) { const y = C.HORIZON + 30 + i * i * 2.6 + i * 6; ctx.fillRect(0, Math.round(y), W, 2 + (i >> 1)); }
    // Piedras de primer plano con parallax 1:1 (marcan el desplazamiento)
    ctx.fillStyle = 'rgba(60,35,20,0.35)';
    const step = 170, first = Math.floor(camX / step);
    for (let i = first; i < first + W / step + 2; i++) {
      const x = i * step + Stage_n(i, 1) * 90 - camX, y = C.HORIZON + 60 + Stage_n(i, 2) * (H - C.HORIZON - 90);
      ctx.fillRect(Math.round(x), Math.round(y), 18 + Stage_n(i, 3) * 26, 6 + Stage_n(i, 4) * 6);
    }
  }
  drawLayer(ctx, L, camX) {
    const W = DB.Config.VIEW_W, off = camX * L.parallax, seg = 120;
    ctx.fillStyle = L.color; ctx.beginPath(); ctx.moveTo(0, L.base + 30);
    const first = Math.floor(off / seg);
    for (let i = first; i <= first + W / seg + 2; i++) {
      const x = i * seg - off, h = Stage_n(i, L.seed) * (L.amp || 40);
      if (L.type === 'mesas') { ctx.lineTo(x, L.base - h * 0.5); ctx.lineTo(x + seg * 0.8, L.base - h * 0.5); ctx.lineTo(x + seg * 0.9, L.base + 30); }
      else { ctx.lineTo(x, L.base - h); ctx.lineTo(x + seg / 2, L.base - h * 0.4 - Stage_n(i + 50, L.seed) * 20); }
    }
    ctx.lineTo(W + seg * 2, L.base + 30); ctx.closePath(); ctx.fill();
  }
};
function Stage_n(i, s) { return DB.Stage.n(i, s); }
