/* Sistema de audio CENTRALIZADO. Aún no hay archivos de sonido en la biblioteca: los efectos se SINTETIZAN con WebAudio (provisional).
   Cuando existan recursos reales, solo cambia el cuerpo de cada efecto por la reproducción del archivo. Volumen y silencio configurables (tecla M). */
DB.Audio = {
  ctx: null, master: null, volume: 0.45, muted: false,
  init() {
    if (this.ctx || typeof window.AudioContext === 'undefined' && typeof window.webkitAudioContext === 'undefined') return;
    try { const AC = window.AudioContext || window.webkitAudioContext; this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = this.volume; this.master.connect(this.ctx.destination); }
    catch (e) { console.error('[Audio] No se pudo iniciar WebAudio', e); }
  },
  toggleMute() { this.setMuted(!this.muted); DB.Settings.muted = this.muted; DB.Settings.save(); return this.muted; },
  setMuted(m) { this.muted = !!m; if (this.master) this.master.gain.value = this.muted ? 0 : this.volume; },
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); if (this.master && !this.muted) this.master.gain.value = this.volume; },
  tone(f, dur, type, vol, slide, delay) {
    const c = this.ctx, t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, delay) {
    const c = this.ctx, t = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq || 3000;
    g.gain.value = vol || 0.3; s.connect(f); f.connect(g); g.connect(this.master); s.start(t);
  },
  play(name) { if (!this.ctx || this.muted) return; const f = this.sfx[name]; if (f) f.call(this); },
  sfx: {
    swing()  { this.noise(0.08, 0.12, 5000); },
    hit()    { this.noise(0.09, 0.4, 2500); this.tone(160, 0.08, 'square', 0.2, -90); },
    heavy()  { this.noise(0.18, 0.55, 1500); this.tone(90, 0.2, 'sawtooth', 0.3, -60); },
    block()  { this.tone(500, 0.05, 'square', 0.12, -200); this.noise(0.04, 0.15, 6000); },
    jump()   { this.tone(260, 0.12, 'sine', 0.12, 200); },
    blast()  { this.tone(700, 0.2, 'sawtooth', 0.14, -450); },
    charge() { this.tone(180, 0.3, 'sine', 0.1, 260); },
    kameCharge() { this.tone(120, 0.9, 'sine', 0.16, 420); this.tone(240, 0.9, 'triangle', 0.08, 500); },
    kameFire()   { this.noise(1.0, 0.35, 1800); this.tone(150, 1.0, 'sawtooth', 0.22, 80); },
    genkiCharge(){ this.tone(100, 2.0, 'sine', 0.2, 500); },
    explosion()  { this.noise(0.45, 0.5, 900); this.tone(70, 0.4, 'sawtooth', 0.3, -40); },
    bigBoom()    { this.noise(1.0, 0.7, 700); this.tone(55, 0.9, 'sawtooth', 0.4, -30); },
    transformStart() { this.tone(90, 1.4, 'sawtooth', 0.15, 300); },
    transformBoom()  { this.noise(0.6, 0.5, 2500); this.tone(220, 0.6, 'square', 0.25, 400); },
    levelUp() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'square', 0.13, 0, i * 0.09)); }
  }
};
