// Frases por fecha, estación, motivación y entrenadores.
import { mmdd } from './calendario.js';
// Cada frase es [español, inglés]
export const DIAS = {
  '01-01': [['¡Feliz año {anio}!', 'Happy {anio}!'], ['Año nuevo, matraz limpio.', 'New year, clean flask.'], ['Propósito {anio}: etiquetar todos los frascos.', '{anio} resolution: label every bottle.']],
  '01-02': [['¡Feliz comienzo de {anio}!', 'A happy start to {anio}!'], ['Segundo día del año y aún sin derramar nada.', 'Day two and nothing spilled yet.']],
  '01-15': [['¡Feliz Día de la Ciencia Cubana!', 'Happy Cuban Science Day!'], ['Hoy Cuba celebra a quienes preguntan "¿por qué?".', 'Today Cuba celebrates those who ask "why?".'], ['Ciencia cubana: reactivos escasos, ingenio en exceso.', 'Cuban science: scarce reagents, excess ingenuity.']],
  '02-11': [['¡Feliz Día de la Mujer y la Niña en la Ciencia!', 'Happy Day of Women and Girls in Science!'], ['La curiosidad no tiene género.', 'Curiosity has no gender.'], ['Marie Curie ganó dos. ¿Quién va por tres?', 'Marie Curie won two. Who goes for three?']],
  '02-08': [['¡Feliz cumpleaños, Mendeléyev!', 'Happy birthday, Mendeleev!'], ['Deja un hueco para lo que aún no sabes.', 'Leave a gap for what you don\'t know yet.']],
  '02-28': [['¡Feliz cumpleaños, Linus Pauling!', 'Happy birthday, Linus Pauling!'], ['Hoy los enlaces están de fiesta.', 'Chemical bonds are partying today.']],
  '05-12': [['¡Feliz cumpleaños, Dorothy Hodgkin!', 'Happy birthday, Dorothy Hodgkin!'], ['Mira de cerca: hay estructura en todo.', 'Look closely: there is structure in everything.']],
  '07-25': [['¡Feliz cumpleaños, Rosalind Franklin!', 'Happy birthday, Rosalind Franklin!'], ['Una buena foto vale más que mil teorías.', 'One good photo beats a thousand theories.']],
  '08-26': [['¡Feliz cumpleaños, Lavoisier!', 'Happy birthday, Lavoisier!'], ['Nada se pierde. Ni el tiempo que estudias.', 'Nothing is lost. Not even your study time.']],
  '02-14': [['¡Feliz Día del Amor y la Amistad!', 'Happy Valentine\'s Day!'], ['Lo nuestro es un enlace covalente: compartimos.', 'Ours is a covalent bond: we share.'], ['Te quiero con toda mi constante de Avogadro.', 'I love you with all my Avogadro constant.']],
  '03-08': [['¡Feliz Día Internacional de la Mujer!', 'Happy International Women\'s Day!'], ['Gracias a las químicas que abrieron camino.', 'Thank you to the women chemists who led the way.']],
  '03-14': [['¡Feliz Día de Pi!', 'Happy Pi Day!'], ['3,14159... y la tarea sin terminar.', '3.14159... and homework unfinished.'], ['¡Feliz cumpleaños, Einstein!', 'Happy birthday, Einstein!'],
    ['Hoy suena «Pi 3,14», de Buena Fe. Sube el volumen.', 'Today\'s track: “Pi 3,14” by Buena Fe. Turn it up.'],
    ['3,14, y de buena fe.', '3.14, in good faith.']],
  '05-01': [['¡Feliz Día de los Trabajadores!', 'Happy Workers\' Day!'], ['Hoy hasta los catalizadores descansan.', 'Today even catalysts rest.'], ['Energía de activación: cero. Es feriado.', 'Activation energy: zero. It\'s a holiday.']],
  '10-20': [['¡Feliz Día de la Cultura Cubana!', 'Happy Cuban Culture Day!'], ['La química también es cultura.', 'Chemistry is culture too.']],
  '10-23': [['¡Feliz Día del Mol!', 'Happy Mole Day!'], ['6,022 × 10²³ felicidades.', '6.022 × 10²³ cheers.'], ['Hoy se celebra de mol en peor.', 'Today the puns are mole-rific.']],
  '10-31': [['¡Feliz Halloween!', 'Happy Halloween!'], ['¡Boo... ro!', 'Boo... ron!'], ['Lo que da miedo es el examen sin calculadora.', 'Scary is an exam with no calculator.']],
  '11-07': [['¡Feliz cumpleaños, Marie Curie!', 'Happy birthday, Marie Curie!'], ['Un día radiante para estudiar.', 'A radiant day to study.']],
  '11-17': [['¡Feliz Día del Estudiante!', 'Happy Students\' Day!'], ['Estudiante: sistema que convierte café en respuestas.', 'Student: a system that turns coffee into answers.']],
  '12-03': [['¡Feliz Día de la Medicina Latinoamericana!', 'Happy Latin American Medicine Day!'], ['Finlay observó al mosquito. Tú observa el viraje.', 'Finlay watched the mosquito. You watch the endpoint.']],
  '12-22': [['¡Feliz Día del Educador!', 'Happy Teachers\' Day!'], ['Gracias, profe, por la paciencia infinita.', 'Thanks, teacher, for the endless patience.'], ['Un buen profe: el mejor catalizador.', 'A good teacher: the best catalyst.']],
  '12-24': [['¡Feliz Nochebuena!', 'Happy Christmas Eve!'], ['Esta noche el único equilibrio es en la mesa.', 'Tonight the only equilibrium is at the table.']],
  '12-25': [['¡Feliz Navidad!', 'Merry Christmas!'], ['Que Santa te traiga reactivos puros.', 'May Santa bring you pure reagents.'], ['Regalo ideal: material volumétrico clase A.', 'Ideal gift: class A volumetric glassware.']],
  '12-31': [['¡Último día de {anio}!', 'Last day of {anio}!'], ['Cerrando el año con rendimiento del 100 %.', 'Closing the year with a 100% yield.'], ['¡Feliz año nuevo!', 'Happy New Year!']],
  // {anios} = edad del Sitial, creado en 2026
  '03-10': [['¡Feliz cumpleaños, Sitial! Ya son {anios}.', 'Happy birthday, Sitial! {anios} old today.'],
    ['El Sitial está de fiesta: ¡{anios}!', 'The Sitial is celebrating: {anios}!']],
  madres: [['¡Feliz Día de las Madres!', 'Happy Mother\'s Day!'], ['Mamá: la primera en aguantar tus experimentos.', 'Mom: the first to put up with your experiments.']],
  padres: [['¡Feliz Día de los Padres!', 'Happy Father\'s Day!'], ['Papá, gracias por preguntar qué es un mol.', 'Dad, thanks for asking what a mole is.']]
};

// Primeros días de cada estación: frases que no la nombran (la estética ya lo dice)
export const ESTACIONES = {
  '03-20': [['Hoy es buen día para ese problema que dejaste a medias.', 'A good day for that problem you left halfway.'], ['Aviso: este Sitial puede causar ganas de estudiar.', 'Warning: this Sitial may cause an urge to study.'], ['Si no sale, revisa las unidades.', 'If it doesn\'t work, check the units.']],
  '06-21': [['Los gases nobles no comentan. Nosotros sí.', 'Noble gases make no comment. We do.'], ['Tu yo de la IChO te lo agradecerá.', 'Your IChO self will thank you.'], ['Pregunta del día: ¿balanceaste las cargas?', 'Question of the day: did you balance the charges?']],
  '09-22': [['Menos memorizar, más dibujar mecanismos.', 'Less memorizing, more drawing mechanisms.'], ['El rendimiento del 100 % es un mito. Tú inténtalo.', '100% yield is a myth. Try anyway.'], ['¿Un problema antes de cerrar la pestaña?', 'One problem before closing the tab?']],
  '12-21': [['Cifras significativas: ni una más, ni una menos.', 'Significant figures: not one more, not one less.'], ['El mol no muerde. Casi nunca.', 'The mole doesn\'t bite. Hardly ever.'], ['Hoy toca repasar sin excusas.', 'Today we review, no excuses.']]
};

export const MOTIVACION = [
  ['Cada medalla empezó con un primer problema.', 'Every medal began with a first problem.'], ['La IChO se prepara un día cualquiera, como hoy.', 'The IChO is prepared on any ordinary day, like today.'],
  ['Equivocarte hoy es acertar en julio.', 'A mistake today is a right answer in July.'], ['El próximo equipo de Cuba puede incluirte.', 'Cuba\'s next team could include you.'],
  ['Un problema más. Solo uno.', 'One more problem. Just one.'], ['Antes de ser olímpicos, también dudaron.', 'Before being olympians, they had doubts too.'],
  ['La constancia rinde más que el talento en reposo.', 'Consistency beats talent at rest.'], ['Entiende el mecanismo, no lo memorices.', 'Understand the mechanism, don\'t memorize it.'],
  ['Tu bandera viaja contigo al laboratorio.', 'Your flag goes to the lab with you.'], ['Pregunta, calcula, vuelve a intentar.', 'Ask, calculate, try again.'],
  ['El agua gastada en montar este Sitial daba para lavar todos los matraces de la IChO. Alguno seguiría sucio.', 'The water spent building this Sitial could wash every flask at the IChO. One would still be dirty.']
];

const dos = n => String(n).padStart(2, '0');

// n-ésimo domingo de un mes (mes de 1 a 12)
export function domingo(anio, mes, n) {
  const primero = new Date(anio, mes - 1, 1).getDay();
  return `${dos(mes)}-${dos(1 + ((7 - primero) % 7) + (n - 1) * 7)}`;
}

export function claveDelDia(f) {
  const k = mmdd(f), a = f.getFullYear();
  if (k === domingo(a, 5, 2)) return 'madres';
  if (k === domingo(a, 6, 3)) return 'padres';
  return DIAS[k] ? k : null;
}

function inicioDeEstacion(f) {
  return Object.keys(ESTACIONES).find(k => {
    const [m, d] = k.split('-').map(Number);
    const dias = Math.round((new Date(f.getFullYear(), f.getMonth(), f.getDate()) - new Date(f.getFullYear(), m - 1, d)) / 864e5);
    return dias >= 0 && dias < 7;
  });
}

function sinRepetir(lista, anterior, azar) {
  const opciones = lista.length > 1 ? lista.filter(x => x[0] !== anterior) : lista;
  return opciones[Math.floor(azar() * opciones.length)];
}

export const NACIMIENTO = 2026;
export function edad(anio) {
  const n = Math.max(1, anio - NACIMIENTO);
  return { n, es: n === 1 ? '1 año' : `${n} años`, en: n === 1 ? '1 year' : `${n} years` };
}

// Prioridad: fecha señalada, estación, entrenador, motivación. "estado" se guarda entre visitas.
export function elegir({ fecha, estado, frases = [], libre = true, sesionNueva = true, azar = Math.random }) {
  const anio = fecha.getFullYear();
  if (estado.anio !== anio) Object.assign(estado, { anio, entrenador: 0, estacion: {} });
  const usar = (tipo, lista) => {
    const [es, en] = sinRepetir(lista, estado.ultimo, azar);
    estado.ultimo = es;
    const rellenar = (t, lang) => t.replaceAll('{anio}', anio).replaceAll('{anios}', edad(anio)[lang]);
    return { tipo, es: rellenar(es, 'es'), en: rellenar(en, 'en') };
  };
  const dia = claveDelDia(fecha);
  if (dia) return usar('dia', DIAS[dia]); // todo el día, en cada visita
  const est = inicioDeEstacion(fecha);
  if (est && (estado.estacion[est] || 0) < 4) {
    estado.estacion[est] = (estado.estacion[est] || 0) + 1;
    return usar('estacion', ESTACIONES[est]);
  }
  if (!libre || !sesionNueva) return null;
  const r = azar();
  // Entrenadores: 3 % de las sesiones y nunca más de 3 veces al año. La cita va tal cual, sin traducir.
  if (r < 0.03 && frases.length && estado.entrenador < 3) {
    estado.entrenador++;
    const f = frases[Math.floor(azar() * frases.length)];
    const texto = `“${f.frase}”`;
    return { tipo: 'entrenador', es: texto, en: texto, autor: f.autor };
  }
  if (r >= 0.03 && r < 0.18) return usar('motivacion', MOTIVACION);
  return null;
}

// Elige la frase de esta visita (o null) y recuerda cuántas veces ha salido cada tipo.
export async function prepararFrase({ fecha, libre }) {
  const leer = (almacen, k) => { try { return window[almacen].getItem(k); } catch { return null; } };
  const guardar = (almacen, k, v) => { try { window[almacen].setItem(k, v); } catch {} };
  let estado = {};
  try { estado = JSON.parse(leer('localStorage', 'temp-msj')) || {}; } catch {}
  let frases = [];
  try {
    const r = await fetch(new URL('../../../Data/temporadas/frases.json', import.meta.url));
    if (r.ok) frases = (await r.json()).filter(f => f?.frase && f?.autor);
  } catch {}
  const m = elegir({ fecha, estado, frases, libre, sesionNueva: !leer('sessionStorage', 'temp-visto') });
  guardar('sessionStorage', 'temp-visto', '1');
  guardar('localStorage', 'temp-msj', JSON.stringify(estado));
  return m;
}
