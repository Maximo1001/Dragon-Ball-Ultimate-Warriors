/* MÚSICA DE LOS MENÚS: un <audio> que va sonando las canciones de DB.MUSIC (assets/music/) enteras y en orden aleatorio, sin repetir
   hasta agotar la lista. Suena en todos los menús y se pausa en los combates, los diálogos de historia y las escenas del anime
   (y retoma por donde iba). N, o tocar el cartel ♪ de la esquina, pasa a otra canción al azar. Volumen propio en CONFIGURACIÓN. */
DB.Music = {
  el: null, cur: -1, bag: [], on: false, want: false, chipT: 0, failed: 0,
  QUIET: { playing: 1, paused: 1, dialogue: 1, shenron: 1, stagecard: 1, stageclear: 1, loading: 1 },   // aquí no suena
  ok() { return typeof document !== 'undefined' && document.createElement && DB.MUSIC && DB.MUSIC.length && !(navigator.webdriver && !window.__musicTest); },
  vol() { const S = DB.Settings; return S.muted ? 0 : Math.max(0, Math.min(1, (S.music ?? 0.5))); },
  pick() { const n = DB.MUSIC.length; if (!this.bag.length) { this.bag = [...Array(n).keys()].filter(i => i !== this.cur || n === 1); for (let i = this.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); },
  /** Siguiente canción al azar (al acabar la anterior o al pulsar N / el cartel). */
  next() { if (!this.ok()) return; if (!this.el) { this.el = new Audio(); this.el.preload = 'auto'; this.el.addEventListener('ended', () => this.next()); this.el.addEventListener('error', () => { if (++this.failed < 4) this.next(); }); this.el.addEventListener('playing', () => { this.failed = 0; }); }
    this.cur = this.pick(); this.el.src = 'assets/music/' + DB.MUSIC[this.cur][0] + '.mp3'; this.el.volume = this.vol(); this.chipT = 4; if (this.want) this.el.play().catch(() => {}); },
  /** Cada actualización: suena o calla según la escena; el primer gesto del usuario la arranca (los navegadores no dejan antes). */
  update(g, dt) { if (!this.ok()) return; const want = !this.QUIET[g.state] && !(DB.Cinema && DB.Cinema.active) && DB.Settings.music !== 0;
    if (this.chipT > 0) this.chipT -= dt;
    if (want && !this.el) { if (DB.Audio && DB.Audio.ctx) { this.want = true; this.next(); } return; }   // espera al primer gesto (cuando el audio del juego ya está desbloqueado)
    if (!this.el) return; this.el.volume = this.vol();
    if (want !== this.want) { this.want = want; if (want) { this.el.play().catch(() => {}); this.chipT = 3; } else this.el.pause(); }
    if (want && (DB.Input.isKeyPressed('KeyN') || (DB.Input.mouse.clicked && this.hit(DB.Input.mouse)))) { this.next(); DB.Audio.play('block'); }
  },
  rect() { const big = this.chipT > 0; return { x: 8, y: DB.Config.VIEW_H - 32, w: big ? 300 : 30, h: 24 }; },   // al cambiar se ve el título; luego solo queda el botón ♪
  hit(m) { const r = this.rect(), x = m.x + DB.Config.OX; return x >= r.x && x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h; },
  /** Cartel de la canción (esquina inferior izquierda): se ve entero unos segundos al cambiar y luego queda discreto; tocarlo cambia la canción. */
  draw(ctx, g) { if (!this.el || !this.want || this.cur < 0) return; const [, title, art] = DB.MUSIC[this.cur], r = this.rect(), big = this.chipT > 0, k = big ? Math.min(1, this.chipT * 2) : 0.75;
    ctx.save(); ctx.translate(-DB.Config.OX, 0); ctx.globalAlpha = big ? Math.max(0.75, k) : k; ctx.fillStyle = 'rgba(11,11,16,0.82)'; ctx.beginPath(); ctx.moveTo(r.x + 6, r.y); ctx.lineTo(r.x + r.w, r.y); ctx.lineTo(r.x + r.w - 6, r.y + r.h); ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd23c'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.font = `bold 12px ${DB.UI.BODY}`; ctx.textAlign = 'left'; ctx.fillStyle = '#ffd23c'; ctx.fillText('♪', r.x + 11, r.y + 16);
    if (big) { let s = `${title} · ${art}`; const full = s; ctx.fillStyle = '#fff'; while (ctx.measureText(s).width > r.w - 74 && s.length > 4) s = s.slice(0, -2); if (s !== full) s += '…'; ctx.fillText(s, r.x + 26, r.y + 16);
      ctx.textAlign = 'right'; ctx.fillStyle = '#ffd23c'; ctx.fillText('⟳ N', r.x + r.w - 12, r.y + 16); }
    ctx.restore(); }
};
