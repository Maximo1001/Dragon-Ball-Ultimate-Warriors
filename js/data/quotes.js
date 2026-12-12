/* Frases de presentación del 1 VS 1 (bocadillos de manga antes del primer asalto) y de victoria.
   DB.QUOTES[id] = frases genéricas · DB.RIVALRY['a>b'] = lo que dice a cuando se enfrenta a b (tiene prioridad).
   Son frases propias, en el tono de cada personaje (no transcripciones del anime). */
DB.QUOTES = {
  goku: ['¡Hola! ¡Seguro que eres muy fuerte, qué ganas tengo!', '¡Vamos a pelear con todas nuestras fuerzas!', '¡Esto se pone interesante!'],
  vegeta: ['Soy el príncipe de los Saiyans. Arrodíllate.', 'No me hagas perder el tiempo, insecto.', 'Prepárate para conocer el verdadero poder.'],
  gohan: ['Ya no voy a contenerme.', 'Esta vez protegeré a todos.'],
  gohan2: ['No te perdonaré lo que has hecho.', 'Mi ira no tiene límites.'],
  gohanf: ['Entrené en el futuro para este momento.', 'No dejaré que nadie más sufra.'],
  piccolo: ['Concéntrate o acabarás en el suelo.', 'Un guerrero no habla: pelea.'],
  krillin: ['¡Yo también soy un guerrero Z!', 'Vale... respira, Krillin. ¡Tú puedes!'],
  tien: ['Mis tres ojos lo ven todo.', 'La técnica supera a la fuerza bruta.'],
  trunks: ['He vuelto del futuro para detenerte.', 'Mi espada no fallará.'],
  bardock: ['Por mi raza y por mi hijo, ¡pelearé!', 'El destino se cambia a puñetazos.'],
  raditz: ['¿Tú? No eres más que basura.', 'Los Saiyans no conocen la piedad.'],
  nappa: ['¡Ja! ¡Te voy a aplastar como a un insecto!', '¿Puedo matarlo ya, Vegeta?'],
  turles: ['El fruto del árbol sagrado me hace invencible.', 'Este planeta será mi banquete.'],
  freezer: ['Te concedo el honor de morir a mis manos.', 'Qué criatura tan insignificante.'],
  bfreezer: ['He entrenado. Por fin. Tiembla.', 'El universo entero se inclinará ante mí.'],
  cell: ['Soy el guerrero perfecto.', 'Muéstrame todo tu poder antes de desaparecer.'],
  a16: ['Programa de combate: activado.', 'Protegeré la naturaleza de este planeta.'],
  a17: ['Esto será un buen entretenimiento.', 'Cuido de una isla. No me hagas perder el tiempo.'],
  a18: ['Acabemos rápido, tengo cosas que hacer.', 'No me subestimes por ser bonita.'],
  kidbuu: ['¡Buuuu! ¡Jejeje!', '¡Romper! ¡Romper todo!'],
  superbuu: ['Te convertiré en chocolate.', 'Soy el ser más poderoso del universo.'],
  broly: ['Kakarotto...', '¡Lo destruiré todo!'],
  brolys: ['...¿Pelear? Sí. Pelear.', 'No quiero hacer daño... pero no puedo pararme.'],
  bills: ['Si me aburres, destruiré tu planeta.', '¿Tienes algo rico para comer? Primero, peleemos.'],
  gokublack: ['Contempla la belleza de un dios.', 'Los mortales sois un error.'],
  zamasu: ['La justicia divina es absoluta.', 'Los humanos solo traen pecado.'],
  hit: ['El tiempo es mío.', 'El encargo se ha aceptado.'],
  jiren: ['La fuerza lo es todo.', 'Demuéstrame que la confianza vale algo.'],
  kefla: ['¡Ja! ¿Me vas a durar algo?', 'Somos dos veces más fuertes que tú.'],
  moro: ['Tu energía será mi alimento.', 'Devoraré tu planeta.'],
  gogeta: ['Soy Gogeta. Esto acabará pronto.', 'Ni Goku ni Vegeta: tu final.'],
  gogeta4: ['El poder de dos Saiyans de leyenda.', 'Vas a ver el verdadero Super Saiyan 4.'],
  vegito: ['Llámame Vegetto. Recuérdalo.', 'No hace falta que te esfuerces.'],
  janemba: ['¡Ja-nem-ba!', '...'],
  baby: ['La venganza de los Tsufur empieza contigo.', 'Tu cuerpo será mío.'],
  ginyu: ['¡Las Fuerzas Especiales Ginyu! ¡Pose!', 'Tu cuerpo me queda perfecto.'],
  saibaman: ['¡Kiiii!'],
};
DB.RIVALRY = {
  'goku>vegeta': '¡Vegeta! ¡Esta vez tampoco pienso perder!', 'vegeta>goku': '¡Kakarotto! ¡Hoy por fin te superaré!',
  'goku>freezer': '¡Freezer! ¡No te perdonaré nunca!', 'freezer>goku': 'El mono Saiyan otra vez... qué pesadez.',
  'goku>cell': 'Tienes técnicas de todos nosotros... ¡a ver qué tal!', 'cell>goku': 'Goku... por fin un rival digno de la perfección.',
  'gohan>cell': 'Cell... has ido demasiado lejos.', 'gohan2>cell': 'Cell... has ido demasiado lejos.', 'cell>gohan2': 'Esa ira... ¡muéstramela entera!', 'cell>gohan': 'Muéstrame ese poder oculto, chico.',
  'goku>jiren': '¡Jiren! ¡Quiero ver tu límite!', 'jiren>goku': 'Tu voluntad no te salvará.',
  'vegeta>freezer': 'Esta vez soy yo quien acaba contigo, Freezer.', 'freezer>vegeta': 'Vegeta, mi viejo soldado... arrodíllate.',
  'goku>gokublack': 'Usas mi cara para hacer daño... ¡no lo permitiré!', 'gokublack>goku': 'Son Goku... tu cuerpo es mío ahora.',
  'trunks>gokublack': '¡Black! ¡Pagarás por mi futuro!', 'gokublack>trunks': 'Otra vez tú, mortal insistente.',
  'goku>broly': 'Broly... ¡vamos, desahógate conmigo!', 'broly>goku': '¡KAKAROTTOOO!', 'brolys>goku': 'Goku... pelea. ¡Pelea!',
  'goku>bills': '¡Señor Bills! ¡Juguemos en serio!', 'bills>goku': 'Veamos si sigues entretenido, Goku.',
  'piccolo>goku': 'Algún día te derrotaré, Goku.', 'goku>piccolo': '¡Piccolo! ¡Como en los viejos tiempos!',
  'vegeta>cell': 'Te dejé nacer perfecto. Error tuyo.', 'krillin>freezer': '¡Esta vez no me pillarás desprevenido!',
  'freezer>krillin': 'Ah, el calvito... ¿quieres volver a explotar?', 'hit>goku': 'Tu tiempo se acabó.', 'goku>hit': '¡Esta vez veré tu salto en el tiempo!',
  'raditz>goku': 'Kakarotto, hermano... únete a mí o muere.', 'goku>raditz': '¡Yo no soy Kakarotto! ¡Soy Goku!',
  'vegeta>jiren': 'Ni tu orgullo vale lo que el mío.', 'gohanf>cell': 'Esta vez no habrá Juegos de Cell.',
};
/** Frase de presentación de a contra b. */
DB.quoteFor = function (a, b) {
  const r = DB.RIVALRY[a + '>' + b]; if (r) return r;
  const L = DB.QUOTES[a]; if (!L || !L.length) return '¡Prepárate!'; return L[Math.floor(Math.random() * L.length)];
};
/** Frases de VICTORIA (bocadillo del ganador tras el K.O.). DB.WIN_RIVALRY['a>b'] = lo que dice a al ganar a b (tiene prioridad). */
DB.WIN_QUOTES = {
  goku: ['¡Uf, qué buena pelea! ¡Repetimos cuando quieras!', '¡Has mejorado mucho! Pero yo también.'], vegeta: ['Así es como pelea el príncipe de los Saiyans.', 'Patético. Vuelve cuando seas un rival de verdad.'],
  gokublack: ['La belleza de un dios es inalcanzable.', 'Un mortal más purificado.'], gohan: ['Lo siento... pero no podía perder.', 'Esto es lo que pasa cuando dejo de contenerme.'],
  gohan2: ['Se acabó. No volverás a hacer daño a nadie.', 'Mi padre confió en mí. No podía fallarle.'], gohanf: ['Por todos los que ya no están.', 'El futuro aún tiene esperanza.'],
  piccolo: ['Tienes mucho que entrenar.', 'Hmph. Ni me he quitado la capa.'], krillin: ['¡¿He ganado?! ¡He ganado!', '¡Ja! ¡El terrícola más fuerte, señores!'],
  bardock: ['El destino se cambia a puñetazos.', 'Esto por todos los Saiyans.'], broly: ['¡¡KAKAROTTOOO!!', 'Más... ¡quiero pelear más!'], brolys: ['...¿Ya está? Gracias por pelear.', 'Fuerte... eras fuerte.'],
  vegito: ['Te dije que no hacía falta que me esforzara.', 'Ni me he despeinado.'], gogeta: ['Diez segundos me sobraban.', 'Ni Goku ni Vegeta: tu final.'], gogeta4: ['Este es el poder de dos Saiyans de leyenda.', 'Ni el dragón de las sombras podría conmigo.'],
  kefla: ['¡Ja! ¡Te dije que éramos el doble de fuertes!', '¡Somos invencibles!'], hit: ['Encargo cumplido.', 'Tu tiempo se ha detenido.'], moro: ['Tu energía estaba deliciosa.', 'Un aperitivo antes de comerme el planeta.'],
  superbuu: ['¡Al final no te he convertido en chocolate! Qué generoso.', 'Nadie es más fuerte que Buu.'], kidbuu: ['¡Jijiji! ¡Buuu!', '¡Romper! ¡Otra vez!'], bills: ['Ha estado bien. Ahora, ¿qué hay de comer?', 'No destruiré tu planeta... hoy.'],
  cell: ['Perfecto. Como era de esperar.', 'Ni todas vuestras técnicas juntas bastan.'], a16: ['Objetivo neutralizado.', 'La naturaleza de este planeta está a salvo.'], a17: ['Me he entretenido. Algo.', 'Vuelvo a mi isla.'], a18: ['Rápido y sin despeinarme.', 'No vuelvas a subestimarme.'],
  jiren: ['La fuerza lo es todo.', 'Tu voluntad no ha bastado.'], freezer: ['Ho, ho, ho... sabía que acabaría así.', 'Arrodíllate ante el emperador del universo.'], trunks: ['Mi espada no falla.', 'He vuelto del futuro para esto.'],
  janemba: ['¡Ja-nem-ba! ¡Ja-nem-ba!', '...'], zamasu: ['La justicia divina es absoluta.', 'Un pecado menos en el universo.'], nappa: ['¡Ja! ¡Aplastado como un insecto!', '¿Lo has visto, Vegeta?'],
  ginyu: ['¡Victoria de las Fuerzas Especiales! ¡Pose!', 'Tu cuerpo me quedaría estupendo, ¿sabes?'], tien: ['La técnica vence a la fuerza bruta.', 'Chaozu, ¿lo has visto?'], baby: ['La venganza de los Tsufur sigue.', 'Tu cuerpo también será mío.']
};
DB.WIN_RIVALRY = {
  'goku>vegeta': '¡Otra vez yo, Vegeta! ¡Pero por poco!', 'vegeta>goku': '¡Por fin, Kakarotto! ¡Soy el número uno!', 'goku>freezer': 'Vete, Freezer. No vuelvas jamás.', 'freezer>goku': 'El mono Saiyan, por fin en su sitio.',
  'gohan2>cell': 'Se acabó, Cell.', 'cell>gohan2': 'Qué decepción, chico.', 'goku>broly': '¡Menos mal! Qué susto me ha dado...', 'broly>goku': '¡Kakarotto... es mío!', 'vegeta>freezer': 'Esto por nuestro planeta, Freezer.',
  'trunks>gokublack': 'Por todos los que perdí.', 'gokublack>trunks': 'Tu futuro sigue sin existir, mortal.', 'goku>jiren': '¡Lo siento, Jiren! ¡Eres increíble!', 'jiren>goku': 'Quizá la confianza sirva de algo... pero hoy no.',
  'krillin>freezer': '¡¿He ganado a Freezer?! ¡Que alguien lo grabe!', 'freezer>krillin': 'Calvito, otra vez por los aires.', 'piccolo>goku': 'Hoy te he ganado, Goku. Recuérdalo.', 'goku>raditz': 'Lo siento, hermano.',
};
DB.winQuoteFor = function (a, b) { const r = DB.WIN_RIVALRY[a + '>' + b]; if (r) return r; const L = DB.WIN_QUOTES[a]; return L && L.length ? L[Math.floor(Math.random() * L.length)] : '¡Victoria!'; };
