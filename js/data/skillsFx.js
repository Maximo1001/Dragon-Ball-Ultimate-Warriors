/* Efectos en sprite de Z Legends 3 dentro de las técnicas (eventos { t, zfx, at, ox, oy, sc, byForm } de la línea de tiempo; Fighter.skillZfx).
   Goku Black: estelas de su hoja de energía en cada tajo (morada en Base/SSJ, rosa-roja en Rosé) y la Guadaña Divina con sus clones de Z Legends 3. */
(function () {
  const K = DB.Skills, add = (id, ev) => { const s = K[id]; if (s) s.timeline = s.timeline.concat(ev).sort((a, b) => a.t - b.t); };
  const R = { rose: 'bkSlashR', rui: 'bkSlashR' };
  add('scytheSlash', [{ t: 0.185, zfx: 'bkSlashP', byForm: R, ox: 70, oy: 85, sc: 1.4 }, { t: 0.325, zfx: 'bkSlashP', byForm: R, ox: 90, oy: 60, sc: 1.5 }]);
  add('scytheSpin', [{ t: 0.085, zfx: 'bkSlashP', byForm: R, ox: 60, oy: 100, sc: 1.3 }, { t: 0.205, zfx: 'bkSlashP', byForm: R, ox: -60, oy: 90, sc: 1.3 }, { t: 0.325, zfx: 'bkSlashP', byForm: R, ox: 90, oy: 70, sc: 1.4 }]);
  add('roseScythe', [{ t: 0.205, zfx: 'bkSlashR', ox: 70, oy: 85, sc: 1.5 }, { t: 0.405, zfx: 'bkSlashR', ox: 95, oy: 60, sc: 1.5 }, { t: 0.625, zfx: 'bkSlashR', ox: 120, oy: 70, sc: 1.7 }]);
  add('roseThrust', [{ t: 0.145, zfx: 'bkSlashR', ox: 80, oy: 75, sc: 1.4 }, { t: 0.425, zfx: 'bkSlashR', ox: 110, oy: 65, sc: 1.6 }]);
  if (K.roseDivine) K.roseDivine = Object.assign({}, K.roseDivine, {
    desc: 'Se rodea de su energía divina y sus clones de Rosé destrozan al rival con tajos cruzados.',
    timeline: [{ t: 0, anim: 'scytheSpin', sfx: 'transformStart' }, { t: 0.05, zfx: 'roseRing', ox: 0, oy: 0, sc: 1.3 },
      { t: 0.35, anim: 'scytheSlash', zfx: 'roseA3', at: 'foe', sc: 1 }, { t: 0.55, fire: true }, { t: 0.75, fire: true },
      { t: 0.95, anim: 'scytheSpin', zfx: 'roseA5', at: 'foe', sc: 1 }, { t: 1.12, fire: true }, { t: 1.3, fire: true },
      { t: 1.5, anim: 'scytheThrust', zfx: 'roseFin', at: 'foe', sc: 1 }, { t: 1.68, fire: true }, { t: 2.0, end: true }],
    slide: null, invuln: 2.0, attack: { damage: 21, hitbox: { ox: 0, w: 600 }, knockback: 200, stun: 0.7, hitstop: 0.06, shake: 5 } });
})();
/* Efectos de pixelfx (DB.PFX) dentro de técnicas: { t, pfx, at, ox, oy, sc }. */
(function () {
  const K = DB.Skills, add = (id, ev) => { const s = K[id]; if (s) s.timeline = s.timeline.concat(ev).sort((a, b) => a.t - b.t); };
  add('timeSkip', [{ t: 0, pfx: 'timeStop', ox: 0, oy: 95, sc: 2.2 }]);                              // Hit: el reloj del tiempo detenido
  add('hitCounter', [{ t: 0.05, pfx: 'timeStop', ox: 0, oy: 95, sc: 2.2 }]);
  add('timeCage', [{ t: 0.1, pfx: 'timeStop', ox: 0, oy: 100, sc: 3.4 }, { t: 1.1, pfx: 'timeStop', at: 'foe', oy: 90, sc: 2.4 }]);
  add('swordOfHope', [{ t: 0.92, pfx: 'sword', ox: 90, oy: 40, sc: 3 }, { t: 1.04, pfx: 'sword', ox: 140, oy: 70, sc: 3 }, { t: 1.16, pfx: 'sword', ox: 180, oy: 50, sc: 3.4 }]);   // Trunks: tajos de su espada
  add('gigaFury', [{ t: 0.2, pfx: 'slam', ox: 110, oy: 0, sc: 1.8 }, { t: 0.58, pfx: 'slam', ox: 170, oy: 0, sc: 2 }]);   // Broly (Super): el suelo revienta
  add('gigaImpact', [{ t: 1.02, pfx: 'slam', ox: 0, oy: 0, sc: 3 }]);
})();
