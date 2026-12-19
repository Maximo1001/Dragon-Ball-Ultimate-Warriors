# Dragon Ball: Ultimate Warriors

Beat 'em up y juego de lucha de Dragon Ball hecho con **HTML5 Canvas y JavaScript puro** (sin motores). Funciona en cualquier navegador moderno, en ordenador y en móvil.

**Jugar online:** https://maximo1001.github.io/Dragon-Ball-Ultimate-Warriors/

## Modos
El menú JUGAR separa los dos bloques del juego:

**BEAT 'EM UP**
- **Campaña arcade**: 5 escenarios con oleadas, jefes por fases y una mejora a elegir entre etapas.
- **Historia de personaje**: capítulos con diálogos y escenas para cada guerrero.
- **Supervivencia** y **Entrenamiento**.

**LUCHA 1 VS 1 · 3D**
- **Combate**: contra la CPU (cada guerrero con su estilo de lucha), 1 VS 1 o por equipos; con Goku y Vegeta en el mismo equipo, FUSIÓN (Gogeta o Vegito, tecla F).
- **Historia Z**: 7 sagas y 36 combates, con la saga ¿Y SI...? de historias alternativas, escenas reales del anime y las películas (Goku Super Saiyan, Gohan SSJ2, Majin Vegeta, Broly, Gogeta contra Janemba, Kefla, Ultra Instinto) que salen en su momento (antes del combate, al ganar o en mitad de un suceso, como el despertar Super Saiyan de Goku contra Freezer) y viñetas del manga.
- **Torneo del Poder**: ocho guerreros todos contra todos en las arenas 3D (los rivales también se pegan entre ellos); se cae por K.O. o fuera del ring.
- **Modo Jefe**: 8 jefes gigantes (Broly, Janemba, Kid Buu, Cell, Moro, Jiren, Baby, Black Freezer) con presentación, tres fases, resistencia que se puede romper, momentos de agotamiento y ataques avisados en el suelo (onda sísmica, lluvia de Ki, embestida, meteoro y barrido).
- **Corporación Cápsula**: tienda con Radar del Dragón, esferas por encargo, huecos extra y cápsulas (Zenkai, Absorción, Técnica secreta…); las Bolas de Dragón también caen en el beat 'em up, y Shenron concede Velocidad divina, Segunda vida o el doble de zeni.
- **Equilibrio**: en base todos igualados (los que ya vienen transformados, como Gohan Bestia o los Broly, algo más fuertes); cada transformación sube un poco y Goku Ultra Instinto es el más roto. Los que no se transformaban tienen MÁXIMO PODER.
- **Escenarios a ras de suelo** (el círculo de combate es el propio terreno) con fondos por capas y **decorado destructible**: las explosiones dejan cráteres, humo y rompen árboles, farolas, rocas y cristales.
- **Fondo del océano**: escenario nuevo bajo el agua.
- **5 luchadores nuevos**: Vegeta Blue, Goku SSJ4 (Daima), Vegeta SSJ3 (Daima), Broly SSJ3 y Omega Shenron, con sus técnicas y definitivos.
- **Menús rediseñados** con transiciones de viñetas de manga.
- **Ciudad Abierta**: modo del 1 VS 1 con un mapa gigante exclusivo; los edificios se derrumban al estamparse contra ellos o con los definitivos.
- **Tienda** con trajes de colores, auras, títulos, Radar del Dragón y esferas (las cápsulas solo valen contra la CPU en beat 'em up, Supervivencia, Jefes y Torneo del Poder).
- **Jefes seguidos**, **Desafío del día** y **auras** de colores en la tienda.
- **13 escenarios 3D**, entre ellos el Planeta Vegeta, el Planeta de Bills, un planeta helado y la Atalaya de Kamisama.
- **Música en los menús**: canciones aleatorias que suenan enteras; N o el botón ♪ cambian de canción. Las canciones no se incluyen en este repositorio (tienen derechos de autor): en la versión publicada se cargan desde CONFIGURACIÓN › CARGAR CANCIONES (se quedan guardadas en tu navegador), y en una copia local también vale copiar los .mp3 que lista `js/data/music.js` en `assets/music/`.
- **2 jugadores** en el mismo teclado (el segundo con flechas + teclado numérico) o con mandos.
- **Torneo de Artes Marciales**, **Supervivencia Z** (rivales sin fin, récord por personaje), **Desafíos** (12 combates con condición) y **Práctica** (con la lista de combos).
- Escenarios 3D reales en WebGL (three.js): plataforma, mar, gradas, templo, árboles, montañas; sombras, niebla y luz dinámica de rayos y auras.
- Definitivos y especiales cinemáticos con las animaciones y efectos originales de Z Legends 3 para más de 30 formas (hechos a mano: el primer golpe decide a bocajarro, las esferas crecen sobre su cabeza y se pueden esquivar, los rayos solo dañan a su alcance; aliento de Broly, Meteor Explosion de Gogeta Blue, Gran Simio Dorado de Baby, Galick Kamehameha, Final Flash, Super Genkidama, Espada de la Esperanza…), con su primer plano.
- Definitivos que se pueden cortar mientras cargan, esquivar y chocar: rayo contra rayo, rayo contra esfera (la esfera empuja o es devuelta) y esferas que se anulan; y una CPU que reacciona a ellos.

## Corporación Cápsula
Zeni por cada combate (más cuanto mejor el rango), una tienda de títulos y cápsulas (pequeñas mejoras contra la CPU), 36 logros, galería de escenas vistas y las 7 Bolas de Dragón: se encuentran superando capítulos, torneos, desafíos y campañas, y con las siete Shenron concede un deseo.

## Personajes (33 jugables)
Goku (Base → Kaioken → SSJ → SSJ3 → God → Blue → Ultra Instinto *o* Ultra Ego), Vegeta (Base → Super Saiyan → SSJ Dios → Blue → Ultra Ego), Broly (Super), Goku Black (Base → SSJ → Rosé → Rosé Ultra Instinto), Gohan Bestia, Piccolo (Base → Piccolo Naranja), Krillin, Bardock (Base → SSJ), Broly (Super Saiyan Legendario, de Z), Vegetto (Base → SSJ → SSJ2 → Blue → Ultra Instinto Ego), Gogeta Blue, Kefla, Hit, Moro, Super Buu, Kid Buu, Bills, Cell (Imperfecto → Semiperfecto → Perfecto) y los Androides 16, 17 y 18, Jiren, Freezer (→ Black Freezer), Trunks del Futuro, Gohan SSJ2, Gohan del Futuro, Gogeta SSJ4, Janemba, Zamasu Fusionado, Nappa, Capitán Ginyu, Ten Shin Han y Super Baby 2. Raditz y Turles son jefes.

## 1 VS 1

Arena 3D con dos escenarios (Torneo del Poder y Juegos de Cell, con ring out), formato 1 VS 1, 2 VS 2 o 3 VS 3 por relevos, dificultad y tiempo a elegir en la selección de personajes (teclas 1-4 o tocando).

## Controles (teclado)
| Tecla | Acción |
|---|---|
| WASD / flechas | Moverse (en el 1 VS 1, W/S = profundidad; volando, altura) |
| J | Combo de golpes |
| K | Saltar · en el 1 VS 1, K dos veces = volar, K otra vez = bajar |
| L | Bloquear · L + J = rompeguardia |
| G | Agarre y lanzamiento (1 VS 1, pegado al rival) |
| Esquiva justo después de un golpe fuerte | 1 VS 1: **PERSECUCIÓN** (vuelas hasta el rival que acabas de mandar lejos o arriba para seguir el combo, 10 Ki) |
| T | Por equipos (2 VS 2 / 3 VS 3): CAMBIO de guerrero (entra el siguiente; el que sale guarda su vida, Ki y forma) |
| H | Golpe fuerte: empuja lejos; contra la barrera hace daño extra · justo antes de que te llegue una bola de Ki: **la desvías** |
| W + H / S + H | 1 VS 1: **IMPULSO** (lo lanza hacia arriba y le sigues) / **REBOTE** (lo estampa contra el suelo y rebota). H a un rival en el aire = **METEORO**, que también rebota una vez por combo |
| Shift | Esquiva · L + Shift justo antes del golpe = Esquiva Z |
| Q | Cargar Ki · con el Ki lleno, sigue cargando = **SPARKING** (9 s: +15% fuerza, +12% velocidad, técnicas a mitad de Ki) · Q + J = explosión de Ki · recibiendo un combo, L + Q = Estallido (1 VS 1) |
| E | Transformarse |
| U / I / O / Espacio | Técnicas (abajo + tecla = técnica alternativa) |
| ESC | Pausa · M sonido · F3 hitboxes |

Combos del 1 VS 1: `J J + K` lanzador → `J J J` en el aire · `J J + H` = remate brutal que lo manda volando · `K + Shift` = acometida (vuela hasta el rival, sin teletransporte) · `J J + U/I` cancela en técnica. Las técnicas apuntan a donde está el rival al lanzarlas; en el 1 VS 1 las bolas de Ki y los rayos se dibujan por código (dirección, choques y longitud exactos).

En móvil aparecen controles táctiles automáticamente (juega en horizontal).

## Créditos

## Publicación
GitHub Pages publica automáticamente (`.github/workflows/pages.yml`) la versión generada con `tools/build_single.py --atlas-dir`: todos los sprites van empaquetados en ~50 hojas (atlas) en lugar de miles de imágenes sueltas, así la página carga rápido y sin errores. Para el artefacto se genera la misma versión con las hojas incrustadas en un solo archivo.

## Ejecutar en local
Abre `index.html` con doble clic (es el juego ya construido: sprites en `atlas/`, fondos y fuentes incrustados). Para desarrollar usa `dev.html` sirviendo la carpeta: `python3 -m http.server` y entra en `http://localhost:8000/dev.html`. Tras cambiar código o sprites, reconstruye con `python3 tools/build_single.py index.html --atlas-dir atlas`.

## Estructura
```
index.html  css/  assets/ (sprites, fondos, fuentes)
js/core/      Config · Input · Settings · Assets · Game
js/data/      characters · skills · skillsExtra · passives · stages · campaigns · storyLines · spriteManifest (generado)
js/entities/  Fighter · Player · Enemy · Projectile · Beam · GenkiBall · Pickup
js/systems/   Combat · AI · Effects · Audio
js/world/     World · Arena3D · Camera · Stage
js/graphics/  Animator
js/ui/        UI · HUD · Touch · Scenes · Menus · Story · Intro · VersusHUD · GameScenes
tools/        importación de sprites, anclajes, build de un solo archivo (build_single.py)
tests/        validador, pruebas automáticas (fuzz, partidas completas), hojas de revisión
docs/ARQUITECTURA.md   detalles técnicos e historial de cambios
```

- Efectos de **pixelfx** (patch-gg/pixelfx, MIT, © 2026 Patch y Hugo Duprez) y el dragón dorado del Puño del Dragón de **Jeff-FX-forge** (jeffstudio-dev/Jeff-FX-forge, MIT, © 2026 Jeff Studio).

### Créditos añadidos
- Fondos de los escenarios Namek, Isla Kame, Sala del Tiempo, Órbita terrestre, Infierno y Páramo, sprites de Piccolo y vídeo de la definitiva de Broly (Super): **Dragon Ball Z Legends 3** (fangame), tomados del proyecto de javier132006 (`assets/zl3/s`, `assets/zl3/a`).
- Animaciones y efectos de los definitivos y especiales cinemáticos: **Dragon Ball Z Legends 3** (fangame, Geneildo Santos), del paquete ZMoves del proyecto de javier132006 (`assets/zl3/m`).
- Escenas de **Dragon Ball Z** y **Dragon Ball Super** (Toei Animation) y viñetas del manga de **Akira Toriyama** (Shueisha), aportadas por el autor para la Historia Z (`assets/video`, `js/data/mangaPanels.js`).
- Shenron dibujado a mano con canvas: código del proyecto de javier132006 (`js/graphics/ShenronDraw.js`).
- Sprites y animaciones de Vegeta Blue, Goku SSJ4 (Daima), Vegeta SSJ3 (Daima) y Broly SSJ3: hojas de **Andresz2021** (DeviantArt, canal «Andrés gamen animations»), troceadas en `assets/sprites/vblue_a`, `gssj4_d`, `vssj3_d` y `broly_ssj3`.
- Sprites y animaciones de Omega Shenron: hoja de **Raissan** (`assets/sprites/omega_sh`).
- Sprites y animaciones de Goku Ultra Ego: pack de **Andrés Gamen**, en el formato de Z Legends 3 que montó javier132006 (`assets/zl3/m/gokuue*`).
- Motor 3D del escenario del 1 VS 1: **three.js r128** (licencia MIT, © three.js authors), en `js/vendor/three.min.js`.
