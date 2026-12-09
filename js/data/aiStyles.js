/* ESTILOS DE COMBATE DE LA CPU (1 VS 1): cada guerrero pelea como en la serie. Un estilo son multiplicadores sobre la IA «duelista»:
   pace  = pausa entre combos (bajo = no deja respirar)      kiPace = pausa entre técnicas de Ki (bajo = las lanza a menudo)
   def   = probabilidad de defenderse al ver venir un golpe  pun    = castigar golpes fallados      combo = alargar combos (ráfaga, remates, persecución)
   grab  = agarres y rompeguardias                           fly    = ganas de pelear en el aire     range  = distancia que intenta mantener (0 = cuerpo a cuerpo)
   guardDrop = lo poco que aguanta cubriéndose (alto = suelta la guardia enseguida)                  wait   = se queda esperando a que entres (contraataque)
   Para dar estilo a un personaje nuevo basta con añadirlo a AI_STYLE_OF (o a una forma concreta: 'goku.ui'). */
DB.AI_STYLES = {
  equilibrado: { label: 'EQUILIBRADO', pace: 1, kiPace: 1, def: 1, pun: 1, combo: 1, grab: 1, fly: 1, range: 0, guardDrop: 1, wait: 0 },
  agresivo:    { label: 'AGRESIVO', pace: 0.55, kiPace: 1.2, def: 0.7, pun: 1.1, combo: 1.35, grab: 1.3, fly: 1, range: 0, guardDrop: 1.6, wait: 0 },
  berserker:   { label: 'BERSERKER', pace: 0.35, kiPace: 1.5, def: 0.35, pun: 0.8, combo: 1.2, grab: 1.8, fly: 0.7, range: 0, guardDrop: 2.5, wait: 0 },
  tirador:     { label: 'A DISTANCIA', pace: 1.35, kiPace: 0.5, def: 1.1, pun: 1, combo: 0.8, grab: 0.6, fly: 1.2, range: 300, guardDrop: 0.8, wait: 0 },
  calculador:  { label: 'CALCULADOR', pace: 1.15, kiPace: 0.75, def: 1.3, pun: 1.6, combo: 1.2, grab: 1, fly: 1, range: 200, guardDrop: 0.6, wait: 0.25 },
  contra:      { label: 'CONTRAATAQUE', pace: 1.5, kiPace: 1.3, def: 1.6, pun: 1.9, combo: 1.1, grab: 0.8, fly: 0.7, range: 0, guardDrop: 0.4, wait: 0.6 },
  tecnico:     { label: 'TÉCNICO', pace: 0.8, kiPace: 0.85, def: 1.1, pun: 1.2, combo: 1.6, grab: 1, fly: 1.3, range: 0, guardDrop: 0.9, wait: 0 },
  caotico:     { label: 'CAÓTICO', pace: 0.6, kiPace: 0.7, def: 0.6, pun: 0.9, combo: 1, grab: 1.2, fly: 1.8, range: 0, guardDrop: 1.8, wait: 0, chaos: true }
};
DB.AI_STYLE_OF = {
  goku: 'equilibrado', 'goku.ui': 'contra', vegeta: 'agresivo', gokublack: 'tecnico', gohan: 'agresivo', gohan2: 'equilibrado', gohanf: 'agresivo', piccolo: 'calculador',
  krillin: 'tirador', tien: 'tirador', bardock: 'agresivo', broly: 'berserker', brolys: 'berserker', vegito: 'tecnico', gogeta: 'tecnico', gogeta4: 'tecnico',
  kefla: 'agresivo', hit: 'contra', jiren: 'contra', bills: 'contra', moro: 'tirador', superbuu: 'caotico', kidbuu: 'caotico', janemba: 'caotico',
  cell: 'calculador', freezer: 'tirador', bfreezer: 'calculador', a16: 'agresivo', a17: 'tirador', a18: 'tecnico', trunks: 'tecnico', zamasu: 'tirador',
  nappa: 'berserker', raditz: 'agresivo', ginyu: 'caotico', baby: 'tirador', turles: 'agresivo'
};
DB.aiStyle = f => { const id = f.character && (f.base0 || f.character).id; return DB.AI_STYLES[DB.AI_STYLE_OF[id + '.' + f.formId] || DB.AI_STYLE_OF[id]] || DB.AI_STYLES.equilibrado; };
