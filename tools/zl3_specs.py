"""DEFINITIVOS DE Z LEGENDS 3 HECHOS A MANO (los lee tools/zl3_ults.py). Cada uno sobre las animaciones originales del luchador.
Tiempos en segundos desde el principio de la técnica (línea de tiempo de sus partes, con su duración natural o la indicada).
  parts: [(animación, duración o None, desde, hasta)]   (desde/hasta: trozo de la animación; la duración, si es mayor, la repite)
  open:  decisión { t, type: melee|beam|area|proj, reach, h, dash: [desde, hasta, velocidad] }
  miss:  'cut' (falla el primer golpe: se acaba; missParts = su animación de fallo) | 'play' (la energía sale igual, sin daño)
  hits / fin / launch: golpes, remate y cómo lo lanza [empuje, altura]
  at / fz / az / push: [[t, valor]] distancia atacante-rival, altura del rival, altura del atacante, empuje del rival hacia delante
  fx: [[t, set, anim, 'foe'|'self', adelante, altura, escala, soloSiAcierta]] · orb: esfera {t0, t1, key, oy, ox, sc, speed, x, xs, r}
  mode: 'rep' sustituye al definitivo (era la misma técnica) · 'alt' el antiguo pasa a alternativo · 'altslot' va de alternativo · 'altkeep' va de definitivo y el antiguo alternativo se queda """
GB = 'Ultimate_GalickKamehameha_'
SPECS = [
  # GOKU: SUPER GENKIDAMA — reúne la energía con los brazos en alto (la esfera crece BIEN por encima), y al lanzarla viaja hasta el rival
  dict(ch='goku', form='base', cid='goku', mode='rep', name='SUPER GENKIDAMA', flash='170,220,255',
       parts=[('Special_EveryoneLendMeYourEnergy', 2.0), ('Ultimate_SuperSpiritBomb', None)],
       open=dict(t=2.53, type='proj'), miss='play', orb=dict(t0=0.25, t1=2.53, key='esferadekigigante_Goku', oy=370, oy0=200, sc=0.45, speed=900, x='explosao_Explosao15', xs=0.9, r=190),
       launch=[500, 700]),
  # GOKU SSJ: RÁFAGA SUPER SAIYAN — (la del original con el pelo de SSJ1/2; el Meteor Smash era en SSJ3, forma que aquí no tiene)
  # a bocajarro: si el primer puñetazo no entra, nada. Ráfaga en el sitio (sin mover a nadie), se aparta, estalla el aura y Kamehameha dorado
  dict(ch='goku', form='ssj1', cid='gokussj', mode='alt', name='RÁFAGA SUPER SAIYAN', flash='255,215,60',
       parts=[('UltimateSsj2_Pt1', None, 0, 9), ('UltimateSsj2_Pt1', None, 11, 21), ('UltimateSsj2_Pt1', None, 23, 24), ('UltimateSsj2_Pt1', None, 26, 31), ('UltimateSsj2_Pt1', None, 33, None),   # (sin los fotogramas de teletransporte: los golpes, seguidos)
              ('UltimateSsj2_Pt2', None), ('UltimateSsj2_Pt3', None), ('UltimateSsj2_Pt4', 0.8), ('UltimateSsj2_Final', None)],
       open=dict(t=0.3, type='melee', reach=150), miss='cut', hits=[0.31, 0.5, 0.66, 'p1+0.02', 'p1+0.2', 'p1+0.4', 'p2+0.02', 'p3+0.02', 'p3+0.2', 'p4+0.02', 'p6+0.2', 'p7+0.05', 'p7+0.3', 'p7+0.55'],
       fin='p8+0.02', at=[[0, 80], ['p5', 80], ['p6', 230]], push=[['p6', 0], ['p8', 140]], launch=[850, 450]),
  # GOKU BLUE: GALICK KAMEHAMEHA — sin golpes: carga el Kamehameha, aparece Vegeta Blue a su lado cargando el Galick Gun y disparan juntos
  # GOKU BLUE: GALICK KAMEHAMEHA — sin golpes: la parte del original en la que Goku y Vegeta Blue (que ya sale en la animación) cargan juntos
  # y disparan la onda combinada (daña solo si llega; si no, sale igual)
  dict(ch='goku', form='blue', cid='gokublue', mode='alt', name='GALICK KAMEHAMEHA', flash='120,200,255',
       parts=[('Ultimate_GalickKamehameha_Pt9', None), ('Ultimate_GalickKamehameha_Pt10', None), ('Ultimate_GalickKamehameha_Pt11', None), ('Ultimate_GalickKamehameha_Pt12', None),
              ('Ultimate_GalickKamehameha_Pt13', 1.2), ('Ultimate_GalickKamehameha_Final', None)],
       open=dict(t='p1', type='beam', h=160), miss='play', hits=['p1+0.1', 'p2+0.05', 'p4+0.1', 'p4+0.35', 'p4+0.6', 'p4+0.85', 'p4+1.1'], fin='p5', beamHits=True, launch=[1000, 450]),
  # VEGETA: GALAXY BREAKER — se eleva en un pilar de energía y revienta el suelo a su alrededor: solo daña de cerca
  dict(ch='vegeta', form='base', cid='vegeta', mode='alt', name='GALAXY BREAKER', flash='170,200,255',
       parts=[('UltimateAttack_GalaxyBreaker', None), ('UltimateAttack_GalaxyBreaker_Pt2', None), ('UltimateAttack_GalaxyBreaker_Final', None)],
       open=dict(t=1.06, type='area', reach=230, h=220), miss='play', fin=1.12, launch=[650, 750]),
  # VEGETA ULTRA EGO: HAKAI GIGANTIC BALL — la esfera sale cuando ESTIRA el brazo (no antes) y vuela hacia el rival
  dict(ch='vegeta', form='ue', cid='vegetaego', mode='alt', name='HAKAI GIGANTIC BALL', flash='200,90,255',
       parts=[('Ultimate_HakaiGiganticBall_Pt1', None), ('Ultimate_HakaiGiganticBall_Pt2', 0.45), ('Ultimate_HakaiGiganticBall_Final', None)],
       open=dict(t=1.03, type='proj'), miss='play', orb=dict(t0=0.6, t1=1.03, key='vegetaego_Hakai_Loop', oy=190, ox=100, sc=0.42, speed=1100, x='vegetaego_Hakai_Desaparecer', xs=0.9, r=180),
       launch=[600, 650]),
  # GOKU BLACK ROSA: THE WORK OF A GOD — empieza ya en el primer tajo (sin el rato de pie): si ese tajo a bocajarro no entra, falla
  dict(ch='gokublack', form='rose', cid='black', mode='alt', name='THE WORK OF A GOD', flash='255,120,200',
       parts=[('Ultimate_TheWorkOfAGod_Pt1', None, 8, None), ('Ultimate_TheWorkOfAGod_Pt2_Acertou', None), ('Ultimate_TheWorkOfAGod_Final', None)], missParts=['Ultimate_TheWorkOfAGod_Errou'],
       open=dict(t=0.08, type='melee', reach=175), miss='cut', hits=[0.13, 0.27, 0.45, 1.13, 1.27, 1.4, 1.73, 1.88], fin=2.3, at=[[0, 95]], launch=[700, 600]),
  # GOHAN BESTIA: ULTRA MAKANKOSAPPO — carga, apunta y dispara el rayo en espiral desde el dedo (sin los fogonazos de pantalla del original)
  dict(ch='gohan', form='beast', cid='gohanbeast', mode='alt', name='ULTRA MAKANKOSAPPO', flash='230,180,255',
       parts=[('Ultimate_UltraMakankoSappo_Pt1', None), ('Ultimate_UltraMakankoSappo_Pt2', None), ('Ultimate_UltraMakankoSappo_Pt3', None), ('Ultimate_UltraMakankoSappo_Pt4', None),
              ('Ultimate_UltraMakankoSappo_Pt5', None, 0, 3), ('Ultimate_UltraMakankoSappo_Pt6', None), ('Ultimate_UltraMakankoSappo_Pt7', None)],
       open=dict(t=2.38, type='beam', reach=1700, h=130, grow=[2.36, 2.5, 1700]), miss='play', fin=2.62, beamHits=True, launch=[900, 300],
       fx=[[2.36, 'zfxb', 'makankosappo_sprite_Super_Pt2', 'self', 40, 92, 1, 0, 0.72]]),
  # BARDOCK: REVENGE ASSAULT — gancho a bocajarro que lo LANZA AL AIRE; salta tras él y lo machaca arriba; cae y lo remata con la onda en diagonal
  dict(ch='bardock', form='base', cid='bardock', mode='alt', name='REVENGE ASSAULT', flash='150,200,255',
       parts=[('UltimateAttack_RevengeAssault_Pt1', None, 7, None), ('UltimateAttack_RevengeAssault_Pt3', None), ('UltimateAttack_RevengeAssault_Pt4', None), ('UltimateAttack_RevengeAssault_Pt5', None), ('UltimateAttack_RevengeAssault_Pt6', None), ('UltimateAttack_RevengeAssault_Pt7', None), ('UltimateAttack_RevengeAssault_Final', None)],
       open=dict(t='p0+0.12', type='melee', reach=165), miss='cut', hits=['p0+0.13', 'p2+0.05', 'p2+0.2', 'p2+0.35', 'p2+0.5', 'p3+0.1', 'p3+0.3'], fin='p4+0.5', beamHits=False,
       fz=[['p0+0.14', 0], ['p0+0.5', 260], ['p3+0.4', 260], ['p4+0.3', 330]], az=[['p0+0.14', 0], ['p0+0.55', 210], ['p3+0.35', 210], ['p4+0.1', 0]],
       at=[[0, 80], ['p3+0.35', 80], ['p4+0.3', 390]], launch=[700, 700]),
  # BARDOCK SSJ: REVENGE ASSAULT — gancho a bocajarro que lo LANZA AL AIRE; salta tras él y lo machaca arriba; cae y lo remata con la onda en diagonal
  dict(ch='bardock', form='ssj', cid='bardockssj', mode='alt', name='REVENGE ASSAULT', flash='255,220,90',
       parts=[('UltimateAttack_RevengeAssault_Pt1', None, 7, None), ('UltimateAttack_RevengeAssault_Pt3', None), ('UltimateAttack_RevengeAssault_Pt4', None), ('UltimateAttack_RevengeAssault_Pt5', None), ('UltimateAttack_RevengeAssault_Pt6', None), ('UltimateAttack_RevengeAssault_Pt7', None), ('UltimateAttack_RevengeAssault_Final', None)],
       open=dict(t='p0+0.12', type='melee', reach=165), miss='cut', hits=['p0+0.13', 'p2+0.05', 'p2+0.2', 'p2+0.35', 'p2+0.5', 'p3+0.1', 'p3+0.3'], fin='p4+0.5', beamHits=False,
       fz=[['p0+0.14', 0], ['p0+0.5', 260], ['p3+0.4', 260], ['p4+0.3', 330]], az=[['p0+0.14', 0], ['p0+0.55', 210], ['p3+0.35', 210], ['p4+0.1', 0]],
       at=[[0, 80], ['p3+0.35', 80], ['p4+0.3', 390]], launch=[700, 700]),
  # KEFLA: GIGANTIC BURST — estallido a su alrededor: si lo pilla, lo acribilla SIN moverlo; después ELLA se eleva y lo remata con la onda hacia abajo
  dict(ch='kefla', form='ssj', cid='kefla', mode='alt', name='GIGANTIC BURST', flash='120,255,140',
       parts=[('UltimateAttack_GiganticBurst', None), ('UltimateAttack_GiganticBurst_Pt2', None), ('UltimateAttack_GiganticBurst_Pt3', None), ('UltimateAttack_GiganticBurst_Pt4', None), ('UltimateAttack_GiganticBurst_Pt5', None), ('UltimateAttack_GiganticBurst_Pt6', None, 0, 27), ('UltimateAttack_GiganticBurst_Pt7', 0.6), ('UltimateAttack_GiganticBurst_Final', None)],
       missParts=['UltimateAttack_GiganticBurst_Pt4_Errou'],
       open=dict(t='p3+0.3', type='area', reach=360, h=300), miss='cut', hits=['p4+0.1', 'p4+0.3', 'p4+0.5', 'p4+0.7', 'p4+0.9', 'p5+0.3', 'p5+0.4', 'p5+0.5', 'p5+0.6', 'p6+0.05', 'p6+0.2', 'p6+0.35'], fin='p6+0.5',
       az=[['p5+0.8', 0], ['p6', 240], ['p7', 240], ['p7+0.2', 0]], at=[[0, 95], ['p5+0.8', 95], ['p6', 300]], launch=[450, 250]),
  # HIT: I KEEP IMPROVING — un solo puñetazo (salto temporal a bocajarro): si no entra, nada. Si entra, detiene el tiempo (esfera de cristal),
  # lo acribilla con golpes invisibles y libera el tiempo de golpe
  dict(ch='hit', form='base', cid='hit', mode='alt', name='I KEEP IMPROVING', flash='190,140,255',
       parts=[('Special_Pt1', None, 0, 3), ('Special_Acertou', None), ('Ultimate_IKeepImproving_Pt1', None, 14, None), ('Ultimate_IKeepImproving_Pt2', None), ('Ultimate_IKeepImproving_Pt3', None), ('Ultimate_IKeepImproving_Final', None)],
       open=dict(t='p1+0.17', type='melee', reach=170), miss='cut', hits=['p1+0.18', 'p2+0.35'] + ['p3+%s' % h for h in [0.0, 0.13, 0.47, 0.53, 0.87, 1.0, 1.13, 1.27]] + ['p4+0.1', 'p4+0.3'], fin='p5+0.1',
       at=[[0, 90]], launch=[800, 500],
       fx=[['p1+0.18', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 70, 1.2, 1], ['p2+0.02', 'zfxb', 'hitto_timeskip_sprite_Default', 'foe', 0, 70, 0.9, 1, 0.45], ['p5+0.1', 'zfxb', 'hitto_timeskip_sprite_TimeSkip_Desaparecer', 'foe', 0, 70, 1.4, 1], ['p5+0.1', 'zfxb', 'hitto_timerelease_effect_sprite_Frente', 'foe', -40, 70, 1.3, 1], ['p5+0.12', 'zfxa', 'explosao_Explosao15', 'foe', 0, 30, 0.9, 1], ['p3+0.0', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', -20, 50, 0.9, 1], ['p3+0.13', 'zfxb', 'hitto_special_hit_effect_sprite_Default', 'foe', 25, 95, 0.9, 1], ['p3+0.47', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 75, 0.9, 1], ['p3+0.53', 'zfxb', 'hitto_special_hit_effect_sprite_Default', 'foe', -30, 110, 0.9, 1], ['p3+0.87', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', -20, 50, 0.9, 1], ['p3+1.0', 'zfxb', 'hitto_special_hit_effect_sprite_Default', 'foe', 25, 95, 0.9, 1], ['p3+1.13', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 75, 0.9, 1], ['p3+1.27', 'zfxb', 'hitto_special_hit_effect_sprite_Default', 'foe', -30, 110, 0.9, 1], ['p4+0.1', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 80, 1.1, 1], ['p4+0.3', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 80, 1.1, 1]]),
  # ANDROIDE 18: ACCEL DANCE — se coloca el pelo, un paso y el PUÑETAZO (se ve el golpe): si no entra a bocajarro, nada. Si entra, baile de golpes y estallido final
  dict(ch='a18', form='base', cid='a18', mode='alt', name='ACCEL DANCE', flash='255,220,120',
       parts=[('Ultimate_AccelDance_Pt1', None, 7, None), ('Ultimate_AccelDance_Pt2', None), ('Ultimate_AccelDance_Pt3', None), ('Ultimate_AccelDance_Pt4', None), ('Ultimate_AccelDance_Final', None)],
       open=dict(t=0.84, type='melee', reach=165, dash=[0.41, 0.82, 250]), miss='cut', hits=[0.86, 'p1+0.05', 'p1+0.15', 'p2+0.1', 'p2+0.25', 'p2+0.4', 'p2+0.55', 'p2+0.7'], fin='p3+0.06',
       at=[[0, 90], ['p2+0.8', 90], ['p3', 30]], launch=[800, 550],
       fx=[[0.86, 'zfxb', 'explosao_sprite_Explosao8', 'foe', 0, 70, 0.6, 1], ['p3+0.06', 'zfxa', 'explosao_Explosao10', 'foe', 0, 40, 0.9, 1]]),
  # JIREN: BLAZING MAGNETRON — concentra el fuego y, a bocajarro, lo atrapa en su aro, lo arrastra y revienta todo en una cúpula de fuego
  dict(ch='jiren', form='base', cid='jiren', mode='rep', name='BLAZING MAGNETRON', flash='255,120,60',
       parts=[('Ultimate_BlazingMagnetron_Pt1', None), ('Ultimate_BlazingMagnetron_Acertou', None)],
       open=dict(t='p1+0.04', type='melee', reach=170), miss='cut', hits=['p1+0.06', 'p1+0.16', 'p1+0.26'], fin='p1+0.95', at=[[0, 95]], launch=[700, 800]),
  # TRUNKS DEL FUTURO: ESPADA DE LA ESPERANZA — desenvaina y lanza el tajo en media luna a bocajarro: si no entra, falla (animación de fallo).
  # Si entra: estocada, estalla la energía de la esperanza, la espada de energía gigante lo acribilla en el sitio y el tajo final vertical revienta en una columna de luz
  dict(ch='trunks', form='base', cid='miraitrunks', mode='rep', name='ESPADA DE LA ESPERANZA', flash='140,220,255',
       parts=[('Ultimate_SwordOfHope_Pt1', None, 19, 28), ('Ultimate_SwordOfHope_Pt1', 0.2, 29, None), ('Ultimate_SwordOfHope_Pt2', None, None, None, [2, 3, 4, 5, 6]), ('Ultimate_SwordOfHope_Pt3', None, None, None, True),
              ('Ultimate_SwordOfHope_Pt4', None, 12, 28, list(range(12, 25))), ('Ultimate_SwordOfHope_Final', None)],   # (en espejo los fotogramas que en el original miraban al otro lado)
       missParts=['Ultimate_SwordOfHope_Errou'],
       open=dict(t=0.6, type='melee', reach=175), miss='cut', hits=[0.61, 'p1+0.05'] + ['p4+0.10', 'p4+0.32', 'p4+0.54', 'p4+0.76', 'p4+0.98', 'p4+1.20', 'p4+1.42', 'p4+1.64'], fin='p5+0.9',
       at=[[0, 95], ['p3', 95], ['p4', 250], ['p4+1.6', 250], ['p5', 95]], az=[['p3', 0], ['p4', 130], ['p4+1.6', 130], ['p5', 0]], launch=[700, 900],
       fx=[[0.61, 'zfxb', 'trunksobjetos_sprite_Ult_Slash_Pt2', 'foe', 0, 70, 0.9, 1], ['p1+0.05', 'zfxb', 'trunksobjetos_sprite_Ult_Slash_Pt3', 'foe', 0, 70, 1.0, 1],
           ['p5+0.9', 'zfxb', 'trunksobjetos_sprite_Ult_FinalExplosion_Pt1', 'foe', 0, 0, 1.0, 1], ['p5+1.05', 'zfxb', 'trunksobjetos_sprite_Ult_FinalExplosion_Pt3', 'foe', 0, 0, 1.0, 1]]),
  # NAPPA: BREAK CANNON — carga el aura y lanza el zarpazo: si ese primer golpe a bocajarro no entra, se acaba. Si entra: zarpazos, embestida y el cañón a quemarropa
  dict(ch='nappa', form='base', cid='nappa', mode='rep', name='BREAK CANNON', flash='255,230,120',
       parts=[('Ultimate_BreakCannon_Pt1', None), ('Ultimate_BreakCannon_Pt2', None), ('Ultimate_BreakCannon_Pt3', None, 8, None), ('Ultimate_BreakCannon_Pt4', 0.5), ('Ultimate_BreakCannon_Pt5', None), ('Ultimate_BreakCannon_Final', None)],
       open=dict(t='p2+0.02', type='melee', reach=175), miss='cut', hits=['p2+0.04', 'p2+0.2', 'p2+0.4', 'p2+0.6', 'p3+0.05', 'p3+0.2', 'p3+0.35', 'p4+0.05'], fin='p4+0.15',
       at=[[0, 95], ['p2+0.55', 95], ['p3', 190]], push=[['p3', 0], ['p4+0.1', 120]], launch=[850, 300]),
  # JANEMBA: GARRA DE RAKSHASA (definitivo) — la estocada de la espada demoníaca a bocajarro: si no entra, nada. Si entra, tajos en media luna,
  # JANEMBA: GARRA DE RAKSHASA (definitivo) — estocada a bocajarro: si no entra, nada. Si entra, tajos en media luna, estocadas y la espada alzada
  # con la columna de energía que lo lanza al cielo (fotogramas en espejo: en el original se colocaba detrás del rival)
  dict(ch='janemba', form='base', cid='janemba', mode='rep', name='GARRA DE RAKSHASA', flash='230,90,255',
       parts=[('Special_RakshasasClaw_Pt1', None, None, None, list(range(1, 17))), ('Special_RakshasasClaw_Pt2', None, None, None, [i for i in range(29) if i not in (5, 6)])],
       open=dict(t=0.07, type='melee', reach=175), miss='cut', hits=[0.07, 0.19, 0.36, 0.48, 0.54, 0.7, 0.86, 'p1+0.3', 'p1+0.36', 'p1+0.66', 'p1+0.95'], fin='p1+1.24',
       at=[[0, 95]], launch=[250, 1100],
       fx=[['p1+0.66', 'zfxb', 'janemba_objetos_RakshasasClaw_Effect', 'foe', 0, 80, 1.0, 1], ['p1+1.24', 'zfxa', 'explosao_Explosao10', 'foe', 0, 40, 1.0, 1]]),
  # JANEMBA: LLUVIA DE AGUJAS (especial fuerte) — si está en línea y a su alcance, las agujas de luz lo acribillan
  dict(ch='janemba', form='base', cid='janemba', mode='slot:special2', special=True, name='LLUVIA DE AGUJAS', flash='255,140,220',
       parts=[('Ultimate_NeedleLightShower_Pt1', None), ('Ultimate_NeedleLightShower_Pt2', 0.9), ('Ultimate_NeedleLightShower_Final', None)],
       open=dict(t=0.47, type='beam', reach=560, h=170, grow=[0.47, 0.75, 560]), miss='play', hits=[0.5, 0.62, 0.74, 0.86, 0.98, 1.1, 1.22, 1.34, 1.46], fin='p2+0.12', beamHits=True, launch=[800, 400]),
  # ZAMASU: LIGHTNING OF ABSOLUTION — despliega las alas de luz; si el rival está a su alcance, lo eleva y lo castiga una lluvia de rayos divinos
  # ZAMASU: LIGHTNING OF ABSOLUTION — abre los portales del Juicio alrededor del rival (si está a su alcance, las cuchillas lo atrapan), despliega las alas
  # ZAMASU: LIGHTNING OF ABSOLUTION — se alza el ángel de luz; si el rival está cerca, las hojas de luz lo atrapan, lo castigan con destellos divinos
  # y el muro de luz final lo despide
  dict(ch='zamasu', form='base', cid='zamasu', mode='rep', name='LIGHTNING OF ABSOLUTION', flash='255,150,230',
       parts=[('Ultimate_LightningOfAbsolution', None), ('Ultimate_LightningOfAbsolution_Pt2', 1.6), ('Ultimate_LightningOfAbsolution_Pt3', None)],
       open=dict(t=0.41, type='area', reach=340, h=320), miss='play', hits=[0.42, 0.55] + [round(0.75 + 0.16 * i, 2) for i in range(10)], fin='p2+0.05', beamHits=True,
       fz=[[0.42, 0], [0.9, 70], [2.2, 90]], launch=[750, 600],
       fx=[[round(0.75 + 0.16 * i, 2), 'zfxb', 'zamasueffects_sprite_AttackLightEffect_Pt2', 'foe', (-30, 25, -5, 35)[i % 4], (60, 100, 80, 120)[i % 4], 1.0, 1] for i in range(10)]
          + [['p2+0.05', 'zfxb', 'zamasueffects_sprite_WallOfLight_Effect', 'foe', 0, 60, 1.6, 1], ['p2+0.05', 'zfxa', 'explosao_Explosao15', 'foe', 0, 20, 1.0, 1]]),
  # MORO: DEVORADOR DE PLANETAS — (animación en espejo: en el original mira al otro lado) alza los brazos, la esfera CRECE sobre sus manos,
  # toma impulso y la arroja hacia delante
  dict(ch='moro', form='base', cid='moro', mode='rep', name='DEVORADOR DE PLANETAS', flash='190,120,255',
       parts=[('UltimateAttack_Final', 1.0, 11, 12, True), ('UltimateAttack_Final', None, 12, 19, True), ('UltimateAttack_Final', 0.45, 19, None, True)],
       open=dict(t='p2', type='proj'), miss='play', orb=dict(t0=0.05, t1='p2', gt=0.8, key='esferadekigigante_Moro73_Ulltimate', oy=300, oy0=200, ox=25, sc=0.42, speed=950, x='moro73_lavaball_Explodindo', xs=1.1, r=190), launch=[650, 700]),
  # BILLS: la esfera de destrucción nace sobre su dedo, crece y la lanza (rápida, a donde estés)
  dict(ch='bills', form='base', cid='beerus', mode='rep', name='ESFERA DE LA DESTRUCCIÓN', flash='255,200,120',
       parts=[('Ultimate_BeerusBallOfDestruction', None, 2, 12), ('Ultimate_BeerusBall', None, 0, 7)],
       open=dict(t='p1+0.27', type='proj'), miss='play', orb=dict(t0=0.1, t1='p1+0.27', key='bills_Beerus_Ball', oy=360, oy0=150, sc=0.32, speed=1300, x='bills_Hakai_Destruction_Effect', xs=0.9, r=200), launch=[700, 750]),
  # ANDROIDE 17: SUPER ELECTRIC STRIKE — carga la electricidad en la mano y la dispara
  dict(ch='a17', form='base', cid='a17', mode='alt', name='SUPER ELECTRIC STRIKE', flash='140,255,160',
       parts=[('Ultimate_SuperElectricStrike', 0.75, 0, 4), ('Ultimate_SuperElectricStrike', None, 4, None)],
       open=dict(t=0.78, type='proj'), miss='play', orb=dict(t0=0.1, t1=0.78, key='android17_SuperElectricStrike_N_oEspelhado_Effect', oy=100, ox=60, sc=0.38, speed=1100, x='android17_SuperElectricStrike_N_oEspelhado_Destroy_Effect', xs=1.0, r=180), launch=[700, 500]),
  # FREEZER: DEATH BALL — levanta el dedo y la esfera CRECE sobre él antes de lanzarla
  dict(ch='freezer', form='base', cid='freezer', mode='rep', name='DEATH BALL', flash='255,150,90',
       parts=[('Special_YouMightNotSurviveThisTime_Pt1', None), ('Ultimate_DeathBall', 1.1, 0, 4), ('Ultimate_DeathBall', None, 4, None)],
       open=dict(t='p2+0.07', type='proj'), miss='play', fx=[[0.0, 'zfxb', 'freeza_efeitos_sprite_YMNSTT_Effect', 'self', 0, 60, 1.0, 0]],
       orb=dict(t0='p1+0.2', t1='p2+0.07', key='freeza_efeitos_DeathBall_Loop', oy=330, oy0=125, ox=10, ox0=18, sc=0.75, speed=900, x='freeza_efeitos_DeathBall_Explosion', xs=1.0, r=190), launch=[650, 700]),
  # KID BUU: PLANET BURST — la esfera rosa crece sobre él y la arroja
  dict(ch='kidbuu', form='base', cid='kidbuu', mode='alt', name='PLANET BURST', flash='255,130,210',
       parts=[('Ultimate_PlanetBurst', None)],
       open=dict(t=1.88, type='proj'), miss='play', orb=dict(t0=0.3, t1=1.88, key='kidbuu_e_cell_Planet_Buster_Ball', oy=330, oy0=170, sc=0.8, speed=900, x='kidbuu_e_cell_Planet_Buster_Explosion_Final', xs=0.9, r=190), launch=[650, 700]),
  # BROLY (LEGENDARIO): concentra la esfera verde en la mano y la lanza
  dict(ch='broly', form='lssj', cid='brolyz', mode='alt', name='METEORO GIGANTE', flash='140,255,90',
       parts=[('UltimateAttack', 0.9, 0, 5), ('UltimateAttack', None, 5, None)],
       open=dict(t=0.92, type='proj'), miss='play', orb=dict(t0=0.1, t1=0.92, key='esferadekigigante_Broly_Pt2', oy=140, ox=70, sc=0.85, speed=950, x='explosao_Explosao11', xs=1.0, r=190), launch=[700, 650]),
  # BABY: GRAN SIMIO DORADO — dispara el estallido verde (la onda Blutz) a bocajarro: si no le da, no se transforma y no pasa nada.
  # Si le da: columna de energía verde, destello, el Ozaru Dorado ruge (onda de choque) y descarga su furia en una explosión enorme
  # (el definitivo antiguo queda de alternativo, abajo + ESPACIO)
  dict(ch='baby', form='base', cid='baby', mode='alt', name='GRAN SIMIO DORADO', flash='255,210,90',
       parts=[('Ultimate_GreatApeAssault_Pt1', None), ('Ultimate_GreatApeAssault_Pt2', 1.2), ('Ultimate_GreatApeAssault_Pt3', None), ('Ultimate_GreatApeAssault_Pt4', 1.0, 0, 1),
              ('Ultimate_GreatApeAssault_Pt4', 0.8, 1, None), ('Ultimatel_GreatApeAssault_Final', 0.6)],
       open=dict(t=0.2, type='melee', reach=210), miss='cut', hits=[0.2, 'p1+0.4', 'p1+0.9', 'p3+0.2', 'p3+0.6', 'p4+0.1', 'p4+0.3', 'p4+0.5', 'p4+0.7', 'p5+0.2'], fin='p5+0.45',
       beamHits=True, at=[[0, 110], ['p2', 110], ['p3', 270]], fz=[['p1', 0], ['p1+0.6', 60], ['p3', 60], ['p4', 140]], launch=[900, 800],
       fx=[[0.2, 'zfxa', 'explosao_Explosao8', 'foe', 0, 70, 0.7, 1], ['p3+0.05', 'zfxb', 'explosao_sprite_Explosao13', 'self', 60, 120, 1.2, 1],
           ['p4+0.1', 'zfxb', 'explosao_sprite_Explosao14_Inimigo', 'foe', 0, 40, 1.1, 1], ['p5+0.45', 'zfxa', 'explosao_Explosao15', 'foe', 0, 20, 1.3, 1]]),
  # GOHAN DEL FUTURO: a bocajarro (si el primer golpe no entra, nada); combo en el sitio, lo lanza ARRIBA y lo atrapa con su onda vertical
  dict(ch='gohanf', form='base', cid='miraigohan', mode='alt', name='ÚLTIMA ESPERANZA', flash='255,230,120',
       parts=[('UltimateAttack_Pt1', None, 3, None), ('UltimateAttack_Pt2', None), ('UltimateAttack_Pt3', None), ('UltimateAttack_Pt4', None), ('UltimateAttack_Final', None)],
       open=dict(t=0.04, type='melee', reach=170), miss='cut', hits=[0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 1.0, 1.1, 'p2+0.03', 'p2+0.1'], fin='p3+0.05',
       fz=[[1.05, 0], [1.4, 430]], at=[[0, 90], [1.05, 90], [1.45, 15]], launch=[150, 900]),
]
SPECS += [
  # RADITZ: gira, se teletransporta y reaparece SOBRE el rival (si está a su alcance) y le descarga la energía rosa hacia abajo
  dict(ch='raditz', form='base', cid='raditz', mode='alt', name='TORMENTA DEL DOMINGO', flash='255,140,200',
       parts=[('UltimateAttack_Pt1', None), ('UltimateAttack_Pt2', 0.267), ('UltimateAttack_Pt3', 1.4), ('UltimateAttack_Final', 0.35)],
       open=dict(t='p2+0.04', type='area', reach=170, h=300, warp=['p2', 520, 210, 55]), miss='play', hits=['p2+0.1', 'p2+0.35', 'p2+0.6', 'p2+0.85', 'p2+1.1'], fin='p3+0.02',
       beamHits=True, az=[['p2', 0], ['p2+0.01', 210], ['p3', 210], ['p3+0.35', 0]], at=[['p2', 55]], launch=[500, 300]),
]

# ======================= ESPECIALES (técnicas fuertes con animaciones del original que no se usaban) =======================
# van a la primera ranura alternativa libre (specialAlt → skillAlt → special2Alt); 38 de Ki, 60 de daño
SPECS += [
  # HIT: GOLPE MORTAL — concentra el aura y suelta el puñetazo a bocajarro (si no entra, nada)
  dict(ch='hit', form='base', cid='hit', mode='sp', special=True, name='GOLPE MORTAL', flash='120,160,255',
       parts=[('Special_DeathBlow_Pt1', None), ('Special_DeathBlow_Pt2', 0.45), ('Special_DeathBlow_Final', 0.35)],
       open=dict(t='p2+0.02', type='melee', reach=165), miss='cut', fin='p2+0.03', launch=[900, 300],
       fx=[['p2+0.03', 'zfxb', 'hitto_special_impact_effect_sprite_Default', 'foe', 0, 70, 1.2, 1]]),
  # HIT: LIBERACIÓN DEL TIEMPO — puñetazo al aire que suelta la onda del tiempo congelado: le da si está en línea y a su alcance
  dict(ch='hit', form='base', cid='hit', mode='sp', special=True, name='LIBERACIÓN DEL TIEMPO', flash='120,180,255',
       parts=[('Special_TimeRelease', None)],
       open=dict(t=0.15, type='beam', reach=420, h=150, grow=[0.15, 0.4, 420]), miss='play', hits=[0.2, 0.3], fin=0.45, beamHits=True, launch=[800, 250],
       fx=[[0.15, 'zfxb', 'hitto_timerelease_effect_sprite_Frente', 'self', 150, 85, 1.0, 0]]),
  # FREEZER: NOVA STRIKE — se envuelve en energía mientras se eleva y se lanza en diagonal desde lo alto como un cometa (si no lo alcanza, nada)
  dict(ch='freezer', form='base', cid='freezer', mode='sp', special=True, name='NOVA STRIKE', flash='230,110,255',
       parts=[('Special_NovaStrike_Pt1', None, 0, 8), ('Special_NovaStrike_Pt2', 0.55), ('Special_NovaStrike_Final', None)],
       open=dict(t='p2', type='melee', reach=170, h=200, dash=['p1', 'p2', 1500]), miss='cut', fin='p2+0.03', launch=[950, 450],
       az=[[0, 0], ['p1', 300]], fx=[['p2+0.03', 'zfxa', 'explosao_Explosao10', 'foe', 0, 50, 0.9, 1]]),
  # MORO: SUPER COMBO — ráfaga de golpes de fuego a bocajarro (si el primero no entra, nada) y gancho final
  dict(ch='moro', form='base', cid='moro', mode='sp', special=True, name='COMBO DEVORADOR', flash='255,170,70',
       parts=[('Special_SuperCombo', None, 0, 16)], open=dict(t=0.12, type='melee', reach=165), miss='cut', hits=[0.13, 0.29, 0.47, 0.59], fin=0.88, at=[[0, 90]], launch=[800, 650]),
  # MORO: BOLA DE LAVA — la forma entre las manos, la lanza al cielo y CAE sobre el rival (se puede esquivar)
  dict(ch='moro', form='base', cid='moro', mode='sp', special=True, name='BOLA DE LAVA', flash='255,140,60',
       parts=[('Special_LavaBall', None)], open=dict(t=1.41, type='proj'), miss='play',
       orb=dict(t0=1.41, t1=1.41, set='zfxb', key='moro73_lavaball_sprite_Lancada', oy=200, ox=10, sc=0.9, grow=False, drop=650, speed=1300, x='moro73_lavaball_sprite_Explodindo', xs=1.0, xoy=20, r=170), launch=[600, 650]),
  # JIREN: GANCHO COLOSAL — concentra el fuego y suelta el gancho a bocajarro (si no entra, nada)
  dict(ch='jiren', form='base', cid='jiren', mode='sp', special=True, name='GANCHO COLOSAL', flash='255,120,60',
       parts=[('Special_ColossalUppercut', None)], open=dict(t=1.18, type='melee', reach=170), miss='cut', fin=1.19, launch=[300, 1000],
       fx=[[1.19, 'zfxb', 'jiren_efeitos_sprite_ColossalUppercut_Effect', 'foe', 0, 60, 1.0, 1]]),
  # JIREN: RÁFAGA INFINITA — puñetazos que lanzan llamaradas de presión: le dan si está en línea y a su alcance
  dict(ch='jiren', form='base', cid='jiren', mode='sp', special=True, name='RÁFAGA INFINITA', flash='255,140,70',
       parts=[('Special_InfinityRush_Chao', None)], open=dict(t=0.17, type='beam', reach=520, h=150, grow=[0.17, 0.45, 520]), miss='play',
       hits=[0.22, 0.33, 0.44, 0.56, 0.67], fin=0.8, beamHits=True, launch=[700, 300]),
  # JANEMBA: ESTOCADA SALVAJE — estira el brazo convertido en una estaca gigante: le da si está en línea y la punta lo alcanza
  dict(ch='janemba', form='base', cid='janemba', mode='slot:special', special=True, name='ESTOCADA SALVAJE', flash='200,80,255',
       parts=[('Special_SavageSkewer', None)], open=dict(t=0.15, type='beam', h=140), miss='play', hits=[0.4, 0.7, 1.0], fin=1.3, launch=[900, 300]),
  # JANEMBA: TAJO DEMONÍACO — un tajo de espada que abre una línea de energía rosa (en espejo: en el original miraba al otro lado)
  dict(ch='janemba', form='base', cid='janemba', mode='sp', special=True, name='TAJO DEMONÍACO', flash='255,90,220',
       parts=[('Special_DemonicBlade_Chao', None, None, None, True)], open=dict(t=0.12, type='beam', h=140), miss='play', hits=[0.15], fin=0.3, beamHits=True, launch=[800, 350]),
  # JANEMBA: BRAZO MÍSTICO — la espada se estira de golpe hacia delante
  dict(ch='janemba', form='base', cid='janemba', mode='sp', special=True, name='BRAZO MÍSTICO', flash='230,80,120',
       parts=[('Special_MysticalArm', 0.6)], open=dict(t=0.17, type='beam', h=130), miss='play', fin=0.36, launch=[700, 250]),
  # NAPPA: ROMPEBRAZOS — embiste corriendo hacia él y lo machaca a bocajarro (si el primer golpe no entra, nada) hasta hundirlo en el suelo
  dict(ch='nappa', form='base', cid='nappa', mode='sp', special=True, name='ROMPEBRAZOS', flash='255,220,90',
       parts=[('Special_ArmBreak', None)], open=dict(t=0.47, type='melee', reach=170, dash=[0.06, 0.46, 950]), miss='cut', hits=[0.48, 0.55], fin=0.88, at=[[0.47, 95]], launch=[550, 250],
       fx=[[0.88, 'zfxb', 'impactoderochas_sprite_Impacto', 'foe', 0, 0, 1.3, 1], [0.88, 'zfxb', 'impactoderochas_sprite_Rochas', 'foe', 0, 0, 1.0, 1]]),
]

# ======================= GOKU ULTRA EGO (pack de Andrés Gamen, en formato Z Legends 3: assets/zl3/m/gokuue*) =======================
SPECS += [
  # PUÑO DEL EGO — se lanza con el puño por delante dejando una estela magenta (si no lo alcanza, nada)
  dict(ch='goku', form='ue', cid='gokuue', mode='slot:skillAlt', special=True, name='PUÑO DEL EGO', flash='220,80,255',
       parts=[('Special_EgoFist_Pt1', None), ('Special_EgoFist_Final', 0.45)], open=dict(t='p1+0.03', type='melee', reach=175, dash=[0.04, 'p1+0.03', 1400]), miss='cut', fin='p1+0.05', launch=[950, 380],
       fx=[['p1+0.05', 'zfxa', 'explosao_Explosao10', 'foe', 0, 55, 0.8, 1]]),
  # RÁFAGA DEL EGO — embiste y, si el primer golpe entra, lo acribilla a tajos de energía; si no, se queda en el aire
  dict(ch='goku', form='ue', cid='gokuue', mode='slot:specialAlt', special=True, name='RÁFAGA DEL EGO', flash='230,90,255',
       parts=[('Special_EgoRush_Pt1', None), ('Special_EgoRush_Pt2', 0.14), ('Special_EgoRush_Acertou', None)], missParts=['Special_EgoRush_Errou'],
       open=dict(t='p2', type='melee', reach=175, dash=[0.02, 'p2', 1200]), miss='cut', hits=['p2+0.02', 'p2+0.14', 'p2+0.26', 'p2+0.38', 'p2+0.5'], fin='p2+0.6', at=[['p2', 90]], launch=[850, 600]),
  # HAKAI — la esfera de destrucción sale de la mano y vuela hacia él (se puede esquivar)
  dict(ch='goku', form='ue', cid='gokuue', mode='slot:special2Alt', special=True, name='HAKAI', flash='160,60,220',
       parts=[('Special_Hakai_Pt1', None), ('Special_Hakai_Final', 0.5)], open=dict(t='p1+0.02', type='proj'), miss='play',
       orb=dict(t0='p1', t1='p1+0.02', set='goku_ue_z', key='fx_hakai', xset='zfxa', oy=92, ox=55, sc=1.0, grow=False, speed=1150, x='bills_Hakai_Destruction_Effect', xs=0.8, r=170), launch=[650, 600]),
  # DOBLE KAMEHAMEHA — junto a Vegeta (sale en la animación original): le da si está en línea y a su alcance
  dict(ch='goku', form='ue', cid='gokuue', mode='slot:special', special=True, name='DOBLE KAMEHAMEHA', flash='200,120,255',
       parts=[('Special_DoubleKamehameha_Pt1', None), ('Special_DoubleKamehameha_Pt2', None), ('Special_DoubleKamehameha_Pt3', None), ('Special_DoubleKamehameha_Final', None)],
       open=dict(t='p3+0.03', type='beam', h=150), miss='play', hits=['p3+0.1', 'p3+0.25', 'p3+0.4', 'p3+0.55', 'p3+0.7'], fin='p3+0.85', beamHits=True, push=[['p3', 0], ['p3+0.85', 140]], launch=[900, 450]),
]
AUTO_UE = [dict(ch='goku', form='ue', cid='gokuue', mode='alt', name='KAMEHAMEHA DEL EGO', flash='210,90,255')]

# ======================= BROLY (Z, Super Saiyan Legendario): técnicas con sus animaciones de Z Legends 3 =======================
SPECS += [
  # LARIAT EXPRESS — embiste con el brazo cargado de energía verde; si no lo alcanza, se queda en nada
  dict(ch='broly', form='lssj', cid='brolyz', mode='slot:skillAlt', special=True, name='LARIAT EXPRESS', flash='140,255,170',
       parts=[('Special_LariatExpress_Pt1', None), ('Special_LariatExpress_Pt2', 0.3), ('Special_LariatExpress_Pt3', None)],
       open=dict(t='p2', type='melee', reach=180, dash=['p1', 'p2', 1500]), miss='cut', hits=['p2+0.02', 'p2+0.12'], fin='p2+0.3', launch=[1050, 420],
       fx=[['p2+0.03', 'zfxa', 'explosion_specialball_Jogador', 'foe', 0, 70, 0.9, 1]]),
  # CAÑÓN ERASER — carga el aura, alza la esfera verde y la arroja (se puede esquivar o chocar)
  dict(ch='broly', form='lssj', cid='brolyz', mode='slot:special', special=True, name='CAÑÓN ERASER', flash='120,255,140',
       parts=[('Special_EraserCannon', None)], open=dict(t=1.27, type='proj'), miss='play',
       orb=dict(t0=1.27, t1=1.27, key='esferadekigigante_Broly_Pt2', oy=125, ox=60, sc=0.55, speed=1050, x='explosion_specialball_Jogador', xs=1.4, r=150), launch=[700, 600]),
  # ERASER BLOW — forma la esfera en la mano y la estalla contra él a bocajarro
  dict(ch='broly', form='lssj', cid='brolyz', mode='slot:specialAlt', special=True, name='ERASER BLOW', flash='140,255,120',
       parts=[('Special_EraserBlow_Pt1', None), ('Special_EraserBlow_Acertou', None), ('Special_EraserBlow_Acertou_Pt2', None), ('Special_EraserBlow_Final', None)],
       open=dict(t='p1', type='melee', reach=150, dash=[0.3, 'p1', 700]), miss='cut', hits=['p1+0.03', 'p1+0.14'], fin='p1+0.3', launch=[1150, 650],
       fx=[['p1+0.13', 'zfxa', 'explosion_specialball_Jogador', 'foe', 0, 70, 1.1, 1]]),
  # GIGANTIC CLAW — zarpazo que libera una ráfaga de energía corta delante de él
  dict(ch='broly', form='lssj', cid='brolyz', mode='slot:special2Alt', special=True, name='GIGANTIC CLAW', flash='140,255,170',
       parts=[('Special_GiganticClaw_Pt1', None), ('Special_GiganticClaw_Pt2', None)],
       open=dict(t='p1+0.35', type='melee', reach=200), miss='cut', hits=['p1+0.36', 'p1+0.48'], fin='p1+0.6', launch=[900, 500]),
]

AUTO = [   # rayos: la animación entera; si está en línea y a su alcance (lo que mide la onda del sprite) se lo lleva por delante
  dict(ch='cell', form='perfect', cid='cell', mode='rep', name='SOLAR KAMEHAMEHA', flash='150,200,255'),
  dict(ch='gohan2', form='base', cid='gohanssj2', mode='rep', name='FATHER SON KAMEHAMEHA', flash='150,200,255'),
  dict(ch='gogeta4', form='base', cid='gogetassj4', mode='rep', name='BIG BANG KAMEHAMEHA X100', flash='255,120,90'),
  dict(ch='vegito', form='blue', cid='vegettoblue', mode='rep', name='FINAL KAMEHAMEHA', flash='120,200,255'),
  dict(ch='vegeta', form='ssj', cid='vegetassj', mode='ssjff', name='FINAL FLASH', flash='255,240,140'),
  dict(ch='gogeta', form='blue', cid='gogetablue', mode='altslot', name='ULTIMATE KAMEHAMEHA', flash='120,200,255'),
]
AUTO += AUTO_UE
