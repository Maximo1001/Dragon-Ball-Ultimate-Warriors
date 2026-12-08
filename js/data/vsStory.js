/* HISTORIA Z (modo 1 VS 1): las grandes peleas de Dragon Ball por sagas. Cada capítulo es un duelo con su escenario, las formas del
   momento, una escena previa y otra posterior (líneas [quién, texto]) y, a veces, un objetivo distinto de ganar (survive = aguantar
   esos segundos). oHp / oDmg = el rival es más duro que en un combate normal. rounds: 1 = a un solo asalto, si no al mejor de 3.
   Los diálogos son propios (resumen de cada momento con el tono de los personajes), no transcripciones del anime. */
DB.VS_STORY = [
  { id: 'saiyan', name: 'SAGA SAIYAN', color: '#ff9a3c', chapters: [
    { id: 's1', title: 'EL HERMANO DE GOKU', p: 'goku', o: 'raditz', stage: 'desert', rounds: 1, oHp: 0.9,
      pre: [['n', 'Un guerrero llegado del espacio aterriza en la Tierra buscando a su hermano pequeño...'], ['raditz', 'Kakarotto, hermano. Has olvidado tu misión: arrasar este planeta.'], ['goku', '¡Yo me llamo Goku! ¡Y la Tierra es mi hogar!'], ['raditz', 'Entonces morirás como un insecto.']],
      post: [['goku', 'Uf... era fortísimo. Y dice que vienen Saiyans aún más fuertes...']] },
    { id: 's2', title: 'AGUANTA, PICCOLO', p: 'piccolo', o: 'nappa', stage: 'desert', rounds: 1, survive: 40, oHp: 1.2, goal: 'AGUANTA 40 s',
      pre: [['nappa', '¡Ja! ¿El verde es lo mejor que tiene este planeta?'], ['piccolo', 'Goku está de camino. Solo tengo que aguantar.'], ['nappa', '¡No durarás ni un minuto!']],
      post: [['piccolo', '...Llegas tarde, Goku.']] },
    { id: 's3', title: 'EL PRÍNCIPE DE LOS SAIYANS', p: 'goku', pForm: 'kaioken', o: 'vegeta', stage: 'desert', oHp: 1.25,
      pre: [['vegeta', 'Así que tú eres el Saiyan de clase baja que ha vencido a Nappa.'], ['goku', 'No me gusta pelear por pelear, pero no dejaré que hagas daño a nadie.'], ['vegeta', '¡Te enseñaré la diferencia entre un guerrero de élite y un payaso!']],
      post: [['vegeta', 'Kakarotto... ¡esto no ha terminado!']] } ] },
  { id: 'freezer', name: 'SAGA DE FREEZER', color: '#c56bff', chapters: [
    { id: 'f1', title: 'LAS FUERZAS ESPECIALES', p: 'goku', o: 'ginyu', stage: 'namek', rounds: 1,
      pre: [['ginyu', '¡Capitán Ginyu, de las Fuerzas Especiales! ¡Pose!'], ['goku', 'Eh... ¿vamos a pelear o a bailar?'], ['ginyu', '¡Tu cuerpo será mío!']],
      post: [['goku', 'Menos poses y más entrenar, capitán.']] },
    { id: 'f2', title: 'GANAR TIEMPO', p: 'krillin', o: 'freezer', stage: 'namek', rounds: 1, survive: 35, oHp: 1.4, oDmg: 1.1, goal: 'AGUANTA 35 s',
      pre: [['freezer', 'El amiguito calvo de Son Goku... qué tierno.'], ['krillin', 'Tengo que ganar tiempo hasta que Goku salga de la cápsula...'], ['freezer', 'Corre todo lo que quieras.']],
      post: [['krillin', '¡Goku! ¡Por fin!']] },
    { id: 'f3', title: 'EL SUPER SAIYAN LEGENDARIO', p: 'goku', pForm: 'ssj1', o: 'freezer', stage: 'namek', oHp: 1.5,
      pre: [['freezer', 'Ese pelo dorado... no importa. Morirás igual.'], ['goku', 'Has hecho daño a mis amigos. Ya no te lo perdono, Freezer.'], ['freezer', '¡Insolente!']],
      post: [['goku', 'Vete, Freezer. Y no vuelvas jamás.']] } ] },
  { id: 'cell', name: 'SAGA DE CELL', color: '#4fd36b', chapters: [
    { id: 'c1', title: 'EL ORGULLO DE VEGETA', p: 'vegeta', pForm: 'ssj', o: 'cell', oForm: 'semi', stage: 'cell', rounds: 1, oHp: 1.2,
      pre: [['cell', 'Vegeta... ¿me dejarás alcanzar mi forma perfecta?'], ['vegeta', 'Quiero un rival digno. Pero primero, te voy a destrozar.']],
      post: [['vegeta', 'Hmph. Aún no eres perfecto.']] },
    { id: 'c2', title: 'LOS JUEGOS DE CELL', p: 'goku', pForm: 'ssj1', o: 'cell', oForm: 'perfect', stage: 'cell', rounds: 1, survive: 45, oHp: 1.5, goal: 'DEMUESTRA TU PODER 45 s',
      pre: [['cell', 'Bienvenido a los Juegos de Cell, Goku.'], ['goku', 'Pelearé con todo... pero quien te vencerá no seré yo.']],
      post: [['goku', 'Gohan, te toca. Confío en ti.']] },
    { id: 'c3', title: 'LA IRA DE GOHAN', p: 'gohan2', o: 'cell', oForm: 'perfect', stage: 'cell', oHp: 1.6,
      pre: [['cell', 'Muéstrame esa furia oculta, chico.'], ['gohan2', 'Ya no voy a contenerme. Vas a pagar por todo.']],
      post: [['gohan2', 'Se acabó, Cell.']] } ] },
  { id: 'buu', name: 'SAGA DE BUU', color: '#ff7ac8', chapters: [
    { id: 'b1', title: 'MAJIN VEGETA', p: 'goku', pForm: 'ssj1', o: 'vegeta', oForm: 'ssj', stage: 'budokai', oHp: 1.3,
      pre: [['vegeta', 'Me he dejado controlar por Babidi para recuperar lo único que me importa: ¡mi orgullo!'], ['goku', 'Si es lo que quieres, Vegeta... ¡ven!']],
      post: [['vegeta', '...Kakarotto. Esta vez ha sido una buena pelea.']] },
    { id: 'b2', title: 'LA SALA DEL TIEMPO', p: 'piccolo', o: 'superbuu', stage: 'time', rounds: 1, survive: 40, oHp: 1.4, goal: 'AGUANTA 40 s',
      pre: [['superbuu', 'Me aburro. ¿Dónde está el guerrero que me prometiste?'], ['piccolo', 'Ahora sale. Mientras tanto... te entretengo yo.']],
      post: [['piccolo', 'Ya están listos. Lo hemos conseguido.']] },
    { id: 'b3', title: 'LA GENKIDAMA FINAL', p: 'goku', pForm: 'ssj3', o: 'kidbuu', stage: 'space', oHp: 1.6,
      pre: [['kidbuu', '¡Jijiji! ¡Buuuu!'], ['goku', 'Hay que acabar con él de una vez. ¡Prestadme vuestra energía!']],
      post: [['goku', 'Ojalá vuelvas como un buen chico... y pelearemos otra vez.']] } ] },
  { id: 'super', name: 'SAGA DE SUPER', color: '#4fc6ff', chapters: [
    { id: 'u1', title: 'EL DIOS DE LA DESTRUCCIÓN', p: 'goku', pForm: 'god', o: 'bills', stage: 'space', rounds: 1, survive: 50, oHp: 1.6, goal: 'RESISTE 50 s',
      pre: [['bills', 'Así que este es el Dios Super Saiyan. Veamos si me diviertes.'], ['goku', '¡Es increíble! ¡Nunca había sentido un poder así!']],
      post: [['bills', 'Hmm. Has aguantado. No destruiré la Tierra... de momento.']] },
    { id: 'u2', title: 'EL ASESINO DEL UNIVERSO 6', p: 'goku', pForm: 'blue', o: 'hit', stage: 'tp', oHp: 1.4,
      pre: [['hit', 'He aceptado el encargo. Nada personal.'], ['goku', '¿Saltos en el tiempo? ¡Pues iré más rápido!']],
      post: [['hit', 'Volveremos a vernos.']] },
    { id: 'u3', title: 'UN FUTURO SIN ESPERANZA', p: 'trunks', o: 'gokublack', oForm: 'rose', stage: 'desert', oHp: 1.5,
      pre: [['gokublack', 'Mortal. Tu futuro ya no existe.'], ['trunks', '¡Mientras yo viva, existirá!']],
      post: [['trunks', 'Por todos los que perdí...']] },
    { id: 'u4', title: 'ULTRA INSTINTO', p: 'goku', pForm: 'ui', o: 'jiren', stage: 'tp', oHp: 1.7, oDmg: 1.15,
      pre: [['jiren', 'La fuerza lo es todo.'], ['goku', 'Te equivocas, Jiren. Uno se hace fuerte luchando por los demás.']],
      post: [['jiren', '...Quizá la confianza sí sirva de algo.']] } ] },
  { id: 'movies', name: 'PELÍCULAS', color: '#ffd23c', chapters: [
    { id: 'm1', title: 'EL SUPER SAIYAN LEGENDARIO', p: 'goku', pForm: 'ssj1', o: 'broly', oForm: 'lssj', stage: 'hell', oHp: 1.6,
      pre: [['broly', '¡Kakarottoooo!'], ['goku', '¿Pero qué le he hecho yo a este tío?']],
      post: [['goku', 'Menos mal... qué susto.']] },
    { id: 'm2', title: 'LA FUSIÓN RENACE', p: 'gogeta', o: 'janemba', stage: 'hell', rounds: 1, oHp: 1.6,
      pre: [['janemba', '¡Ja-nem-ba!'], ['gogeta', 'Soy Gogeta. Y tú ya has perdido.']],
      post: [['gogeta', 'Me ha sobrado tiempo.']] },
    { id: 'm3', title: 'EL PRÍNCIPE CONTRA LA LEYENDA', p: 'vegeta', pForm: 'blue', o: 'brolys', stage: 'desert', oHp: 1.7,
      pre: [['brolys', '...Pelear. Más. ¡MÁS!'], ['vegeta', 'Un Saiyan legendario... ¡el príncipe no se arrodilla ante nadie!']],
      post: [['vegeta', 'Kakarotto, ni se te ocurra decir nada.']] } ] },
];
/** Lista plana de capítulos (en orden) y si un capítulo está desbloqueado: el primero de cada saga, o si el anterior está superado. */
DB.storyChapters = () => [].concat(...DB.VS_STORY.map(s => s.chapters.map(c => Object.assign({ saga: s }, c))));
DB.storyUnlocked = (saga, i) => i === 0 || !!(DB.Settings.story || {})[saga.chapters[i - 1].id];
