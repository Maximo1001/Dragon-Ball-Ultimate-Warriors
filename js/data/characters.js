/* DATOS de personajes. Añadir un personaje = añadir una entrada aquí + sus sprites (set) en assets; el motor no cambia.
   Cada FORMA tiene su set de sprites, sus animaciones y (opcional) sus propias habilidades (`skills` sustituye a las del personaje).
   `next` encadena transformaciones. Una animación puede traer su propio `set` (la transformación de Vegeta usa sprites de su forma Blue).
   REGLA DE ANIMACIÓN: un fotograma FIJO por estado (idle, walk, dash, jump...), sin rebotes ni alternancias.
   Los números son los de los archivos originales (ver docs/INVENTARIO_SPRITES.md). Para comprobar cualquier animación:
   Menú principal > VISOR DE ANIMACIONES (reproduce cada animación con sus números de fotograma y muestra la galería numerada). */
(function () {
  const A = (frames, o) => Object.assign({ frames }, o);
  const hold = (frames, o) => A(frames, Object.assign({ dur: [9999] }, o));
  const IDLE = undefined, WALK = undefined;   // sin rebote: un sprite fijo, sin saltitos
  const DASH = { speed: 700, duration: 0.2, cooldown: 0.5, invuln: 0.22 };
  // ------------------------------------------------------------------ GOKU
  const gokuBase = {
    idle: hold([12]), walk: hold([16]), dash: hold([15]),
    jump: hold([21]), fall: hold([21]), jumpAttack: A([22, 23], { dur: [140, 9999] }), runAttack: hold([31]),
    attack1: A([25, 26], { dur: [70, 180] }), attack2: A([32, 33], { dur: [60, 190] }), attack3: A([30, 31], { dur: [90, 260] }),
    hurt: A([41, 42], { dur: [110, 130] }), down: hold([47]), death: hold([47]), guard: A([36, 38], { dur: [70, 9999] }),
    charge: A([56, 57, 58, 57], { fps: 10, loop: true }), blast: A([70, 69], { dur: [90, 320] }),
    kameCharge: A([80, 81, 82], { fps: 8, loop: true }), kameBall: hold([83]), kameFire: A([77, 85], { fps: 8, loop: true }),
    genkiRaise: A([91, 92], { fps: 4, loop: true }), genkiThrow: hold([93]),
    blinkOut: A([5, 6, 7, 8], { dur: [55] }), blinkIn: A([8, 7, 6, 5], { dur: [55] }),
    // Transformación a KAIOKEN (set goku_kaioken): Goku base -> destello -> aura roja
    transform: A([1, 2, 3, 4, 5, 6, 13, 14, 15, 9], { set: 'goku_kaioken', dur: [180, 160, 90, 90, 160, 200, 140, 140, 160, 380] }),
    taunt: A([100, 101], { fps: 3, loop: true })
  };
  const gokuSSJ = {
    idle: hold([2]), walk: hold([6]), dash: hold([5]),
    jump: hold([21]), fall: hold([21]), jumpAttack: A([22, 23], { dur: [140, 9999] }), runAttack: hold([16]),
    attack1: A([10, 11], { dur: [70, 180] }), attack2: A([17, 18], { dur: [60, 190] }), attack3: A([15, 16], { dur: [90, 260] }),
    hurt: A([28, 29], { dur: [110, 130] }), down: hold([33]), death: hold([33]), guard: A([24, 26], { dur: [70, 9999] }),
    charge: A([7, 8, 9, 8], { fps: 10, loop: true }), blast: A([41, 39], { dur: [90, 320] }),
    kameCharge: A([45, 46, 47, 48], { fps: 8, loop: true }), kameBall: hold([49]), kameFire: A([51, 52], { fps: 8, loop: true }),
    blinkOut: A([5, 6, 7, 8], { set: 'goku_base', dur: [55] }), blinkIn: A([8, 7, 6, 5], { set: 'goku_base', dur: [55] }),   // estelas de teletransporte (solo existen en el set base)
    taunt: A([1, 2], { fps: 3, loop: true }),
    // Sin genkiRaise: no hay sprites de Genkidama para SSJ; a cambio tiene Kamehameha instantáneo y Super Kamehameha.
    // Super Saiyan -> GOD: aura dorada, llamas, ritual verde y pelo rojo (set goku_god)
    transform: A([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], { set: 'goku_god', dur: [160, 160, 140, 140, 140, 160, 150, 150, 160, 200, 220, 220, 420] })
  };
  // ------------------------------------------------------------------ GOKU: Kaioken / God / Blue / Ultra Instinto (una sola línea de transformaciones con Base y SSJ)
  // Cada fotograma se eligió leyendo la FILA de su hoja (quieto, caminar, correr, salto, golpes, patadas, daño, derribo, carga, Ki, Kamehameha...).
  const gokuKaioken = {   // set goku_kaioken (hoja LSW de qsab101): 1-6 transformación · 9-10 guardia · 11 dash · 16-31 combo · 39-51 daño · 13-15 aura · 53-54 Ki · 58-64 Kamehameha · 55-57 / 65-67 piezas del rayo
    idle: A([9, 10], { fps: 3, loop: true }), walk: A([12, 16], { fps: 5, loop: true }), dash: hold([11]),
    jump: hold([41]), fall: hold([44]), jumpAttack: hold([29]), runAttack: hold([52]),
    attack1: A([16, 17], { dur: [60, 160] }), attack2: A([18, 19], { dur: [60, 170] }), attack3: A([25, 26], { dur: [80, 220] }), attack4: A([27, 28], { dur: [100, 280] }),
    hurt: A([39, 40], { dur: [110, 130] }), down: hold([51]), death: hold([51]), guard: hold([45]),
    charge: A([13, 14, 15], { fps: 9, loop: true }), blast: A([53, 54], { dur: [90, 320] }),
    kameCharge: A([58, 59, 60], { fps: 6, loop: true }), kameBall: hold([61]), kameFire: hold([64]),
    comet: hold([52]), taunt: hold([7]),
    // Kaioken -> Super Saiyan (set goku_base), sin fotogramas repetidos
    transform: A([56, 57, 58, 96, 98, 99, 100, 101], { set: 'goku_base', dur: [120, 120, 140, 170, 170, 160, 200, 420] })
  };


  const gokuGod = {   // set goku_god (hoja ULSW leída fila a fila): 14-16 quieto · 17-18 andar · 22-24 dash · 36/32-35 salto · 40-61 combo y patadas · 62-67 aire · 77-81 daño · 82-87 Ki · 91-92 carga · 99-103 golpe divino · 107-113 kiai y cometa · 119-122 teletransporte · 124-130 Kamehameha · 131-137 Kamehameha divino
    idle: A([14, 15, 16], { fps: 6, loop: true }), walk: A([17, 18], { fps: 6, loop: true }), dash: hold([22]),
    jump: hold([32]), fall: hold([35]), jumpAttack: hold([66]), runAttack: hold([27]),
    attack1: A([40, 42], { dur: [70, 170] }), attack2: A([43, 44], { dur: [60, 180] }), attack3: A([55, 56], { dur: [100, 260] }),
    hurt: A([77, 76], { dur: [110, 130] }), down: hold([81]), death: hold([81]), guard: hold([69]),
    charge: A([91, 92], { fps: 9, loop: true }), blast: A([83, 84], { dur: [100, 300] }),
    kameCharge: A([124, 125, 126], { fps: 7, loop: true }), kameBall: hold([127]), kameFire: hold([950]),
    superCharge: A([133, 131], { dur: [250, 9999] }), superFire: hold([951]),   // (el 132 trae dos Gokus)
    rushFlame: hold([101]), orbThrow: A([102, 103], { dur: [160, 300] }), kiai: A([107, 108, 109, 110], { dur: [90, 90, 90, 200] }),
    cometBlast: A([104, 111], { dur: [120, 300] }),
    blinkOut: A([119, 120, 121], { dur: [60, 60, 70] }), blinkIn: A([121, 122], { dur: [60, 120] }), taunt: hold([14]),
    // God -> Blue (set goku_god): aura azul que envuelve a Goku y el pelo cambia (146-151, sin fotogramas repetidos)
    transform: A([146, 148, 149, 141, 142, 143, 144, 151], { dur: [220, 200, 220, 220, 240, 220, 240, 420] })
  };

  const gokuBlue = {   // set goku_blue (hoja ULSW+): 43-45 quieto · 52-55 andar · 56-57 salto/dash · 58-70 daño · 61-75 combo · 95 golpe con estela · 107-108 carga de Ki · 140-145 esfera · 146-148 Kamehameha · 177-179 cometa · 186-189 torbellino · 225-240 Super Kamehameha
    idle: A([43, 44, 45], { fps: 6, loop: true }), walk: A([52, 53, 54, 55], { fps: 9, loop: true }), dash: hold([57]),
    jump: hold([56]), fall: hold([49]), jumpAttack: hold([75]), runAttack: hold([95]),
    attack1: A([61, 71], { dur: [70, 170] }), attack2: A([62, 72], { dur: [60, 180] }), attack3: A([73, 74], { dur: [100, 260] }),
    hurt: A([58, 60], { dur: [110, 130] }), down: hold([68]), death: hold([68]), guard: hold([79]),
    charge: A([107, 108], { fps: 9, loop: true }), blast: A([143, 145], { dur: [100, 300] }),
    kameCharge: A([146, 147, 148], { fps: 7, loop: true }), kameBall: hold([148]), kameFire: hold([144]),
    superCharge: A([146, 147, 148], { fps: 6, loop: true }), superBall: hold([148]), superFire: hold([144]),   // mismas proporciones que el resto (los fotogramas 225-237 son una cinemática a otra escala)
    sphereCharge: A([140, 141, 142, 143, 144], { dur: [110] }), sphereThrow: hold([145]),
    comet: A([177, 178, 179], { dur: [120, 200, 120] }), whirl: A([186, 187, 188, 189], { dur: [90] }), taunt: hold([43]),
    // Blue -> Ultra Instinto (set goku_ui)
    transform: A([4, 5, 6, 7, 8], { set: 'goku_ui', dur: [400, 300, 450, 450, 500] })
  };

  const gokuUE = {   // set goku_ue (fotogramas sueltos, reducidos a su resolución nativa): 5-14 transformación · 21-29 quieto · 36-41 dash/salto · 44-56 combo · 67-72 patadas · 84-89 golpe aéreo · 91-96 daño · 99-104 Ki · 109-118 esfera destructora · 122-127 aura · 128-158 bola de destrucción · 159-164 puño destructor · 166-172 Kamehameha · 197-198 embestida · 201-204 teletransporte
    idle: A([22, 23, 24, 25, 26, 27], { fps: 6, loop: true }), walk: A([58, 53], { fps: 4, loop: true }), dash: hold([37]), jump: hold([39]), fall: hold([40]), jumpAttack: A([84, 85, 86], { dur: [60, 60, 240] }), runAttack: A([70, 71], { dur: [80, 260] }),
    attack1: A([45, 46], { dur: [60, 160] }), attack2: A([52, 47], { dur: [60, 170] }), attack3: A([62, 63, 64], { dur: [60, 60, 220] }), attack4: A([54, 55], { dur: [90, 240] }), attack5: A([68, 69], { dur: [100, 280] }),
    hurt: A([91, 92], { dur: [110, 130] }), down: hold([96]), death: hold([96]), guard: hold([53]),
    charge: A([123, 124, 125, 126], { fps: 9, loop: true }), blast: A([99, 101], { dur: [90, 300] }),
    sphereCharge: A([105, 106], { fps: 6, loop: true }), sphereThrow: hold([107]), punchCharge: A([159, 160], { dur: [150, 9999] }), punchFire: hold([161]),
    rush: A([197, 198], { fps: 10, loop: true }), egoCharge: A([129, 131, 133, 135, 138, 139], { dur: [180, 180, 180, 180, 200, 9999] }), egoThrow: A([140, 141], { dur: [120, 9999] }),
    kameCharge: A([166, 167], { fps: 8, loop: true }), kameBall: hold([169]), kameFire: hold([170]),
    blinkOut: A([201, 202], { dur: [60, 70] }), blinkIn: A([203, 204], { dur: [60, 80] }), taunt: hold([21]),
    transformIn: A([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], { dur: [160, 160, 140, 140, 140, 140, 140, 150, 170, 220, 420] })
  };
  const gokuUI = {   // set goku_ui (hoja ULSH de Strice12): 8-9 quieto · 12-19 caminar · 26-36 correr/salto · 45-61 combos · 63-71 daño · 73-76 carga · 88-94 Kamehameha
    idle: A([8, 9], { fps: 4, loop: true }), walk: A([12, 13, 14, 16, 17, 18], { fps: 9, loop: true }), dash: hold([26]),
    jump: hold([27]), fall: hold([29]), jumpAttack: hold([28]), runAttack: hold([33]),
    attack1: A([45, 47], { dur: [70, 170] }), attack2: A([53, 55], { dur: [60, 180] }), attack3: A([56, 57], { dur: [100, 260] }),
    hurt: A([63, 64], { dur: [110, 130] }), down: hold([71]), death: hold([71]), guard: hold([62]),
    charge: A([73, 74], { fps: 10, loop: true }), blast: A([96, 97], { dur: [90, 320] }),
    kameCharge: A([88, 89, 90, 91], { fps: 8, loop: true }), kameBall: hold([92]), kameFire: hold([93]),
    genkiRaise: A([105, 106], { fps: 4, loop: true }), genkiThrow: hold([93]), taunt: hold([8])
  };
  // ------------------------------------------------------------------ HIT (set hit: fotogramas sueltos del zip, numerados por orden natural de archivo)
  const hitAnims = {   // set hit (fotogramas sueltos): 3/14 quieto · 19/25 andar · 52-54 desplazamiento borroso · 8-9 salto · 13-35 golpes · 30 bloqueo · 42/58 daño · 60-61 suelo · 50/76 salto temporal · 71-73 estelas
    idle: A([3, 14], { fps: 2, loop: true }), walk: A([19, 25], { fps: 4, loop: true }), dash: A([52, 53, 54], { fps: 14, loop: true }), jump: hold([8]), fall: hold([9]), jumpAttack: hold([41]), runAttack: hold([84]),
    attack1: A([3, 13], { dur: [60, 160] }), attack2: A([14, 16], { dur: [60, 170] }), attack3: A([23, 24], { dur: [80, 200] }), attack4: A([33, 34], { dur: [100, 280] }),
    hurt: A([42, 58], { dur: [110, 130] }), down: hold([60]), death: hold([61]), guard: hold([30]),
    charge: hold([10]), chargeAura: '170,120,255', blast: A([23, 24], { dur: [80, 300] }),
    timeSkip: A([50, 76], { dur: [160, 9999] }), fistDash: A([52, 85, 86], { dur: [80, 90, 260] }),
    blinkOut: A([71, 72, 73], { dur: [50, 50, 60] }), blinkIn: A([73, 72, 71], { dur: [50, 50, 60] }), taunt: hold([3])
  };

  // ------------------------------------------------------------------ KEFLA (set kefla: base de pelo oscuro, fusión de Caulifla+Kale y Super Saiyan)
  const keflaBase = {
    idle: hold([14]), walk: hold([15]), dash: hold([19]), jump: hold([20]), fall: hold([20]), jumpAttack: hold([20]), runAttack: hold([19]),
    attack1: A([14, 17], { dur: [70, 170] }), attack2: A([14, 16], { dur: [60, 180] }), attack3: A([14, 17], { dur: [90, 260] }),
    hurt: A([21, 13], { dur: [110, 130] }), down: hold([165]), death: hold([165]), guard: hold([16]),
    charge: A([23, 24], { fps: 9, loop: true }), blast: A([14, 17], { dur: [90, 320] }),
    blinkOut: A([18, 19], { dur: [55] }), blinkIn: A([19, 18], { dur: [55] }), taunt: hold([14]),
    // Transformación a SSJ y ENTRADA (fusión): Caulifla y Kale -> fusión -> esfera -> Kefla -> aura -> SSJ
    transform: A([22, 23, 24, 25, 26, 27, 28], { dur: [200, 220, 220, 220, 180, 200, 400] }),
    intro: A([1, 2, 1, 2, 7, 7, 8, 9, 10, 11, 22, 23, 24, 25, 26, 27, 28], { dur: [260, 260, 200, 200, 520, 300, 320, 420, 260, 260, 200, 260, 260, 260, 220, 220, 500] })
  };
  const keflaSSJ = {   // frames elegidos por el ORDEN de la hoja: 29-36 quieto · 37-44 correr/dash · 45-52 salto · 53-91 combos y patadas · 92-98 daño y derribo · 99-125 esfera verde · 127-130 carga · 131-149 Ki rosa
    idle: A([29, 30, 29, 32], { fps: 4, loop: true }), walk: A([36, 37], { fps: 6, loop: true }), dash: hold([39]), jump: hold([46]), fall: hold([50]), jumpAttack: hold([84]), runAttack: hold([63]),
    attack1: A([29, 61], { dur: [70, 170] }), attack2: A([29, 66], { dur: [60, 180] }), attack3: A([71, 86], { dur: [100, 260] }),
    hurt: A([92, 93], { dur: [110, 130] }), down: hold([98]), death: hold([98]), guard: hold([53]),
    charge: A([129, 130], { fps: 10, loop: true }), blast: A([144, 145], { dur: [90, 320] }),
    kameCharge: A([131, 132, 133], { fps: 8, loop: true }), kameBall: hold([134]), kameFire: A([144, 145], { fps: 8, loop: true }),
    genkiRaise: A([99, 100], { fps: 4, loop: true }), genkiThrow: hold([105]), taunt: hold([31])
  };
  // ------------------------------------------------------------------ SUPER BUU (ZAMASU ABSORBIDO) (set buu_zam: sprites de alta resolución reducidos con tools/import_slices.py --scale)
  const buuZam = {   // set buu_zam (alta resolución): 14-16 quieto · 30-32 andar · 36-40 correr · 44-68 golpes y patadas · 92-105 Ki · 118-126 daño y derribo
    idle: A([14, 15, 16], { fps: 4, loop: true }), walk: A([30, 31, 32], { fps: 7, loop: true }), dash: hold([38]), jump: hold([66]), fall: hold([68]), jumpAttack: hold([65]), runAttack: hold([47]),
    attack1: A([14, 46], { dur: [70, 180] }), attack2: A([14, 52], { dur: [60, 190] }), attack3: A([61, 62], { dur: [100, 270] }),
    hurt: A([118, 119], { dur: [110, 130] }), down: hold([126]), death: hold([126]), guard: hold([43]),
    charge: A([14, 15], { fps: 6, loop: true }), chargeAura: '255,130,200', blast: A([92, 93], { dur: [90, 320] }),
    beamCharge: A([99, 100, 101], { fps: 6, loop: true }), beamFire: hold([104]), taunt: hold([14])
  };

  // ------------------------------------------------------------------ GOHAN BESTIA (set beast: hoja ULSH v2; incluye a Gohan base solo para la ENTRADA animada)
  const gohanBase = {
    idle: hold([1]), walk: hold([2]), dash: hold([14]), jump: hold([12]), fall: hold([13]), jumpAttack: hold([14]), runAttack: hold([14]),
    attack1: A([1, 13], { dur: [70, 170] }), attack2: A([1, 14], { dur: [60, 180] }), attack3: A([1, 15], { dur: [90, 260] }),
    hurt: hold([13]), down: hold([12]), death: hold([12]), guard: hold([2]), charge: A([13, 14, 15], { fps: 8, loop: true }), blast: A([13, 14], { dur: [90, 320] }),
    blinkOut: A([2, 14], { dur: [55] }), blinkIn: A([14, 2], { dur: [55] }), taunt: hold([1]),
    transform: A([12, 13, 14, 15, 16, 17, 18, 21], { dur: [200, 200, 200, 220, 260, 300, 300, 400] }),
    intro: A([1, 2, 1, 2, 12, 13, 14, 15, 16, 17, 18, 21], { dur: [350, 350, 250, 250, 260, 220, 220, 260, 320, 360, 360, 450] })
  };
  const gohanBeast = {   // filas de la hoja: 21-27 quieto · 28-32 caminar · 34-45 salto/dash · 46-83 combos · 84-92 carga · 95-107 Ki · 111-121 Kamehameha azul · 125-137 haz dorado
    idle: A([21, 22, 23, 24, 25], { fps: 5, loop: true }), walk: A([28, 29, 30, 31, 32], { fps: 9, loop: true }), dash: hold([36]), jump: hold([34]), fall: hold([35]), jumpAttack: hold([60]), runAttack: hold([57]),
    attack1: A([21, 48], { dur: [70, 170] }), attack2: A([21, 52], { dur: [60, 180] }), attack3: A([59, 60], { dur: [100, 260] }),
    hurt: A([73, 74], { dur: [110, 130] }), down: hold([55]), death: hold([55]), guard: hold([93]),
    charge: A([85, 86, 87], { fps: 10, loop: true }), blast: A([97, 98], { dur: [90, 320] }),
    kameCharge: A([115, 116, 117, 118], { fps: 8, loop: true }), kameBall: hold([119]), kameFire: A([120, 121], { fps: 8, loop: true }), taunt: hold([21])
  };
  // ------------------------------------------------------------------ VEGETA ULTRA EGO (set ue, hoja ULSW troceada con tools/slice_sheet)
  const vegetaUE = {   // set ue: 18-19 quieto · 23-25 andar · 34-36 dash · 40-45 salto · 55-75 combo · 110-115 daño · 119-120 aura · 31-32 estelas · 76 embestida · 83-88 y 153-158 Galick · 125-127 Final Flash · 145-151 Big Bang · 129/137 esfera de destrucción
    idle: A([18, 19], { fps: 3, loop: true }), walk: A([23, 24, 25], { fps: 7, loop: true }), dash: hold([35]), jump: hold([42]), fall: hold([43]), jumpAttack: hold([49]), runAttack: hold([69]),
    attack1: A([55, 56], { dur: [60, 170] }), attack2: A([57, 58], { dur: [60, 180] }), attack3: A([59, 60], { dur: [90, 200] }), attack4: A([70, 75], { dur: [100, 280] }),
    hurt: A([110, 111], { dur: [110, 130] }), down: hold([115]), death: hold([115]), guard: hold([117]),
    charge: A([119, 120], { fps: 10, loop: true }), blast: A([94, 96], { dur: [90, 320] }),
    galickCharge: A([83, 86], { fps: 10, loop: true }), galickFire: hold([950]), ffCharge: A([125, 126], { fps: 6, loop: true }), ffFire: hold([951]),
    flurry: A([55, 57, 59, 70], { fps: 14, loop: true }), rush: hold([76]), bangCharge: hold([149]), bangFire: hold([150]),
    blinkOut: A([31, 32], { dur: [60, 70] }), blinkIn: A([32, 31], { dur: [60, 80] }), taunt: hold([18])
  };

  // ------------------------------------------------------------------ GOGETA (set gogeta: hoja ULSW2 troceada; entrada = baile de la fusión de Goku y Vegeta)
  // Gogeta (hoja ULSW2): fila 'base' 32-45 · fila SSJ 46-64 · fila Blue 65-128 (pantalón blanco) · Ki 88-101 · Big Bang 151-154
  const gogetaBase = {
    idle: A([32, 33, 34], { fps: 4, loop: true }), walk: A([38, 39, 40], { fps: 6, loop: true }), dash: hold([41]), jump: hold([37]), fall: hold([38]), jumpAttack: hold([42]), runAttack: hold([43]),
    attack1: A([32, 42], { dur: [70, 170] }), attack2: A([33, 43], { dur: [60, 180] }), attack3: A([44, 45], { dur: [100, 260] }),
    hurt: hold([35]), down: hold([35]), death: hold([35]), guard: hold([34]), charge: A([46, 47, 48, 49], { fps: 10, loop: true }), blast: A([38, 40], { dur: [90, 320] }),
    taunt: hold([32]), transform: A([45, 46, 47, 48, 49, 50, 51, 52, 60], { dur: [220, 220, 220, 220, 220, 240, 240, 260, 400] })
  };
  const gogetaSSJ = {
    idle: A([62, 63], { fps: 4, loop: true }), walk: A([62, 63, 64], { fps: 6, loop: true }), dash: hold([61]), jump: hold([62]), fall: hold([64]), jumpAttack: hold([61]), runAttack: hold([61]),
    attack1: A([62, 63], { dur: [70, 170] }), attack2: A([62, 64], { dur: [60, 180] }), attack3: A([63, 61], { dur: [100, 260] }),
    hurt: hold([60]), down: hold([60]), death: hold([60]), guard: hold([64]), charge: A([51, 52], { fps: 9, loop: true }), blast: A([62, 63], { dur: [90, 320] }), taunt: hold([62]),
    transform: A([65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75], { dur: [220, 220, 220, 220, 220, 220, 220, 220, 220, 240, 420] })
  };
  const gogetaBlue = {   // set gogeta (fila SSJ Blue): 115-116 quieto · 141-150 caminar · 84-86 dash/salto · 116-128 combo · 76/83/87 daño · 112-113 aura · 89-94 Ki · 92-93/101-102 Stardust · 99 onda · 117 silueta · 132-134 embestida · 151-154 Big Bang Kamehameha
    idle: A([115, 116], { fps: 3, loop: true }), walk: A([141, 142, 143, 146, 147, 148], { fps: 9, loop: true }), dash: hold([84]), jump: hold([85]), fall: hold([118]), jumpAttack: hold([86]), runAttack: hold([124]),
    attack1: A([116, 121], { dur: [60, 160] }), attack2: A([116, 125], { dur: [60, 170] }), attack3: A([122, 123], { dur: [80, 200] }), attack4: A([126, 127], { dur: [100, 280] }),
    hurt: A([83, 76], { dur: [110, 130] }), down: hold([87]), death: hold([87]), guard: hold([106]),
    charge: A([112, 113], { fps: 9, loop: true }), blast: A([89, 90], { dur: [90, 300] }),
    kameCharge: A([151, 152], { dur: [500, 9999] }), kameBall: hold([152]), kameFire: hold([950]), waveFire: hold([951]),
    ballRaise: A([91, 92], { dur: [200, 9999] }), ballThrow: hold([93]), rush: A([132, 133, 134], { fps: 14, loop: true }),
    blinkOut: hold([117]), blinkIn: hold([117]), taunt: hold([115])
  };

  // ------------------------------------------------------------------ KRILLIN (hoja ULSW: 1-13 quieto/dash/salto · 14-33 combos · 35-38 daño · 39-40 carga · 138-147 Kamehameha · Kienzan 57-58)
  const krillinAnims = {   // set krillin (hoja ULSW): 1/3 quieto · 4-5 dash · 9-11 salto · 14-33 combo y patadas · 35-38 daño · 39-40 carga · 41 Taiyoken · 52-58 Kienzan y bolas · 72 brazo arriba · 60-67 bolas que caen · 78-80 explosiones
    idle: A([1, 3], { fps: 3, loop: true }), walk: A([3, 14], { fps: 5, loop: true }), dash: hold([4]), jump: hold([9]), fall: hold([11]), jumpAttack: hold([26]), runAttack: hold([5]),
    attack1: A([14, 16], { dur: [60, 160] }), attack2: A([17, 19], { dur: [60, 170] }), attack3: A([21, 24], { dur: [80, 200] }), attack4: A([27, 33], { dur: [100, 280] }),
    hurt: A([35, 36], { dur: [110, 130] }), down: hold([38]), death: hold([38]), guard: hold([44]),
    charge: A([39, 40], { fps: 9, loop: true }), blast: A([52, 53], { dur: [90, 300] }),
    kienzanRaise: hold([72]), kienzanThrow: A([53, 54], { dur: [100, 300] }), flare: A([46, 41], { dur: [200, 400] }), scatterRaise: A([71, 72], { dur: [200, 9999] }), taunt: hold([1])
  };

  // ------------------------------------------------------------------ MORO (hoja ULSW: 2-14 quieto · 15-20 dash · 31-60 combos · 61-68 daño · 80-83 carga · 86-90 esferas)
  const moroAnims = {   // set moro (hoja ULSW): 2/4 quieto · 14-15 flotar · 16-20 dash · 22-26 salto · 31-54 golpes y magia · 61-68 daño · 8-10 conjuro · 69-78 onda · 86-90 esferas · 99-106 absorción · 118-119 aura
    idle: A([2, 4], { fps: 3, loop: true }), walk: A([14, 15], { fps: 4, loop: true }), dash: hold([18]), jump: hold([22]), fall: hold([24]), jumpAttack: hold([44]), runAttack: hold([31]),
    attack1: A([2, 32], { dur: [60, 170] }), attack2: A([2, 33], { dur: [60, 180] }), attack3: A([46, 52], { dur: [100, 260] }),
    hurt: A([62, 64], { dur: [110, 130] }), down: hold([68]), death: hold([68]), guard: hold([66]),
    charge: A([118, 119], { fps: 9, loop: true }), blast: A([93, 94], { dur: [90, 320] }),
    kameCharge: A([8, 9, 10], { dur: [180, 180, 9999] }), kameBall: hold([10]), kameFire: hold([94]),
    genkiRaise: hold([10]), genkiThrow: hold([94]), absorb: A([99, 100, 101, 102, 103, 104], { dur: [120, 120, 120, 120, 140, 260] }), taunt: hold([2])
  };

  // ------------------------------------------------------------------ BLACK FREEZER (hoja: 8-13 quieto · 16-19 dash/derribo · 20-40 combos · 42-44 carga · 45-66 Rayo Mortal · 67-70 Bola de la Muerte · 71-75 poses)
  const bfreezerAnims = {
    idle: A([8, 9], { fps: 4, loop: true }), walk: A([8, 9], { fps: 4, loop: true }), dash: hold([17]), jump: hold([30]), fall: hold([31]), jumpAttack: hold([38]), runAttack: hold([39]),
    attack1: A([9, 22], { dur: [70, 170] }), attack2: A([9, 24], { dur: [60, 180] }), attack3: A([39, 40], { dur: [100, 260] }),
    hurt: A([75, 18], { dur: [110, 130] }), down: hold([19]), death: hold([19]), guard: hold([6]),
    charge: A([43, 44], { fps: 10, loop: true }), blast: A([51, 45], { dur: [90, 320] }),
    genkiRaise: A([73, 74], { fps: 4, loop: true }), genkiThrow: hold([75]), taunt: hold([8])
  };
  // ================================================================== PERSONAJES NUEVOS (fotogramas sueltos, numeración original de cada archivo)
  // BROLY: base (aura verde) -> Super Saiyan Legendario
  const brolyBase = {   // set broly: 4 quieto · 5-6 andar · 7-13 dash y estelas · 16-38 golpes · 49-53 daño · 57-61 aura verde · 66-68/90 bolas y cometa · 77/86-87 disparo · 85 barrera
    idle: A([4, 3], { fps: 2, loop: true }), walk: A([5, 6], { fps: 5, loop: true }), dash: hold([7]), jump: hold([23]), fall: hold([35]), jumpAttack: hold([29]), runAttack: hold([34]),
    attack1: A([16, 25], { dur: [70, 180] }), attack2: A([16, 28], { dur: [70, 190] }), attack3: A([30, 33], { dur: [100, 230] }), attack4: A([34, 36], { dur: [120, 300] }),
    hurt: A([49, 52], { dur: [110, 130] }), down: hold([53]), death: hold([53]), guard: hold([47]),
    charge: A([57, 60, 61], { fps: 9, loop: true }), blast: A([86, 87], { dur: [100, 300] }), cannon: A([77, 81], { dur: [120, 320] }), barrier: hold([85]),
    blinkOut: A([10, 11], { dur: [60, 70] }), blinkIn: A([12, 13], { dur: [60, 80] }), taunt: hold([22]),
    transform: A([1, 2, 3, 4, 5, 6, 7, 8], { set: 'broly_lssj', dur: [260, 240, 220, 220, 240, 220, 240, 460] })
  };
  const brolyLSSJ = {   // set broly_lssj: 9-12 quieto · 14-16 andar · 19-23 dash · 24-39 golpes · 40-42 daño · 44-46 aura · 48-55 bolas y Eraser · 57-59 rugido gigantesco · 60/68 esfera
    idle: A([9, 10], { fps: 3, loop: true }), walk: A([11, 12], { fps: 4, loop: true }), dash: hold([19]), jump: hold([20]), fall: hold([28]), jumpAttack: hold([27]), runAttack: hold([35]),
    attack1: A([9, 24], { dur: [70, 180] }), attack2: A([9, 39], { dur: [70, 190] }), attack3: A([26, 27], { dur: [100, 230] }), attack4: A([29, 30], { dur: [120, 300] }),
    hurt: A([40, 41], { dur: [110, 130] }), down: hold([42]), death: hold([42]), guard: hold([47]),
    charge: A([44, 45, 46], { fps: 9, loop: true }), blast: A([52, 53], { dur: [100, 300] }), cannon: A([60, 54], { dur: [150, 320] }), roar: A([57, 58, 59], { dur: [400, 500, 600] }),
    blinkOut: A([17, 18], { dur: [60, 70] }), blinkIn: A([18, 17], { dur: [60, 80] }), taunt: hold([58])
  };
  // RADITZ (enemigo y jefe, no jugable)
  const raditzAnims = {   // set raditz: 3 quieto · 4-5 andar · 10 dash · 22-33 golpes · 38-44 daño · 59-61 aura · 49-54 disparo morado · 75-79 Double Sunday · 65-66 Saturday Crush
    idle: hold([3]), walk: A([4, 6], { fps: 5, loop: true }), dash: hold([10]), jump: hold([9]), fall: hold([11]), jumpAttack: hold([30]), runAttack: hold([10]),
    attack1: A([6, 22], { dur: [70, 180] }), attack2: A([6, 23], { dur: [70, 190] }), attack3: A([24, 25], { dur: [100, 260] }),
    hurt: A([38, 39], { dur: [110, 130] }), down: hold([44]), death: hold([44]), guard: hold([7]),
    charge: A([59, 60, 61], { fps: 9, loop: true }), blast: A([49, 51], { dur: [90, 320] }), beamCharge: hold([75]), beamFire: hold([77]), sphereRaise: hold([65]), sphereThrow: hold([69])
  };
  // PICCOLO
  const piccoloAnims = {   // set piccolo: 3-4 quieto · 5-6 andar · 8/15 dash · 10-13 estelas · 16-30 golpes · 31-51 daño · 7 bloqueo con capa · 87-92 aura · 58-68 disparos · 70-74 onda · 107-111 Cañón Especial · 123-126 brazo · 157-182 Granada Infernal
    idle: A([3, 4], { fps: 2, loop: true }), walk: A([5, 6], { fps: 5, loop: true }), dash: hold([8]), jump: hold([45]), fall: hold([46]), jumpAttack: hold([43]), runAttack: hold([33]),
    attack1: A([16, 21], { dur: [60, 170] }), attack2: A([16, 22], { dur: [60, 180] }), attack3: A([25, 26], { dur: [80, 210] }), attack4: A([27, 30], { dur: [100, 280] }),
    hurt: A([31, 39], { dur: [110, 130] }), down: hold([51]), death: hold([51]), guard: hold([7]),
    charge: A([89, 90], { fps: 9, loop: true }), blast: A([65, 64], { dur: [90, 300] }),
    beamCharge: hold([102]), beamFire: hold([113]), cannonCharge: hold([107]), cannonFire: hold([114]), armWind: hold([123]), armStretch: A([124, 125, 126], { dur: [70, 110, 260] }),
    grenadeCharge: A([157, 158, 159, 160], { dur: [150, 150, 150, 9999] }),
    blinkOut: A([10, 11], { dur: [60, 70] }), blinkIn: A([12, 13], { dur: [60, 80] }), taunt: hold([3])
  };
  // BARDOCK: base -> Super Saiyan
  const bardockBase = {   // set bardock (hoja nueva): 1-4 quieto · 5 andar · 6 dash · 7-12 estelas · 13-28 golpes · 35-41 daño · 46-48 aura · 43-45 Riot Javelin · 52-58 Cañón del Espíritu Final
    idle: A([3, 4], { fps: 3, loop: true }), walk: A([5, 3], { fps: 5, loop: true }), dash: hold([6]), jump: hold([26]), fall: hold([25]), jumpAttack: hold([19]), runAttack: hold([22]),
    attack1: A([13, 14], { dur: [60, 160] }), attack2: A([17, 18], { dur: [60, 180] }), attack3: A([15, 16], { dur: [80, 210] }), attack4: A([20, 21], { dur: [100, 280] }),
    hurt: A([37, 39], { dur: [110, 130] }), down: hold([40]), death: hold([40]), guard: hold([33]),
    charge: A([46, 47, 48], { fps: 9, loop: true }), blast: A([52, 53], { dur: [90, 300] }), javFire: hold([53]), spiritCharge: A([55, 56, 57, 58], { dur: [220, 260, 300, 9999] }), spiritFire: hold([53]),
    blinkOut: A([9, 10], { dur: [60, 70] }), blinkIn: A([11, 12], { dur: [60, 80] }), taunt: hold([2])
  };

  const bardockSSJ = {   // set bardock_ssj (hoja nueva): 1-2 aura · 3-6 transformación · 9-10 quieto · 12 dash · 13-18 estelas · 19-34 golpes · 41-47 daño · 49-51 Riot Javelin · 52 Cañón del Espíritu Final · 53-61 poses de Ki
    idle: A([9, 10], { fps: 3, loop: true }), walk: A([11, 9], { fps: 5, loop: true }), dash: hold([12]), jump: hold([24]), fall: hold([29]), jumpAttack: hold([32]), runAttack: hold([34]),
    attack1: A([26, 27], { dur: [60, 160] }), attack2: A([23, 22], { dur: [60, 180] }), attack3: A([28, 30], { dur: [80, 210] }), attack4: A([19, 20], { dur: [100, 280] }),
    hurt: A([43, 44], { dur: [110, 130] }), down: hold([46]), death: hold([46]), guard: hold([38]),
    charge: A([1, 2], { fps: 8, loop: true }), blast: A([55, 56], { dur: [90, 300] }), javFire: hold([56]), spiritCharge: A([59, 60, 61], { dur: [300, 300, 9999] }), spiritFire: hold([56]),
    blinkOut: A([16, 17], { dur: [60, 70] }), blinkIn: A([13, 14, 15], { dur: [50, 50, 60] }), taunt: hold([8]),
    transformIn: A([3, 4, 5, 6, 1, 2, 9], { dur: [200, 200, 220, 120, 220, 260, 420] })
  };

  // VEGITO: base -> Super Saiyan -> Super Saiyan 2 -> Super Saiyan Blue (cada forma con su propio set)
  const vegitoBase = {   // set vegito: 3-17 Goku y Vegeta (intro Potara) · 20-21 quieto · 27-35 andar · 52 dash · 44-45 estelas · 33-89 golpes · 96-100 daño · 105-107 aura · 109-112 disparo · 118/131 ondas · 133-139 Kamehameha final
    idle: A([20, 21], { fps: 3, loop: true }), walk: A([27, 28, 29, 30, 31, 32], { fps: 10, loop: true }), dash: hold([52]), jump: hold([48]), fall: hold([50]), jumpAttack: hold([69]), runAttack: hold([54]),
    attack1: A([33, 40], { dur: [60, 160] }), attack2: A([33, 41], { dur: [60, 170] }), attack3: A([64, 66], { dur: [80, 200] }), attack4: A([68, 73], { dur: [100, 280] }),
    hurt: A([96, 99], { dur: [110, 130] }), down: hold([100]), death: hold([100]), guard: hold([61]),
    charge: A([105, 106, 107], { fps: 9, loop: true }), blast: A([109, 110], { dur: [90, 300] }),
    kameCharge: A([133, 134, 135], { dur: [250, 250, 9999] }), kameBall: hold([135]), kameFire: hold([138]),
    blinkOut: A([44, 45], { dur: [60, 70] }), blinkIn: A([45, 44], { dur: [60, 80] }), taunt: hold([24]),
    transform: A([49, 50, 51], { set: 'vegito_ssj', dur: [300, 300, 500] })
  };
  const vegitoSSJ = {   // set vegito_ssj: 1-3 quieto · 10-13 andar · 23-44 golpes · 45-48 daño · 49-51 aura · 52-55 disparo · 60-61 cometas · 74/108 haces · 20 estela
    idle: A([1, 2, 3], { fps: 4, loop: true }), walk: A([11, 13], { fps: 5, loop: true }), dash: hold([16]), jump: hold([36]), fall: hold([39]), jumpAttack: hold([62]), runAttack: hold([44]),
    attack1: A([23, 24], { dur: [60, 160] }), attack2: A([25, 26], { dur: [60, 170] }), attack3: A([28, 29], { dur: [80, 200] }), attack4: A([33, 34], { dur: [100, 280] }),
    hurt: A([45, 46], { dur: [110, 130] }), down: hold([48]), death: hold([48]), guard: hold([41]),
    charge: A([49, 50, 51], { fps: 9, loop: true }), blast: A([52, 53], { dur: [90, 300] }),
    kameCharge: A([97, 98, 99], { dur: [250, 250, 9999] }), kameBall: hold([99]), kameFire: hold([100]),
    blinkOut: hold([20]), blinkIn: hold([20]), taunt: hold([1]),
    transform: A([87, 88, 89, 90, 91, 92, 93], { set: 'vegito_ssj2', dur: [180, 180, 180, 180, 200, 220, 420] })
  };
  const vegitoSSJ2 = {   // set vegito_ssj2: 10-12 quieto · 13-18 andar · 33-75 golpes · 76-86 daño · 87-93 aura · 94-98 disparo · 102 cometa · 130 haz · 32 estela
    idle: A([10, 11, 12], { fps: 4, loop: true }), walk: A([13, 14, 15, 16, 17, 18], { fps: 9, loop: true }), dash: hold([26]), jump: hold([47]), fall: hold([49]), jumpAttack: hold([69]), runAttack: hold([72]),
    attack1: A([33, 34], { dur: [60, 160] }), attack2: A([35, 36], { dur: [60, 170] }), attack3: A([41, 42], { dur: [80, 200] }), attack4: A([64, 65], { dur: [100, 280] }),
    hurt: A([76, 77], { dur: [110, 130] }), down: hold([85]), death: hold([85]), guard: hold([40]),
    charge: A([89, 90], { fps: 9, loop: true }), blast: A([94, 95], { dur: [90, 300] }),
    kameCharge: A([103, 104, 105], { dur: [250, 250, 9999] }), kameBall: hold([105]), kameFire: hold([106]),
    blinkOut: hold([32]), blinkIn: hold([32]), taunt: hold([10]),
    transform: A([132, 134, 135], { set: 'vegito_blue', dur: [350, 350, 500] })
  };
  const vegitoUE = {   // set vegito_ue (hoja ULSW de AndresZ2021): 1-6 transformación · 7-18 quieto · 19-22 avance · 27-32 salto · 33-50 golpes · 56-59 daño · 62-64 aura · 66-78 Ki · 85-91 Kamehameha · 95-100 Kamehameha Ego · 107-108 ráfaga · 110-113 explosión Ego
    idle: A([7, 8, 9, 10, 11, 12], { fps: 6, loop: true }), walk: A([19, 20], { fps: 4, loop: true }), dash: hold([21]), jump: hold([28]), fall: hold([30]), jumpAttack: hold([47]), runAttack: hold([49]),
    attack1: A([33, 34], { dur: [60, 160] }), attack2: A([35, 36], { dur: [60, 170] }), attack3: A([37, 39], { dur: [80, 200] }), attack4: A([43, 44], { dur: [100, 280] }),
    hurt: A([58], { dur: [240] }), down: hold([59]), death: hold([59]), guard: hold([45]),
    charge: A([63, 64], { fps: 9, loop: true }), blast: A([66, 67], { dur: [90, 300] }), homing: A([75, 77], { dur: [100, 300] }),
    kameCharge: A([85, 86, 90], { dur: [250, 250, 9999] }), kameBall: hold([90]), kameFire: hold([91]),
    egoCharge: A([95, 96, 97], { fps: 8, loop: true }), egoBall: hold([98]), egoFire: hold([99]),
    flurry: A([107, 108], { fps: 12, loop: true }), egoBurst: A([110, 111, 112, 113], { dur: [200, 200, 220, 9999] }),
    blinkOut: A([24, 25], { dur: [60, 70] }), blinkIn: A([26, 24], { dur: [60, 80] }), taunt: hold([7]),
    transformIn: A([5, 6, 7, 63, 64, 7], { dur: [420, 300, 160, 160, 160, 420] })
  };
  const vegitoBlueA = {   // set vegito_blue: 28-30 quieto · 31-36 andar · 43 dash · 50 estela · 56-110 golpes · 117-119 daño · 132-135 aura · 145-147 disparos · 170 Kamehameha final
    idle: A([28, 29, 30], { fps: 4, loop: true }), walk: A([31, 32, 33, 34, 35, 36], { fps: 9, loop: true }), dash: hold([43]), jump: hold([47]), fall: hold([49]), jumpAttack: hold([89]), runAttack: hold([92]),
    attack1: A([56, 66], { dur: [60, 160] }), attack2: A([56, 67], { dur: [60, 170] }), attack3: A([70, 71], { dur: [80, 200] }), attack4: A([97, 98], { dur: [100, 280] }),
    hurt: A([109, 117], { dur: [110, 130] }), down: hold([119]), death: hold([119]), guard: hold([52]),
    charge: A([132, 134, 135], { fps: 9, loop: true }), blast: A([141, 142], { dur: [90, 300] }),
    kameCharge: A([159, 160], { dur: [250, 9999] }), kameBall: hold([160]), kameFire: hold([161]),
    blinkOut: hold([50]), blinkIn: hold([50]), taunt: hold([28])
  };
  // ------------------------------------------------------------------ KID BUU
  const buu = {
    idle: hold([8]), walk: hold([13]), dash: hold([40]),
    jump: hold([30]), fall: hold([31]), jumpAttack: hold([70]), runAttack: A([84, 85, 86, 87, 88, 89], { fps: 24, loop: true }),   // ataque rodante
    attack1: A([22, 23], { dur: [70, 170] }), attack2: A([36, 93], { dur: [90, 180] }), attack3: A([24, 25], { dur: [80, 200] }), attack4: A([28, 29], { dur: [90, 270] }),
    hurt: A([41, 42], { dur: [110, 130] }), down: hold([45]), death: hold([45]), guard: A([72, 74], { dur: [70, 9999] }),
    charge: A([48, 49, 50, 49], { fps: 10, loop: true }), blast: A([105, 106], { dur: [90, 330] }),
    armWind: hold([60]), armStretch: A([56, 57, 58], { dur: [70, 110, 260] }),                  // brazo elástico
    beamCharge: hold([103]), beamFire: A([106, 96], { fps: 8, loop: true }),
    blinkOut: A([3, 4, 5], { dur: [60] }), blinkIn: A([5, 4, 3], { dur: [60] }),
    burrowIn: A([78, 77, 79, 76], { dur: [90] }), burrowOut: A([76, 79, 77, 78], { dur: [80, 80, 80, 200] }),   // se entierra y emerge
    taunt: A([52, 53, 54], { fps: 4, loop: true })
  };
  // ------------------------------------------------------------------ VEGETA (base y Super Saiyan Blue Full Power)
  const vegetaBase = {   // set vegeta: 8-10 quieto · 12-13 andar/dash · 17-18 salto · 15-24 combo · 35-42 daño · 3-5 aura · 49/88 Galick · 25/89 Big Bang · 57-59 disparo · 23 tajo
    idle: A([9, 8], { fps: 2, loop: true }), walk: A([10, 12], { fps: 5, loop: true }), dash: hold([13]), jump: hold([17]), fall: hold([18]), jumpAttack: hold([22]), runAttack: hold([24]),
    attack1: A([10, 15], { dur: [60, 170] }), attack2: A([10, 16], { dur: [60, 180] }), attack3: A([20, 21], { dur: [90, 210] }), attack4: A([19, 22], { dur: [100, 280] }),
    hurt: A([35, 37], { dur: [110, 130] }), down: hold([42]), death: hold([42]), guard: hold([58]),
    charge: A([3, 4, 5], { fps: 10, loop: true }), blast: A([57, 59], { dur: [90, 320] }),
    galickCharge: hold([49]), galickFire: hold([88]), bangCharge: hold([25]), bangFire: hold([89]), bladeWind: hold([20]), bladeStrike: hold([23]),
    transform: A([1, 2, 3, 4, 5, 6, 7, 8, 9], { set: 'vegeta_blue', dur: [200, 200, 170, 150, 150, 130, 170, 170, 300] }), taunt: hold([9])
  };

  const vegetaBlue = {   // set vegeta_blue: 10-11 quieto · 14-17 andar · 22 dash · 23-48 combo · 52-58 daño · 60-61 Full Power · 76-78 Galick · 81-85 Final Flash · 69-71/95 Big Bang · 96-100 Explosión Final
    idle: A([10, 11], { fps: 3, loop: true }), walk: A([14, 15, 16], { fps: 8, loop: true }), dash: hold([20]), jump: hold([39]), fall: hold([47]), jumpAttack: hold([41]), runAttack: hold([29]),
    attack1: A([33, 23], { dur: [60, 170] }), attack2: A([33, 25], { dur: [60, 180] }), attack3: A([36, 27], { dur: [90, 210] }), attack4: A([26, 37], { dur: [100, 280] }),
    hurt: A([52, 57], { dur: [110, 130] }), down: hold([58]), death: hold([58]), guard: hold([53]),
    charge: A([60, 61], { fps: 9, loop: true }), blast: A([62, 65], { dur: [90, 320] }),
    galickCharge: A([76, 77], { fps: 10, loop: true }), galickFire: hold([78]), ffCharge: A([81, 82, 83, 84], { dur: [200, 200, 200, 9999] }), ffFire: hold([85]),
    flurry: A([34, 37, 42, 48], { fps: 16, loop: true }), bangCharge: hold([95]), bangFire: hold([94]), bladeWind: hold([32]), bladeStrike: hold([34]),
    finalExplosion: A([96, 97, 98, 99, 100], { dur: [300, 280, 260, 260, 400] }), taunt: hold([10]),
    // Blue -> ULTRA EGO (set ue): Blue, se apaga el pelo, chispas moradas, columna, estallido y aura de Ultra Ego (sin repeticiones)
    transform: A([10, 11, 12, 13, 14, 15, 1, 2, 3, 16, 4, 5, 6, 17, 7, 8], { set: 'ue', dur: [200, 150, 120, 150, 150, 160, 120, 120, 140, 160, 180, 160, 160, 200, 220, 420] })
  };

  // ------------------------------------------------------------------ BILLS
  const bills = {
    idle: hold([3]), walk: hold([4]), dash: hold([25]),
    jump: hold([18]), fall: hold([111]), jumpAttack: hold([43]), runAttack: hold([51]),
    attack1: A([3, 47], { dur: [70, 180] }), attack2: A([3, 49], { dur: [70, 190] }), attack3: A([36, 37], { dur: [90, 200] }), attack4: A([56, 42], { dur: [100, 280] }),
    hurt: A([50, 79], { dur: [110, 130] }), down: hold([67]), death: hold([67]), guard: hold([61]),
    charge: A([73, 75, 77, 75], { fps: 10, loop: true }), blast: A([89, 90], { dur: [90, 320] }),
    hakaiCharge: A([98, 99, 100], { fps: 8, loop: true }), hakaiFire: hold([101]),
    sphereRaise: hold([114]), sphereThrow: hold([116]),
    slashWind: hold([36]), slash: A([39, 55], { dur: [140, 260] }),
    taunt: hold([10])
  };
  // ------------------------------------------------------------------ GOKU BLACK (base -> Super Saiyan -> Super Saiyan Rose)
  const blackBase = {   // set gblack (fotogramas sueltos): 31-32 quieto · 4-7 caminar · 23 dash · 15-16 salto · 33-40 combo · 54-58 daño · 63-64 aura morada · 25-29 estelas · 75-81 guadaña de la mano · 66-72 Zamasu y esferas · 92 rayo · 109-110 disparo · 113 cometa
    idle: A([31, 32], { fps: 3, loop: true }), walk: A([4, 5, 6, 7], { fps: 8, loop: true }), dash: hold([23]), jump: hold([15]), fall: hold([16]), jumpAttack: hold([50]), runAttack: hold([40]),
    attack1: A([33, 34], { dur: [60, 170] }), attack2: A([35, 36], { dur: [60, 180] }), attack3: A([37, 38], { dur: [90, 210] }), attack4: A([41, 40], { dur: [100, 280] }),
    hurt: A([54, 55], { dur: [110, 130] }), down: hold([58]), death: hold([58]), guard: hold([20]),
    charge: A([63, 64], { fps: 9, loop: true }), blast: A([44, 45], { dur: [100, 300] }),
    scytheWind: hold([75]), scytheSlash: A([76, 77, 78], { dur: [90, 120, 260] }), scytheSpin: A([79, 80, 81], { dur: [90, 100, 240] }),
    sphereRaise: A([62, 64], { dur: [300, 9999] }), sphereThrow: hold([45]),
    blinkOut: A([25, 26, 27], { dur: [50, 50, 60] }), blinkIn: A([28, 29], { dur: [60, 80] }), taunt: hold([31]),
    transform: A([1, 2, 3, 4, 5, 6], { set: 'gblack_ssj', dur: [220, 200, 200, 180, 160, 400] })   // Black -> Super Saiyan (set gblack_ssj)
  };

  const blackSSJ = {   // set gblack_ssj: 6-8 quieto · 12-18 caminar · 24-27 dash · 20-21 salto · 41-51 combo · 52-57 daño · 30-32 aura · 28-29 estelas · 35-36 embestida · 65-66 rayo · 75-82 guadaña · 89-91 cometa · 152-157 Esfera del Juicio · 94-112 paso a Rose
    idle: A([6, 7, 8], { fps: 4, loop: true }), walk: A([12, 13, 14, 15, 16, 17], { fps: 10, loop: true }), dash: hold([24]), jump: hold([20]), fall: hold([21]), jumpAttack: hold([48]), runAttack: hold([34]),
    attack1: A([41, 42], { dur: [60, 170] }), attack2: A([43, 44], { dur: [60, 180] }), attack3: A([45, 46], { dur: [90, 210] }), attack4: A([50, 51], { dur: [100, 280] }),
    hurt: A([56, 57], { dur: [110, 130] }), down: hold([38]), death: hold([38]), guard: hold([22]),
    charge: A([30, 31, 32], { fps: 9, loop: true }), blast: A([62, 64], { dur: [100, 300] }),
    scytheWind: hold([73]), scytheSlash: A([75, 76, 77], { dur: [90, 120, 260] }), scytheSpin: A([78, 79, 80, 81], { dur: [80, 80, 90, 240] }), rushFlame: A([35, 36], { dur: [100, 9999] }),
    sphereRaise: hold([67]), sphereThrow: hold([62]),
    blinkOut: A([28, 29], { dur: [60, 70] }), blinkIn: A([29, 28], { dur: [60, 80] }), taunt: hold([6]),
    // Super Saiyan -> ROSE: la esfera se encoge, siluetas rojas y pelo rosa (sin fotogramas repetidos)
    transform: A([94, 95, 96, 97, 98, 99, 100, 101, 106, 107, 108, 109, 110, 111, 112], { dur: [180, 160, 140, 120, 110, 100, 100, 160, 180, 150, 150, 150, 160, 220, 420] })
  };

  const blackRose = {   // set gblack_rose: 22-23 quieto · 4-7 caminar · 25 dash · 19-20 salto · 34-44 combo · 56-63 daño · 31-32 aura rosa · 12-15 estelas · 107-114/120-123 guadaña de Ki · 94-96 tajos · 99-104 esfera y explosión · 118 rayo
    idle: A([22, 23], { fps: 3, loop: true }), walk: A([4, 5, 6, 7], { fps: 8, loop: true }), dash: hold([25]), jump: hold([19]), fall: hold([20]), jumpAttack: hold([43]), runAttack: hold([26]),
    attack1: A([34, 35], { dur: [60, 170] }), attack2: A([38, 39], { dur: [60, 180] }), attack3: A([40, 41], { dur: [90, 210] }), attack4: A([42, 44], { dur: [100, 280] }),
    hurt: A([56, 57], { dur: [110, 130] }), down: hold([63]), death: hold([63]), guard: hold([17]),
    charge: A([31, 32], { fps: 9, loop: true }), blast: A([48, 49], { dur: [100, 300] }),
    scytheWind: hold([107]), scytheSlash: A([108, 109, 110, 111], { dur: [90, 100, 110, 240] }), scytheThrust: A([120, 121, 122], { dur: [70, 70, 260] }), scytheSpin: A([112, 113, 114, 123], { dur: [90, 90, 120, 260] }),
    sphereRaise: hold([29]), sphereThrow: hold([49]),
    blinkOut: A([12, 13, 14], { dur: [50, 50, 60] }), blinkIn: A([14, 15], { dur: [60, 80] }), taunt: hold([22])
  };

  // ------------------------------------------------------------------ TURLES (enemigo y jefe)
  const turles = {
    idle: hold([1]), walk: hold([5]), dash: hold([6]), jump: hold([16]), fall: hold([18]), jumpAttack: hold([26]), runAttack: hold([23]),
    attack1: A([3, 13], { dur: [70, 180] }), attack2: A([3, 14], { dur: [70, 190] }), attack3: A([22, 23], { dur: [90, 210] }), attack4: A([27, 19], { dur: [100, 280] }),
    hurt: A([34, 35], { dur: [110, 130] }), down: hold([39]), death: hold([39]), guard: hold([30]),
    charge: A([51, 52, 53, 52], { fps: 10, loop: true }), blast: A([56, 57], { dur: [90, 320] }),
    beamCharge: hold([60]), beamFire: A([57, 61], { fps: 8, loop: true }), sphereRaise: hold([65]), sphereThrow: hold([56]),
    blinkOut: A([9, 10, 11, 12], { dur: [55] }), blinkIn: A([12, 11, 10, 9], { dur: [55] })
  };
  // ------------------------------------------------------------------ SAIBAMAN (enemigos)
  const saibamanAnims = {
    idle: A([5, 1], { fps: 2.5, loop: true }), walk: hold([3]), run: hold([42]),
    attack: A([23, 9, 10], { dur: [260, 110, 260] }),                    // aviso -> golpe -> recuperación
    hurt: A([11], { dur: [200] }), down: A([19, 25], { dur: [150, 900] }),
    death: A([24, 19, 25], { dur: [120, 160, 450], next: 'vanish' }), vanish: A([46, 45], { dur: [170, 420], removeOnDone: true }),   // explosión y humo
    blast: A([26, 27], { dur: [100, 300] }), charge: A([30, 31, 32], { fps: 10, loop: true })
  };
  const saibamanStats = { maxHp: 55, maxKi: 0, speed: 105, strength: 1, defense: 1, kiRegen: 0, hurtW: 36, hurtH: 110 };
  const saibamanAttack = [{ anim: 'attack', damage: 8, hitFrame: 1, hitbox: { ox: 12, w: 62 }, knockback: 130, stun: 0.35, lunge: 60, hitstop: 0.04, shake: 1, kiGain: 0 }];
  // Golpes cuerpo a cuerpo de los luchadores: [daño, alcance, retroceso, aturdimiento, derribo]
  const mk = (list, extra) => list.map((a, i) => Object.assign({ anim: 'attack' + (i + 1), damage: a[0], hitFrame: 1, hitbox: { ox: 18, w: a[1] }, knockback: a[2], stun: a[3], lunge: 80 + i * 15, hitstop: 0.04 + i * 0.015, shake: 1.5 + i, kiGain: 2 }, a[4] ? { knockdown: true, hitstop: 0.1, shake: 5, kiGain: 4 } : {}, extra));

  DB.Characters = {
    goku: {
      id: 'goku', name: 'GOKU', defaultForm: 'base', startKi: 50, color: '#ff8a1c',
      desc: 'Un solo Goku con toda su evolución: Base, Kaioken, Super Saiyan, God, Blue y, como forma final, Ultra Instinto o Ultra Ego (elige una). Cada forma trae sus propias técnicas.',
      stats: { maxHp: 220, maxKi: 100, speed: 225, strength: 1, defense: 1, kiRegen: 1.5, hurtW: 44, hurtH: 150 }, jump: 640, dash: DASH,
      attacks: mk([[10, 90, 90, 0.28], [12, 90, 110, 0.3], [22, 115, 420, 0.6, true]]),
      airAttack: { damage: 14, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 520, duration: 0.38, rehit: 9, damage: 16, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['kiBlast'], special: ['kamehameha'], special2: ['teleport'], ultimate: ['genkidama'] },   // kit FIJO de la forma base
      forms: {
        base: { name: 'GOKU', spriteSet: 'goku_base', next: 'kaioken', mods: {}, anims: gokuBase },
        kaioken: { name: 'GOKU KAIOKEN', spriteSet: 'goku_kaioken', next: 'ssj1', cost: 15, aura: { color: '255,60,60' }, sequence: { flashFrame: 3 }, kiDrain: 2.0,
          skills: { skill: ['kaiokenBlast'], skillAlt: ['kaiokenBarrage'], special: ['kaiokenKame'], special2: ['teleport'], special2Alt: ['kaiokenRush'], ultimate: ['kaiokenComet'] },
          mods: { strength: 1.4, speed: 1.3, defense: 0.9, kiRegen: 1.5 }, anims: gokuKaioken },
        ssj1: { name: 'GOKU SUPER SAIYAN', spriteSet: 'goku_ssj1', next: 'god', cost: 25, aura: { color: '255,215,60' }, sequence: { flashFrame: 8 },
          kiDrain: 2.4,                                                          // mantener la transformación consume Ki; a 0 vuelve a la forma base
          skills: { skill: ['kiBarrage'], special: ['kameQuick'], special2: ['instantKame'], ultimate: ['superKame'] },
          mods: { strength: 1.7, speed: 1.25, defense: 1.25, kiRegen: 2 }, anims: gokuSSJ },
        god: { name: 'GOKU SSJ GOD', spriteSet: 'goku_god', next: 'blue', cost: 40, aura: { color: '255,70,110' }, sequence: { flashFrame: 7 }, kiDrain: 2.2,
          skills: { skill: ['godBlast'], skillAlt: ['godComet'], special: ['godKame'], specialAlt: ['godFlame'], special2: ['teleport'], special2Alt: ['godKiai'], ultimate: ['godSuperKame'] },
          mods: { strength: 2.0, speed: 1.3, defense: 1.4, kiRegen: 2.2 }, anims: gokuGod },
        blue: { name: 'GOKU SSJ BLUE', spriteSet: 'goku_blue', next: 'ui', cost: 45, aura: { color: '60,190,255' }, sequence: { flashFrame: 7 }, kiDrain: 2.5,
          skills: { skill: ['blueBlast'], skillAlt: ['blueSphere'], special: ['blueKame'], specialAlt: ['blueComet'], special2: ['teleport'], special2Alt: ['blueWhirl'], ultimate: ['blueSuper'] },
          mods: { strength: 2.3, speed: 1.35, defense: 1.5, kiRegen: 2.4 }, anims: gokuBlue },
        ui: { name: 'GOKU ULTRA INSTINTO', spriteSet: 'goku_ui', next: null, cost: 60, aura: { color: '210,225,255' }, sequence: { flashFrame: 1 }, kiDrain: 3.0,
          skills: { skill: ['uiBlast'], special: ['uiKame'], special2: ['teleport'], ultimate: ['uiDivineKame'], ultimateAlt: ['uiSphere'] },
          mods: { strength: 2.7, speed: 1.5, defense: 1.5, kiRegen: 2.6 }, anims: gokuUI },
        ue: { name: 'GOKU ULTRA EGO', spriteSet: 'goku_ue', next: null, cost: 60, aura: { color: '200,60,230' }, sequence: { flashFrame: 4 }, kiDrain: 3.0,
          skills: { skill: ['gueBlast'], skillAlt: ['guePunch'], special: ['gueSphere'], specialAlt: ['gueRush'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['gueDestruction'], ultimateAlt: ['gueKame'] },
          mods: { strength: 2.9, speed: 1.35, defense: 1.7, kiRegen: 2.4 }, anims: gokuUE }   // Ultra Ego: más fuerza y aguante, algo menos de velocidad que el Ultra Instinto
      },
      finalChoice: ['ui', 'ue']   // la última transformación se elige en la selección de personaje (solo una de las dos)
    },
    hit: {
      id: 'hit', name: 'HIT', defaultForm: 'base', startKi: 50, color: '#a58cff',
      desc: 'El asesino de Universo 6. Golpes precisos, salto temporal y la Cárcel del Tiempo.',
      stats: { maxHp: 215, maxKi: 110, speed: 270, strength: 1.15, defense: 1.0, kiRegen: 1.4, hurtW: 40, hurtH: 148 }, jump: 660, dash: DASH,
      attacks: mk([[10, 85, 80, 0.22], [12, 90, 95, 0.24], [14, 95, 110, 0.26], [22, 115, 400, 0.55, true]]),
      airAttack: { damage: 14, hitbox: { ox: 0, w: 90 }, knockback: 190, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 600, duration: 0.34, rehit: 9, damage: 16, hitbox: { ox: 0, w: 100 }, knockback: 300, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['hitBlast'], special: ['hitFist'], special2: ['timeSkip'], special2Alt: ['hitCounter'], ultimate: ['timeCage'] },
      forms: { base: { name: 'HIT', spriteSet: 'hit', next: null, mods: {}, aura: { color: '170,120,255' }, anims: hitAnims } }
    },
    kefla: {
      id: 'kefla', name: 'KEFLA', defaultForm: 'ssj', startKi: 60, color: '#9dff4a',
      intro: { to: 'ssj' },   // al entrar en partida: Caulifla y Kale se fusionan y Kefla se transforma en Super Saiyan
      desc: 'La fusión de Caulifla y Kale. Entra en combate fusionándose y transformándose en Super Saiyan.',
      stats: { maxHp: 215, maxKi: 125, speed: 255, strength: 1.2, defense: 0.95, kiRegen: 1.6, hurtW: 40, hurtH: 148 }, jump: 650, dash: DASH,
      attacks: mk([[11, 90, 85, 0.24], [13, 90, 100, 0.26], [22, 115, 400, 0.55, true]]),
      airAttack: { damage: 14, hitbox: { ox: 0, w: 90 }, knockback: 190, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 16, hitbox: { ox: 0, w: 100 }, knockback: 300, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['keflaBlast'], special: ['keflaRush'], special2: ['teleport'], ultimate: ['kiNova'] },
      forms: {   // siempre Super Saiyan: la forma de pelo oscuro y la fusión solo aparecen en la animación inicial
        ssj: { name: 'KEFLA SUPER SAIYAN', spriteSet: 'kefla', next: null, mods: { strength: 1.35, speed: 1.15, defense: 1.2, kiRegen: 1.4 }, aura: { color: '170,255,70' },
          skills: { skill: ['keflaBlast'], special: ['keflaSphere'], special2: ['teleport'], ultimate: ['keflaBeam'] }, anims: keflaSSJ }
      }
    },
    superbuu: {
      id: 'superbuu', name: 'SUPER BUU', defaultForm: 'base', startKi: 60, color: '#ff8ec8',
      desc: 'Super Buu con Zamasu absorbido: elástico, resistente y con técnicas divinas.',
      stats: { maxHp: 260, maxKi: 130, speed: 215, strength: 1.25, defense: 1.25, kiRegen: 1.5, hurtW: 50, hurtH: 150 }, jump: 600, dash: DASH,
      attacks: mk([[12, 95, 95, 0.27], [15, 95, 110, 0.3], [26, 120, 430, 0.6, true]]),
      airAttack: { damage: 16, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 520, duration: 0.38, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['zamBlast'], special: ['zamBurst'], special2: ['teleport'], ultimate: ['zamBeam'] },
      forms: { base: { name: 'SUPER BUU (ZAMASU)', spriteSet: 'buu_zam', next: null, mods: {}, aura: { color: '255,120,200' }, anims: buuZam } }
    },
    gohan: {
      id: 'gohan', name: 'GOHAN BESTIA', defaultForm: 'beast', startKi: 60, color: '#c9b8ff', lockForm: true,
      intro: { to: 'beast' },   // al entrar en partida: Gohan libera su potencial y se transforma en Bestia
      desc: 'Gohan Bestia: la forma definitiva. Entra en combate transformándose y no vuelve atrás.',
      stats: { maxHp: 250, maxKi: 140, speed: 250, strength: 1.35, defense: 1.2, kiRegen: 1.7, hurtW: 42, hurtH: 150 }, jump: 660, dash: DASH,
      attacks: mk([[12, 90, 90, 0.25], [15, 92, 105, 0.28], [26, 118, 420, 0.58, true]]),
      airAttack: { damage: 16, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 18, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['beastBlast'], special: ['beastKame'], special2: ['teleport'], ultimate: ['beastFinal'] },
      forms: {   // solo Bestia: Gohan base y su transformación aparecen en la animación inicial
        beast: { name: 'GOHAN BESTIA', spriteSet: 'beast', next: null, mods: { strength: 1.4, speed: 1.15, defense: 1.3, kiRegen: 1.5 }, aura: { color: '200,170,255' }, sequence: { flashFrame: 5, introFlash: 10 }, anims: gohanBeast }
      }
    },
    gogeta: {
      id: 'gogeta', name: 'GOGETA', defaultForm: 'blue', startKi: 60, color: '#4ad0ff',
      intro: { to: 'blue' },   // al entrar en partida: Goku y Vegeta bailan la fusión y aparece Gogeta
      desc: 'La fusión de Goku y Vegeta. Entra con el baile de la fusión y evoluciona: Super Saiyan y Super Saiyan Blue.',
      stats: { maxHp: 245, maxKi: 130, speed: 250, strength: 1.3, defense: 1.15, kiRegen: 1.7, hurtW: 44, hurtH: 150 }, jump: 650, dash: DASH,
      attacks: mk([[12, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [26, 118, 420, 0.58, true]]),
      airAttack: { damage: 16, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 18, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['ggBlast'], special: ['ggRush'], special2: ['teleport'], ultimate: ['kiNova'] },
      forms: {   // su hoja solo tiene combate completo en SSJ Blue: la fusión, la forma base y el SSJ van en la animación inicial
        blue: { name: 'GOGETA SSJ BLUE', spriteSet: 'gogeta', next: null, mods: { strength: 1.8, speed: 1.25, defense: 1.4, kiRegen: 2.0 }, aura: { color: '90,200,255' },
          skills: { skill: ['ggBlueBlast'], skillAlt: ['ggWave'], special: ['ggStardust'], special2: ['teleport'], special2Alt: ['ggRush'], ultimate: ['ggMeteorExplosion'], ultimateAlt: ['ggBigBang'] }, anims: gogetaBlue }
      }
    },
    krillin: {
      id: 'krillin', name: 'KRILLIN', defaultForm: 'base', startKi: 55, color: '#ffa84a',
      desc: 'El guerrero más fuerte de la Tierra... en técnica. Rápido, con Kienzan y Kamehameha.',
      stats: { maxHp: 175, maxKi: 120, speed: 285, strength: 0.95, defense: 0.9, kiRegen: 1.7, hurtW: 38, hurtH: 130 }, jump: 680, dash: DASH,
      attacks: mk([[9, 85, 75, 0.2], [10, 85, 85, 0.22], [12, 90, 100, 0.24], [20, 110, 380, 0.5, true]]),
      airAttack: { damage: 12, hitbox: { ox: 0, w: 85 }, knockback: 180, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 600, duration: 0.34, rehit: 9, damage: 14, hitbox: { ox: 0, w: 95 }, knockback: 290, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['krillinBlast'], skillAlt: ['krillinBarrage'], special: ['kienzan'], special2: ['teleport'], special2Alt: ['taiyoken'], ultimate: ['scatterBullet'] },
      forms: { base: { name: 'KRILLIN', spriteSet: 'krillin', next: null, mods: {}, aura: { color: '230,255,235' }, anims: krillinAnims } }
    },
    moro: {
      id: 'moro', name: 'MORO', defaultForm: 'base', startKi: 60, color: '#9a5cff',
      desc: 'El mago devorador de planetas. Resistente, con magia oscura y una esfera enorme.',
      stats: { maxHp: 265, maxKi: 140, speed: 210, strength: 1.3, defense: 1.3, kiRegen: 1.5, hurtW: 46, hurtH: 150 }, jump: 600, dash: DASH,
      attacks: mk([[12, 90, 90, 0.27], [14, 92, 105, 0.3], [24, 118, 420, 0.6, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 500, duration: 0.38, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['moroBlast'], special: ['moroWave'], special2: ['teleport'], special2Alt: ['moroAbsorb'], ultimate: ['moroSphere'] },
      forms: { base: { name: 'MORO', spriteSet: 'moro', next: null, mods: {}, aura: { color: '160,100,255' }, anims: moroAnims } }
    },
    bfreezer: {
      id: 'bfreezer', name: 'BLACK FREEZER', defaultForm: 'base', startKi: 60, color: '#d36bff',
      intro: { to: 'base' },   // animación inicial: Freezer se transforma en Black Freezer
      desc: 'El emperador en su forma negra. Entra transformándose; Rayo Mortal y Bola de la Muerte.',
      stats: { maxHp: 300, maxKi: 150, speed: 255, strength: 1.5, defense: 1.4, kiRegen: 1.8, hurtW: 42, hurtH: 148 }, jump: 640, dash: DASH,   // en el lore es de los más poderosos
      attacks: mk([[14, 92, 95, 0.25], [17, 95, 112, 0.28], [30, 122, 440, 0.58, true]]),
      airAttack: { damage: 18, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 540, duration: 0.36, rehit: 9, damage: 19, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['bfBlast'], special: ['deathBeam'], special2: ['teleport'], ultimate: ['deathBall'] },
      forms: { base: { name: 'BLACK FREEZER', spriteSet: 'bfreezer', next: null, mods: {}, aura: { color: '220,120,255' }, anims: bfreezerAnims } }
    },
    broly: {
      id: 'broly', name: 'BROLY', defaultForm: 'base', startKi: 60, color: '#7dff6a',
      desc: 'El Saiyan Legendario. Fuerza descomunal y resistencia enorme; se transforma en Super Saiyan Legendario.',
      stats: { maxHp: 300, maxKi: 130, speed: 215, strength: 1.35, defense: 1.35, kiRegen: 1.6, hurtW: 44, hurtH: 165 }, jump: 640, dash: DASH,
      attacks: mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['brolyBlast'], special: ['eraserCannon'], special2: ['teleport'], special2Alt: ['brolyRush'], ultimate: ['brolyBarrier'] },
      forms: {
        base: { name: 'BROLY', spriteSet: 'broly', next: 'lssj', mods: {}, aura: { color: '120,255,110' }, anims: brolyBase },
        lssj: { name: 'BROLY SSJ LEGENDARIO', spriteSet: 'broly_lssj', next: null, cost: 35, kiDrain: 2.6, aura: { color: '150,255,90' }, sequence: { flashFrame: 6 },
          skills: { skill: ['brolyBlastL'], skillAlt: ['brolyMeteor'], special: ['eraserCannonL'], special2: ['teleport'], special2Alt: ['brolyRush'], ultimate: ['gigaRoar'] },
          mods: { strength: 1.9, speed: 1.15, defense: 1.5, kiRegen: 1.8 }, anims: brolyLSSJ }
      }
    },
    piccolo: {
      id: 'piccolo', name: 'PICCOLO', defaultForm: 'base', startKi: 60, color: '#6ad15a',
      desc: 'El guerrero namekiano: táctico, con brazos elásticos, Granada Infernal y el temible Cañón Especial (Makankosappo).',
      stats: { maxHp: 230, maxKi: 130, speed: 225, strength: 1.1, defense: 1.1, kiRegen: 1.8, hurtW: 44, hurtH: 160 }, jump: 640, dash: DASH,
      attacks: mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['piccoloBlast'], skillAlt: ['piccoloArm'], special: ['piccoloWave'], special2: ['teleport'], special2Alt: ['hellzone'], ultimate: ['makankosappo'] },
      forms: { base: { name: 'PICCOLO', spriteSet: 'piccolo', next: null, mods: {}, aura: { color: '230,230,255' }, anims: piccoloAnims } }
    },
    bardock: {
      id: 'bardock', name: 'BARDOCK', defaultForm: 'base', startKi: 55, color: '#4ab06a',
      desc: 'El padre de Goku. Golpes duros, Riot Javelin y el Cañón del Espíritu Final; se transforma en Super Saiyan.',
      stats: { maxHp: 225, maxKi: 110, speed: 225, strength: 1.15, defense: 1.0, kiRegen: 1.6, hurtW: 44, hurtH: 150 }, jump: 640, dash: DASH,
      attacks: mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['bardockBlast'], special: ['riotJavelin'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['spiritCannon'] },
      forms: {
        base: { name: 'BARDOCK', spriteSet: 'bardock', next: 'ssj', mods: {}, anims: bardockBase },
        ssj: { name: 'BARDOCK SUPER SAIYAN', spriteSet: 'bardock_ssj', next: null, cost: 25, kiDrain: 2.2, aura: { color: '255,215,60' }, sequence: { flashFrame: 5 },
          skills: { skill: ['bardockBlastS'], special: ['riotJavelinS'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['spiritCannonS'] },
          mods: { strength: 1.6, speed: 1.2, defense: 1.25, kiRegen: 1.8 }, anims: bardockSSJ }
      }
    },
    vegito: {
      id: 'vegito', name: 'VEGETTO', portraitForm: 'blue', defaultForm: 'base', startKi: 60, color: '#5aa0ff',
      intro: { to: 'base' },   // animación inicial: Goku y Vegeta se ponen los pendientes Potara y se fusionan
      desc: 'La fusión Potara de Goku y Vegeta. Cinco formas: base, Super Saiyan, Super Saiyan 2, Super Saiyan Blue y Ultra Instinto Ego.',
      stats: { maxHp: 245, maxKi: 140, speed: 240, strength: 1.25, defense: 1.15, kiRegen: 1.8, hurtW: 44, hurtH: 154 }, jump: 640, dash: DASH,
      attacks: mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['vegitoBlast'], special: ['vegitoWave'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vegitoFinal'] },
      forms: {
        base: { name: 'VEGETTO', spriteSet: 'vegito', next: 'ssj', mods: {}, aura: { color: '220,235,255' }, anims: vegitoBase },
        ssj: { name: 'VEGETTO SUPER SAIYAN', spriteSet: 'vegito_ssj', next: 'ssj2', cost: 25, kiDrain: 1.8, aura: { color: '255,215,60' }, sequence: { flashFrame: 1 },
          skills: { skill: ['vegitoBlastS'], skillAlt: ['vegitoComet'], special: ['vegitoWaveS'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vegitoFinalS'] },
          mods: { strength: 1.5, speed: 1.2, defense: 1.2, kiRegen: 1.8 }, anims: vegitoSSJ },
        ssj2: { name: 'VEGETTO SUPER SAIYAN 2', spriteSet: 'vegito_ssj2', next: 'blue', cost: 30, kiDrain: 2.3, aura: { color: '255,225,90' }, sequence: { flashFrame: 3 },
          skills: { skill: ['vegitoBlast2'], skillAlt: ['vegitoComet2'], special: ['vegitoWave2'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vegitoFinal2'] },
          mods: { strength: 1.8, speed: 1.3, defense: 1.3, kiRegen: 2.0 }, anims: vegitoSSJ2 },
        blue: { name: 'VEGETTO SSJ BLUE', spriteSet: 'vegito_blue', next: 'ue', cost: 45, kiDrain: 2.8, aura: { color: '70,190,255' }, sequence: { flashFrame: 1 },
          skills: { skill: ['vegitoBlastB'], special: ['vegitoWaveB'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vegitoFinalB'] },
          mods: { strength: 2.3, speed: 1.4, defense: 1.5, kiRegen: 2.4 }, anims: vegitoBlueA },
        ue: { name: 'VEGETTO ULTRA INSTINTO EGO', spriteSet: 'vegito_ue', next: null, cost: 60, kiDrain: 3.2, aura: { color: '215,90,255' }, sequence: { flashFrame: 4 },
          skills: { skill: ['vueBlast'], skillAlt: ['vueHoming'], special: ['vueKame'], specialAlt: ['vueFlurry'], special2: ['teleport'], special2Alt: ['dashKick'], ultimate: ['vueEgoKame'], ultimateAlt: ['vueBurst'] },
          mods: { strength: 2.8, speed: 1.5, defense: 1.7, kiRegen: 2.6 }, anims: vegitoUE }
      }
    },
    raditz: {
      id: 'raditz', name: 'RADITZ', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#8a5a3a',
      desc: 'El hermano de Goku. Llega a la Tierra para llevarse a Kakaroto.',
      stats: { maxHp: 240, maxKi: 110, speed: 220, strength: 1.1, defense: 1.05, kiRegen: 1.7, hurtW: 44, hurtH: 156 }, jump: 640, dash: DASH,
      attacks: mk([[11, 90, 90, 0.24], [13, 92, 100, 0.26], [15, 95, 110, 0.28], [25, 118, 420, 0.58, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 95 }, knockback: 200, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 560, duration: 0.36, rehit: 9, damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['raditzBlast'], special: ['doubleSunday'], special2: ['dashKick'], ultimate: ['saturdayCrush'] },
      forms: { base: { name: 'RADITZ', spriteSet: 'raditz', next: null, mods: {}, anims: raditzAnims } }
    },
    vegeta: {
      id: 'vegeta', name: 'VEGETA', defaultForm: 'base', startKi: 50, color: '#4a6cff',
      desc: 'Golpes potentes y orgullo Saiyan. Galick Gun, Big Bang y golpes de espada; se transforma en Super Saiyan Blue Full Power con Final Flash.',
      stats: { maxHp: 215, maxKi: 100, speed: 215, strength: 1.15, defense: 1, kiRegen: 1.5, hurtW: 44, hurtH: 150 }, jump: 630, dash: DASH,
      attacks: mk([[11, 90, 90, 0.28], [13, 95, 110, 0.3], [14, 100, 120, 0.32], [24, 120, 430, 0.6, true]]),
      airAttack: { damage: 16, hitbox: { ox: 0, w: 100 }, knockback: 210, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 540, duration: 0.38, rehit: 9, damage: 18, hitbox: { ox: 0, w: 110 }, knockback: 330, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['kiBlast'], skillAlt: ['kiBarrage'], special: ['galick'], special2: ['bladeStrike'], special2Alt: ['dashKick'], ultimate: ['bigBang'] },
      forms: {
        base: { name: 'VEGETA', spriteSet: 'vegeta', next: 'blue', mods: {}, anims: vegetaBase },
        blue: { name: 'VEGETA BLUE FULL POWER', spriteSet: 'vegeta_blue', next: 'ue', cost: 30, aura: { color: '90,180,255' }, sequence: { flashFrame: 5 },
          kiDrain: 3.0,
          skills: { skill: ['kiHoming'], skillAlt: ['bigBangBlue'], special: ['galickBlue'], special2: ['spinFlurry'], special2Alt: ['bladeStrike'], ultimate: ['finalFlash'], ultimateAlt: ['finalExplosion'] },   // Blue Full Power: kit propio (Vegeta no se teletransporta)
          mods: { strength: 1.8, speed: 1.25, defense: 1.3, kiRegen: 2.2 }, anims: vegetaBlue },
        ue: { name: 'VEGETA ULTRA EGO', spriteSet: 'ue', next: null, cost: 40, aura: { color: '200,70,255' }, sequence: { flashFrame: 4 }, kiDrain: 3.5,
          skills: { skill: ['ueBlast'], skillAlt: ['ueBigBang'], special: ['ueGalick'], specialAlt: ['ueRush'], special2: ['teleport'], special2Alt: ['spinFlurry'], ultimate: ['ueFlash'] },   // Ultra Ego: kit propio
          mods: { strength: 2.1, speed: 1.3, defense: 1.2, kiRegen: 1.8 }, anims: vegetaUE }
      }
    },
    kidbuu: {
      id: 'kidbuu', name: 'KID BUU', defaultForm: 'base', startKi: 50, color: '#ff7ab8',
      desc: 'Rápido e impredecible. Brazo elástico, ataque rodante, emerge del suelo y un devastador rayo de Ki. Sin transformaciones.',
      stats: { maxHp: 210, maxKi: 100, speed: 235, strength: 1.05, defense: 0.95, kiRegen: 1.6, hurtW: 46, hurtH: 150 }, jump: 660, dash: Object.assign({}, DASH, { speed: 740 }),
      attacks: mk([[9, 90, 80, 0.26], [10, 120, 100, 0.28], [12, 95, 120, 0.32], [20, 120, 420, 0.6, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 110 }, knockback: 220, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 430, duration: 0.7, rehit: 0.14, damage: 7, hitbox: { ox: -10, w: 90 }, knockback: 150, stun: 0.3, hitstop: 0.03, shake: 1.5, kiGain: 1 },
      skills: { skill: ['armStretch'], special: ['planetBurst'], special2: ['burrow'], ultimate: ['buuBeam'] },
      forms: { base: { name: 'KID BUU', spriteSet: 'kidbuu', next: null, mods: {}, anims: buu } }
    },
    bills: {
      id: 'bills', name: 'BILLS', defaultForm: 'base', startKi: 60, color: '#b070e0',
      desc: 'El Dios de la Destrucción: resistente y de golpes pesados. Hakai explosivo, tajos curvos y la Esfera de la Destrucción.',
      stats: { maxHp: 250, maxKi: 120, speed: 215, strength: 1.25, defense: 1.1, kiRegen: 1.8, hurtW: 44, hurtH: 155 }, jump: 640, dash: DASH,
      attacks: mk([[11, 95, 90, 0.28], [13, 100, 110, 0.3], [15, 105, 120, 0.32], [26, 125, 440, 0.65, true]]),
      airAttack: { damage: 17, hitbox: { ox: 0, w: 105 }, knockback: 220, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 540, duration: 0.4, rehit: 9, damage: 20, hitbox: { ox: 0, w: 115 }, knockback: 340, stun: 0.5, knockdown: true, hitstop: 0.07, shake: 3, kiGain: 3 },
      skills: { skill: ['kiBarrage'], special: ['hakai'], special2: ['crescentSlash'], ultimate: ['destructionSphere'] },
      forms: { base: { name: 'BILLS', spriteSet: 'bills', next: null, mods: {}, anims: bills } }
    },
    gokublack: {
      id: 'gokublack', name: 'GOKU BLACK', defaultForm: 'base', startKi: 50, color: '#c04a8a',
      desc: 'Guadaña de Ki y teletransporte. Primer luchador con DOS transformaciones: Super Saiyan y después Super Saiyan Rose. Mantenerlas consume Ki.',
      stats: { maxHp: 225, maxKi: 100, speed: 225, strength: 1.12, defense: 1, kiRegen: 1.6, hurtW: 44, hurtH: 150 }, jump: 640, dash: DASH,
      attacks: mk([[10, 90, 90, 0.28], [12, 95, 110, 0.3], [14, 100, 120, 0.32], [23, 120, 430, 0.6, true]]),
      airAttack: { damage: 15, hitbox: { ox: 0, w: 100 }, knockback: 210, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 530, duration: 0.38, rehit: 9, damage: 17, hitbox: { ox: 0, w: 110 }, knockback: 330, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['blackBolt'], skillAlt: ['blackComet'], special: ['scytheSlash'], specialAlt: ['scytheSpin'], special2: ['teleport'], ultimate: ['judgmentSphere'] },
      forms: {
        base: { name: 'GOKU BLACK', spriteSet: 'gblack', next: 'ssj', mods: {}, anims: blackBase },
        ssj: { name: 'GOKU BLACK SUPER SAIYAN', spriteSet: 'gblack_ssj', next: 'rose', cost: 25, kiDrain: 2.2, aura: { color: '255,215,60' }, sequence: { flashFrame: 4 },
          skills: { skill: ['ssjBolt'], skillAlt: ['ssjComet'], special: ['scytheSlash'], specialAlt: ['blackFlameRush'], special2: ['teleport'], special2Alt: ['scytheSpin'], ultimate: ['judgmentSphere'] },   // SSJ: ráfaga dorada y su propia Esfera del Juicio
          mods: { strength: 1.5, speed: 1.2, defense: 1.2, kiRegen: 1.6 }, anims: blackSSJ },
        rose: { name: 'GOKU BLACK ROSE', spriteSet: 'gblack_rose', next: null, cost: 35, kiDrain: 3.0, aura: { color: '255,110,170' }, sequence: { flashFrame: 10 },
          skills: { skill: ['roseBolt'], skillAlt: ['roseSphere'], special: ['roseScythe'], specialAlt: ['roseThrust'], special2: ['teleport'], special2Alt: ['scytheSpin'], ultimate: ['roseDivine'] },   // Rose: guadaña de Ki real y Juicio rosa
          mods: { strength: 1.9, speed: 1.3, defense: 1.35, kiRegen: 1.6 }, anims: blackRose }
      }
    },
    turles: {
      id: 'turles', name: 'TURLES', defaultForm: 'base', startKi: 60, ai: 'duelist', color: '#9a6a3a',
      desc: 'Saiyan renegado. Calamity Blaster y Calamity Ball.',
      stats: { maxHp: 240, maxKi: 100, speed: 215, strength: 1.1, defense: 1.05, kiRegen: 1.8, hurtW: 44, hurtH: 150 }, jump: 620, dash: DASH,
      attacks: mk([[10, 90, 90, 0.28], [12, 95, 110, 0.3], [13, 100, 120, 0.32], [22, 120, 430, 0.6, true]]),
      airAttack: { damage: 14, hitbox: { ox: 0, w: 100 }, knockback: 210, stun: 0.4, hitstop: 0.05, shake: 2, kiGain: 2 },
      runAttack: { anim: 'runAttack', speed: 520, duration: 0.38, rehit: 9, damage: 16, hitbox: { ox: 0, w: 105 }, knockback: 320, stun: 0.5, knockdown: true, hitstop: 0.06, shake: 3, kiGain: 3 },
      skills: { skill: ['turlesBlast'], special: ['calamityBlaster'], special2: ['dashKick'], ultimate: ['calamityBall'] },
      forms: { base: { name: 'TURLES', spriteSet: 'turles', next: null, mods: {}, anims: turles } }
    },
    saibaman: { id: 'saibaman', name: 'SAIBAMAN', defaultForm: 'base', startKi: 0, ai: 'chaser', stats: saibamanStats, attacks: saibamanAttack,
      forms: { base: { name: 'SAIBAMAN', spriteSet: 'saibaman', next: null, mods: {}, anims: saibamanAnims } } }
  };
  // Variantes de enemigo definidas como DATOS (mismos sprites, otra IA / stats / habilidad)
  DB.Characters.saibamanCaster = Object.assign({}, DB.Characters.saibaman, { id: 'saibamanCaster', ai: 'shooter', startKi: 30, skills: { skill: 'saibamanBlast' },
    stats: Object.assign({}, saibamanStats, { maxKi: 100, kiRegen: 3, maxHp: 45, speed: 90 }) });
  DB.Characters.saibamanDummy = Object.assign({}, DB.Characters.saibaman, { id: 'saibamanDummy', ai: 'dummy', stats: Object.assign({}, saibamanStats, { maxHp: 400 }) });   // modo entrenamiento
  // Saibaman kamikaze: corre hacia el jugador, se enciende y explota
  DB.Characters.saibamanBomber = Object.assign({}, DB.Characters.saibaman, { id: 'saibamanBomber', ai: 'bomber', stats: Object.assign({}, saibamanStats, { maxHp: 26, speed: 175 }) });
  // Teletransporte: quien no tenga fotogramas propios usa su pose de reposo (el motor añade estelas de luz y el desvanecido)
  for (const c of Object.values(DB.Characters)) for (const f of Object.values(c.forms)) { const fr = f.anims.idle && f.anims.idle.frames[0]; if (fr != null) { if (!f.anims.blinkOut) f.anims.blinkOut = hold([fr]); if (!f.anims.blinkIn) f.anims.blinkIn = hold([fr]); } }
  DB.PLAYABLE = ['goku', 'vegeta', 'gokublack', 'gohan', 'piccolo', 'krillin', 'bardock', 'broly', 'vegito', 'gogeta', 'kefla', 'hit', 'bfreezer', 'moro', 'superbuu', 'kidbuu', 'bills'];   // orden de la pantalla de selección
})();
