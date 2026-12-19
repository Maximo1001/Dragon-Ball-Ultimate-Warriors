/* PODER DE LAS FORMAS (se aplica después de cargar todos los personajes, antes del equilibrio):
   · En su forma base todos parten igualados (el equilibrio de balance.js lo afina con combates CPU contra CPU).
   · Los que ya vienen transformados y no tienen más formas (Gohan Bestia, los dos Broly, Bills, Zamasu, Gogeta Blue, Kefla, Gogeta SSJ4)
     son algo más fuertes en base: eso lo pone su multiplicador de equilibrio, así que su forma no suma nada.
   · Cada transformación sube un poco al personaje: fuerza +13 %, defensa +8 %, velocidad +4 % por cada escalón de su cadena de formas.
     Goku tiene la cadena más larga y en Ultra Instinto, con su esquiva, es el más fuerte del juego.
   · Quien no tenía ninguna transformación gana MÁXIMO PODER: su mismo aspecto con un aura roja permanente (un escalón). */
(function () {
  const C = DB.Characters, STEP = { strength: 0.13, defense: 0.08, speed: 0.04 };
  const MAX = ['krillin', 'a16', 'a17', 'a18', 'tien', 'nappa', 'ginyu', 'trunks', 'gohanf', 'gohan2', 'hit', 'moro', 'superbuu', 'kidbuu', 'baby', 'janemba', 'jiren'];
  for (const id of MAX) { const ch = C[id]; if (!ch) continue; const k0 = ch.defaultForm || Object.keys(ch.forms)[0], b = ch.forms[k0]; if (!b || b.next || ch.forms.max) continue;
    const a = b.anims || {}; const once = q => q && Object.assign({}, q, { loop: false, frames: q.frames.concat(q.frames).slice(0, 8), dur: q.dur && q.dur.length ? q.dur.concat(q.dur).slice(0, 8).map(d => Math.min(d || 100, 160)) : undefined, fps: q.fps || 10 }); if (!a.transform) a.transform = once(a.charge || a.taunt || a.idle);   // la animación de liberar el poder sale de su forma base
    ch.forms.max = Object.assign({}, b, { name: b.name + ' · MÁXIMO PODER', next: null, cost: 20, kiDrain: 1.4, maxPower: true, aura: { color: '255,80,60' }, sequence: { flashFrame: 0 },
      anims: Object.assign({}, a) });
    b.next = 'max'; ch.desc = (ch.desc || '') + ' Puede liberar su MÁXIMO PODER (aura roja).'; }
  for (const id in C) { const ch = C[id], F = ch.forms; if (!F) continue; let k = ch.defaultForm || Object.keys(F)[0], i = 0; const seen = {};
    while (k && F[k] && !seen[k]) { seen[k] = 1; const m = F[k].mods = Object.assign({}, F[k].mods); m.strength = 1 + STEP.strength * i; m.defense = 1 + STEP.defense * i; m.speed = 1 + STEP.speed * i; i++; k = F[k].next; }
    const top = i - 1; for (const f in F) if (!seen[f]) { const m = F[f].mods = Object.assign({}, F[f].mods); m.strength = 1 + STEP.strength * top; m.defense = 1 + STEP.defense * top; m.speed = 1 + STEP.speed * top; } }   // formas sueltas (Goku Ultra Ego…): al nivel de la más alta
})();
