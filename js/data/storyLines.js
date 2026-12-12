/* GUION de la Historia de personaje. DB.Story[id] = { intro, ending, ch: [ { pre, boss, post } x3 ] } — cada línea es [quién, texto] ('n' = narrador).
   pre = escena antes del combate · boss = diálogo cuando aparece el rival (en pleno combate) · post = escena al terminar el capítulo.
   Se fusiona con DB.Campaigns (campaigns.js) al final de este archivo. */
(function () {
  DB.Story = {
    goku: {
      intro: [['n', 'Kame House. Una mañana tranquila de entrenamiento.'], ['goku', '¡Qué buen día para entrenar! Maestro Roshi, ¿echamos un combate?'], ['n', 'Pero la calma no iba a durar...']],
      ch: [
        { pre: [['n', 'Una cápsula espacial cae cerca de la isla. Unos Saibamans salen del cráter.'], ['goku', '¡Son Saibamans! Alguien los ha traído hasta aquí.']], boss: [['raditz', 'Kakaroto... por fin te encuentro. Soy Raditz, tu hermano.'], ['goku', '¿Mi hermano? ¡Yo no tengo nada que ver contigo!'], ['raditz', 'Eres un saiyan. Tu misión era destruir este planeta.']], post: [['raditz', 'Imposible... un saiyan de clase baja...'], ['goku', 'Soy Son Goku. Y esta es mi Tierra.']] },
        { pre: [['n', 'Las montañas del norte. Un Ki idéntico al suyo late entre las rocas.'], ['goku', 'Este Ki... es como el mío. ¿Quién anda ahí?']], boss: [['turles', 'Kakaroto. Tienes mi cara... y yo tendré tu fruta del Árbol de Poder.'], ['goku', 'No sé de qué hablas, ¡pero no te dejaré hacer daño a nadie!']], post: [['goku', 'Se parece a mí, pero no es como yo. Algo me dice que viene alguien más fuerte.']] },
        { pre: [['n', 'El Torneo de las Artes Marciales. Una figura aguarda con los brazos cruzados.'], ['vegeta', 'Tardabas, Kakaroto.']], boss: [['vegeta', 'Hoy no hay reglas ni excusas. ¡Quiero mi revancha!'], ['goku', '¡Ja, ja! ¡Eso quería oír, Vegeta! ¡Vamos!']], post: [['vegeta', 'Tsk... Esto no ha terminado.'], ['goku', 'Cuando quieras, Vegeta. Siempre es divertido pelear contigo.']] }
      ],
      ending: [['n', 'Y así, un día más, el guerrero de la Tierra protegió a sus amigos.'], ['goku', '¡Ahora tengo hambre! ¿Qué hay de comer?']]
    },
    hit: {
      intro: [['n', 'Universo 6. Un asesino sin rostro acepta un nuevo encargo.'], ['hit', 'El contrato es simple: derrotar a los más fuertes del Universo 7.']],
      ch: [
        { pre: [['n', 'El torneo. La multitud ruge, pero Hit no oye nada.'], ['hit', 'Mi primer objetivo: el guerrero de la Tierra.']], boss: [['goku', '¡Tu poder es increíble! ¡Estoy emocionado!'], ['hit', 'Hablas demasiado.']], post: [['hit', 'Un luchador excepcional. Pero aún quedan más objetivos.']] },
        { pre: [['n', 'Montañas desiertas. Un príncipe cruza los brazos con orgullo.'], ['vegeta', 'No creas que te dejaré pasar tan fácilmente.']], boss: [['vegeta', 'Te enseñaré lo que es el orgullo saiyan.'], ['hit', 'Lo veremos.']], post: [['vegeta', 'Tsk. Quien te venza será un monstruo.']] },
        { pre: [['n', 'La arena flotante. Un dios de aura roja le espera.'], ['goku', 'Me han dicho que eres el mejor. ¡Pelea conmigo!']], boss: [['hit', 'Dime tu nombre antes de que acabe contigo.'], ['goku', '¡Soy Son Goku!']], post: [['hit', 'Un contrato sin cobrar... pero valió la pena.']] }
      ],
      ending: [['n', 'El asesino desapareció sin dejar rastro, como siempre.'], ['hit', 'Hasta la próxima.']]
    },
    kefla: {
      intro: [['n', 'Dos guerreras del Universo 6, dos formas de pelear... y una idea.'], ['caulifla', '¡Kale, hagámoslo! ¡Fusión!'], ['kale', '¡S-sí, hermana!']],
      ch: [
        { pre: [['n', 'Una isla con casa rosa. Unas criaturas verdes las rodean.'], ['kefla', '¡Ja! ¡Qué poder tengo ahora! ¡Vamos a divertirnos!']], boss: [], post: [['kefla', '¡Increíble! Cada golpe es el doble de fuerte.']] },
        { pre: [['n', 'El torneo. Un asesino de Universo 6 se interpone.'], ['hit', 'Dos guerreras unidas. Interesante.']], boss: [['hit', 'No me sorprendas.'], ['kefla', '¡Te sorprenderemos!']], post: [['hit', 'Vuestro poder es real. Admirable.']] },
        { pre: [['n', 'La arena del Poder. Frente a ella, un dios de pelo rojo.'], ['goku', 'Una fusión, ¿eh? ¡Genial!']], boss: [['kefla', '¡No pienso perder ahora!'], ['goku', '¡Eso es! ¡Dame todo lo que tengas!']], post: [['kefla', '¡Hemos podido contra un dios!']] }
      ],
      ending: [['kefla', 'Seremos las guerreras más fuertes del universo.'], ['n', 'Caulifla y Kale, juntas, no tienen miedo a nada.']]
    },
    superbuu: {
      intro: [['n', 'Super Buu absorbió a un dios... y ahora quiere más.'], ['superbuu', 'Ji, ji, ji... ¡Qué poder! ¡Quiero seguir comiendo!']],
      ch: [
        { pre: [['n', 'Namek. Los Saibamans huyen despavoridos.'], ['superbuu', '¡Ahí hay comida! ¡Buu hambriento!']], boss: [], post: [['superbuu', 'Poco... Buu quiere algo más fuerte.']] },
        { pre: [['n', 'El torneo. El hijo de Goku se interpone.'], ['gohan', '¡No dejaré que te salgas con la tuya, Buu!']], boss: [['gohan', 'Esta vez no te será tan fácil.'], ['superbuu', '¡Ji, ji, ji! ¡Veremos!']], post: [['gohan', 'Es demasiado fuerte... debo entrenar más.']] },
        { pre: [['n', 'La arena del Poder. Un saiyan de pelo negro sonríe.'], ['goku', 'Buu, ¿otra vez? ¡Me encantas!']], boss: [['superbuu', '¡Buu va a ganar!'], ['goku', '¡Eso habrá que verlo!']], post: [['superbuu', 'Buu se divierte mucho.']] }
      ],
      ending: [['n', 'El monstruo rosa se marchó riendo.'], ['superbuu', 'Ji, ji, ji... ¡Más! ¡Quiero más!']]
    },
    gohan: {
      intro: [['n', 'Gohan ha dejado atrás la vida tranquila de estudiante.'], ['gohan', 'Mi poder todavía duerme. Debo despertarlo por completo.']],
      ch: [
        { pre: [['n', 'Kame House. Los Saibamans acechan la isla.'], ['gohan', 'Por mucho que haya cambiado, sigo siendo un guerrero.']], boss: [], post: [['gohan', 'Mi cuerpo recuerda cómo pelear. Es hora de ir a por más.']] },
        { pre: [['n', 'Namek. Una figura rosa salta entre las rocas.'], ['kidbuu', '¡Buu juega! ¡Buu juega con el chico!']], boss: [['gohan', 'Esta vez soy yo quien pelea con todas sus fuerzas.'], ['kidbuu', '¡Ji, ji, ji!']], post: [['gohan', 'He recuperado mi confianza.']] },
        { pre: [['n', 'El torneo. El monstruo absorbió a un dios y ahora quiere más.'], ['superbuu', '¡Chico! ¡Chico fuerte!']], boss: [['gohan', 'Mi poder potencial... ¡ahora lo libero entero!'], ['superbuu', '¡Buu quiere ver!']], post: [['gohan', 'Lo conseguí. He superado mis límites.']] }
      ],
      ending: [['n', 'El potencial de Gohan es ahora imparable.'], ['gohan', 'Papá estaría orgulloso.']]
    },
    gogeta: {
      intro: [['n', 'Dos guerreros, un solo cuerpo. La fusión definitiva.'], ['gogeta', 'Prepárate. ¡Esta vez no hay quien nos pare!']],
      ch: [
        { pre: [['n', 'Montañas rocosas. Un viejo enemigo rebusca entre las sombras.'], ['turles', 'Vaya... dos guerreros en uno.']], boss: [['turles', 'No me importa cuántos seáis.'], ['gogeta', 'Entonces no te va a gustar.']], post: [['gogeta', 'Demasiado fácil. Sigamos.']] },
        { pre: [['n', 'Namek. Un demonio rosa salta de roca en roca.'], ['kidbuu', '¡Ji, ji, ji! ¡Un juguete nuevo!']], boss: [['gogeta', 'Te enseñaremos cómo se pelea de verdad.'], ['kidbuu', '¡Buu juega!']], post: [['gogeta', 'Es agotador... pero hemos ganado.']] },
        { pre: [['n', 'La arena del Poder. El dios de la destrucción despierta.'], ['bills', '¡Vaya! Una fusión. ¡Esto es nuevo!']], boss: [['bills', '¡Muéstrame ese poder!'], ['gogeta', 'Pídelo y lo tendrás.']], post: [['bills', 'Increíble. Muy divertido.']] }
      ],
      ending: [['gogeta', 'Hemos demostrado que unidos somos imparables.'], ['n', 'Y la fusión se deshizo en un destello de luz.']]
    },
    vegeta: {
      intro: [['n', 'El orgullo del Príncipe Saiyan no admite derrotas.'], ['vegeta', 'Kakaroto no me va a superar. ¡Jamás!']],
      ch: [
        { pre: [['n', 'Namek. Vegeta se entrena sin descanso entre las rocas.'], ['vegeta', 'Estos insectos no están a mi altura.']], boss: [], post: [['vegeta', 'Entrenamiento insuficiente. Necesito un rival de verdad.']] },
        { pre: [['n', 'Las montañas. Un hombre con armadura saiyan le observa.'], ['turles', 'Un príncipe saiyan. Qué curioso...']], boss: [['turles', 'La sangre saiyan se diluye en estos tiempos.'], ['vegeta', '¡Te enseñaré lo que es la sangre saiyan!']], post: [['vegeta', 'Una imitación barata.']] },
        { pre: [['n', 'El torneo. El hijo de Bardock sonríe con las manos en la nuca.'], ['goku', '¡Vegeta! ¿Un combate?']], boss: [['vegeta', 'Hoy te supero, Kakaroto. ¡Con todas mis fuerzas!'], ['goku', '¡Ja, ja! ¡Dámelo todo!']], post: [['vegeta', 'Algún día te ganaré. Es una promesa.']] }
      ],
      ending: [['vegeta', 'Seré el guerrero más fuerte del universo.'], ['n', 'El orgullo saiyan jamás se rinde.']]
    },
    gokublack: {
      intro: [['n', 'Un guerrero con el rostro de Goku llega de otro tiempo.'], ['gokublack', 'Los mortales son un error. Yo seré su juicio.']],
      ch: [
        { pre: [['n', 'Kame House. Los Saibamans llegan por el mar.'], ['gokublack', 'Empezaré por esta isla. Es un buen comienzo.']], boss: [], post: [['gokublack', 'Insectos. Este mundo es débil.']] },
        { pre: [['n', 'El torneo. Frente a él, su viva imagen.'], ['goku', 'Tu Ki es como el mío... ¡pero está lleno de odio!']], boss: [['gokublack', 'Soy tu verdadero yo, sin ataduras.'], ['goku', '¡No! ¡Eres solo un impostor!']], post: [['gokublack', 'Me gusta ese espíritu.']] },
        { pre: [['n', 'La arena del Poder. El cabello rojo ardiendo.'], ['goku', 'Dios Saiyan, preparado.']], boss: [['gokublack', 'Un dios mortal... ¡la mayor herejía!'], ['goku', '¡Veamos quién cae primero!']], post: [['gokublack', 'Aún hay mucho que purificar.']] }
      ],
      ending: [['n', 'La sombra de Black se alarga sobre el universo.'], ['gokublack', 'Este es solo el comienzo.']]
    },
    kidbuu: {
      intro: [['n', 'Ningún planeta está a salvo del juego de Kid Buu.'], ['kidbuu', '¡Ji, ji, ji! ¡Buu juega!']],
      ch: [
        { pre: [['n', 'Namek. Unas criaturas verdes salen de sus escondites.'], ['kidbuu', '¡Juguetes nuevos! ¡Buu los rompe!']], boss: [], post: [['kidbuu', '¡Ji, ji, ji! ¡Se rompieron muy rápido!']] },
        { pre: [['n', 'El torneo. Un príncipe orgulloso le planta cara.'], ['vegeta', 'Maldito monstruo... ¡hoy te destruyo!']], boss: [['vegeta', '¡Te destruiré con mi Final Flash!'], ['kidbuu', '¡Buu juega!']], post: [['vegeta', 'Maldito... ¡es demasiado resistente!']] },
        { pre: [['n', 'La arena del Poder. Un guerrero de cabello negro sonríe.'], ['goku', 'Buu... ¡vamos a divertirnos como en los viejos tiempos!']], boss: [['kidbuu', '¡Buu quiere más!'], ['goku', '¡Aquí lo tienes!']], post: [['kidbuu', '¡Qué divertido! ¡Otra vez!']] }
      ],
      ending: [['n', 'Kid Buu se fue riendo entre las ruinas.'], ['kidbuu', '¡Ji, ji, ji! ¡Buu quiere más juguetes!']]
    },
    krillin: {
      intro: [['n', 'Orbe de luz y calma. Krillin lleva años entrenando en silencio, lejos de los focos.'], ['krillin', 'Mis amigos salvan el universo y yo me limito a mirar... Hoy se acabó.'], ['n', 'Pero primero, un pequeño problema en la isla de Kame.']],
      ch: [
        { pre: [['n', 'Los Saibamans emergen del mar cuando el Maestro Roshi dormita en su hamaca.'], ['krillin', '¡Maestro, despierte! ¡Yo me encargo!']], boss: [], post: [['krillin', 'Bien. Aún sé pelear. Pero algo frío se acerca desde el norte...']] },
        { pre: [['n', 'Un planeta helado. Auroras verdes sobre las montañas de cristal. Un Ki oscuro y familiar.'], ['krillin', 'Esa presencia... no puede ser. ¡Freezer!']], boss: [['bfreezer', 'Krillin, el mono calvo. Te aplastaré como en Namek.'], ['krillin', 'Esta vez no soy el mismo. ¡Kienzan!']], post: [['krillin', 'Lo hice... por fin lo hice. Ahora entiendo lo que sentían Goku y Vegeta.']] },
        { pre: [['n', 'Nueva York. Taxis amarillos, humo y un monstruo rosa riendo en lo alto de un edificio.'], ['kidbuu', '¡Ji, ji, ji! ¡Juguetes pequeños!']], boss: [['kidbuu', '¡Buu juega con el hombre calvo!'], ['krillin', 'Ya he vencido cosas peores. ¡Vamos!']], post: [['krillin', 'La ciudad está a salvo. Un héroe de la Tierra de verdad.']] },
        { pre: [['n', 'Un bosque antiguo con una cascada sagrada. Las raíces absorben luz. Un anciano de cuernos sonríe.'], ['moro', 'Guerrero pequeño... tu energía es deliciosa.']], boss: [['moro', 'Devoraré tu Ki y después tu mundo.'], ['krillin', 'Más fácil decirlo que hacerlo, mago.']], post: [['krillin', 'No soy el más fuerte... pero soy el más terco. Y eso también cuenta.']] }
      ],
      ending: [['n', 'Krillin volvió a casa agotado, pero con la cabeza muy alta.'], ['krillin', 'Que se enteren Goku y Vegeta: ¡yo también salvo el mundo!']]
    },
    moro: {
      intro: [['n', 'Siglos de encierro. Una prisión de energía se resquebraja.'], ['moro', 'Planetas... estrellas... todo será mío.']],
      ch: [
        { pre: [['n', 'Un bosque ancestral. Las raíces tiemblan cuando el mago pisa la tierra.'], ['moro', 'Esta energía... es un buen comienzo.']], boss: [], post: [['moro', 'Insectos. Busco un banquete de verdad.']] },
        { pre: [['n', 'Las pirámides bajo un sol rojo. Un guerrero calvo, pequeño pero valiente, lo observa.'], ['krillin', 'No dejaré que robes más energía.']], boss: [['moro', 'Qué valentía tan diminuta.'], ['krillin', '¡Mi Kienzan ha cortado cosas peores!']], post: [['moro', 'Esa técnica... interesante. La recordaré.']] },
        { pre: [['n', 'Ruinas de un planeta rojo. Torres caídas y un cielo en llamas.'], ['vegeta', 'Este era mi hogar. No lo mancharás, hechicero.']], boss: [['vegeta', 'Te enseñaré cuánto pesa el orgullo de un saiyan.'], ['moro', 'Tu orgullo tendrá un sabor exquisito.']], post: [['moro', 'Tu poder me alimentará bien.']] },
        { pre: [['n', 'La arena flotante del multiverso. Un guerrero de aura azul le espera.'], ['goku', 'Moro, ya basta. No dejaré que sigas.']], boss: [['moro', 'Veamos si tu poder iguala tu fama.'], ['goku', '¡Voy con todo!']], post: [['moro', 'Esta batalla no ha terminado.']] }
      ],
      ending: [['n', 'El mago se desvaneció entre sombras. Su hambre seguía intacta.'], ['moro', 'Volveré. Y esta vez, no habrá nadie que me detenga.']]
    },
    bfreezer: {
      intro: [['n', 'Un planeta helado. Un guerrero legendario despierta de su descanso.'], ['freezer', 'Mi cuerpo ha cambiado... Esta forma es la perfección.']],
      ch: [
        { pre: [['n', 'Soldados de otro tiempo prueban la nueva forma del emperador.'], ['freezer', 'Mi poder supera ya cualquier forma anterior.']], boss: [], post: [['freezer', 'Insignificantes. Necesito rivales dignos.']] },
        { pre: [['n', 'La isla de Kame. Una casa rosa y un guerrero calvo que mira al cielo.'], ['krillin', 'Freezer. ¡Esta vez no huiré!']], boss: [['freezer', 'Qué conmovedor. Moriste una vez, ¿recuerdas?'], ['krillin', '¡Y volví para esto!']], post: [['freezer', 'El mono tiene agallas. Ya me ocuparé de él más adelante.']] },
        { pre: [['n', 'Ruinas de un planeta rojo. Un príncipe de armadura azul cruza los brazos.'], ['vegeta', 'Tú arrasaste este mundo, Freezer.']], boss: [['vegeta', '¡Pagarás por mi gente!'], ['freezer', 'Un mono sin cola no me asusta.']], post: [['freezer', 'Tu orgullo es tan ridículo como siempre.']] },
        { pre: [['n', 'La arena del Poder. Una luz plateada rodea a un guerrero que parece moverse solo.'], ['goku', 'Freezer, no te tengo miedo.']], boss: [['freezer', '¿Qué es esa forma? ¡Imposible!'], ['goku', 'Mi cuerpo se mueve solo. ¡Vamos!']], post: [['freezer', 'No... no puede ser...']] }
      ],
      ending: [['n', 'El emperador desapareció entre las estrellas.'], ['freezer', 'Algún día os aplastaré a todos.']]
    },
    piccolo: {
      intro: [['n', 'El Templo Sagrado, sobre las nubes. Piccolo medita en silencio.'], ['piccolo', 'Este Ki... no es de la Tierra.']],
      ch: [
        { pre: [['n', 'Un páramo rocoso. Un guerrero con cola y armadura sonríe con desprecio.'], ['piccolo', 'Así que tú eres el saiyan que busca a Goku.']], boss: [['raditz', 'Un namekiano... qué casualidad.'], ['piccolo', 'Prepárate. Mi Cañón Especial atraviesa cualquier cosa.']], post: [['piccolo', 'Los saiyans son peligrosos. Gohan tendrá que entrenar duro.']] },
        { pre: [['n', 'Namek. Aldeas en ruinas bajo un cielo verde.'], ['piccolo', 'Mi pueblo... ¡Freezer pagará por esto!']], boss: [['bfreezer', 'Un namekiano con orgullo. Qué entrañable.'], ['piccolo', 'Ya no soy el que conociste.']], post: [['piccolo', 'Todavía no es suficiente... pero lo será.']] },
        { pre: [['n', 'El torneo. Gohan espera en el ring, sonriendo.'], ['gohan', 'Señor Piccolo, ¡enséñeme de lo que es capaz!']], boss: [['piccolo', 'No me contengas nada, Gohan.'], ['gohan', '¡Sí, maestro!']], post: [['piccolo', 'Has superado a tu maestro. Estoy orgulloso de ti.']] }
      ],
      ending: [['n', 'El antiguo demonio volvió al templo, en paz consigo mismo.'], ['piccolo', 'Hmph. Seguiré entrenando.']]
    },
    bardock: {
      intro: [['n', 'Planeta Vegeta, antes de su destrucción. Bardock despierta con una visión terrible.'], ['bardock', 'He visto el fin de nuestro pueblo... y a mi hijo, Kakaroto.']],
      ch: [
        { pre: [['n', 'Los soldados de Freezer patrullan el planeta.'], ['bardock', 'No voy a quedarme de brazos cruzados.']], boss: [], post: [['bardock', 'Esto es solo el principio.']] },
        { pre: [['n', 'Un saiyan renegado bloquea el paso.'], ['turles', '¿Bardock? Llegas tarde, el planeta ya está perdido.']], boss: [['bardock', 'Tú también traicionarías a los tuyos.'], ['turles', 'La fuerza es lo único que importa.']], post: [['bardock', 'Un saiyan sin orgullo no vale nada.']] },
        { pre: [['n', 'El Emperador del Universo, en su forma negra, observa desde lo alto.'], ['bfreezer', 'El mono que se atreve a desafiarme.']], boss: [['bardock', '¡Esto es por todos los saiyans!'], ['bfreezer', 'Desaparece con tu planeta.']], post: [['bardock', 'Kakaroto... tú acabarás lo que yo empecé.']] }
      ],
      ending: [['n', 'La leyenda dice que un saiyan de clase baja desafió a Freezer.'], ['bardock', 'Vive, Kakaroto.']]
    },
    broly: {
      intro: [['n', 'El Nuevo Planeta Vegeta. Paragus ha construido un imperio... y mantiene a su hijo bajo control con una corona.'], ['broly', '...Ka... ka... rotto...']],
      ch: [
        { pre: [['n', 'La corona de control se agrieta. Los soldados intentan sujetarlo.'], ['broly', '¡¡Apartaos!!']], boss: [], post: [['broly', 'Ya no... me controla nadie.']] },
        { pre: [['n', 'El príncipe de los saiyans se interpone, convertido en Super Saiyan.'], ['vegeta', '¡Soy el príncipe de todos los saiyans! ¡No me arrodillo ante nadie!']], boss: [['broly', '¿Príncipe? ...Ja.'], ['vegeta', '¿Q-qué es este poder...?']], post: [['vegeta', 'No puedo ganar... es el Super Saiyan Legendario...']] },
        { pre: [['n', 'Broly no ha olvidado el llanto de un bebé en la cuna de al lado.'], ['goku', '¿Pero qué le he hecho yo a este tío?'], ['broly', '¡¡KAKAROTTOOO!!']], boss: [['goku', 'Tengo que pararle... ¡aunque sea lo último que haga!'], ['broly', '¡Te aplastaré con mis propias manos!']], post: [['broly', '...Kakarotto... es mío...']] }
      ],
      ending: [['n', 'El Super Saiyan Legendario sigue en pie. Su furia nunca se apagó.'], ['broly', '¡¡Kakarottoooo!!']]
    },
    vegito: {
      intro: [['n', 'Los pendientes Potara: una fusión permanente entre dos guerreros.'], ['vegito', 'No soy Goku ni Vegeta. Soy el guerrero definitivo.']],
      ch: [
        { pre: [['n', 'El monstruo rosa ha absorbido a demasiados guerreros.'], ['superbuu', '¡Ji, ji, ji! ¡Otro juguete!']], boss: [['vegito', 'Prepárate para ser destruido.'], ['superbuu', '¡Buu no tiene miedo!']], post: [['vegito', 'Demasiado fácil.']] },
        { pre: [['n', 'Un futuro en ruinas. Un dios con el rostro de Goku observa.'], ['gokublack', 'Una fusión de mortales... qué blasfemia.']], boss: [['vegito', 'Tu justicia acaba aquí.'], ['gokublack', 'Los mortales no merecen este poder.']], post: [['vegito', 'Ningún dios puede contra nosotros.']] },
        { pre: [['n', 'Una grieta en el tiempo. El Super Saiyan Legendario de otra época aparece rugiendo.'], ['broly', '¡¡Kakarottooo!!']], boss: [['vegito', 'Te equivocas. No soy Kakarotto... soy algo mucho peor para ti.'], ['broly', '¡Rrrraaah!']], post: [['vegito', 'Increíble... su poder no tiene fin.']] }
      ],
      ending: [['n', 'La fusión se deshizo y Goku y Vegeta volvieron a ser rivales.'], ['vegito', 'Hasta la próxima, en otra batalla.']]
    },
    bills: {
      intro: [['n', 'El Dios de la Destrucción despierta de un largo sueño.'], ['bills', 'Mmm... tengo hambre y estoy aburrido.']],
      ch: [
        { pre: [['n', 'Kame House. Bills mira la isla con curiosidad.'], ['bills', 'La Tierra tiene buena comida... y buenos rivales.']], boss: [], post: [['bills', 'Estos no cuentan. Quiero a alguien de verdad.']] },
        { pre: [['n', 'El torneo. Un saiyan sonríe y se estira.'], ['goku', '¡Señor Bills! ¿Quiere pelear?']], boss: [['bills', 'Muéstrame si has mejorado.'], ['goku', '¡Por supuesto!']], post: [['bills', 'No está mal. Mmm... hay un guerrero al que quiero ver.']] },
        { pre: [['n', 'La arena del Poder. Un asesino de otro universo se acerca.'], ['hit', 'Dios de la Destrucción. Es un honor.']], boss: [['bills', 'Veamos cómo peleas tú.'], ['hit', 'No te decepcionaré.']], post: [['bills', 'Divertido. Ahora sí que me he quitado el sueño.']] }
      ],
      ending: [['bills', 'Mmm... ya puedo volver a dormir. Hasta la próxima.'], ['n', 'El Dios de la Destrucción se marchó tranquilo.']]
    }
  };
  // Fusionar el guion con los capítulos de campaigns.js
  for (const id in DB.Story) { const c = DB.Campaigns[id], s = DB.Story[id]; if (!c) continue; c.intro = s.intro; c.ending = s.ending; c.chapters.forEach((ch, i) => { const l = s.ch[i] || {}; ch.pre = l.pre || []; ch.bossLines = l.boss || []; ch.post = l.post || []; }); }
})();
