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
       open=dict(t=2.53, type='proj'), miss='play', orb=dict(t0=0.25, t1=2.53, key='esferadekigigante_Goku', oy=370, sc=0.45, speed=900, x='explosao_Explosao15', xs=0.9, r=190),
       launch=[500, 700]),
  # GOKU SSJ: RÁFAGA SUPER SAIYAN — (la del original con el pelo de SSJ1/2; el Meteor Smash era en SSJ3, forma que aquí no tiene)
  # a bocajarro: si el primer puñetazo no entra, nada. Ráfaga en el sitio (sin mover a nadie), se aparta, estalla el aura y Kamehameha dorado
  dict(ch='goku', form='ssj1', cid='gokussj', mode='alt', name='RÁFAGA SUPER SAIYAN', flash='255,215,60',
       parts=[('UltimateSsj2_Pt1', None, 0, 9), ('UltimateSsj2_Pt1', None, 11, 21), ('UltimateSsj2_Pt1', None, 23, 24), ('UltimateSsj2_Pt1', None, 26, 31), ('UltimateSsj2_Pt1', None, 33, None),   # (sin los fotogramas de teletransporte: los golpes, seguidos)
              ('UltimateSsj2_Pt2', None), ('UltimateSsj2_Pt3', None), ('UltimateSsj2_Pt4', 0.8), ('UltimateSsj2_Final', None)],
       open=dict(t=0.3, type='melee', reach=150), miss='cut', hits=[0.31, 0.5, 0.66, 'p1+0.02', 'p1+0.2', 'p1+0.4', 'p2+0.02', 'p3+0.02', 'p3+0.2', 'p4+0.02', 'p6+0.2', 'p7+0.05', 'p7+0.3', 'p7+0.55'],
       fin='p8+0.02', at=[[0, 80], ['p5', 80], ['p6', 230]], push=[['p6', 0], ['p8', 140]], launch=[850, 450]),
  # GOKU BLUE: GALICK KAMEHAMEHA — acometida: si no lo alcanza y le da el primer golpe, se acaba. Combo en el sitio y la onda final
  dict(ch='goku', form='blue', cid='gokublue', mode='alt', name='GALICK KAMEHAMEHA', flash='120,200,255',
       parts=[(GB + 'Pt1', None), (GB + 'Pt2', None), (GB + 'Pt3', None), (GB + 'Pt4', None), (GB + 'Pt5', None), (GB + 'Pt6', None, 0, 24), (GB + 'Pt7', None),
              (GB + 'Pt8', None), (GB + 'Pt9', None, 0, 12), (GB + 'Pt10', None), (GB + 'Pt11', None), (GB + 'Pt12', None), (GB + 'Pt13', None), (GB + 'Final', None)],
       open=dict(t=1.24, type='melee', reach=160, dash=[0.73, 1.24, 1000]), miss='cut',
       hits=[1.3, 1.5, 1.7, 1.9, 2.2, 2.45, 2.7, 2.95, 3.2, 3.45, 3.85, 4.1, 4.3, 6.15, 6.3, 6.45], fin=6.6, at=[[1.24, 80], [4.45, 80], [4.9, 270]], launch=[800, 500]),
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
       open=dict(t=2.4, type='beam', reach=1700, h=130), miss='play', fin=2.55, beamHits=True, launch=[900, 300],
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
  # HIT: I KEEP IMPROVING — carga corta, salto temporal hasta él (si está cerca) y el primer golpe: si no entra, nada. Golpes en el sitio y remate
  dict(ch='hit', form='base', cid='hit', mode='alt', name='I KEEP IMPROVING', flash='190,140,255',
       parts=[('Ultimate_IKeepImproving_Pt1', None, 20, None), ('Ultimate_IKeepImproving_Pt2', None), ('Ultimate_IKeepImproving_Pt3', None), ('Ultimate_IKeepImproving_Final', None)],
       open=dict(t='p1+1.0', type='melee', reach=175), miss='cut', hits=['p1+1.02', 'p1+1.15', 'p1+1.3', 'p1+1.45', 'p2+0.05', 'p2+0.2', 'p2+0.35', 'p2+0.5'], fin='p3+0.05',
       at=[[0, 90]], launch=[750, 500]),
  # ANDROIDE 18: ACCEL DANCE — arranca con la patada: si no le da a bocajarro, nada. Baile de golpes sin moverlo y el estallido final
  dict(ch='a18', form='base', cid='a18', mode='alt', name='ACCEL DANCE', flash='255,220,120',
       parts=[('Ultimate_AccelDance_Pt1', None, 9, None), ('Ultimate_AccelDance_Pt2', None), ('Ultimate_AccelDance_Pt3', None), ('Ultimate_AccelDance_Pt4', None), ('Ultimate_AccelDance_Final', None)],
       open=dict(t=0.05, type='melee', reach=170), miss='cut', hits=[0.06, 0.42, 'p1+0.05', 'p1+0.15', 'p2+0.1', 'p2+0.25', 'p2+0.4', 'p2+0.55', 'p2+0.7'], fin='p3+0.06',
       at=[[0, 90], ['p2+0.8', 90], ['p3', 30]], launch=[800, 550]),
  # JIREN: BLAZING MAGNETRON — concentra el fuego y, a bocajarro, lo atrapa en su aro, lo arrastra y revienta todo en una cúpula de fuego
  dict(ch='jiren', form='base', cid='jiren', mode='rep', name='BLAZING MAGNETRON', flash='255,120,60',
       parts=[('Ultimate_BlazingMagnetron_Pt1', None), ('Ultimate_BlazingMagnetron_Acertou', None)],
       open=dict(t='p1+0.04', type='melee', reach=170), miss='cut', hits=['p1+0.06', 'p1+0.16', 'p1+0.26'], fin='p1+0.95', at=[[0, 95]], launch=[700, 800]),
  # TRUNKS DEL FUTURO: ESPADA DE LA ESPERANZA — se transforma, desenvaina y, en el PRIMER TAJO a bocajarro, decide: si no entra, su animación de fallo
  dict(ch='trunks', form='base', cid='miraitrunks', mode='rep', name='ESPADA DE LA ESPERANZA', flash='140,220,255',
       parts=[('Ultimate_SwordOfHope_Pt1', None, 0, 8), ('Ultimate_SwordOfHope_Pt2', None), ('Ultimate_SwordOfHope_Pt3', None), ('Ultimate_SwordOfHope_Pt4', None, 0, 30), ('Ultimate_SwordOfHope_Final', None)],
       missParts=['Ultimate_SwordOfHope_Errou'],
       open=dict(t='p3+0.48', type='melee', reach=180), miss='cut', hits=['p3+0.55', 'p3+0.7', 'p3+0.85', 'p3+1.0', 'p3+1.3', 'p3+1.5', 'p3+1.7', 'p3+1.9', 'p3+2.1', 'p3+2.4', 'p3+2.7', 'p4+0.1', 'p4+0.3'], fin='p4+1.3',
       at=[[0, 95]], launch=[800, 750]),
  # NAPPA: BREAK CANNON — carga el aura y lanza el zarpazo: si ese primer golpe a bocajarro no entra, se acaba. Si entra: zarpazos, embestida y el cañón a quemarropa
  dict(ch='nappa', form='base', cid='nappa', mode='rep', name='BREAK CANNON', flash='255,230,120',
       parts=[('Ultimate_BreakCannon_Pt1', None), ('Ultimate_BreakCannon_Pt2', None), ('Ultimate_BreakCannon_Pt3', None, 8, None), ('Ultimate_BreakCannon_Pt4', 0.5), ('Ultimate_BreakCannon_Pt5', None), ('Ultimate_BreakCannon_Final', None)],
       open=dict(t='p2+0.02', type='melee', reach=175), miss='cut', hits=['p2+0.04', 'p2+0.2', 'p2+0.4', 'p2+0.6', 'p3+0.05', 'p3+0.2', 'p3+0.35', 'p4+0.05'], fin='p4+0.15',
       at=[[0, 95], ['p2+0.55', 95], ['p3', 190]], push=[['p3', 0], ['p4+0.1', 120]], launch=[850, 300]),
  # JANEMBA: NEEDLE LIGHT SHOWER — lluvia de agujas de luz: el aguacero dura y le da si está a su alcance
  dict(ch='janemba', form='base', cid='janemba', mode='rep', name='NEEDLE LIGHT SHOWER', flash='255,140,220',
       parts=[('Ultimate_NeedleLightShower_Pt1', None), ('Ultimate_NeedleLightShower_Pt2', 0.9), ('Ultimate_NeedleLightShower_Final', None)],
       open=dict(t=0.47, type='beam', reach=560, h=170), miss='play', hits=[0.5, 0.62, 0.74, 0.86, 0.98, 1.1, 1.22, 1.34, 1.46], fin='p2+0.12', beamHits=True, launch=[800, 400], fz=[[0.47, 0], [1.2, 70]],
       fx=[['p2+0.12', 'zfxa', 'explosao_Explosao10', 'foe', 0, 30, 1.0, 1]]),
  # ZAMASU: LIGHTNING OF ABSOLUTION — despliega las alas de luz; si el rival está a su alcance, lo eleva y lo castiga una lluvia de rayos divinos
  # (uno tras otro, a izquierda y derecha) hasta el estallido final de luz
  dict(ch='zamasu', form='base', cid='zamasu', mode='rep', name='LIGHTNING OF ABSOLUTION', flash='255,150,230',
       parts=[('Ultimate_LightningOfAbsolution', None), ('Ultimate_LightningOfAbsolution_Pt2', 1.6), ('Ultimate_LightningOfAbsolution_Pt3', None)],
       open=dict(t=0.42, type='area', reach=600, h=320), miss='play', hits=[round(0.5 + 0.15 * i, 2) for i in range(12)], fin='p2+0.05', beamHits=True,
       fz=[[0.42, 0], [0.9, 190], [2.2, 230]], launch=[700, 650],
       fx=[[round(0.5 + 0.15 * i, 2), 'zfxa', 'lightinggranade_Jogador_Acertou' if i % 2 else 'lightinggranade_Inimigo_Acertou', 'foe', (-40, 30, -10, 45)[i % 4], (40, 90, 60, 110)[i % 4], 0.55 + 0.1 * (i % 3), 1] for i in range(12)]
          + [['p2+0.05', 'zfxa', 'explosao_Explosao15', 'foe', 0, 20, 1.1, 1]]),
  # MORO: alza la esfera de energía robada, bien por encima, y se la lanza
  dict(ch='moro', form='base', cid='moro', mode='rep', name='DEVORADOR DE PLANETAS', flash='190,120,255',
       parts=[('UltimateAttack_Pt1', None), ('UltimateAttack_Final', None, 0, 7)],
       open=dict(t=1.1, type='proj'), miss='play', orb=dict(t0=0.15, t1=1.1, key='esferadekigigante_Moro73_Ulltimate', oy=420, sc=0.7, speed=850, x='moro73_lavaball_Explodindo', xs=1.0, r=190), launch=[650, 700]),
  # BILLS: la esfera de destrucción nace sobre su dedo, crece y la lanza (rápida, a donde estés)
  dict(ch='bills', form='base', cid='beerus', mode='rep', name='ESFERA DE LA DESTRUCCIÓN', flash='255,200,120',
       parts=[('Ultimate_BeerusBallOfDestruction', None, 2, 12), ('Ultimate_BeerusBall', None, 0, 7)],
       open=dict(t='p1+0.27', type='proj'), miss='play', orb=dict(t0=0.1, t1='p1+0.27', key='bills_Beerus_Ball', oy=360, sc=0.32, speed=1300, x='bills_Hakai_Destruction_Effect', xs=0.9, r=200), launch=[700, 750]),
  # ANDROIDE 17: SUPER ELECTRIC STRIKE — carga la electricidad en la mano y la dispara
  dict(ch='a17', form='base', cid='a17', mode='alt', name='SUPER ELECTRIC STRIKE', flash='140,255,160',
       parts=[('Ultimate_SuperElectricStrike', 0.75, 0, 4), ('Ultimate_SuperElectricStrike', None, 4, None)],
       open=dict(t=0.78, type='proj'), miss='play', orb=dict(t0=0.1, t1=0.78, key='android17_SuperElectricStrike_N_oEspelhado_Effect', oy=100, ox=60, sc=0.38, speed=1100, x='android17_SuperElectricStrike_N_oEspelhado_Destroy_Effect', xs=1.0, r=180), launch=[700, 500]),
  # FREEZER: DEATH BALL — levanta el dedo y la esfera CRECE sobre él antes de lanzarla
  dict(ch='freezer', form='base', cid='freezer', mode='rep', name='DEATH BALL', flash='255,150,90',
       parts=[('Ultimate_DeathBall', 1.0, 0, 4), ('Ultimate_DeathBall', None, 4, None)],
       open=dict(t=1.07, type='proj'), miss='play', orb=dict(t0=0.1, t1=1.07, key='freeza_efeitos_DeathBall_Loop', oy=330, ox=10, sc=0.75, speed=900, x='freeza_efeitos_DeathBall_Explosion', xs=1.0, r=190), launch=[650, 700]),
  # KID BUU: PLANET BURST — la esfera rosa crece sobre él y la arroja
  dict(ch='kidbuu', form='base', cid='kidbuu', mode='alt', name='PLANET BURST', flash='255,130,210',
       parts=[('Ultimate_PlanetBurst', None)],
       open=dict(t=1.88, type='proj'), miss='play', orb=dict(t0=0.3, t1=1.88, key='kidbuu_e_cell_Planet_Buster_Ball', oy=330, sc=0.8, speed=900, x='kidbuu_e_cell_Planet_Buster_Explosion_Final', xs=0.9, r=190), launch=[650, 700]),
  # BROLY (LEGENDARIO): concentra la esfera verde en la mano y la lanza
  dict(ch='broly', form='lssj', cid='brolyz', mode='alt', name='METEORO GIGANTE', flash='140,255,90',
       parts=[('UltimateAttack', 0.9, 0, 5), ('UltimateAttack', None, 5, None)],
       open=dict(t=0.92, type='proj'), miss='play', orb=dict(t0=0.1, t1=0.92, key='esferadekigigante_Broly_Pt2', oy=140, ox=70, sc=0.5, speed=950, x='explosao_Explosao11', xs=1.0, r=190), launch=[700, 650]),
  # BABY: GRAN SIMIO DORADO — se transforma en el Ozaru dorado, ruge y lo arrasa todo a su alrededor (el definitivo antiguo queda de alternativo)
  dict(ch='baby', form='base', cid='baby', mode='alt', name='GRAN SIMIO DORADO', flash='255,210,90',
       parts=[('Ultimate_GreatApeAssault_Pt1', None), ('Ultimate_GreatApeAssault_Pt2', None), ('Ultimate_GreatApeAssault_Pt3', None), ('Ultimate_GreatApeAssault_Pt4', None, 0, 1),
              ('Ultimate_GreatApeAssault_Pt4', 1.3, 1, None), ('Ultimatel_GreatApeAssault_Final', 0.9)],
       open=dict(t='p5+0.05', type='area', reach=420, h=320), miss='play', hits=['p5+0.1', 'p5+0.25', 'p5+0.4', 'p5+0.55'], fin='p5+0.75', beamHits=True, launch=[800, 800]),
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
AUTO = [   # rayos: la animación entera; si está en línea y a su alcance (lo que mide la onda del sprite) se lo lleva por delante
  dict(ch='cell', form='perfect', cid='cell', mode='rep', name='SOLAR KAMEHAMEHA', flash='150,200,255'),
  dict(ch='gohan2', form='base', cid='gohanssj2', mode='rep', name='FATHER SON KAMEHAMEHA', flash='150,200,255'),
  dict(ch='gogeta4', form='base', cid='gogetassj4', mode='rep', name='BIG BANG KAMEHAMEHA X100', flash='255,120,90'),
  dict(ch='vegito', form='blue', cid='vegettoblue', mode='rep', name='FINAL KAMEHAMEHA', flash='120,200,255'),
  dict(ch='vegeta', form='ssj', cid='vegetassj', mode='ssjff', name='FINAL FLASH', flash='255,240,140'),
  dict(ch='gogeta', form='blue', cid='gogetablue', mode='altslot', name='ULTIMATE KAMEHAMEHA', flash='120,200,255'),
]
