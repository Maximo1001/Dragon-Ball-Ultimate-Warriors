# Arquitectura (resumen)
- **Datos vs motor**: personajes, formas, ataques, habilidades y escenarios son DATOS (`js/data`). El motor (`entities`, `systems`, `world`) no conoce a Goku ni al Saibaman.
- **Fighter** unifica jugador y enemigos; solo cambia quién rellena `intent` (Player=teclado, Enemy=IA por nombre). Estados: idle/walk/run, attack, cast, charge, transform, hurt, knockdown, dying.
- **Formas/transformaciones**: `character.forms[id]` = {spriteSet, anims, mods, next, cost, aura, sequence}. `T` avanza a `form.next` (o vuelve a base si no hay). `setForm` cambia set de sprites y recalcula stats conservando % de vida.
- **Animaciones**: `Animator` reproduce {frames, fps|dur, loop, next, removeOnDone}. `next` encadena (muerte→explosión→eliminar).
- **Combate**: hitbox por ataque (alcance en X delante del atacante) vs hurtbox del objetivo + tolerancia de profundidad. Pendiente: hitboxes por fotograma.
- **Bucle**: paso fijo 60 Hz con acumulador (independiente de FPS), render separado. Pools para partículas y proyectiles; descarte de entidades fuera de pantalla.
- **Escenas**: loading → title → playing ⇄ paused → gameover/victory. Errores de carga y de JS se muestran en pantalla.
- **Oleadas**: `stage.encounters` bloquea la cámara, genera enemigos fuera de pantalla y libera al limpiar (GO ►).

## Novedades de esta fase (v0.3)

### Sistemas
- **Fondos con imagen** (`assets/backgrounds/`, `Stage.drawImageBg`): cielo en parallax + suelo a 1:1, mosaico espejado sin costuras. Cada escenario declara `bg: {img, floor?, split, parallax}` en `js/data/stages.js`. Escenarios: Kame House, Montañas, Namek, Torneo de las Artes Marciales, Torneo del Poder.
- **Kit fijo por forma**: se eliminó la pantalla de elegir habilidades y el visor de animaciones. Cada personaje y cada forma define su kit (U disparo · I especial · O movimiento · ESPACIO definitivo) en `characters.js` (`skills`) con técnicas en `skills.js` y `skillsExtra.js`.
- **Entradas animadas** (`character.intro` + `Fighter.startIntro`): Kefla (fusión de Caulifla y Kale -> Super Saiyan), Gohan Bestia (Gohan -> Bestia, sin vuelta atrás: `lockForm`) y Gogeta (baile de la fusión). Reutiliza el mecanismo de transformación sin coste.
- **Historia de personaje** (`js/data/campaigns.js`): 3 capítulos por guerrero con escenario, texto, oleadas y rival. Se juega como una campaña Arcade con lista propia (`World.list`).
- **Orbes de Ki procedurales** (`skill.orb`) y **esfera por etapas** (`sprite.stages` en `GenkiBall`, usada en la Esfera del Juicio con Zamasu).
- **Haces**: el daño empieza en el cuerpo del lanzador (antes en la mano, no golpeaba a corta distancia).
- **Menús v2** (`js/ui/Menus.js`): título, menú principal, selección de modo, selección de personaje con rejilla desplazable. Tipografía de todo el juego mejorada (`UI.text`).
- **Controles táctiles** rediseñados para dos pulgares (técnicas en arco sobre el botón de ataque).

### Personajes jugables (11)
Goku (Base, SSJ) · Goku SSJ God (God, Blue) · Hit · Kefla (Base, SSJ; entra fusionándose) · Super Buu (Zamasu absorbido) · Gohan Bestia (entra transformándose) · Gogeta (Base, SSJ, Blue; entra con el baile) · Goku Black (Base, SSJ, Rose) · Vegeta (Base, Blue Full Power, Ultra Ego) · Kid Buu · Bills.

### Herramientas de sprites (`tools/`)
- `export_sheet.py` / `slicer.py`: trocean una hoja de sprites (detección de componentes conexos) a `NNN.png` numerados.
- `import_slices.py`: mete un set en el manifiesto sin tocar los demás (`--aura`, `--fx`, `--beam`, `--scale` para sprites de alta resolución).
- `patch_manifest.py`: utilidades del manifiesto (anclajes de fotogramas con dos personajes).
Flujo para añadir un personaje: trocear -> numerar -> mapear animaciones en `characters.js` -> kit en `skillsExtra.js` -> añadir a `DB.PLAYABLE`.

### Verificación realizada
Prueba de humo en navegador sin interfaz: 11 personajes x todas las formas x las 4 técnicas del kit, sin excepciones, sin fotogramas inexistentes y 0 errores de carga de imágenes. Todos los personajes se probaron también como enemigos.

### Errores conocidos / pendiente
- Fotogramas elegidos a ojo (revisar en juego): caminar de Goku God (21), carga de Ki de Goku Black base (6), disparo de Black SSJ (46/47) y lanzamiento de su esfera (94), vestimenta de Gogeta Blue (mezcla de frames de dos outfits del zip).
- Varias animaciones usan un único fotograma por estado (sin ciclo de caminar).
- Los kits sin sprites propios usan técnicas genéricas con orbe procedural (Hit, Kefla base, Gogeta base/SSJ).
- La Historia usa oleadas de Saibamans y rivales jugables como jefes; sin diálogos ni escenas aún.
- Turles: sin cambios (no se concretó qué había que corregir).
- Sonido: sin sonidos propios para las técnicas nuevas.

### Historia con diálogos y escenas (v0.4)
- `js/data/storyLines.js`: guion de cada personaje (intro, 3 capítulos con `pre` / `boss` / `post`, epílogo). Se fusiona con `campaigns.js`. Línea = `[quién, texto]` (`'n'` = narrador).
- `js/ui/Story.js`: escena `dialogue` con retratos, texto que se escribe solo y dos modos: `scene` (fondo del escenario + los dos luchadores) y `overlay` (el combate congelado detrás: diálogo del jefe al aparecer).
- Flujo: intro -> cartela de etapa -> escena previa -> combate (diálogo del jefe) -> escena posterior -> resumen; en el último capítulo, epílogo y resultados (`Game.startChapter` / `Game.finishChapter`).
- `tools/build_single.py`: genera un único HTML (sprites y fondos incrustados) para publicarlo como página jugable.

### Fase v0.5 (correcciones, Goku unificado, 1 vs 1, nuevos personajes)
- **Crash general**: la pantalla de Controles reventaba al listar los personajes nuevos (página fuera de rango); además `Game.frame` ya no se congela ante una excepción: muestra el error y vuelve al menú.
- **Cuelgue de Vegeta Ultra Ego**: el 4.º golpe del combo no tenía animación y se quedaba atascado. Ahora `Fighter.play` usa el golpe anterior o una animación FINITA de respaldo.
- **Teletransporte unificado**: el luchador se desvanece y reaparece con su propio sprite (ya no salen fotogramas de efectos).
- **Fondos**: cada mapa es una imagen estática de una sola pantalla (sin parallax ni repetición, sin suelo superpuesto). 14 mapas; `DB.StageList`. Las oleadas salen una tras otra. Selector de escenario ANTES del personaje (Supervivencia, Entrenamiento y 1 vs 1).
- **Goku unificado**: Base > Kaioken > Super Saiyan > God > Blue > Ultra Instinto, cada forma con su kit y sus sprites (hojas leídas FILA A FILA: quieto, caminar, correr, salto, combos, daño, carga, Ki, Kamehameha). Haces recortados sin el personaje y alineados sobre el eje del tubo (`tools/import_slices.py --beamx`).
- **Animaciones iniciales no jugables** (`js/ui/Intro.js`, `DB.Intros`): Kefla (Caulifla y Kale a la vez, fusión, esfera, Kefla, SSJ), Gogeta (baile de la fusión a la vez), Gohan Bestia y Black Freezer. Al terminar empieza el combate con la forma final.
- **Sprites de alta resolución** (`frame.s`): Super Buu se importa a tamaño nativo y nítido (`--draw1`). `DB.drawFrame` convierte `opts.scale` a la escala propia del fotograma.
- **Modo 1 contra la CPU** (`World.updateVersus`, `js/ui/VersusHUD.js`): una línea de combate, rondas al mejor de 3, 99 s, K.O., 3 dificultades. Flujo: escenario > tu guerrero > rival.
- **Personajes nuevos**: Krillin, Moro y Black Freezer (con historia de 4 capítulos). Total: 13 jugables.
- **Controles táctiles** con botones de cristal por colores y tipografía Bangers (Google Fonts, Impact de respaldo).
- **Herramientas de prueba** (en el chat de trabajo, no incluidas): validador de datos (frames, animaciones, técnicas, transformaciones), fuzz de entradas aleatorias, partida automática por todos los modos y prueba de visibilidad de cada personaje/forma.

### Fase v0.6 (actualización definitiva)
- **Vista adaptable** (`Game.resize`): la altura lógica es fija (540) y el ANCHO crece con la pantalla (16:9 → 960, móviles 19.5:9 → 1170, ultrapanorámicas → 1280). Los menús se diseñan en 960 (`Config.UI_W`) y se centran con el margen `Config.OX`; el mundo, el HUD y los controles táctiles ocupan todo el ancho. `UI.cover` dibuja fondos sin deformar.
- **Tipografías incluidas** (`assets/fonts`): Bangers para títulos y Saira Condensed para textos. Funcionan sin conexión (el build de un solo archivo las incrusta).
- **HUD nuevo**: placa inclinada, retrato con anillo dorado y estrellas de forma, vida sesgada con estela de daño y Ki en 10 celdas.
- **Bolas de Ki estilo anime** (`Projectile.drawOrb`): bandas de color planas, núcleo blanco, chispas y estela en tres capas. Corregido un fallo que dejaba la edad del proyectil sin iniciar (los orbes no se veían).
- **Controles táctiles compactos**: botones pequeños en arco alrededor del ataque, anclados a la esquina real, semitransparentes y sin rótulos; un anillo indica el Ki disponible para cada técnica.
- **Modo 1 VS 1 en 3D** (`js/world/Arena3D.js`): plataforma del Torneo del Poder con proyección en perspectiva real (cámara con dolly y zoom según la distancia), sprites como billboards escalados por profundidad, movimiento libre en profundidad y esquiva lateral real. **BARRERA DE ENERGÍA** en el borde: un golpe fuerte que te estampa contra ella quita un 3–6% de vida (sin ring out). **CHOQUE DE RAYOS**: si dos rayos se encuentran (o uno alcanza a un rival que está cargando el suyo), se bloquean y gana quien machaque J más rápido; barra de pulso en pantalla. IA del duelo justa: tiempo de reacción humano por dificultad, pausas entre combos, responde a los rayos con otro rayo o se aparta de lado. Más vida en el duelo (combates más largos y tácticos).
- **Personajes nuevos**: Piccolo, Bardock (Base → SSJ), Broly (Base → SSJ Legendario), Vegito (Base → SSJ → SSJ2 → Blue, con animación inicial Potara) y Raditz (jefe NO jugable, capítulo 1 de Goku y Piccolo). Historias propias para los cuatro jugables. Total: 17 jugables.
- **Caminar revisado** en todas las formas (Kaioken, UI, Gogeta, Black Freezer, Vegito SSJ, Raditz, Vegeta Blue, Black SSJ...).
- **Goku Ultra Ego** (set `goku_ue`, fotogramas sueltos reducidos a su resolución nativa con `scripts/native.py`): Ki Ego, Puño destructor, Esfera de destrucción, Embestida Ego, Bola de destrucción y Kamehameha Ego. **Última transformación a elegir** en la selección de personaje (Ultra Instinto o Ultra Ego, tecla E o clic): `character.finalChoice`, `loadout.finalForm`, `Settings.finalForms`; `Fighter.setForm` sustituye el `next` de la forma anterior. La animación de entrada vive en la forma de destino (`anims.transformIn`).
- **Vegito Ultra Instinto Ego** (set `vegito_ue`): nueva forma final tras el Blue, con Ki Ego, Lluvia Ego, Kamehameha, Ráfaga instintiva, Kamehameha Final Ego y Explosión Ego.
- **Anclajes corregidos** (`tools/fix_anchors.py`, OpenCV): en los fotogramas con aura/efectos (cargar Ki, transformaciones) el ancla se calculaba sobre la imagen entera y el personaje "saltaba" de sitio. Ahora se localiza al personaje dentro del fotograma y el ancla va a sus pies. También se arregló un `ctx.save()` tragado por un comentario en `Effects.drawAura` y otro en `tryTransform`; `check.sh` incluye `scripts/comment_scan.py` para detectar ese error.
- **Vegetto**: su forma base usaba fotogramas de Vegeta (el set incluye la intro Potara); ahora usa los suyos. Retrato en Blue y nombre VEGETTO.
- **Técnicas recortadas de nuevo** (`tools/skill_crops.py`) y bolas de Ki procedurales donde la hoja traía piezas con el personaje dentro. **Haz procedural estilo anime** (`Beam.drawProc`, `skill.proc`) para Goku Blue.
- **Kaioken**: re-extraído desde la hoja JPG con un recorte mejor (sin agujeros ni motas).
- **Movimientos nuevos**: BLOQUEO + ATAQUE = Rompeguardia (imparable, 12 Ki); CARGAR + ATAQUE = Explosión de Ki (aparta a todos, 20 Ki). La IA del duelo los usa.
- **Arena 1 VS 1 más grande** (radio 1000 x 400).
- **Auras estilo anime** (`Effects.drawAura`, dos pasadas): llamas en lágrima con lenguas que suben, chispas, polvo del suelo y un contorno frontal translúcido; relámpagos en SSJ2, Legendario, Ego, Bestia, Ultra, Kefla y Rosé (`Fighter.auraBolts` o `form.aura.bolts`).
- **Impactos**: estrella de impacto (`Effects.burst`), chispas rápidas dibujadas como trazos y tajo de energía en las técnicas cuerpo a cuerpo (`Effects.slash`).
- **Rayos**: resplandor del color del propio rayo (`DB.Beam.tint`), destellos en la mano y en la cabeza y chispas a lo largo.
- **1 VS 1**: HUD nuevo (retratos, vida sesgada con estela, Ki en celdas, forma actual, contador de combo, estrellas de rondas); ESQUIVA Z (bloqueo + esquiva justo antes del golpe, 25 Ki: apareces detrás del rival; la IA también la usa); K.O. a cámara lenta con zoom; cráteres donde caen los derribos; rocas flotando en el vacío.
- **VUELO en el 1 VS 1** (`Fighter.startFly / flyMove / land`): salto + salto en el aire = volar; arriba/abajo cambian la altura, la profundidad se alinea sola con el rival; salto otra vez = bajar. Sin gravedad mientras se vuela: combos, técnicas, rayos, bloqueo y esquiva funcionan en el aire. Proyectiles y rayos comprueban la altura en la arena. Un derribo en el aire estrella al luchador contra el suelo (onda, polvo, temblor). La cámara sube con el combate (`Arena3D.lift`) y se aleja si hay mucha diferencia de altura. La CPU despega cuando vuelas, busca tu altura y acaba bajando si aterrizas.
- **1 VS 1 (ajustes)**: arena 1500 x 560 con PILARES de decoración fuera del círculo (`DB.ArenaPillar`, billboards con anillos dorados y esferas de energía; no se ponen en el arco cercano a la cámara); movimiento x1.5 y esquiva x1.3; vuelo con inercia, más rápido, estela y altura máx. 420; la esquiva en el aire es una acometida hacia el rival; las formas no consumen Ki (solo se paga al transformarse).
- **MODO PRÁCTICA 1 VS 1** (`mode: 'practice'` → mundo versus con `world.practice`): sin tiempo ni rondas, muñeco inmortal que se cura solo (`Fighter.immortal`), comportamiento elegible (1 quieto, 2 bloquea, 3 salta, 4 vuela, 5 CPU), F = Ki infinito, R = reiniciar posiciones (también clicables/táctiles), combo actual y récord.
- **Combos del 1 VS 1**: J J + K = LANZADOR (lanza al rival y despegas solo hasta su altura), J J J en el aire con malabar (los golpes lo mantienen arriba) y remate que lo estrella; tras derribar o mandar lejos, ESQUIVA = PERSECUCIÓN (teletransporte junto al rival, 10 Ki). Escalado de daño en combos largos, más aturdimiento para encadenar, contador de golpes y daño para ambos lados. La CPU usa lanzador y persecución según la dificultad.
- **Técnicas apuntadas en el 1 VS 1**: al pulsar la técnica se guarda la posición del rival (`Fighter.aim`); proyectiles y rayos viajan en línea recta hacia ese punto (`ky/kz`), sin perseguir: moverse a tiempo las esquiva. Los rayos apuntados se dibujan girados entre su inicio y su final proyectados (`Arena3D.drawEnt`).
- **Pasivas** (`js/data/passives.js`, `Fighter.pas`): una por personaje y forma (Ultra Instinto esquiva todo el Ki, Piccolo regenera, Broly superarmadura, Hit salto temporal con contraataque, Moro absorbe, Bills remata...). Se aplican en todos los modos; se ven en la selección y en el HUD del 1 VS 1.
- **Agarres** (1 VS 1): BLOQUEO + ATAQUE pegado al rival; escape con BLOQUEO + ATAQUE a tiempo; lanzamiento adelante o atrás. **Golpe de contra** (+20% daño y más aturdimiento al cazar un ataque en su inicio).
- **Práctica dentro del 1 VS 1**: el modo 1 VS 1 abre `vsmode` (Combate real / Práctica).
- Formas sin base (Kefla, Gogeta, Gohan Bestia) ya no intentan "volver a base" (`Fighter.canRevert`).

### Pendiente / errores conocidos
- Goku Black (3 formas), Hit y Vegeta Base/Blue siguen con el mapeo anterior: falta revisarlos fila a fila como los demás.
- Historia: Krillin, Moro y Black Freezer tienen 4 capítulos; los demás personajes aún tienen 3 con menos lore.
- Black Freezer, Krillin y Moro usan técnicas con sprites genéricos donde su hoja no trae animación propia (p. ej. el Solar Flare de Krillin no está implementado).
- El caminar de algunos personajes es de 2 fotogramas.

## Revisión 1 VS 1 (diciembre 2026)
- **Acometida sin teletransporte**: el dash/persecución hacia el rival es un estado `rush` que vuela a 1500 px/s con estelas y se detiene a 72 px.
- **Teclas nuevas**: `G` agarre (`Fighter.tryGrab`), `H` golpe fuerte (`Fighter.heavyAttack`: ×1,45 daño, empuje 720, cd 0,9 s). `L + J` = solo rompeguardia. `F3` hitboxes, `0` Ki infinito en práctica.
- **Barrera de energía** (`Arena3D.constrain`): rebote, onda y daño al estrellarse con fuerza.
- **Ki y rayos procedurales en la arena**: `Projectile.orb` y `Beam.pieces.proc` usan el color del sprite original (`DB.Beam.tint`) pero se dibujan por código.
- **Nuevo tema de menús** (`js/ui/Theme.js`): estilo "scouter" oscuro con acento naranja/cian, Saira Condensed, paneles planos con esquina cortada.
- **Táctil**: dos anillos alrededor del ataque (interior: H, G, esquiva, bloqueo, salto; exterior: 4 técnicas), separación mínima ≥ 8 px.

## Revisión 1 VS 1 · efectos y sensación de golpe
- **`js/graphics/KiFx.js`** (solo 1 VS 1): estilos de rayo por técnica (kame, galick, flash, spiral, twin, javelin) y de bola (orb, small, comet, sphere, disc, needle, hakai), con 3 niveles de potencia. El cuerpo del rayo es un degradado transversal (blanco en el centro, difuminado arriba y abajo). Los rayos llegan hasta la barrera (×1,9 de alcance) y las bolas un 60% más lejos. El resto de modos usa los sprites de siempre.
- **Impactos**: `Effects.kiBoom(x, y, r, color, big)` con escombros, ondas y destello; quemaduras en el suelo (`Arena3D.addScorch`).
- **Golpe fuerte (H / J J + H)**: cámara lenta (`World.slowT`), golpe de zoom (`Arena3D.punch`), el rival sale despedido con estela (`Fighter.blownT`, rozamiento bajo) y rebota en la barrera.
- **Agarre**: dos rodillazos y lanzamiento con el mismo vuelo que el golpe fuerte.
- Eliminada la **persecución** con la esquiva.
- **Arena**: runas del ring que laten, ondas de energía, motas flotantes y piedras que se levantan al cargar Ki.
- **HUD** del 1 VS 1 rehecho con el tema (placas oscuras, barras finas, rombos de ronda, banda de ROUND/K.O., barra de técnicas compacta). Botones táctiles con el mismo estilo.

## Nuevos luchadores, atlas y estilo de consola
- **Atlas de sprites** (`tools/build_single.py`): cada set se empaqueta en hojas de hasta 2048×2048 con paleta de 256 colores. `DB.Assets.load` usa `DB.ATLAS` (cada fotograma guarda su recorte `ox/oy`) y reintenta cada descarga 2 veces. Todo el dibujo pasa por `DB.Assets.draw / drawPart`.
- **Nuevos sets** (importados con `tools/import_slices.py` y escalados en `tools/normalize_sets.py`): `piccolo_orange`, `broly_god`, `gblack_rui`, `cell1/2/3`, `a16`, `a17`, `a18`. Datos en `js/data/charactersNew.js` y técnicas en `js/data/skillsNew.js`; historias en `campaigns.js` y pasivas en `passives.js`.
- **Vida**: en el 1 VS 1 el jugador tiene ×2,1 y la CPU ×1,6–2,4 según dificultad; en los modos de campaña el jugador tiene ×1,3.
- **Efectos**: bola de energía que se carga en las manos antes de cada rayo (1 VS 1), humo en las explosiones, estelas al esquivar/embestir, respiración y paso en los sprites.
- **Menús**: tema de consola (fondo desenfocado con rayos de luz y brasas, botones de barra de luz, paneles de cristal con escuadras). El HUD de campaña usa la misma placa que el 1 VS 1 (`DB.HUD.plate`).

## Revisión: equilibrio, colores canónicos, Sparking y nueva interfaz
- **Equilibrio** (final de `skillsNew.js`): rayos ≈ coste × 2,3 de daño total, esferas ≤ coste × 1,45, bolas grandes ≤ coste, estallidos ≤ coste × 1,5.
- **Colores canónicos** en el 1 VS 1 (`DB.KiFx_CANON` / `_FORM` / `_CHAR` en `KiFx.js`): Kamehameha azul, Galick Gun morado, Final Flash amarillo, Makankosappo amarillo, Kamehameha Negro rosa, etc.
- **SPARKING** (`Fighter.startSparking`): con el Ki lleno, seguir cargando 0,7 s. **Desvío** de bolas de Ki con H en el momento justo (`Combat.projectileHit`). La CPU usa ambos.
- **HUD de lucha** (VersusHUD): retratos hexagonales, barras de vida largas hasta el cronómetro, Ki en 5 niveles; jugador azul, rival rojo. Botones táctiles de cristal con iconos vectoriales (`Touch.icon`).
- **Arena**: baldosas en dos tonos, borde de piedra, círculo central de losas azuladas con emblema, canto más grueso con hiladas y luz por profundidad.
- Sprites corregidos: Piccolo Naranja (carga, salto/vuelo, disparos), Goku Black (Esfera del Juicio sin Zamasu), Black Rosé UI (carga y Kamehameha).

## Impact frames, cosmos y HUD redondeado
- **`js/graphics/ImpactFrame.js`**: fotogramas de impacto estilo anime (blanco y negro de alto contraste, negativo y líneas de velocidad) sobre el lienzo ya dibujado. Se lanzan en golpes brutales, choques de rayos, definitivas que conectan y el K.O.
- **Fin de ronda**: `World.inputLock` bloquea al jugador y a la CPU; se cortan rayos y bolas; por tiempo el perdedor queda tocado y el ganador hace su pose.
- **Fondo del 1 VS 1**: cosmos procedural (`Arena3D.buildSky/drawSky`): nebulosas, estrellas, aurora, planeta con anillo, islas flotantes y resplandor del vacío.
- **Esferas gigantes procedurales** en el 1 VS 1 (`KiFx.bigSphere`), chispas de golpe (`Effects.hitSpark`), origen de rayos y bolas a la altura del pecho.
- **HUD** redondeado: retratos circulares, cápsulas de vida y de Ki (Ki numérico con marcas cada 25; las técnicas muestran su coste en Ki).
- **Fuera del 1 VS 1** los luchadores nuevos usan los sprites de sus zips para bolas y rayos (`tools/beam_split.py` parte un rayo entero en inicio/cuerpo/cabeza).
- **Goku Super Saiyan 3** (set `goku_ssj3`, entre el SSJ y el SSJ Dios): Ki SSJ3, Ráfaga, Kamehameha SSJ3, Super Kamehameha SSJ3 y el **Puño del Dragón** (en el 1 VS 1 un dragón dorado procedural, `KiFx.dragon`; en el resto de modos el sprite del zip). La secuencia SSJ3 → Dios es la que antes tenía el SSJ.
- **Vegeta Super Saiyan Dios** (set `vegeta_god`, primera transformación antes del Blue): Ki divino, Galick Gun divino, Big Bang divino y Final Flash divino con los rayos del zip partidos con `tools/beam_split.py`.
- **Impact frames reforzados** (`js/graphics/ImpactFrame.js`): 4 fases (B/N quemado con zoom, negativo con grietas, duotono del color del ataque con aberración, destello y onda), temblor, franjas de cine y más duración.
- **Rayos de Ki estilo anime** (`KiFx.drawBeam`): capas "cel" de borde nítido, vaina de llamas, vetas que corren, hélice (Kamehameha), bandas retorcidas y relámpagos (Galick), rayos de luz (Final Flash) y cabeza en bulbo de pinchos (`KiFx.spikePath`). Las bolas de Ki también son en capas cel con corona de pinchos.
- Impact frames de transformación: quitados (cortaban demasiado el juego). El código sigue en `ImpactFrame.transform` por si se quiere recuperar. El golpe fuerte tampoco tiene impact frame.
- **Explosiones y ondas de choque** (`Effects.drawBooms`, anillos gruesos): racimo de burbujas cel que se consume, humo de dos tonos, banda de aire comprimido con filo blanco.
- **HUD y menús estilo Sparking Zero / Tenkaichi 3**: formas en ángulo con esquinas suavizadas (`DB.UI.slant`), Ki en barras numeradas, retrato en marco inclinado, cronómetro hexagonal, botones en barra inclinada y tarjetas en ángulo.
- **Gradas de los dioses** en la arena (`Arena3D.buildStands`): palco de Zeno-sama con el Gran Sacerdote y palcos flotantes de los 12 universos con sus dioses, ángeles, Kaioshin y guerreros.
- **Ideas y recursos del fangame de javier132006** (github.com/javier132006/dragonball-ultimate-survivor). Su arte es de *Z Legends 3* (Geneildo Santos):
  - Guardia perfecta y esquiva perfecta (dash justo al golpe) con teletransporte a la espalda y contraataque (+50 %). El teletransporte también sirve de escape de combos (+50 % de Ki).
  - Presentación de definitivas con primer plano animado (`js/graphics/CutIn.js`, `js/data/cutins.js`), solo cuando el dibujo corresponde a esa técnica (tabla `CutIn.SKILL`).
  - Explosiones, chispas de Ki y cúpulas en sprite en el 1 VS 1 (set `zfx`, `js/data/zfx.js`, `Effects.zfx`).
  - Nuevos luchadores JIREN, FREEZER, TRUNKS DEL FUTURO, GOHAN SSJ2, GOHAN DEL FUTURO, GOGETA SSJ4, JANEMBA, ZAMASU FUSIONADO, NAPPA, GINYU, TEN SHIN HAN y SUPER BABY 2, y la forma VEGETA SUPER SAIYAN (`tools/zl3_import.py`, `js/data/zl3Anims.js`, `charactersZL3.js`, `skillsZL3.js`).
  - K.O. final con cámara lenta y zoom; HUD con rondas en bolas de dragón, kanji 気 en el Ki, contornos de tinta y estallido de cómic en los rótulos.
- **Black Freezer** es ahora la transformación de Freezer (Freezer → Black Freezer). El personaje `bfreezer` sigue existiendo solo como jefe de la campaña.
- **Disparos de Ki de Z Legends 3** (set `zkb`, `js/data/zkb.js`, `DB.zkbPick`): todas las bolas de Ki (y todos los proyectiles de los luchadores de Z Legends 3) se dibujan con los disparos del original, elegidos por técnica (`DB.ZKB_SKILL`) o por la familia de color de su Ki; su tamaño sigue a su zona de impacto (`Projectile.drawZk`).
- **Rayos de Ki de Z Legends 3** (set `zbeam`, `js/data/zbeam.js`): `KiFx.drawBeam` compone bola de salida + cuerpo repetido + cabeza del original por color (azul, morado, rosa, amarillo, verde) con nuestro resplandor y vetas encima. Los luchadores de Z Legends 3 (`DB.isZL3`) usan este rayo, las esferas gigantes y la bola de carga en las manos en TODOS los modos: ya no aparece ninguna pieza de sus hojas antiguas.
- **Efectos dentro de las técnicas**: eventos `{ t, zfx, at, ox, oy, sc, byForm }` en la línea de tiempo (`Fighter.skillZfx`, `js/data/skillsFx.js`). Goku Black: estelas de su hoja de energía (morada en Base/SSJ, roja en Rosé) y la Guadaña Divina con los clones de Rosé de Z Legends 3 atacando al rival.
- **Primeros planos nuevos** (`DB.CUTINS`): Hit, Kid Buu, Jiren, Androide 17, Piccolo, Freezer, Broly Legendario y Broly (Super), cada uno solo con la definitiva que muestra su dibujo.
- **Broly (Super)** (set `brolys`, paquete `brolydbs`): Ki Salvaje, Lluvia de Meteoros, Furia Gigante, Carga Gigante e Impacto Gigante.
- **HUD**: aviso «★ DEFINITIVA» cuando hay Ki para la definitiva, chip de la siguiente transformación con su coste (se ilumina cuando hay Ki) y bordes de la pantalla que laten en rojo con menos del 25 % de vida. Botones táctiles más grandes (radio lógico ≥ 30) y joystick mayor.
- **Efectos de pixelfx** (set `pfx`, `js/data/pfx.js`, `Effects.pfx(clave, x, y, cara, escala)`): exportados de patch-gg/pixelfx (MIT) SIN su actor y recortados. `timeStop` (reloj de Hit en Salto Temporal, Contra Temporal y Cárcel del Tiempo), `electro` (relámpagos sobre el cuerpo al cargar Ki en las formas con relámpagos, `Fighter.boltsOf`), `thunder` (al transformarse en una de ellas), `zap` (golpe fuerte de esas formas), `parry` (guardia perfecta), `crit` (contraataque), `hakaiBoom` (cuando el Hakai alcanza), `slam` (Furia e Impacto Gigante de Broly Super), `sword` (Espada de la Esperanza de Trunks), `chargeUp`. `dragonRise`: el dragón dorado de Jeff-FX-forge (MIT) sube desde el impacto del Puño del Dragón. Eventos `{ t, pfx, at, ox, oy, sc }` en la línea de tiempo (`js/data/skillsFx.js`).
- **Levantarse rápido**: en el suelo tras un derribo, SALTO o ESQUIVA entre 0,18 y 0,8 s te pone en pie con 0,45 s de invulnerabilidad; la CPU lo hace según la dificultad.
- **Cámara que gira (1 VS 1)** (`Arena3D.orbit`, `toW/toS/projW`): el combate se simula en un marco que gira con los luchadores para que siempre queden de perfil (la línea que los une, horizontal en pantalla); el giro se compone en la transformación mundo↔combate, así que respecto al escenario nadie se mueve: la cámara orbita, como en los juegos de lucha 3D y en el Versus de Z Legends 3. El escenario (suelo, pilares, rocas, cráteres, quemaduras) vive en el mundo; luchadores, bolas y efectos en el marco. No gira con un rayo en pantalla, en un choque ni en un agarre. Arriba/abajo siempre es «rodear» respecto a la cámara.
- **Meteoro**: golpe fuerte a un rival en el aire = lo estrella contra el suelo (+25 % y rocas). **Tope de malabares**: a los 9 golpes en el aire el rival cae y se zafa.
- **Escenarios 1 VS 1**: el Torneo del Poder es un disco CIRCULAR y el ring de los Juegos de Cell un CUADRADO exacto (`Arena3D.ringW`/`rim`/`farNear`); el canto solo se dibuja en los lados que miran a la cámara.
- **Interfaz MANGA** (`js/ui/MangaTheme.js`, cargado tras `Theme.js`): redefine `U.text/background/panel/button/bar/key/logo` (tinta negra con filo blanco, papel crema, tramas de puntos `U.tone`, líneas de concentración, títulos en Bangers con `U.sfx`, acento naranja/oro). `VersusHUD.js` rehecho en el mismo estilo: retrato en viñeta con trama del aura, vida en pincelada con estela de daño, Ki en tramos del color CANÓNICO del aura con estallido 気, cronómetro en estallido, rondas en Bolas de Dragón, rótulos con líneas cinéticas y combos como onomatopeya.
- **CAMBIO por equipos** (`World.tagSwap`, tecla T / botón ⇄ táctil): entra el siguiente de la reserva cayendo desde arriba; quien sale guarda vida, Ki y forma (`teams.save`). 6 s de enfriamiento; la IA cambia si va por debajo del 35 % y quien entra está mejor.
- **Cámara 1 VS 1**: altura 235 (horizonte más bajo, se ve más fondo), zoom máximo 1,12 y suavizado 2,4; plano holandés (`Arena3D.roll`) en golpes fuertes. Los pilares del lado de la cámara se desvanecen poco a poco (`fadeA`) en vez de desaparecer de golpe.
- **Piccolo** usa su set de Z Legends 3 (`piccolo_z`, importado con `tools/zl3_import.py`; Makankosappo, Granada Infernal, Codo Demoníaco). El primer plano de la definitiva de Broly (Super) sale del vídeo de su Ultimate en el fangame (`assets/zl3/u/brolydbs.webp`, rejilla de 161×91). El Kienzan (Krillin, Freezer, 18) es del tamaño del anime y se carga girando sobre la cabeza.
- **Escenarios con fondo pixel art** (`DB.ARENAS` en `Arena3D.js`): namek, kame, time, space, hell, desert (+ `rnd` aleatorio). El telón es la imagen de Z Legends 3 (`assets/backgrounds/px_*.png`, se incrusta sin reescalar en la versión de una página) espejada en mosaico para girar sin costuras, con su horizonte (`hz`) pegado al de la cámara; la plataforma usa `drawPlatformCell(ctx, paleta)` (losas o suelo natural), alrededor hay mar con espuma, suelo, suelo infinito con rejilla o vacío (`below`), y adornos 3D (`DB.StageTree`: árboles de Namek y palmeras; rocas; escombros). Ring out con caída al agua (salpicadura), al suelo o al vacío según el escenario.
- **Volúmenes 3D** (`DB.Solid`): cilindros y prismas cuya cara superior y aros siguen la perspectiva (aplastamiento = (CAMH − z) / distancia). Columnas del Torneo y postes de Cell se dibujan en DOS pasadas (entera bajo la plataforma, y la parte alta ordenada con los luchadores): ya no «saltan» de detrás a delante al girar la cámara.
- **Combos 1 VS 1**: W/S + H = impulso / rebote; el METEORO rebota en el suelo (una vez por combo, `bounceLand`/`bouncedCombo`). La IA también los usa.
- **Presentación**: bocadillos de manga con frases de cada personaje y de rivalidades (`js/data/quotes.js`). (Las voces de Z Legends 3 se quitaron: fallaban y no encajaban con el resto del audio.)
- **Rango final** (S/A/B/C/D) en el 1 VS 1 con victoria, vida restante, mayor combo, daño hecho/recibido y tiempo (`World.vsStats`, `Scenes.results.rank`).
- **HUD limpio**: barras de vida y Ki sin rayas interiores (los tramos de Ki se marcan fuera de la barra); el aviso ★ DEFINITIVA sustituye a la cifra de Ki. Makankosappo con hélice 3D de dos hebras y anillos.
- **Tamaños**: Piccolo (ZL3 y naranja), Trunks, Ten Shin Han, Ginyu, Zamasu, Bardock SSJ y Gogeta SSJ4 reescalados (`s` del manifiesto) a una altura coherente con el resto.
- **Modos del 1 VS 1** (`js/ui/VsModes.js`, datos en `js/data/vsStory.js`): HISTORIA Z (`DB.VS_STORY`: sagas → capítulos con `p/o`, `pForm/oForm`, `stage`, `oHp/oDmg`, `rounds`, `survive` + `goal`, escenas `pre/post`; progreso y mejor rango en `Settings.story`) y TORNEO DE ARTES MARCIALES (cuadro de 8, `g.series`, combates de la CPU resueltos por `DB.VsModes.power`, títulos en `Settings.tour`). El combate recibe las reglas en `g.vsRules` → `World.rules` (escenario, formas, vida/daño del rival, `need` = asaltos para ganar (en HISTORIA siempre 1: un capítulo es un solo combate), `survive` = ganar al aguantar). La pantalla de resultados llama a `DB.VsModes.after(g, win)`. Corregido: perder un 1 VS 1 ya no muestra «¡HAS GANADO!».
- **Historia canónica** — formas: cada capítulo lleva `pForms`/`oForms` (lista ordenada; cada forma lleva a la siguiente). `World.restrictForms(f, lista)` clona el personaje con solo esas formas (sin tocar los datos); sin lista, en historia el luchador no puede transformarse. **Sucesos** (`events`): `{ when: { pHp, oHp, t }, lines: [[id|'n', texto]], pUnlock/oUnlock, pForm/oForm (transformación forzada; `instant` = sin animación), pHeal/oHeal, pKi/oKi, pSpark/oSpark, pCast/oCast ('beam' = su onda, o un hueco), survive + goal }`. Al cumplirse la condición, `World.storyTrigger` pasa a la fase `event` (todo congelado, franjas de cine + viñeta y bocadillo en `VersusHUD.storyEv`; tocar completa/avanza) y `storyApply` aplica los efectos. Las técnicas forzadas usan `forceSlot` (`Player.readInput` y `AI.tactics`). Ejemplos: Freezer mata a Krillin → Goku despierta el SSJ; Cell absorbe a 18 → aguanta 30 s; Goku sin fuerzas → Genkidama; choques Galick Ho/Kamehameha y Kamehameha padre-hijo.
- **Móvil**: botón ◀ VOLVER / SALTAR ⏭ arriba a la izquierda en todos los menús (`Touch.drawBack`, equivale a Esc); en la selección de personaje, flechas ▲ ▼ y arrastre en toda la zona de rejilla y retrato; la lista de capítulos de Historia Z se desplaza arrastrando (toque = elegir, segundo toque = jugar).
- **Escenario Budokai** (`budokai`): ring cuadrado de piedra sobre césped, templo con tejado naranja y cartel 天下一武道会, estandartes, gradas con público que bota y palmeras. Ring out al césped.
- **IA del duelo** (`DB.AI.duelist.tactics`): defensa al ver venir un golpe (bloqueo, paso lateral, esquiva Z), castigo de golpes fallados, escape con teletransporte de combos largos, persecución, ataque en carrera, remate con definitiva y transformación con distancia; todo escalado por dificultad. La PERSECUCIÓN (`Fighter.chase`) ya funciona: esquiva justo después de un golpe fuerte/impulso.
- **Caídas**: los sets Z Legends 3 tienen `blown`/`blownUp` (despedido de lado / hacia arriba), `airHurt`/`airHurt2` (golpe en el aire), `hurt2`, `wallHit` (contra la barrera) y `downLand`, añadidos con `tools/zl3_add.py` sin reimportar. El derribo usa la pose aérea mientras está en el aire y solo se tumba (`down`) al tocar el suelo; el «en pie» y el levantarse cuentan desde que toca suelo (`kdGround`). Si el aturdimiento acaba en el aire, cae en pose de caída. La sombra se centra en el cuerpo real del fotograma (larga si está tumbado).
- **Escenarios del 1 VS 1** (`DB.ARENAS` en `Arena3D.js`): `tp` Torneo del Poder y `cell` Juegos de Cell (cielo, nubes, cordilleras, mesetas del páramo, peñascos, ring cuadrado de losas: superelipse `N = 8` en `inside/edgeK/ring`). En los Juegos de Cell un golpe fuerte que te saca del ring es RING OUT.
- **Ajustes del combate en la selección** (`DB.Settings.vs`, teclas 1-4 o tocar): formato 1 VS 1 (al mejor de 3) o 2 VS 2 / 3 VS 3 por relevos (`World.teams`, `World.nextBout`: el ganador sigue con su vida +25 % y su forma), dificultad, escenario y tiempo (99, 60 o sin límite).
- **Selección en el móvil**: arrastrar desplaza la rejilla (`Input.mouse.down/dragDY/dragged/released`), un toque elige y otro sobre el mismo guerrero confirma; la rueda del ratón también desplaza.
- **Esferas gigantes**: siempre en sprite; las que no tienen la suya usan la Genkidama de Z Legends 3 recoloreada (`DB.GenkiBall_HUE`: plata, rosa, verde, roja, dorada, violeta).
- **Formas que gastan Ki (fuera del 1 VS 1)**: al llegar a 0 aguantan 3 s con aviso (cargar Ki las salva) y después bajan UNA forma (`Fighter.revertStep`), no de golpe a la base.
- **Polvo, rocas y onda sónica de Z Legends 3** (`Effects.ground`, claves `jumpDust`, `landDust`, `dashDust`, `rocks`, `stone` y `sonic` de `DB.ZFX`): polvo al saltar, al aterrizar y al esquivar por el suelo; rocas y polvo cuando un derribo estrella al rival contra el suelo; anillo sónico en el golpe fuerte. No cuentan en el tope de 6 efectos zfx.
- **Esferas gigantes de Z Legends 3** en el 1 VS 1 (`DB.GenkiBall_SPH`): Genkidama, Death Ball, Esfera de Destrucción, Esfera Devoradora y Revenge Death Ball.
- **Primeros planos de transformación** (`CutIn.tf`, claves `tf:` en `cutins.js`): pequeños, en la esquina y sin parar el combate; solo Goku Ultra Instinto, Vegeta Ultra Ego, Goku Black Rosé, Broly Legendario y Gohan Bestia.
- **Sustituciones**: Raditz, Bardock Super Saiyan y los Androides 17 y 18 usan ahora los sprites de Z Legends 3 (sets `raditz_z`, `bardock_ssj_z`, `a17_z`, `a18_z`; bloque SUSTITUCIONES de `charactersZL3.js`).
- **Más sustituciones con Z Legends 3** (bloque SUSTITUCIONES de `charactersZL3.js`, función `swap`): completas Goku base, Kaio-ken, Super Saiyan y Blue, Vegeta base, Bardock base, Goku Black Rosé, Hit, Kid Buu, Cell Perfecto, Bills, Moro, Kefla, Gogeta Blue, Vegetto Blue, Goku Ultra Instinto, Vegeta Ultra Ego, Gohan Bestia y Broly Legendario (set `broly_lssj_z`). Completas = movimiento Y poses de todas sus técnicas, para no mezclar dos dibujos en la misma forma; Goku UI (despertar desde Blue), Cell Perfecto y Broly Legendario (estallido verde) traen también su `transformIn` de Z Legends 3 (escala igualada a nuestros sets con el 5.º argumento de `tools/zl3_import.py`). Las animaciones de ataque importadas llevan su fotograma de golpe (`anim.hit`). Kaio-ken → SSJ y Bardock → SSJ usan la transformación de Z Legends 3.

- **Choque de rayos (v2)**: `Arena3D.startClash` acota el punto de encuentro entre las manos y fija el centro en el punto medio de ambos lanzadores (antes, si un rayo llegaba tarde, el centro quedaba desplazado y el choque saltaba). Cada pulsación da un impulso que se frena solo (`vel`) y la posición mostrada (`shown`) lo persigue suavizada, así barra y rayos se deslizan; la CPU empuja de forma continua. Medio segundo de «¡PREPÁRATE!» al empezar. `forceClash` reutiliza el rayo del rival si ya estaba fuera (antes disparaba otro y quedaban dos). Barra nueva estilo manga con el color canónico de cada rayo.
