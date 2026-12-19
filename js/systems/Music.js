/* MÚSICA DE LOS MENÚS: un <audio> que va sonando las canciones de DB.MUSIC (assets/music/) enteras y en orden aleatorio, sin repetir
   hasta agotar la lista. Suena en todos los menús y se pausa en los combates, los diálogos de historia y las escenas del anime
   (y retoma por donde iba). N, o tocar el cartel ♪ de la esquina, pasa a otra canción al azar. Volumen propio en CONFIGURACIÓN. */
DB.Music = {
  el: null, cur: -1, bag: [], on: false, want: false, chipT: 0, failed: 0, user: [], bad: {},
  /** Lista que suena: las canciones de assets/music (si están) y las que el jugador ha cargado desde su equipo (guardadas en su navegador). */
  list() { return [...(DB.MUSIC || []).filter(t => !this.bad[t[0]]).map(t => ({ src: 'assets/music/' + t[0] + '.mp3', title: t[1], art: t[2], key: t[0] })), ...this.user]; },
  /** CARGAR CANCIONES: el jugador elige archivos de audio de su equipo; se guardan en su navegador (IndexedDB) y entran en la lista. */
  db(fn) { try { const r = indexedDB.open('dbuw_music', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { autoIncrement: true }); r.onsuccess = () => fn(r.result); r.onerror = () => fn(null); } catch (e) { fn(null); } },
  loadUser() { if (this._lu || typeof indexedDB === 'undefined') return; this._lu = true; this.db(d => { if (!d) return; const q = d.transaction('songs').objectStore('songs').getAll(); q.onsuccess = () => { this.user = (q.result || []).map(r => this.entry(r.name, r.blob)); }; }); },
  entry(name, blob) { const base = name.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' '), m = base.split(/\s+[-–]\s+/); return { src: URL.createObjectURL(blob), title: (m[1] || m[0]).trim(), art: m[1] ? m[0].trim() : '', key: 'u:' + name }; },
  pickFiles() { if (typeof document === 'undefined') return; const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'audio/*'; inp.multiple = true;
    inp.onchange = () => this.addFiles([...(inp.files || [])]); inp.style.display = 'none'; document.body.appendChild(inp); inp.click(); setTimeout(() => inp.remove(), 60000); },
  /** Añade canciones (File/Blob con nombre): se guardan en el navegador y suenan ya. Las repetidas (mismo nombre) no se duplican. */
  addFiles(fs) { fs = fs.filter(f => f && /audio|mpeg|mp3|ogg|wav|m4a|aac|flac/i.test((f.type || '') + f.name) && !this.user.some(u => u.key === 'u:' + f.name)); if (!fs.length) return;
    this.db(d => { if (d) { try { const tx = d.transaction('songs', 'readwrite'); for (const f of fs) tx.objectStore('songs').add({ name: f.name, blob: f }); } catch (e) { /* sin espacio: suenan igual en esta sesión */ } }
      for (const f of fs) this.user.push(this.entry(f.name, f)); this.bag = []; this.failed = 0; this.chipT = 4; if (!this.el || !this.song) { this.want = true; this.next(); } }); },
  clearUser() { this.db(d => { if (d) d.transaction('songs', 'readwrite').objectStore('songs').clear(); }); this.user = []; this.bag = []; if (this.el && this.cur >= 0) this.next(); },
  QUIET: { playing: 1, paused: 1, dialogue: 1, shenron: 1, stagecard: 1, stageclear: 1, loading: 1 },   // aquí no suena
  ok() { return typeof document !== 'undefined' && document.createElement && !(navigator.webdriver && !window.__musicTest); },
  vol() { const S = DB.Settings; return S.muted ? 0 : Math.max(0, Math.min(1, (S.music ?? 0.5))) * 0.55; },   // por debajo de los efectos: acompaña sin tapar
  pick() { const n = this.list().length; if (!this.bag.length) { this.bag = [...Array(n).keys()].filter(i => i !== this.cur || n === 1); for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); },
  /** Siguiente canción al azar (al acabar la anterior o al pulsar N / el cartel). */
  next() { if (!this.ok()) return; this.loadUser(); if (!this.el) { this.el = new Audio(); this.el.preload = 'auto'; this.el.addEventListener('ended', () => this.next()); this.el.addEventListener('playing', () => { this.failed = 0; });
      this.el.addEventListener('error', () => { const t = this.song; if (t && !t.key.startsWith('u:')) this.bad[t.key] = 1; this.bag = []; if (++this.failed < 30 && this.list().length) this.next(); else { this.cur = -1; this.song = null; } }); }   // si una canción no está (p. ej. en la versión pública), se quita de la lista
    const L = this.list(); if (!L.length) { this.cur = -1; this.song = null; return; } this.cur = this.pick() % L.length; this.song = L[this.cur]; this.el.src = this.song.src; this.el.volume = this.vol(); this.chipT = 4; if (this.want) this.el.play().catch(() => {}); },
  /** Cada actualización: suena o calla según la escena; el primer gesto del usuario la arranca (los navegadores no dejan antes). */
  update(g, dt) { if (!this.ok()) return; const want = !this.QUIET[g.state] && !(g.state === 'results' && DB.Scenes.results && DB.Scenes.results.rep != null) && !(DB.Cinema && DB.Cinema.active) && DB.Settings.music !== 0;
    if (this.chipT > 0) this.chipT -= dt;
    if (want && !this.el) { if (DB.Audio && DB.Audio.ctx) { this.want = true; this.next(); } return; }
    if (want && this.el && !this.song && this.user.length) this.next();   // espera al primer gesto (cuando el audio del juego ya está desbloqueado)
    if (!this.el) return; this.el.volume = this.vol(); if (want && this.song && this.el.paused && !this._retry && this.el.readyState >= 2 && !this.el.ended) { this._retry = true; this.el.play().then(() => { this._retry = false; }).catch(() => { setTimeout(() => { this._retry = false; }, 1500); }); }   // si el navegador lo frenó, se reintenta
    if (want !== this.want) { this.want = want; if (want) { this.el.play().catch(() => {}); this.chipT = 3; } else this.el.pause(); }
    if (want && DB.Input.isKeyPressed('KeyM')) this.pickFiles();   // M: cargar canciones desde el equipo
    if (want && (DB.Input.isKeyPressed('KeyN') || (DB.Input.mouse.clicked && this.hit(DB.Input.mouse)))) { if (this.song) { this.next(); DB.Audio.play('block'); } else this.pickFiles(); }
  },
  rect() { const big = this.chipT > 0 || !this.song; return { x: 8, y: DB.Config.VIEW_H - 32, w: big ? 300 : 30, h: 24 }; },   // al cambiar se ve el título; luego solo queda el botón ♪
  hit(m) { const r = this.rect(), x = m.x + DB.Config.OX; return x >= r.x && x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h; },
  /** Cartel de la canción (esquina inferior izquierda): se ve entero unos segundos al cambiar y luego queda discreto; tocarlo cambia la canción. */
  draw(ctx, g) { if (!this.el || !this.want) return;
    if (!this.song) { const r = { x: 8, y: DB.Config.VIEW_H - 32, w: 300, h: 24 }; ctx.save(); ctx.translate(-DB.Config.OX, 0); ctx.globalAlpha = 0.8; ctx.fillStyle = 'rgba(11,11,16,0.82)'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 1.5; ctx.strokeRect(r.x, r.y, r.w, r.h);   // sin canciones: cómo cargarlas
      ctx.font = `bold 12px ${DB.UI.BODY}`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23c'; ctx.fillText('♪ SIN MÚSICA · M o toca aquí para cargar canciones', r.x + 10, r.y + 16); ctx.restore(); return; } const { title, art } = this.song, r = this.rect(), big = this.chipT > 0, k = big ? Math.min(1, this.chipT * 2) : 0.75;
    ctx.save(); ctx.translate(-DB.Config.OX, 0); ctx.globalAlpha = big ? Math.max(0.75, k) : k; ctx.fillStyle = 'rgba(11,11,16,0.82)'; ctx.beginPath(); ctx.moveTo(r.x + 6, r.y); ctx.lineTo(r.x + r.w, r.y); ctx.lineTo(r.x + r.w - 6, r.y + r.h); ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.font = `bold 12px ${DB.UI.BODY}`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23c'; ctx.fillText('♪', r.x + 11, r.y + 16);
    if (big) { let s = art ? `${title} · ${art}` : title; const full = s; ctx.fillStyle = '#fff'; while (ctx.measureText(s).width > r.w - 74 && s.length > 4) s = s.slice(0, -2); if (s !== full) s += '…'; ctx.fillText(s, r.x + 26, r.y + 16);
      ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23c'; ctx.fillText('⟳ N', r.x + r.w - 12, r.y + 16); }
    ctx.restore(); }
};
