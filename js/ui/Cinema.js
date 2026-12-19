/* CINEMÁTICAS DEL ANIME (Historia Z): escenas reales del anime y las películas (assets/video/*.mp4) que se ven antes, durante o
   después de ciertos capítulos. Se ponen encima del canvas con un <video>; mientras suenan el juego se queda quieto.
   Se saltan manteniendo Enter / Esc (1 s) o con el botón SALTAR. Si el vídeo no carga, se avisa y se sigue. */
DB.Cinema = {
  active: false,
  pre: {},   // vídeos ya pedidos (precarga al empezar un capítulo, para que la escena salga al instante)
  REMOTE: 'https://maximo1001.github.io/Dragon-Ball-Ultimate-Warriors/assets/video/',   // copia pública de las escenas: se usa si la local no carga (juego abierto desde un archivo suelto, visor que no sirve el vídeo...)
  src(name, i) { return (i ? this.REMOTE : 'assets/video/') + name + '.mp4'; },
  /** Precarga: crea el <video> oculto y empieza a descargarlo; play() reutiliza ese mismo elemento. */
  blobs: {},
  /** Precarga: descarga el vídeo entero como Blob (así se ve aunque el servidor no permita pedirlo a trozos, p. ej. en iPhone) y deja un <video> listo. */
  preload(names) { if (typeof document === 'undefined' || !document.createElement || DB.Settings.anime === false) return;
    for (const n of names) { if (!n || this.pre[n]) continue; const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); this.pre[n] = v; this.fetchBlob(n).then(u => { if (u && !v.src) { v.src = u; try { v.load(); } catch (e) { /* ignorado */ } } }); } },
  /** Descarga la escena (local y, si no, la copia pública) y devuelve una URL de Blob, o null. */
  fetchBlob(n) { if (this.blobs[n]) return this.blobs[n]; if (typeof fetch === 'undefined') return Promise.resolve(null);
    const get = u => fetch(u).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => b.size > 10000 ? URL.createObjectURL(b.type ? b : new Blob([b], { type: 'video/mp4' })) : Promise.reject('vacío'));
    return (this.blobs[n] = get(this.src(n, 0)).catch(() => get(this.src(n, 1))).catch(() => { delete this.blobs[n]; return null; })); },
  play(name, next) {
    if (typeof document === 'undefined' || !document.createElement || DB.Settings.anime === false || (typeof navigator !== 'undefined' && navigator.webdriver && !window.__cineTest)) { if (next) next(); return; }
    let ended = false, timer = null;
    const done = () => { if (ended) return; ended = true; clearInterval(timer); try { v.pause(); } catch (e) { /* ignorado */ } box.style.opacity = '0';
      setTimeout(() => { box.remove(); this.active = false; this.box = this.el = null; DB.Input.endFrame && DB.Input.endFrame(); if (next) next(); }, 280); };
    this.active = true; this.done = done; this.hold = 0; this.t0 = 0; try { DB.Progress.P.seen['v_' + name] = 1; DB.Settings.save(); } catch (e) { /* sin progreso */ }
    const box = this.box = document.createElement('div'), v = this.el = (this.pre[name] && !this.pre[name].error ? this.pre[name] : document.createElement('video')), tip = document.createElement('div'), load = document.createElement('div'), bar = this.bar = document.createElement('div');
    delete this.pre[name];
    box.style.cssText = 'position:fixed;inset:0;background:#000;z-index:50;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .28s';
    v.style.cssText = 'max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain;background:#000';
    const F = '"Saira Condensed",Impact,sans-serif';
    tip.style.cssText = `position:absolute;right:18px;bottom:14px;font:bold 15px ${F};color:#ffd23c;letter-spacing:1px;text-shadow:0 0 4px #000,0 0 8px #000;opacity:.85;cursor:pointer;padding:6px 10px;border:2px solid rgba(255,210,60,.6);border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden`;
    tip.innerHTML = 'MANTÉN ENTER o ESC · CLIC AQUÍ PARA SALTAR'; bar.style.cssText = 'position:absolute;left:0;bottom:0;height:3px;width:0;background:#ffd23c'; tip.appendChild(bar);
    load.style.cssText = `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:bold 22px ${F};color:#fff;letter-spacing:2px;text-shadow:0 0 8px #000`;
    load.textContent = 'CARGANDO ESCENA…';
    let si = 0; if (!v.src || v.error) v.src = this.src(name, 0); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.muted = false; v.volume = Math.max(0, Math.min(1, DB.Settings.muted ? 0 : (DB.Settings.volume ?? 0.5) * 1.4));
    // si no carga: un aviso breve y se sigue (nunca una pantalla negra que se corta sin decir nada)
    const fail = () => { if (ended) return; si++; waited = 0; load.textContent = 'CARGANDO ESCENA…'; load.style.display = '';
      if (si === 1) { this.fetchBlob(name).then(u => { if (ended) return; if (u) { v.src = u; try { v.load(); } catch (e) { /* ignorado */ } go(); } else fail(); }); return; }   // 2.º intento: el vídeo entero descargado como Blob
      if (si === 2) { v.src = this.src(name, 1); try { v.load(); } catch (e) { /* ignorado */ } go(); return; }   // 3.º: la copia pública
      load.textContent = 'NO SE HA PODIDO CARGAR LA ESCENA'; setTimeout(done, 1600); };
    v.onended = done; v.onerror = fail; v.onplaying = () => { load.style.display = 'none'; }; v.onwaiting = () => { if (v.currentTime > 0.2) { load.textContent = 'CARGANDO…'; load.style.display = ''; } };
    tip.addEventListener('click', e => { e.stopPropagation(); done(); });
    box.appendChild(v); box.appendChild(load); box.appendChild(tip); document.body.appendChild(box); requestAnimationFrame(() => { box.style.opacity = '1'; });
    let waited = 0;
    // SONIDO: si el navegador no deja reproducir con sonido sin un gesto, sale en silencio un instante con un aviso grande; la primera tecla o toque lo activa
    const snd = document.createElement('div'); snd.style.cssText = `position:absolute;left:50%;bottom:64px;transform:translateX(-50%);display:none;cursor:pointer;font:bold 20px ${F};color:#111;background:#ffd23c;padding:10px 22px;border-radius:999px;box-shadow:0 0 0 3px #000,0 0 24px rgba(255,210,60,.7);letter-spacing:1px`;
    snd.textContent = '🔊 PULSA UNA TECLA O TOCA AQUÍ PARA OÍR LA ESCENA'; box.appendChild(snd);
    const unmute = () => { if (!v.muted) return; v.muted = false; v.volume = Math.max(0.3, v.volume); const p = v.play(); if (p && p.catch) p.catch(() => {}); snd.style.display = 'none'; };
    box.addEventListener('pointerdown', unmute); const kd = e => { if (this.el === v) unmute(); }; window.addEventListener('keydown', kd, true); const off = () => window.removeEventListener('keydown', kd, true); v.addEventListener('ended', off); setTimeout(() => { if (ended) off(); }, 400000);
    const go = () => { const p = v.play(); if (p && p.catch) p.catch(e => { if (ended) return; if (e && e.name === 'NotAllowedError') { v.muted = true; snd.style.display = ''; v.play().catch(fail); } }); };
    go(); timer = setInterval(() => { waited += 1; if (ended) return clearInterval(timer); if (v.currentTime > 0) { clearInterval(timer); return; } if (v.paused && v.readyState >= 2) go(); if (waited >= 12) fail(); }, 1000);   // 20 s sin empezar = no hay escena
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
  /** Llamado desde el bucle. Para saltar hay que MANTENER Enter / Espacio / Esc / el botón A del mando (1 s) o pulsar el botón SALTAR:
      así no se corta sin querer al seguir machacando el botón de ataque o al pasar los diálogos. Las viñetas sí se pasan con una pulsación. */
  update(dt) { this.t0 += dt; const I = DB.Input;
    if (!this.el) { if (this.t0 > 0.6 && (I.wasPressed('confirm') || I.wasPressed('back'))) this.done(); return; }
    const held = this.t0 > 0.8 && (['Enter', 'Space', 'Escape', 'NumpadEnter'].some(c => I.isKeyDown(c)) || I.padDown('confirm') || I.padDown('back')); this.hold = held ? this.hold + dt : Math.max(0, this.hold - dt * 2);
    if (this.bar) this.bar.style.width = Math.min(100, this.hold * 100) + '%'; if (this.hold >= 1) this.done(); }
};
