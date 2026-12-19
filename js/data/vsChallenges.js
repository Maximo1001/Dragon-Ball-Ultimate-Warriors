/* DESAFÍOS DEL 1 VS 1: combates con una condición extra. `ok(w)` se evalúa al ganar con las estadísticas del combate (world.vsStats):
   maxVar (variedad máx. de un combo), clashWon (choques ganados), casts (técnicas lanzadas), flurries (ráfagas), wall (veces que el rival se estampa contra la barrera),
   roWin (rival fuera del ring), taken (daño recibido), t (segundos). Para añadir uno basta con una entrada más. */
DB.VS_CHALLENGES = [
  { id: 'd1', title: 'EL ORGULLO DEL PRÍNCIPE', p: 'vegeta', o: 'goku', stage: 'namek', pForms: ['base'], oHp: 1.1, desc: 'Gana a Goku sin transformarte.', ok: () => true },
  { id: 'd2', title: 'COMBO LEGENDARIO', p: 'goku', o: 'vegeta', stage: 'tp', desc: 'Gana haciendo un COMBO LEGENDARIO (5 tipos de golpe distintos en un combo). Pista: J J J · J · SHIFT · J J · H.', ok: w => (w.vsStats.maxVar || 0) >= 5 },
  { id: 'd3', title: 'DUELO DE ONDAS', p: 'goku', o: 'vegeta', stage: 'kame', desc: 'Gana un CHOQUE DE RAYOS (lanza tu Kamehameha cuando él lance el suyo y machaca J) y gana el combate.', ok: w => (w.vsStats.clashWon || 0) >= 1 },
  { id: 'd4', title: 'CONTRARRELOJ', p: 'gogeta', o: 'janemba', stage: 'hell', oHp: 1.2, desc: 'Derrota a Janemba en menos de 45 segundos.', ok: w => w.vsStats.t < 45 },
  { id: 'd5', title: 'INTOCABLE', p: 'hit', o: 'jiren', stage: 'tp', desc: 'Gana recibiendo menos de un 30 % de tu vida en daño.', ok: w => w.vsStats.taken < w.player.stats.maxHp * 0.3 },
  { id: 'd6', title: 'EL TERRÍCOLA MÁS FUERTE', p: 'krillin', o: 'freezer', stage: 'namek', oHp: 1.1, desc: 'Krillin contra Freezer. Sin condiciones: solo hay que ganar… si puedes.', ok: () => true },
  { id: 'd7', title: 'FUERA DEL RING', p: 'goku', o: 'piccolo', stage: 'budokai', desc: 'Gana el combate echando a Piccolo fuera del ring.', ok: w => !!w.vsStats.roWin },
  { id: 'd8', title: 'PUÑOS DE SAIYAN', p: 'bardock', o: 'turles', stage: 'desert', desc: 'Gana sin lanzar ni una técnica de Ki: solo golpes, agarres y combos.', ok: w => !(w.vsStats.casts > 0) },
  { id: 'd9', title: 'DEMOLEDOR', p: 'broly', o: 'cell', stage: 'tp', oHp: 1.2, desc: 'Gana estampando a Cell contra la barrera del borde al menos 3 veces (golpes fuertes, lanzamientos y remates hacia el borde).', ok: w => (w.vsStats.wall || 0) >= 3 },
  { id: 'd10', title: 'RÁFAGA INFINITA', p: 'vegito', o: 'kidbuu', stage: 'space', desc: 'Gana haciendo al menos 3 RÁFAGAS (último golpe de la cadena + J otra vez).', ok: w => (w.vsStats.flurries || 0) >= 3 },
  { id: 'd11', title: 'CAZADOR DE DIOSES', p: 'gokublack', o: 'bills', stage: 'time', oHp: 1.3, desc: 'Black contra el Dios de la Destrucción. Gana en menos de 60 segundos.', ok: w => w.vsStats.t < 60 },
  { id: 'd12', title: 'BESTIA DESATADA', p: 'gohan', o: 'brolys', stage: 'desert', oHp: 1.4, desc: 'Gana con un combo de 3 tipos de golpe o más (COMBO Z).', ok: w => (w.vsStats.maxVar || 0) >= 3 }
];

/** DESAFÍO DEL DÍA: cambia cada día (mismo para todos los que juegan ese día). Combate al azar con una condición; la primera vez que lo superas ese día: 3000 Z extra. */
DB.dailyChallenge = function () {
  const d = new Date(), key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); let s = key;
  const r = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, pick = L => L[Math.floor(r() * L.length)];
  const P = DB.PLAYABLE.filter(id => DB.Characters[id] && !/saibaman/.test(id)), p = pick(P); let o = pick(P); if (o === p) o = P[(P.indexOf(p) + 7) % P.length];
  const stages = Object.keys(DB.ARENAS).filter(k => !DB.ARENAS[k].random && !DB.ARENAS[k].exclusive), C = DB.Characters[p], base = C.defaultForm || Object.keys(C.forms)[0];
  const rules = [
    { t: 'SIN TRANSFORMARTE', d: `Gana con ${C.name} sin transformarte.`, pForms: [base], ok: () => true },
    { t: 'RIVAL DOPADO', d: `${DB.Characters[o].name} tiene un 60 % más de vida. Solo hay que ganar.`, oHp: 1.6, ok: () => true },
    { t: 'A CONTRARRELOJ', d: 'Gana en menos de 50 segundos.', ok: w => w.vsStats.t < 50 },
    { t: 'SIN UN RASGUÑO', d: 'Gana recibiendo menos de un 40 % de tu vida en daño.', ok: w => w.vsStats.taken < w.player.stats.maxHp * 0.4 },
    { t: 'MAESTRO DEL COMBO', d: 'Gana haciendo un combo de al menos 4 tipos de golpe distintos.', ok: w => (w.vsStats.maxVar || 0) >= 4 },
    { t: 'LUCHA A MUERTE', d: `${DB.Characters[o].name} con un 30 % más de vida, y tú ganas sin perder ninguna ronda.`, oHp: 1.3, ok: w => ((w.v.wins && w.v.wins[1]) || 0) === 0 }], R = pick(rules);
  return Object.assign({ id: 'day_' + key, daily: true, title: 'DESAFÍO DEL DÍA · ' + R.t, p, o, stage: pick(stages), desc: R.d + ' Recompensa: 3000 Z (una vez al día).' }, R);
};
