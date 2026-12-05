/* HABILIDADES PASIVAS por personaje y forma (si una forma no tiene, usa la de 'base' o la primera del personaje).
   Efectos disponibles (todos opcionales):
     dmgMul (daño x), defMul (daño recibido x), speedMul, kiRegenMul, costMul (coste de técnicas x),
     dmgLow {hp, mul}: más daño con poca vida · execute {hp, mul}: más daño a rivales con poca vida
     kiDodge (0-1): prob. de esquivar bolas de Ki y rayos · meleeDodge (0-1): prob. de esquivar golpes cuerpo a cuerpo
     counter: tras esquivar un golpe contraataca · armor: no se inmuta con golpes de menos de N de daño (sí recibe el daño)
     regen: vida por segundo (% de la vida máxima) · kiSteal / lifeSteal: al golpear roba Ki / se cura (% del daño)
     rage: cada golpe recibido aumenta su daño un poco (hasta +30%) */
DB.Passives = {
  goku: {
    base: { name: 'CORAZÓN SAIYAN', desc: '+25% de daño con menos del 30% de vida.', dmgLow: { hp: 0.3, mul: 1.25 } },
    kaioken: { name: 'KAIO-KEN', desc: 'Más rápido (+15%) y +10% de daño.', speedMul: 1.15, dmgMul: 1.1 },
    ssj1: { name: 'FURIA DORADA', desc: '+12% de daño.', dmgMul: 1.12 },
    ssj3: { name: 'PODER DESATADO', desc: '+15% de daño, pero el Ki se recupera un 20% más lento.', dmgMul: 1.15, kiRegenMul: 0.8 },
    god: { name: 'KI DIVINO', desc: 'Regenera el Ki un 60% más rápido.', kiRegenMul: 1.6 },
    blue: { name: 'CONTROL PERFECTO', desc: 'Las técnicas cuestan un 25% menos de Ki.', costMul: 0.75 },
    ui: { name: 'ULTRA INSTINTO', desc: 'Esquiva TODAS las bolas de Ki y rayos, y el 35% de los golpes.', kiDodge: 1, meleeDodge: 0.35, counter: true },
    ue: { name: 'ULTRA EGO', desc: 'No se inmuta con golpes flojos y su daño crece con cada golpe recibido.', armor: 14, rage: true }
  },
  vegeta: {
    base: { name: 'ORGULLO SAIYAN', desc: '+25% de daño con menos del 30% de vida.', dmgLow: { hp: 0.3, mul: 1.25 } },
    ssj: { name: 'SUPER ÉLITE', desc: '+10% de daño.', dmgMul: 1.1 },
    god: { name: 'ORGULLO DIVINO', desc: '+10% de daño y Ki un 30% más rápido.', dmgMul: 1.1, kiRegenMul: 1.3 },
    blue: { name: 'BLUE EVOLUCIÓN', desc: 'Las técnicas cuestan un 25% menos y +8% de daño.', costMul: 0.75, dmgMul: 1.08 },
    ue: { name: 'ULTRA EGO', desc: 'No se inmuta con golpes flojos y su daño crece con cada golpe recibido.', armor: 14, rage: true }
  },
  gokublack: {
    base: { name: 'CUERPO ROBADO', desc: 'Al golpear roba Ki al rival.', kiSteal: 0.5 },
    ssj: { name: 'IRA DIVINA', desc: '+12% de daño y roba Ki al golpear.', dmgMul: 1.12, kiSteal: 0.5 },
    rose: { name: 'INMORTALIDAD', desc: 'Regenera vida poco a poco (1,2% por segundo).', regen: 0.012, dmgMul: 1.08 },
    rui: { name: 'INSTINTO DIVINO', desc: 'Esquiva el 50% de las bolas de Ki y el 25% de los golpes, regenera vida y contraataca.', kiDodge: 0.5, meleeDodge: 0.25, counter: true, regen: 0.01 }
  },
  gohan: { beast: { name: 'IRA DE BESTIA', desc: '+35% de daño con menos del 50% de vida y no se inmuta entonces.', dmgLow: { hp: 0.5, mul: 1.35, armor: 18 } } },
  piccolo: { base: { name: 'REGENERACIÓN NAMEKIANA', desc: 'Regenera vida (1,5% por segundo).', regen: 0.015 },
    orange: { name: 'BESTIA NAMEKIANA', desc: 'Regenera vida (2% por segundo) y no se inmuta con golpes flojos.', regen: 0.02, armor: 14 } },
  krillin: { base: { name: 'TÉCNICO', desc: 'Técnicas un 30% más baratas y Ki un 40% más rápido.', costMul: 0.7, kiRegenMul: 1.4 } },
  bardock: {
    base: { name: 'VISIÓN DEL FUTURO', desc: 'Esquiva el 25% de los golpes cuerpo a cuerpo.', meleeDodge: 0.25 },
    ssj: { name: 'VENGANZA', desc: '+20% de daño y esquiva el 20% de los golpes.', dmgMul: 1.2, meleeDodge: 0.2 }
  },
  broly: {
    base: { name: 'SAIYAN SALVAJE', desc: 'No se inmuta con golpes flojos.', armor: 10 },
    lssj: { name: 'SUPER SAIYAN LEGENDARIO', desc: 'Superarmadura y su furia crece con cada golpe recibido.', armor: 16, rage: true },
    god: { name: 'KI DIVINO SALVAJE', desc: 'Superarmadura, furia creciente y −15% de daño recibido.', armor: 18, rage: true, defMul: 0.85 }
  },
  vegito: {
    base: { name: 'FUSIÓN POTARA', desc: '+10% de daño y −10% de daño recibido.', dmgMul: 1.1, defMul: 0.9 },
    ssj: { name: 'FUSIÓN POTARA', desc: '+12% de daño y −10% de daño recibido.', dmgMul: 1.12, defMul: 0.9 },
    ssj2: { name: 'RAYOS DE PODER', desc: '+15% de daño y −10% de daño recibido.', dmgMul: 1.15, defMul: 0.9 },
    blue: { name: 'BLUE PERFECTO', desc: 'Técnicas un 25% más baratas y −15% de daño recibido.', costMul: 0.75, defMul: 0.85 },
    ue: { name: 'INSTINTO EGO', desc: 'Esquiva el 60% de las bolas de Ki y rayos y no se inmuta con golpes flojos.', kiDodge: 0.6, armor: 12 }
  },
  gogeta: { blue: { name: 'FUSIÓN PERFECTA', desc: 'Ki un 60% más rápido y +10% de daño.', kiRegenMul: 1.6, dmgMul: 1.1 } },
  kefla: { ssj: { name: 'POTARA SALVAJE', desc: 'Un 20% más rápida.', speedMul: 1.2 } },
  hit: { base: { name: 'SALTO TEMPORAL', desc: 'Esquiva el 30% de los golpes y contraataca al instante.', meleeDodge: 0.3, counter: true } },
  bfreezer: { base: { name: 'EMPERADOR DEL UNIVERSO', desc: 'Recibe un 15% menos de daño.', defMul: 0.85 } },
  moro: { base: { name: 'ABSORCIÓN', desc: 'Al golpear roba Ki y se cura un 20% del daño.', kiSteal: 0.6, lifeSteal: 0.2 } },
  superbuu: { base: { name: 'CUERPO DE BUU', desc: 'Regenera vida (1,5%/s) y no se inmuta con golpes flojos.', regen: 0.015, armor: 10 } },
  kidbuu: { base: { name: 'REGENERACIÓN INFINITA', desc: 'Regenera vida muy rápido (2,5% por segundo).', regen: 0.025 } },
  bills: { base: { name: 'DIOS DE LA DESTRUCCIÓN', desc: '+30% de daño a rivales con menos del 30% de vida.', execute: { hp: 0.3, mul: 1.3 } } },
  raditz: { base: { name: 'GUERRERO SAIYAN', desc: '+15% de daño con menos del 30% de vida.', dmgLow: { hp: 0.3, mul: 1.15 } } },
  cell: {
    imperfect: { name: 'ABSORCIÓN', desc: 'Al golpear se cura un 15% del daño.', lifeSteal: 0.15 },
    semi: { name: 'CÉLULAS DE SAIYAN', desc: '+25% de daño con menos del 30% de vida y se cura al golpear.', dmgLow: { hp: 0.3, mul: 1.25 }, lifeSteal: 0.12 },
    perfect: { name: 'REGENERACIÓN PERFECTA', desc: 'Regenera vida (1,5%/s) y +10% de daño.', regen: 0.015, dmgMul: 1.1 }
  },
  a16: { base: { name: 'BLINDAJE', desc: 'Recibe un 20% menos de daño y no se inmuta con golpes flojos.', defMul: 0.8, armor: 12 } },
  brolys: { base: { name: 'IRA DESATADA', desc: 'Superarmadura y su furia crece con cada golpe recibido.', armor: 14, rage: true } },
  jiren: { base: { name: 'FUERZA ABSOLUTA', desc: 'Recibe un 15% menos de daño.', defMul: 0.85 } },
  freezer: { base: { name: 'EMPERADOR DEL UNIVERSO', desc: 'Sus técnicas de Ki cuestan un 15% menos.', costMul: 0.85 }, black: { name: 'PODER OSCURO', desc: '+15% de daño y sus técnicas cuestan un 15% menos.', dmgMul: 1.15, costMul: 0.85 } },
  trunks: { base: { name: 'ESPADACHÍN', desc: 'Pega un 10% más fuerte.', dmgMul: 1.1 } },
  gohan2: { base: { name: 'IRA OCULTA', desc: 'Con menos del 35% de vida pega un 25% más.', dmgLow: { hp: 0.35, mul: 1.25 } } },
  gohanf: { base: { name: 'ÚLTIMA ESPERANZA', desc: 'Recupera Ki un 25% más rápido.', kiRegenMul: 1.25 } },
  gogeta4: { base: { name: 'FUSIÓN PERFECTA', desc: '+10% de daño y recibe un 10% menos.', dmgMul: 1.1, defMul: 0.9 } },
  janemba: { base: { name: 'REALIDAD DEFORMADA', desc: 'A veces los disparos de Ki le atraviesan sin hacerle nada.', kiDodge: 0.2 } },
  zamasu: { base: { name: 'CUERPO INMORTAL', desc: 'Recibe un 15% menos de daño.', defMul: 0.85 } },
  nappa: { base: { name: 'PIEL DE PIEDRA', desc: 'Recibe un 20% menos de daño, pero sus técnicas cuestan más.', defMul: 0.8, costMul: 1.15 } },
  ginyu: { base: { name: 'POSE ESPECIAL', desc: 'Sus técnicas cuestan un 10% menos.', costMul: 0.9 } },
  tien: { base: { name: 'TERCER OJO', desc: 'A veces esquiva los golpes cuerpo a cuerpo.', meleeDodge: 0.12 } },
  baby: { base: { name: 'PARÁSITO', desc: 'Roba un poco de vida con cada golpe.', lifeSteal: 0.08 } },
  a17: { base: { name: 'KI INFINITO', desc: 'Su Ki se regenera el doble de rápido.', kiRegenMul: 2 } },
  a18: { base: { name: 'KI INFINITO', desc: 'Ki el doble de rápido y técnicas un 15% más baratas.', kiRegenMul: 2, costMul: 0.85 } },
  turles: { base: { name: 'FRUTO DEL ÁRBOL SAGRADO', desc: 'Regenera vida (1% por segundo).', regen: 0.01 } }
};
