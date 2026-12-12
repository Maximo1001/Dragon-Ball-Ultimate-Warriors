/* CINEMÁTICAS DEL ANIME (Historia Z): escenas reales del anime y las películas (assets/video/*.mp4) que se ven antes, durante o
   después de ciertos capítulos. Se ponen encima del canvas con un <video>; mientras suenan el juego se queda quieto.
   Se saltan con Enter, Esc, Espacio, clic o toque. Si el vídeo no carga (sin archivo, sin red), se salta solo. */
DB.Cinema = {
  active: false,
  play(name, next) {
    const done = () => { if (!this.active) return; this.active = false; try { this.el.pause(); } catch (e) { /* ignorado */ } this.box.remove(); this.box = this.el = null; DB.Input.endFrame && DB.Input.endFrame(); if (next) next(); };
    if (typeof document === 'undefined' || !document.createElement || DB.Settings.anime === false || (typeof navigator !== 'undefined' && navigator.webdriver && !window.__cineTest)) { if (next) next(); return; }
    this.active = true; this.done = done; try { DB.Progress.P.seen['v_' + name] = 1; DB.Settings.save(); } catch (e) { /* sin progreso */ }
    const box = this.box = document.createElement('div'), v = this.el = document.createElement('video'), tip = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;background:#000;z-index:50;display:flex;align-items:center;justify-content:center;cursor:pointer';
    v.style.cssText = 'max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;background:#000';
    tip.style.cssText = 'position:absolute;right:18px;bottom:14px;font:bold 15px "Saira Condensed",Impact,sans-serif;color:#ffd23c;letter-spacing:1px;text-shadow:0 0 4px #000,0 0 8px #000;opacity:.85';
    tip.textContent = 'SALTAR ▶  (ENTER · ESC · CLIC)';
    v.src = 'assets/video/' + name + '.mp4'; v.playsInline = true; v.preload = 'auto'; v.volume = Math.max(0, Math.min(1, DB.Settings.muted ? 0 : (DB.Settings.volume ?? 0.5) * 1.4));
    v.addEventListener('ended', done); v.addEventListener('error', done); box.addEventListener('click', done); box.addEventListener('touchend', e => { e.preventDefault(); done(); });
    box.appendChild(v); box.appendChild(tip); document.body.appendChild(box);
    const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(done); });
    this.t0 = 0;
  },
  /** Viñeta del manga a pantalla completa (unos segundos, con un leve zoom); también se salta. */
  panel(name, next) {
    const src = DB.MANGA_PANELS && DB.MANGA_PANELS[name];
    if (!src || typeof document === 'undefined' || !document.createElement || (typeof navigator !== 'undefined' && navigator.webdriver && !window.__cineTest)) { if (next) next(); return; }
    this.active = true; this.t0 = 0; let timer = null; try { DB.Progress.P.seen['p_' + name] = 1; DB.Settings.save(); } catch (e) { /* sin progreso */ }
    const box = this.box = document.createElement('div'), im = document.createElement('img');
    const done = this.done = () => { if (!this.active) return; this.active = false; clearTimeout(timer); box.remove(); this.box = this.el = null; if (next) next(); };
    box.style.cssText = 'position:fixed;inset:0;background:#fbf6e8;z-index:50;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;opacity:0;transition:opacity .35s';
    im.src = src; im.style.cssText = 'height:96%;max-width:96%;object-fit:contain;box-shadow:0 0 0 6px #0b0b10,0 0 40px rgba(0,0,0,.6);transform:scale(1.12);transition:transform 4s ease-out';
    box.appendChild(im); box.addEventListener('click', done); document.body.appendChild(box);
    requestAnimationFrame(() => { box.style.opacity = '1'; im.style.transform = 'scale(1)'; });
    timer = setTimeout(done, 3800); DB.Audio && DB.Audio.play && DB.Audio.play('transformBoom');
  },
  /** Varias cosas seguidas: [['vid', nombre], ['panel', nombre]] → next. */
  seq(list, next) { const L = list.filter(x => x && x[1]); const step = i => { if (i >= L.length) { if (next) next(); return; } const [k, n] = L[i]; (k === 'vid' ? this.play : this.panel).call(this, n, () => step(i + 1)); }; step(0); },
  /** Llamado desde el bucle: teclas para saltar (con un pequeño margen para no saltarla con la misma pulsación que la abrió). */
  update(dt) { this.t0 += dt; const I = DB.Input; if (this.t0 > 0.4 && (I.isKeyPressed('Enter') || I.isKeyPressed('Escape') || I.isKeyPressed('Space') || I.wasPressed('confirm') || I.wasPressed('back') || I.p2.wasPressed('attack'))) this.done(); }
};
