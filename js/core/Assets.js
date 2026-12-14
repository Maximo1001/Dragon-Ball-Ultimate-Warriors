/* Carga de sprites desde assets/sprites/<set>/<NNN>.png usando el manifiesto generado. Los errores NO se ocultan. */
DB.Assets = {
  frames: {}, errors: [], _warned: new Set(), _sil: {},
  pad: n => String(n).padStart(3, '0'),
  /** Carga los sprites. Con atlas (DB.ATLAS, versión publicada) se descargan ~100 hojas en lugar de miles de imágenes sueltas:
      cada fotograma guarda la hoja y su recorte (ox, oy). Cada imagen se reintenta 2 veces antes de contar como error. */
  load(manifest, onProgress) {
    const img = (src, ok, bad, tries) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { if ((tries || 0) < 2) setTimeout(() => img(src, ok, bad, (tries || 0) + 1), 400 * ((tries || 0) + 1)); else bad(); }; im.src = src; };
    const put = (set, num, m, im, ox, oy, rw, rh) => { this.frames[`${set}/${num}`] = { img: im, ox: ox || 0, oy: oy || 0, iw: ox != null ? (rw || m.w) : im.width, ih: oy != null ? (rh || m.h) : im.height,   // rw/rh: tamaño real en la hoja (sprites guardados a más resolución)
      w: m.w, h: m.h, ax: m.ax, ay: m.ay, tx: m.tx, ty: m.ty, s: m.s }; };
    if (DB.ATLAS) {
      const pages = []; for (const set in DB.ATLAS) DB.ATLAS[set].forEach(pg => pages.push([set, pg])); let done = 0;
      return Promise.all(pages.map(([set, pg]) => new Promise(res => { const step = () => { done++; if (onProgress) onProgress(done, pages.length); res(); };
        img(pg.src, im => { for (const num in pg.f) { const r = pg.f[num], m = manifest[set] && manifest[set][num]; if (m) put(set, num, m, im, r[0], r[1], r[2], r[3]); } step(); }, () => { this.errors.push(pg.src.slice(0, 60)); console.error('[Assets] No se pudo cargar la hoja', set); step(); }); })));
    }
    const jobs = []; let done = 0;
    for (const set in manifest) for (const num in manifest[set]) jobs.push([set, num, manifest[set][num]]);
    return Promise.all(jobs.map(([set, num, m]) => new Promise(res => {
      const path = `assets/sprites/${set}/${num}.png`, emb = DB.EMBEDDED && DB.EMBEDDED[`${set}/${num}`];
      img(emb || path, im => { put(set, num, m, im); step(); }, () => { this.errors.push(path); console.error('[Assets] No se pudo cargar', path); step(); });
      function step() { done++; if (onProgress) onProgress(done, jobs.length); res(); }
    })));
  },
  /** Dibuja un fotograma completo (respeta el recorte del atlas). */
  draw(ctx, f, dx, dy, dw, dh) {
    if (f.iw > f.w * 1.5) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(f.img, f.ox || 0, f.oy || 0, f.iw, f.ih, dx, dy, dw, dh); ctx.imageSmoothingEnabled = sm; return; }   // sprite guardado a más resolución: se reduce suavizado (nítido, sin dientes)
    ctx.drawImage(f.img, f.ox || 0, f.oy || 0, f.iw || f.w, f.ih || f.h, dx, dy, dw, dh); },
  /** Dibuja una parte (sx, sy, sw, sh en píxeles del fotograma). */
  drawPart(ctx, f, sx, sy, sw, sh, dx, dy, dw, dh) { ctx.drawImage(f.img, (f.ox || 0) + sx, (f.oy || 0) + sy, sw, sh, dx, dy, dw, dh); },
  /** Devuelve {img,w,h,ax,ay} o null (y avisa una sola vez) si el fotograma no existe. */
  frame(set, num) {
    const f = this.frames[`${set}/${this.pad(num)}`];
    if (!f && !this._warned.has(`${set}/${num}`)) { this._warned.add(`${set}/${num}`); console.error(`[Assets] Fotograma inexistente: ${set}/${this.pad(num)}`); }
    return f || null;
  },
  /** Silueta blanca (cacheada) para el destello de impacto. */
  /** Silueta en tinta (para el contorno inferior de los pies). */
  ink(set, num) {
    const k = `${set}/${this.pad(num)}`; this._ink = this._ink || {}; if (this._ink[k]) return this._ink[k];
    const f = this.frame(set, num); if (!f) return null;
    const c = document.createElement('canvas'); c.width = f.iw || f.w; c.height = f.ih || f.h;
    const g = c.getContext('2d'); this.draw(g, f, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#0b0b10'; g.fillRect(0, 0, c.width, c.height); return (this._ink[k] = c);
  },
  silhouette(set, num) {
    const k = `${set}/${this.pad(num)}`; if (this._sil[k]) return this._sil[k];
    const f = this.frame(set, num); if (!f) return null;
    const c = document.createElement('canvas'); c.width = f.iw || f.w; c.height = f.ih || f.h;
    const g = c.getContext('2d'); this.draw(g, f, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return (this._sil[k] = c);
  }
};
