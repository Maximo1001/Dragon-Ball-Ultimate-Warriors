/* HISTORIA DE PERSONAJE: cada guerrero tiene su propia campaña de 3 capítulos (escenario, texto y rivales). Es DATO puro: para añadir la de un
   personaje nuevo basta con añadir una entrada aquí. Las oleadas usan los mismos códigos que stages.js; un rival es {type:id, boss:true, hpMul}. */
(function () {
  const S = 'saibaman', C = 'saibamanCaster', K = 'saibamanBomber', R = (id, hp, form) => ({ type: id, boss: true, hpMul: hp || 2.4, form });
  const ch = (stage, title, text, waves) => ({ stage, title, text, waves });
  DB.Campaigns = {
    goku: { title: 'EL CAMINO DEL GUERRERO', intro: 'Goku entrena en Kame House cuando aparecen viejos enemigos.', chapters: [
      ch('kame', 'EL HERMANO PERDIDO', 'Una nave cae cerca de Kame House. De ella sale un guerrero con cola.', [{ x: 620, enemies: [S, S, S] }, { x: 1500, enemies: [S, K, C, C] }, { x: 2500, enemies: [S, K, R('raditz', 2.0)] }]),
      ch('wasteland', 'LA SOMBRA DE TURLES', 'Un guerrero idéntico a Goku acecha en las montañas.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [S, K, C, C] }, { x: 3000, enemies: [C, K, R('turles', 2.2)] }]),
      ch('tournament', 'EL RIVAL ETERNO', 'Vegeta lo espera en el torneo para una revancha.', [{ x: 620, enemies: [K, K, C] }, { x: 1800, enemies: [S, S, K, K, C] }, { x: 3000, enemies: [R('vegeta', 2.6)] }])] },
    cell: { title: 'EL ANDROIDE PERFECTO', intro: 'Cell despierta en el laboratorio del Dr. Gero con un único objetivo: la perfección.', chapters: [
      ch('wasteland', 'LA CAZA', 'Cell Imperfecto busca a los androides para absorberlos.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [S, K, C, C] }, { x: 2600, enemies: [R('a17', 2.0)] }]),
      ch('kame', 'SEMIPERFECTO', 'Solo le falta la Número 18.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('a18', 2.2), R('a16', 1.6)] }]),
      ch('tournament', 'LOS JUEGOS DE CELL', 'Perfecto al fin, reta a los guerreros Z en su propio torneo.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('gohan', 2.8)] }])] },
    a16: { title: 'EL GIGANTE PACÍFICO', intro: 'El Androide 16 solo quiere proteger la naturaleza... y cumplir su misión.', chapters: [
      ch('wasteland', 'EL BOSQUE', 'Los Saibamans arrasan las montañas.', [{ x: 620, enemies: [S, S, S] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('kame', 'LA AMENAZA', 'Cell se acerca a sus compañeros.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('cell', 2.4, 'semi')] }]),
      ch('tournament', 'EL OBJETIVO', 'Por fin, frente a Goku.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.6)] }])] },
    a17: { title: 'EL GUARDABOSQUES', intro: 'El Androide 17 defiende su isla de los cazadores furtivos... y de algo peor.', chapters: [
      ch('kame', 'INTRUSOS', 'Saibamans en la reserva.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('wasteland', 'LA ABSORCIÓN', 'Cell quiere absorberlo.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('cell', 2.4)] }]),
      ch('poder', 'EL TORNEO DEL PODER', 'Solo uno puede quedar en pie.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('broly', 2.6, 'lssj')] }])] },
    a18: { title: 'LA ANDROIDE IMPLACABLE', intro: 'La Androide 18 no piensa dejar que nadie la controle.', chapters: [
      ch('kame', 'DE COMPRAS', 'Los Saibamans arruinan su día libre.', [{ x: 620, enemies: [S, S, S] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('wasteland', 'EL PRÍNCIPE', 'Vegeta quiere medirse con ella.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('vegeta', 2.4)] }]),
      ch('tournament', 'CELL PERFECTO', 'Cell la quiere absorber. No lo permitirá.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('cell', 2.8, 'perfect')] }])] },
    hit: { title: 'EL SICARIO', intro: 'Hit acepta un nuevo contrato: derrotar a los más fuertes.', chapters: [
      ch('tournament', 'PRIMER CONTRATO', 'Su objetivo es el guerrero de la Tierra.', [{ x: 700, enemies: [S, K, C] }, { x: 2200, enemies: [R('goku', 2.4)] }]),
      ch('wasteland', 'SEGUNDO CONTRATO', 'Un príncipe orgulloso bloquea el camino.', [{ x: 700, enemies: [K, K, C] }, { x: 2400, enemies: [R('vegeta', 2.4)] }]),
      ch('poder', 'CONTRATO FINAL', 'El Dios Saiyan es la presa definitiva.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.8, 'god')] }])] },
    kefla: { title: 'FUSIÓN SALVAJE', intro: 'Caulifla y Kale se fusionan para demostrar su fuerza.', chapters: [
      ch('kame', 'PRIMERA PRUEBA', 'Kefla se estrena contra los Saibamans.', [{ x: 620, enemies: [S, S, S] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('tournament', 'EL ASESINO', 'Hit pone a prueba su fuerza.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('hit', 2.4)] }]),
      ch('poder', 'EL DIOS', 'La prueba final es el Dios Saiyan.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.8, 'god')] }])] },
    superbuu: { title: 'EL TERROR ABSORBIDO', intro: 'Super Buu, con el poder de Zamasu, quiere más.', chapters: [
      ch('namek', 'APETITO DESTRUCTOR', 'Los Saibamans son un simple aperitivo.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C, S] }]),
      ch('tournament', 'EL HIJO DE GOKU', 'Gohan se interpone.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('gohan', 2.4)] }]),
      ch('poder', 'EL GUERRERO DE LA TIERRA', 'Goku es la última presa.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.6)] }])] },
    gohan: { title: 'EL POTENCIAL DESATADO', intro: 'Gohan decide demostrar el límite de su poder.', chapters: [
      ch('kame', 'CALENTAMIENTO', 'Los Saibamans no son rival.', [{ x: 620, enemies: [S, S, S] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('namek', 'EL DEMONIO ROSA', 'Kid Buu aparece en Namek.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('kidbuu', 2.4)] }]),
      ch('tournament', 'LA FUERZA ABSORBIDA', 'Super Buu exige un duelo.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('superbuu', 2.8)] }])] },
    gogeta: { title: 'LA FUSIÓN DEFINITIVA', intro: 'Goku y Vegeta unen su poder una vez más.', chapters: [
      ch('wasteland', 'EL ECO DE TURLES', 'Turles reaparece ante la fusión.', [{ x: 620, enemies: [S, K, C] }, { x: 2400, enemies: [R('turles', 2.4)] }]),
      ch('namek', 'EL DEMONIO ROSA', 'Kid Buu debe ser detenido.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('kidbuu', 2.4)] }]),
      ch('poder', 'EL DESTRUCTOR', 'Bills pone a prueba a Gogeta.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('bills', 2.8)] }])] },
    vegeta: { title: 'EL ORGULLO DEL PRÍNCIPE', intro: 'Vegeta entrena sin descanso para superar a Kakaroto.', chapters: [
      ch('namek', 'ENTRENAMIENTO', 'Los Saibamans prueban su paciencia.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C, S] }]),
      ch('wasteland', 'EL ESPEJO', 'Turles pretende ser su igual.', [{ x: 700, enemies: [K, K, C] }, { x: 2400, enemies: [R('turles', 2.4)] }]),
      ch('tournament', 'LA REVANCHA', 'Por fin se enfrenta a Goku.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.6)] }])] },
    gokublack: { title: 'LA JUSTICIA DE ZAMASU', intro: 'Black cree que los mortales deben desaparecer.', chapters: [
      ch('kame', 'PURIFICACIÓN', 'Black comienza por la isla de Kame.', [{ x: 620, enemies: [S, S, S] }, { x: 1700, enemies: [S, K, C, C] }]),
      ch('tournament', 'EL ORIGINAL', 'Goku se enfrenta a su doble.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('goku', 2.4)] }]),
      ch('poder', 'EL DIOS ROJO', 'El Dios Saiyan es la herejía final.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.8, 'god')] }])] },
    kidbuu: { title: 'EL CAOS ROSA', intro: 'Kid Buu solo quiere divertirse destruyendo.', chapters: [
      ch('namek', 'JUEGO INOCENTE', 'Los Saibamans serán sus juguetes.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C, S] }]),
      ch('tournament', 'EL PRÍNCIPE', 'Vegeta se atreve a plantarle cara.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('vegeta', 2.4)] }]),
      ch('poder', 'EL CAMPEÓN', 'Goku acaba con el juego.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('goku', 2.6)] }])] },
    krillin: { title: 'EL GUERRERO MÁS FUERTE DE LA TIERRA', intro: 'Krillin lleva años entrenando a la sombra de sus amigos. Hoy quiere demostrar quién es.', chapters: [
      ch('kame', 'EL ALUMNO DE ROSHI', 'Los Saibamans atacan la isla del Maestro Roshi.', [{ x: 620, enemies: [S, S, S] }, { x: 1500, enemies: [S, K, C, C] }]),
      ch('namek', 'EL EMPERADOR DEL FRÍO', 'Freezer regresa convertido en una forma oscura.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('bfreezer', 2.2)] }]),
      ch('tournament', 'UNA CIUDAD EN PELIGRO', 'Un monstruo rosa siembra el caos en Nueva York.', [{ x: 700, enemies: [K, C, C, S] }, { x: 2400, enemies: [R('kidbuu', 2.4)] }]),
      ch('wasteland', 'EL MAGO MILENARIO', 'Moro quiere absorber la energía del bosque sagrado.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('moro', 2.6)] }])] },
    moro: { title: 'EL DEVORADOR DE PLANETAS', intro: 'Tras siglos encerrado, Moro despierta con un hambre inmensa de energía.', chapters: [
      ch('wasteland', 'EL DESPERTAR', 'Los centinelas verdes intentan detener al mago.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C, S] }]),
      ch('wasteland', 'LA ENERGÍA DE LA TIERRA', 'Un pequeño guerrero se interpone.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('krillin', 2.2)] }]),
      ch('wasteland', 'EL ORGULLO SAIYAN', 'Vegeta no permitirá que devore su hogar.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('vegeta', 2.6)] }]),
      ch('poder', 'EL PODER DEFINITIVO', 'Goku lo desafía en la arena flotante.', [{ x: 700, enemies: [K, K, C, C] }, { x: 2500, enemies: [R('goku', 2.8, 'blue')] }])] },
    bfreezer: { title: 'EL IMPERIO RENACE', intro: 'Freezer ha entrenado hasta alcanzar una nueva forma. El universo volverá a temblar.', chapters: [
      ch('namek', 'LA FORMA NEGRA', 'Sus soldados prueban la nueva fuerza del emperador.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C, S] }]),
      ch('kame', 'UNA VIEJA CUENTA', 'Krillin aún recuerda lo que ocurrió en Namek.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('krillin', 2.2)] }]),
      ch('wasteland', 'EL PRÍNCIPE SIN PLANETA', 'Vegeta le plantará cara en las ruinas de su mundo.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('vegeta', 2.6)] }]),
      ch('poder', 'EL ORGULLO DE UN EMPERADOR', 'Goku, en una forma que Freezer no comprende, lo espera.', [{ x: 700, enemies: [K, K, C, C] }, { x: 2500, enemies: [R('goku', 2.8, 'ui')] }])] },
    piccolo: { title: 'EL DEMONIO QUE SE CONVIRTIÓ EN HÉROE', intro: 'Piccolo medita sobre el Templo Sagrado. Algo oscuro se mueve en la Tierra.', chapters: [
      ch('wasteland', 'EL GUERRERO DEL ESPACIO', 'Un saiyan aterriza buscando a Kakaroto. Piccolo no puede permitirlo.', [{ x: 620, enemies: [S, S, K] }, { x: 1600, enemies: [K, C, C] }, { x: 2600, enemies: [R('raditz', 2.0)] }]),
      ch('namek', 'EL HOGAR PERDIDO', 'En Namek, el emperador del mal arrasa aldeas.', [{ x: 700, enemies: [K, K, C, S] }, { x: 2300, enemies: [R('bfreezer', 2.2)] }]),
      ch('tournament', 'EL MAESTRO DE GOHAN', 'Gohan pide un combate de verdad a su maestro.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('gohan', 2.4)] }])] },
    bardock: { title: 'EL PADRE DE GOKU', intro: 'Planeta Vegeta. Bardock ha visto el futuro: Freezer va a destruirlo todo.', chapters: [
      ch('wasteland', 'LA VISIÓN', 'Los soldados de Freezer ya están aquí.', [{ x: 620, enemies: [S, S, K] }, { x: 1600, enemies: [K, C, C, S] }]),
      ch('namek', 'EL SAIYAN RENEGADO', 'Turles, un saiyan sin honor, se cruza en su camino.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('turles', 2.2)] }]),
      ch('poder', 'CONTRA EL EMPERADOR', 'Bardock desafía a Freezer, ahora en su forma más oscura.', [{ x: 700, enemies: [K, C, C] }, { x: 2500, enemies: [R('bfreezer', 2.6)] }])] },
    broly: { title: 'EL SUPER SAIYAN LEGENDARIO', intro: 'El Nuevo Planeta Vegeta. Paragus controla a su hijo con una corona... hasta que oye el nombre de Kakarotto.', chapters: [
      ch('wasteland', 'LA CORONA SE ROMPE', 'Los soldados de Paragus intentan contenerlo.', [{ x: 620, enemies: [S, S, K, K] }, { x: 1600, enemies: [K, C, C, S, S] }]),
      ch('wasteland', 'EL PRÍNCIPE SE RINDE', 'Vegeta, Super Saiyan, se interpone en su camino.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('vegeta', 2.4, 'ssj')] }]),
      ch('wasteland', '¡KAKAROTTO!', 'Por fin, frente a frente con el Saiyan que lloraba en la cuna de al lado.', [{ x: 700, enemies: [K, C, C] }, { x: 2500, enemies: [R('goku', 2.6, 'ssj1')] }])] },
    vegito: { title: 'LA FUSIÓN POTARA', intro: 'Con los pendientes de los Kaioshin, Goku y Vegeta se convierten en un solo guerrero.', chapters: [
      ch('tournament', 'EL MONSTRUO ROSA', 'Super Buu ha absorbido a demasiados guerreros.', [{ x: 620, enemies: [S, K, C] }, { x: 2300, enemies: [R('superbuu', 2.4)] }]),
      ch('wasteland', 'EL FUTURO OSCURO', 'Goku Black siembra la destrucción en otra línea temporal.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('gokublack', 2.4)] }]),
      ch('wasteland', 'EL SUPER SAIYAN LEGENDARIO', 'Broly llega desde otra época: ¿podrá una fusión pararlo?', [{ x: 700, enemies: [K, C, C] }, { x: 2500, enemies: [R('broly', 2.8)] }])] },
    bills: { title: 'EL DESTRUCTOR SE ABURRE', intro: 'Bills busca un rival que le haga olvidar el sueño.', chapters: [
      ch('kame', 'VISITA A LA TIERRA', 'Hasta los Saibamans abren el apetito.', [{ x: 620, enemies: [S, S, K] }, { x: 1700, enemies: [K, C, C] }]),
      ch('tournament', 'EL ELEGIDO', 'Goku acepta el desafío.', [{ x: 700, enemies: [K, K, C] }, { x: 2300, enemies: [R('goku', 2.4)] }]),
      ch('poder', 'EL SICARIO', 'Hit quiere medirse con un dios.', [{ x: 700, enemies: [K, C, C] }, { x: 2400, enemies: [R('hit', 2.6)] }])] }
  };
  /** Lista de capítulos jugable (formato común con la campaña Arcade): [{stage, title, text, waves}] */
  DB.storyList = id => (DB.Campaigns[id] && DB.Campaigns[id].chapters) || DB.Campaign.map(st => ({ stage: st }));   // respaldo: un personaje sin historia propia juega la campaña normal
})();
