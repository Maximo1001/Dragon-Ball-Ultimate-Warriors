/* VOCES de los personajes (clips de «Z Legends 3», del fangame de javier132006): presentación (_intro), definitiva (_ult) y transformación (_tf).
   Se decodifican con Web Audio y pasan por el volumen general del juego. DB.VOICE_IDS (js/data/quotes.js) dice qué clip usa cada personaje / forma. */
DB.Voice = {
  FILES: new Set(['a17_intro','a17_ult','a18_intro','a18_ult','baby_intro','baby_ult','bardock_intro','bardock_tf','bardock_ult','bardockssj_ult','beerus_intro','beerus_ult','black_ult','brolydbs_ult','brolyz_intro','brolyz_ult','cell_intro','cell_ult','freezer_intro','freezer_ult','ginyu_intro','ginyu_ult','gogetablue_intro','gogetablue_ult','gogetassj4_intro','gogetassj4_ult','gohanbeast_ult','gohanssj2_intro','gohanssj2_ult','goku_intro','goku_tf','goku_ult','gokublue_intro','gokublue_ult','gokussj_tf','gokussj_ult','gokuui_intro','gokuui_ult','hit_intro','hit_ult','janemba_ult','jiren_intro','jiren_ult','kefla_intro','kefla_ult','kidbuu_ult','miraigohan_intro','miraigohan_ult','miraitrunks_intro','miraitrunks_ult','moro_ult','nappa_intro','nappa_ult','piccolo_ult','tien_ult','vegeta_intro','vegeta_ult','vegetaego_intro','vegetaego_ult','vegetassj_intro','vegetassj_ult','vegettoblue_intro','vegettoblue_ult','zamasu_intro','zamasu_ult']),
  buf: {}, want: null, on: true,
  id(f) { const V = DB.VOICE_IDS || {}; return V[f.character.id + '.' + f.formId] || V[f.character.id]; },
  name(f, kind) { const id = this.id(f); if (!id) return null; const n = id + '_' + kind; if (this.FILES.has(n)) return n; const b = (DB.VOICE_IDS || {})[f.character.id] + '_' + kind; return this.FILES.has(b) ? b : null; },
  load(n) { if (this.buf[n] !== undefined) return this.buf[n]; const A = DB.Audio; if (!A.ctx) return null; this.buf[n] = null;
    const src = (DB.EMBEDDED_SND && DB.EMBEDDED_SND[n]) || ('assets/voice/' + n + '.m4a');
    fetch(src).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => A.ctx.decodeAudioData(b)).then(d => { this.buf[n] = d; if (this.want && this.want.n === n && performance.now() - this.want.t < 700) this.start(d); }).catch(() => { this.buf[n] = false; });
    return null; },
  preload(f) { for (const k of ['intro', 'ult', 'tf']) { const n = this.name(f, k); if (n) this.load(n); } },
  start(d) { const A = DB.Audio; if (!A.ctx || A.muted || !A.master) return; const s = A.ctx.createBufferSource(), g = A.ctx.createGain(); g.gain.value = 1.6; s.buffer = d; s.connect(g); g.connect(A.master); s.start(); if (this.src) try { this.src.stop(); } catch (e) { } this.src = s; },
  play(f, kind) { if (!this.on || !f || !f.character) return; const n = this.name(f, kind); if (!n) return; const d = this.load(n); if (d) this.start(d); else this.want = { n, t: performance.now() }; },
};
