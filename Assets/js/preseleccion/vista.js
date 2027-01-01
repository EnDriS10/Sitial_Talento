// Página pública de la Preselección Nacional: años → ranking, archivos e información.
import { api, demo, esc, tx, idioma, urlPdf } from './datos.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const anioDeRuta = () => Number((/\/Preseleccion\/(\d{4})/i.exec(location.pathname) || [])[1]) || null;
let estado = null, pedido = anioDeRuta(), pestana = 'ranking', tabla = null, turno = 0;

const fecha = (f) => (f ? new Date(f + 'T12:00:00').toLocaleDateString(tx('es-ES', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const num = (n) => (n === null || n === undefined ? '—' : Number(n).toLocaleString(tx('es-ES', 'en-GB'), { maximumFractionDigits: 2 }));
const vacio = (t) => `<p class="pr-vacio">${t}</p>`;
const medalla = (p) => ['🥇', '🥈', '🥉'][p - 1] || p;

// ── Ranking ──
function tablaRanking(d, general) {
  const s = general ? null : d.selectivas.find((x) => x.id === tabla);
  const filas = general ? d.general : s.filas;
  if (!filas.length) {
    const faltan = d.minimo - d.selectivas.length;
    return vacio(general && faltan > 0
      ? tx(`El resultado general saldrá cuando se publiquen ${d.minimo} selectivas (faltan ${faltan}).`, `The overall result appears once ${d.minimo} exams are published (${faltan} to go).`)
      : tx('Todavía no hay notas.', 'No marks yet.'));
  }
  const extra = general ? d.selectivas.map((x) => esc(x.nombre)) : s.preguntas.map((q, i) => `P${i + 1}<small>/${num(q.max)}</small>`);
  return `<div class="pr-tabla"><table><thead><tr><th>#</th><th>${tx('Estudiante', 'Student')}</th><th>${general ? tx('Promedio', 'Average') : tx('Nota', 'Score')}<small>/100</small></th>${general ? '' : '<th>Total</th>'}${extra.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${
    filas.map((f) => `<tr class="${f.posicion <= 3 ? 'pr-podio' : ''}"><td>${medalla(f.posicion)}</td><td><b>${esc(f.nombre)}</b><small>${esc(f.provincia)}</small></td><td class="pr-nota-final">${num(f.porciento)}</td>${general ? '' : `<td>${num(f.total)}/${num(f.max)}</td>`}${(general ? f.notas : f.puntos).map((n) => `<td>${num(n)}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div>`;
}
function ranking(d) {
  if (!d.selectivas.length) return vacio(tx('Todavía no se ha publicado ningún ranking.', 'No ranking has been published yet.'));
  if (tabla !== 'general' && !d.selectivas.some((s) => s.id === tabla)) tabla = d.general.length ? 'general' : d.selectivas[d.selectivas.length - 1].id;
  const chip = (id, t) => `<button type="button" class="pr-chip${tabla === id ? ' activo' : ''}" data-tabla="${esc(id)}">${t}</button>`;
  const s = d.selectivas.find((x) => x.id === tabla);
  return `<div class="pr-chips">${chip('general', '🏆 ' + tx('Resultado general', 'Overall result'))}${d.selectivas.map((x) => chip(x.id, esc(x.nombre))).join('')}</div>
    <div class="pr-card">${s && s.fecha ? `<p class="pr-suave">${fecha(s.fecha)}</p>` : ''}${tablaRanking(d, tabla === 'general')}</div>
    <p class="pr-suave">${tabla === 'general'
      ? tx('Media de las selectivas publicadas; la que falte cuenta 0.', 'Average of all published exams; a missed one counts as 0.')
      : tx('Nota sobre 100 a partir de los puntos de cada pregunta.', 'Score out of 100 from the points of each question.')}</p>`;
}

// ── Exámenes y materiales ──
function archivos(d, anio) {
  if (!d.materiales.length) return vacio(tx('Todavía no hay archivos.', 'No files yet.'));
  const GRUPOS = [['selectiva', '📝', tx('Exámenes (selectivas)', 'Selection exams')], ['libro', '📚', tx('Libros', 'Books')], ['folleto', '📒', tx('Folletos', 'Booklets')], ['material', '📎', tx('Otros materiales', 'Other material')]];
  return GRUPOS.map(([tipo, icono, titulo]) => {
    const items = d.materiales.filter((m) => m.tipo === tipo);
    return items.length ? `<h3 class="subtitulo-seccion">${icono} ${titulo}</h3>` + items.map((m) =>
      `<div class="pr-card"><div class="pr-fila"><b>${esc(m.titulo)}</b><span class="pr-botones"><button type="button" class="pr-btn" data-ver="${esc(m.url || urlPdf(anio, m.id))}">${tx('Ver aquí', 'View here')}</button><a class="pr-btn" href="${esc(m.url || urlPdf(anio, m.id, { descargar: 1 }))}" download>${tx('Descargar', 'Download')}${m.bytes ? ' · ' + num(m.bytes / 1048576) + ' MB' : ''}</a></span></div><div class="pr-visor" hidden></div></div>`).join('') : '';
  }).join('');
}

// ── Información ──
function informacion(d, anio) {
  const en = idioma() === 'en', partes = [];
  const titulo = (i, t) => `<h3 class="subtitulo-seccion">${i} ${t}</h3>`;
  if (d.avisos.length) partes.push(titulo('📣', tx('Orientaciones', 'Guidelines')) + [...d.avisos].sort((a, b) => b.fecha.localeCompare(a.fecha)).map((a) => `<article class="pr-card"><p class="pr-suave">${fecha(a.fecha)}</p><p class="pr-texto">${esc((en && a.texto_en) || a.texto_es)}</p></article>`).join(''));
  if (d.calendario.length) partes.push(titulo('🗓️', tx('Calendario', 'Calendar')) + '<div class="pr-card">' + [...d.calendario].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((c) => `<div class="pr-fila"><b>${esc(c.actividad)}</b><span class="pr-suave">${fecha(c.fecha)}</span></div>`).join('') + `<div class="pr-botones"><button type="button" class="pr-btn" data-calendario>📅 ${tx('Añadir a mi calendario', 'Add to my calendar')}</button></div></div>`);
  if (d.profesores.length) partes.push(titulo('👩‍🏫', tx('Profesores', 'Teachers') + ' ' + anio) + '<div class="pr-grid">' + d.profesores.map((p) => `<div class="pr-card pr-profe">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="pr-avatar">👤</span>'}<b>${esc(p.nombre)}</b><span class="pr-suave">${esc(p.tema)}</span></div>`).join('') + '</div>');
  if (d.acuerdo) partes.push(titulo('🤝', tx('Acuerdo de profesores', 'Teachers’ agreement')) + `<div class="pr-card"><p class="pr-texto">${esc(d.acuerdo.texto)}</p><p class="pr-suave">${esc(d.acuerdo.firmantes)} ${fecha(d.acuerdo.fecha)}</p></div>`);
  return partes.join('') || vacio(tx('Todavía no hay información.', 'Nothing here yet.'));
}

// Un año completo (también lo usa la vista previa del moderador)
export function pintarAnio(cont, d, anio) {
  const PESTANAS = [['ranking', '🏆 Ranking'], ['archivos', '📚 ' + tx('Exámenes y materiales', 'Exams and material')], ['info', 'ℹ️ ' + tx('Información', 'Information')]];
  cont.innerHTML = `<div class="pr-tabs">${PESTANAS.map(([id, t]) => `<button type="button" data-ir="${id}" class="${id === pestana ? 'activa' : ''}">${t}</button>`).join('')}</div>` +
    (pestana === 'ranking' ? ranking(d) : pestana === 'archivos' ? archivos(d, anio) : informacion(d, anio));
  cont.onclick = (e) => {
    const b = e.target.closest('[data-ir],[data-tabla],[data-ver],[data-calendario]');
    if (!b) return;
    if (b.hasAttribute('data-calendario')) return window.SitialCalendario.descargar('Preseleccion_' + anio, d.calendario.map((c) => ({ titulo: 'Preselección: ' + c.actividad, desde: c.fecha })));
    if (b.dataset.ir) { pestana = b.dataset.ir; return pintarAnio(cont, d, anio); }
    if (b.dataset.tabla) { tabla = b.dataset.tabla; return pintarAnio(cont, d, anio); }
    const area = b.closest('.pr-card').querySelector('.pr-visor');
    area.hidden = !area.hidden;
    b.textContent = area.hidden ? tx('Ver aquí', 'View here') : tx('Cerrar', 'Close');
    if (area.hidden) { area.textContent = ''; return; }
    const abrir = () => window.SitialPDF.pintar(area, { url: b.dataset.ver }).catch(() => window.SitialPDF.aviso(area, abrir));
    abrir();
  };
}

function cabecera() {
  $('pr-titulo').textContent = tx('Preselección Nacional', 'National Pre-selection');
  $('pr-sub').textContent = tx('Selectivas, ranking, exámenes y materiales', 'Selection exams, ranking and material');
  $('pr-mod').textContent = '🔐 ' + tx('Moderadores', 'Moderators');
  $('pr-demo').hidden = !DEMO;
  $('pr-demo').textContent = tx('⚠️ Ejemplo: todos los nombres, fechas y notas son inventados.', '⚠️ Sample: all names, dates and marks are made up.');
}

function pintar() {
  cabecera();
  if (!estado) return;
  const cont = $('pr-contenido');
  // El 2027 se ofrece siempre, aunque el moderador aún no lo haya creado
  const anios = (estado.anios.length ? [...estado.anios] : [2027]).sort((a, b) => b - a);
  $('pr-anios').innerHTML = anios.map((a) => `<button type="button" class="pr-anio${a === pedido ? ' activo' : ''}" data-anio="${a}">${a}</button>`).join('');
  $('pr-anios').hidden = !pedido;
  if (!pedido) {
    cont.onclick = null;
    cont.innerHTML = `<p class="pr-suave">${tx('Elige un año', 'Choose a year')}</p><input type="search" id="pr-buscar-anio" class="anio-buscar" inputmode="numeric" maxlength="4" placeholder="🔎 ${tx('Buscar año…', 'Search year…')}" aria-label="${tx('Buscar año', 'Search year')}"><div class="pr-grid pr-grid-anios">${anios.map((a) => `<button type="button" class="pr-card pr-tarjeta-anio" data-anio="${a}"><b>${a}</b><span>${tx('Preselección Nacional', 'National Pre-selection')}</span><em>${tx('Ver', 'Open')} →</em></button>`).join('')}</div>`;
    $('pr-buscar-anio').oninput = (e) => cont.querySelectorAll('.pr-tarjeta-anio').forEach((c) => { c.hidden = !c.dataset.anio.includes(e.target.value.trim()); });
  } else if (estado.anio === pedido && estado.datos) pintarAnio(cont, estado.datos, pedido);
  else { cont.onclick = null; cont.innerHTML = vacio(tx(`La preselección ${pedido} se publicará aquí.`, `The ${pedido} pre-selection will be published here.`)); }
}

export async function cargar() {
  cabecera();
  const mio = ++turno;
  if (DEMO) { estado = { anios: [2027], anio: 2027, datos: demo() }; pedido = 2027; return pintar(); }
  $('pr-contenido').innerHTML = vacio('⏳ ' + tx('Cargando…', 'Loading…'));
  try {
    const r = await api('publico', { params: pedido ? { anio: pedido } : {} });
    if (mio !== turno) return;
    estado = r;
    pintar();
  } catch (e) {
    if (mio !== turno) return;
    $('pr-contenido').innerHTML = `<div class="pr-vacio"><p>📡 ${esc(e.message)}</p><button type="button" class="pr-btn" id="pr-otra">${tx('Reintentar', 'Try again')}</button></div>`;
    $('pr-otra').onclick = cargar;
  }
}

function irAnio(a) {
  pedido = a; tabla = null; pestana = 'ranking';
  history.pushState(null, '', 'Preseleccion/' + a);
  cargar();
}
document.getElementById('pr-publico').addEventListener('click', (e) => {
  const b = e.target.closest('[data-anio]');
  if (b) irAnio(Number(b.dataset.anio));
});
window.addEventListener('popstate', () => { pedido = anioDeRuta(); cargar(); });
window.addEventListener('sitial:idioma', pintar);

async function moderar() {
  const boton = $('pr-mod');
  boton.disabled = true;
  try {
    const { abrirModeracion } = await import('./moderador.js');
    await abrirModeracion({ anio: pedido, alCerrar: () => { $('pr-publico').hidden = false; cargar(); } });
  } catch (e) {
    alert('No se pudo abrir el acceso. Recarga la página e inténtalo de nuevo. (' + e.message + ')');
  } finally {
    boton.disabled = false;
  }
}
$('pr-mod').addEventListener('click', moderar);

cargar();
if (params.has('moderador')) moderar();      // el enlace que llega por correo
