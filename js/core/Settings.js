/* Ajustes del jugador (se guardan en localStorage si el navegador lo permite; si no, solo duran la sesión). */
DB.Settings = {
  KEY: 'dbuw_settings_v1',
  volume: 0.5, music: 0.5, rushBest: 0, daily: {}, muted: false, shake: true, difficulty: 1, showHints: true, showBoxes: false, touchMode: 0, loadouts: {}, finalForms: {}, vs: { size: 1, stage: 'tp', time: 99 }, story: {}, tour: { wins: 0, best: {} }, anime: true, prog: null, p2keys: null,   // vs: formato del 1 VS 1 (1, 2 o 3 por equipo), escenario y tiempo por asalto · finalForms: última transformación elegida por personaje (Goku: 'ui' o 'ue')
    // touchMode: 0 auto · 1 siempre · 2 nunca   // difficulty: 0 fácil · 1 normal · 2 difícil
  load() { try { const o = JSON.parse(localStorage.getItem(this.KEY) || '{}'); for (const k in o) if (k in this && typeof this[k] !== 'function') this[k] = o[k]; } catch (e) { /* sin almacenamiento: se usan los valores por defecto */ } this.apply(); },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify({ volume: this.volume, music: this.music, rushBest: this.rushBest, daily: this.daily, muted: this.muted, shake: this.shake, difficulty: this.difficulty, showHints: this.showHints, showBoxes: this.showBoxes, touchMode: this.touchMode, loadouts: this.loadouts, finalForms: this.finalForms, story: this.story, tour: this.tour, vs: this.vs, surv: this.surv, chal: this.chal, anime: this.anime, prog: this.prog, p2keys: this.p2keys })); } catch (e) { /* ignorado */ } },
  apply() { DB.Audio.setVolume(this.volume); DB.Audio.setMuted(this.muted); DB.Config.DEBUG_BOXES = this.showBoxes; },
  enemyDamage() { return [0.7, 1, 1.4][this.difficulty]; },
  difficultyName() { return ['FÁCIL', 'NORMAL', 'DIFÍCIL'][this.difficulty]; }
};
