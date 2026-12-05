/* Disparos de Ki en sprite de «Z Legends 3» (Geneildo Santos), del fangame de javier132006: set 'zkb' (assets/sprites/zkb).
   a = primer fotograma, n = fotogramas, fps, h = alto visible del disparo (px de hoja) para escalarlo al tamaño de su orbe. */
DB.ZKB = {"yel": {"a": 1, "n": 2, "fps": 12, "h": 32}, "yel2": {"a": 3, "n": 2, "fps": 12, "h": 25}, "blue": {"a": 5, "n": 2, "fps": 12, "h": 32}, "dotB": {"a": 7, "n": 1, "fps": 12, "h": 17}, "dotW": {"a": 8, "n": 1, "fps": 12, "h": 17}, "wrath": {"a": 9, "n": 1, "fps": 12, "h": 29}, "lime": {"a": 10, "n": 1, "fps": 12, "h": 29}, "frz": {"a": 11, "n": 2, "fps": 15, "h": 11}, "hakai": {"a": 13, "n": 6, "fps": 15, "h": 60}, "jan": {"a": 19, "n": 2, "fps": 12, "h": 32}, "blitz": {"a": 21, "n": 2, "fps": 12, "h": 54}, "riot": {"a": 23, "n": 2, "fps": 17, "h": 26}, "pink": {"a": 25, "n": 1, "fps": 12, "h": 29}, "green": {"a": 26, "n": 1, "fps": 12, "h": 29}, "red": {"a": 27, "n": 2, "fps": 12, "h": 32}, "gp": {"a": 29, "n": 2, "fps": 15, "h": 32}, "gp1": {"a": 31, "n": 2, "fps": 15, "h": 29}, "zam": {"a": 33, "n": 3, "fps": 5, "h": 9}, "kien": {"a": 36, "n": 3, "fps": 17, "h": 26}};
/* Qué disparo usa cada técnica: primero por técnica (los que son ESE disparo en el original), si no por la familia de color de su Ki. */
DB.ZKB_SKILL = { hakai: 'hakai', ggBlueBlast: 'gp1', ggStardust: 'dotW', spiritCannon: 'riot', spiritCannonS: 'riot', deathBeam: 'frz', cellDeath: 'yel2', a17Blast: 'blitz',
  brolyMeteor: 'lime', brolyBlastL: 'lime', eraserCannonL: 'green', saturdayCrush: 'jan', roseSphere: 'pink', ueBlast: 'wrath', hitBlast: 'dotW' };
DB.ZKB_HUE = { y: 'yel', o: 'yel', b: 'blue', w: 'blue', p: 'pink', r: 'red', g: 'green', v: 'wrath' };
DB.zkbPick = function (sk, f) {
  if (!DB.ZKB || !DB.Assets.frame('zkb', 1)) return null; if (DB.ZKB_SKILL[sk.id]) return DB.ZKB_SKILL[sk.id];
  const st = DB.KiFx ? DB.KiFx.orbStyle(sk) : { kind: 'orb' }; if (st.kind === 'disc' || st.kind === 'dragon') return null;   // discos y dragones: tienen su propio dibujo
  if (st.kind === 'hakai') return 'hakai'; const h = DB.Effects.prototype.hue(DB.KiFx.colorFor(sk, f));
  if (st.kind === 'needle') return h === 'p' || h === 'v' ? 'frz' : 'yel2';
  return DB.ZKB_HUE[h] || 'yel';
};
/** ¿La forma de este luchador es de Z Legends 3? Entonces sus técnicas se dibujan siempre con efectos del mismo estilo (nunca con piezas de sus hojas antiguas). */
DB.isZL3 = function (f) { return !!(f && f.form && DB.ZL3_ANIMS && DB.ZL3_ANIMS[f.form.spriteSet]); };
