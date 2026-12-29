// Música suave del Inicio según la fecha. Las pistas salen de scripts/generar-musica.py
import { eventosActivos, enRango, mmdd } from './calendario.js';
import { acontecimientos, estacionDeHoy, elegirPista, diaLocal } from './astronomia.js';

export const PISTAS = {
  'noche-de-paz':   ['Noche de Paz', 'Franz Gruber, 1818'],
  'jingle-bells':   ['Jingle Bells', 'James Pierpont, 1857'],
  'deck-the-halls': ['Deck the Halls', 'tradicional galés'],
  'we-wish':        ['We Wish You a Merry Christmas', 'tradicional inglés'],
  'auld-lang-syne': ['Auld Lang Syne', 'tradicional escocés'],
  'canon':          ['Canon en re', 'Pachelbel'],
  'minueto':        ['Minueto en sol', 'Petzold / Bach'],
  'gymnopedie':     ['Gymnopédie n.º 1', 'Erik Satie, 1888'],
  'fur-elise':      ['Para Elisa', 'Beethoven'],
  'himno-alegria':  ['Himno a la alegría', 'Beethoven'],
  'cumpleanos':     ['Cumpleaños feliz', 'M. y P. Hill, 1893'],
  'rey-montana':    ['En la gruta del rey de la montaña', 'Grieg, 1875'],
  'pi':             ['Las cifras de π', 'compuesta para el Sitial']
};

const NAVIDAD = ['we-wish', 'jingle-bells', 'deck-the-halls'];
// [desde, hasta, pistas]: gana la primera que coincide, así que lo concreto va arriba
const FECHAS = [
  ['12-31', '01-02', ['auld-lang-syne']],
  ['12-22', '12-22', ['himno-alegria']],
  ['12-24', '12-26', ['noche-de-paz']],
  ['12-15', '12-23', ['jingle-bells', 'deck-the-halls', 'we-wish']],
  ['12-27', '01-06', NAVIDAD],
  ['10-25', '10-31', ['rey-montana']],
  ['03-10', '03-10', ['cumpleanos']],
  ['03-14', '03-14', ['pi']],
  ['02-14', '02-14', ['canon']],
  ['03-08', '03-08', ['minueto']],
  ['05-01', '05-01', ['himno-alegria']],
  ['11-17', '11-17', ['himno-alegria']]
];
const ESTACION = [
  ['03-20', '06-20', ['canon']],
  ['06-21', '09-21', ['minueto']],
  ['09-22', '12-14', ['gymnopedie']],
  ['01-07', '03-19', ['fur-elise']]
];
const CIENCIA = ['microscopio', 'mol', 'finlay', 'quimico'];

export function listaDelDia(fecha) {
  const hoy = mmdd(fecha);
  const toca = ([desde, hasta]) => enRango(hoy, desde, hasta);
  const especial = FECHAS.find(toca);
  if (especial) return especial[2];
  if (eventosActivos(fecha).some(e => CIENCIA.includes(e.deco))) return ['fur-elise'];
  return ESTACION.find(toca)[2];
}

const FLUID = { credito: 'FluidR3 (CC BY 3.0)', licencia: 'https://creativecommons.org/licenses/by/3.0/us/' };
const delRepertorio = id => ({ titulo: PISTAS[id][0], autor: PISTAS[id][1], ...FLUID, archivo: id });

// Una pista con varios archivos (los tres movimientos) se vuelve una lista
const aLista = p => p.habitual ? [delRepertorio(p.habitual)] : p.archivos.map(archivo => ({ ...p, archivo }));

/** La música del día: la de la estación si hoy empieza una; si no, la de siempre. */
export async function programaDelDia(fecha, opciones = {}) {
  const habitual = () => listaDelDia(fecha).map(delRepertorio);
  try {
    const [cfg, eventos] = await Promise.all([
      (opciones.pedir || fetch)(new URL('../../../Data/temporadas/musica.json', import.meta.url)).then(r => r.json()),
      acontecimientos(fecha, opciones)
    ]);
    const estacion = estacionDeHoy(eventos, fecha, cfg.dias);
    if (!estacion) return habitual();
    return aLista(elegirPista(cfg.estaciones[estacion], fecha, cfg.horas, opciones));
  } catch (e) {
    console.warn('Temporadas (música):', e);
    return habitual();
  }
}

const VOLUMEN = 0.5;
const AUDIO = new URL('../../audio/', import.meta.url);

function redLimitada() {
  const c = navigator.connection;
  return !!c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''));
}

export function montarMusica({ inicio, caja, fecha }) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  // Con ?fecha= se mira ese día; si no, el reloj (que puede pasar de medianoche con la página abierta)
  const ensayo = Math.abs(Date.now() - fecha) > 60e3;
  const momento = () => ensayo ? fecha : new Date();
  let dia = diaLocal(momento());
  let lista = listaDelDia(momento()).map(delRepertorio);
  let programa = programaDelDia(momento()).then(l => { lista = l; });
  let pref = null;
  try { pref = localStorage.getItem('temp-musica'); } catch {}
  // Encendida salvo que la hayan apagado o se esté ahorrando datos
  let quiere = pref === '1' || (pref !== '0' && !redLimitada());

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'temp-musica';
  boton.textContent = '♪';
  const credito = document.createElement('small');
  credito.className = 'temp-credito';
  document.body.append(boton);   // flotante: a mano desde cualquier altura del Inicio
  caja.append(credito);

  let ctx = null, ganancia = null, fuente = null, indice = 0, cargando = false;
  const visible = () => inicio.classList.contains('activa') && !document.hidden;

  function rotular() {
    const en = window._lang === 'en';
    const sonando = !!fuente && quiere;
    const texto = sonando ? (en ? 'Music off' : 'Quitar música') : (en ? 'Music on' : 'Poner música');
    boton.title = texto;
    boton.setAttribute('aria-label', texto);
    boton.setAttribute('aria-pressed', String(sonando));
    const p = lista[indice % lista.length];
    credito.textContent = '';
    if (!sonando) return;
    credito.append(`${p.titulo} · ${p.autor} · ${p.credito}`);
    if (p.licencia) {
      credito.append(' · ', Object.assign(document.createElement('a'),
        { href: p.licencia, target: '_blank', rel: 'noopener license', textContent: en ? 'licence' : 'licencia' }));
    }
  }

  async function sonar() {
    if (fuente || cargando || !quiere) return;
    cargando = true;
    try {
      await programa;
      indice %= lista.length;
      const r = await fetch(new URL(lista[indice].archivo + '.mp3', AUDIO));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const sonido = await ctx.decodeAudioData(await r.arrayBuffer());
      if (!quiere) return;
      fuente = ctx.createBufferSource();
      fuente.buffer = sonido;
      fuente.loop = lista.length === 1;
      fuente.onended = () => { fuente = null; indice = (indice + 1) % lista.length; sonar(); };
      fuente.connect(ganancia);
      ganancia.gain.cancelScheduledValues(ctx.currentTime);
      ganancia.gain.setValueAtTime(0, ctx.currentTime);
      ganancia.gain.linearRampToValueAtTime(VOLUMEN, ctx.currentTime + 2.5);
      fuente.start();
    } catch (e) {
      console.warn('Temporadas (música):', e);
    } finally {
      cargando = false;
      rotular();
    }
  }

  // Los navegadores solo dejan sonar después de que la persona toque algo
  function arrancar() {
    if (!quiere || !visible()) return;
    if (!ctx) {
      ctx = new Ctx();
      ganancia = ctx.createGain();
      ganancia.connect(ctx.destination);
    }
    ctx.resume();
    sonar();
  }

  function parar() {
    if (fuente) {
      fuente.onended = null;
      fuente.stop();
      fuente = null;
    }
  }

  const gesto = e => { if (!boton.contains(e.target)) arrancar(); };
  addEventListener('click', gesto, true);
  addEventListener('keydown', gesto, true);

  boton.addEventListener('click', () => {
    quiere = !(fuente && quiere);
    try { localStorage.setItem('temp-musica', quiere ? '1' : '0'); } catch {}
    if (quiere) arrancar(); else parar();
    rotular();
  });

  // Al acabar el día vuelve la música que toque
  async function cambiarDeDia() {
    if (ensayo || diaLocal(new Date()) === dia) return;
    dia = diaLocal(new Date());
    const antes = lista.map(p => p.archivo).join();
    const nueva = await programaDelDia(new Date());
    if (nueva.map(p => p.archivo).join() === antes) return;
    const sonaba = !!fuente;
    parar();
    lista = nueva;
    indice = 0;
    programa = Promise.resolve();
    if (sonaba && visible()) sonar(); else rotular();
  }
  setInterval(cambiarDeDia, 60e3);

  // Fuera del Inicio o con la pestaña oculta, silencio
  const revisar = () => {
    boton.hidden = !inicio.classList.contains('activa');
    if (!ctx) return;
    if (visible() && quiere) arrancar(); else ctx.suspend();
  };
  new MutationObserver(revisar).observe(inicio, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', revisar);
  new MutationObserver(rotular).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  addEventListener('sitial:idioma', rotular);
  rotular();
  revisar();
}
