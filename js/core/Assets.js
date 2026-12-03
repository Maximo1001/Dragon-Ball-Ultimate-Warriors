/* Carga de sprites desde assets/sprites/<set>/<NNN>.png usando el manifiesto generado. Los errores NO se ocultan. */
DB.Assets = {
  frames: {}, errors: [], _warned: new Set(), _sil: {},
  pad: n => String(n).padStart(3, '0'),
  load(manifest, onProgress) {
    const jobs = []; let done = 0;
    for (const set in manifest) for (const num in manifest[set]) jobs.push([set, num, manifest[set][num]]);
    return Promise.all(jobs.map(([set, num, m]) => new Promise(res => {
      const img = new Image(), path = `assets/sprites/${set}/${num}.png`, emb = DB.EMBEDDED && DB.EMBEDDED[`${set}/${num}`];   // EMBEDDED solo existe en la versión de vista previa
      img.onload = () => { this.frames[`${set}/${num}`] = { img, w: m.w, h: m.h, ax: m.ax, ay: m.ay, tx: m.tx, ty: m.ty, s: m.s }; step(); };
      img.onerror = () => { this.errors.push(path); console.error('[Assets] No se pudo cargar', path); step(); };
      img.src = emb || path;
      function step() { done++; if (onProgress) onProgress(done, jobs.length); res(); }
    })));
  },
  /** Devuelve {img,w,h,ax,ay} o null (y avisa una sola vez) si el fotograma no existe. */
  frame(set, num) {
    const f = this.frames[`${set}/${this.pad(num)}`];
    if (!f && !this._warned.has(`${set}/${num}`)) { this._warned.add(`${set}/${num}`); console.error(`[Assets] Fotograma inexistente: ${set}/${this.pad(num)}`); }
    return f || null;
  },
  /** Silueta blanca (cacheada) para el destello de impacto. */
  silhouette(set, num) {
    const k = `${set}/${this.pad(num)}`; if (this._sil[k]) return this._sil[k];
    const f = this.frame(set, num); if (!f) return null;
    const c = document.createElement('canvas'); c.width = f.img.width; c.height = f.img.height;
    const g = c.getContext('2d'); g.drawImage(f.img, 0, 0); g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return (this._sil[k] = c);
  }
};
