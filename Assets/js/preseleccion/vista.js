// Página pública de la Preselección Nacional
import { api, demo, esc, tx, idioma, urlPdf } from './datos.js';

const $ = (id) => document.getElementById(id);
const DEMO = new URLSearchParams(location.search).has('demo');
let estado = null;          // última respuesta del servidor
let pedido = (/\/Preseleccion\/(\d{4})/i.exec(location.pathname) || [])[1] || '';

const fecha = (f) => (f ? new Date(f + 'T12:00:00').toLocaleDateString(tx('es-ES', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const enCuba = (s) => (s ? fecha(s.slice(0, 10)) + ' · ' + s.slice(11) + tx(' (hora de Cuba)', ' (Cuba time)') : '');
const seccion = (id, icono, titulo, cuerpo) => `<section class="pr-sec" id="pr-${id}"><h3 class="subtitulo-seccion">${icono} ${esc(titulo)}</h3>${cuerpo}</section>`;
const quien = (p) => (p.nombre ? `${esc(p.nombre)} <small>${esc(p.codigo)}</small>` : esc(p.codigo));

// Dibuja un año (lo usa también la vista previa del panel de moderación)
export function pintarAnio(cont, datos, { anio, borrador = false } = {}) {
  const en = idioma() === 'en';
  const nombreEtapa = new Map(datos.etapas.map((e) => [e.id, (en && e.nombre_en) || e.nombre_es]));
  const ESTADOS = { pendiente: tx('Pendiente', 'Upcoming'), en_curso: tx('En curso', 'In progress'), terminada: tx('Terminada', 'Finished') };
  const partes = [];

  if (datos.avisos.length) partes.push(seccion('avisos', '📣', tx('Orientaciones', 'Guidelines'),
    [...datos.avisos].sort((a, b) => b.fecha.localeCompare(a.fecha)).map((a) =>
      `<article class="pr-card"><time>${fecha(a.fecha)}</time><p class="pr-texto">${esc((en && a.texto_en) || a.texto_es)}</p></article>`).join('')));

  if (datos.etapas.length) partes.push(seccion('calendario', '🗓️', tx('Calendario', 'Calendar'),
    datos.etapas.map((e) => `<div class="pr-card pr-fila"><div><b>${esc(nombreEtapa.get(e.id))}</b><br><span>${fecha(e.fecha)}${e.hora ? ' · ' + esc(e.hora) + tx(' (hora de Cuba)', ' (Cuba time)') : ''}</span></div><span class="pr-estado pr-${esc(e.estado)}">${ESTADOS[e.estado] || ''}</span></div>`).join('')));

  if (datos.documentos.length) partes.push(seccion('documentos', '📄', tx('Materiales y exámenes', 'Materials and exams'),
    datos.documentos.map((d) => {
      // En la vista previa el moderador puede abrirlos todos
      const abierto = borrador || d.disponible;
      const url = d.url || urlPdf(anio, d.id, borrador ? { borrador: 1 } : {});
      const bajar = d.url || urlPdf(anio, d.id, { descargar: 1, ...(borrador ? { borrador: 1 } : {}) });
      return `<div class="pr-card"><div class="pr-fila"><div><b>${d.tipo === 'examen' ? '📝' : '📘'} ${esc(d.titulo)}</b><br><span>${esc(nombreEtapa.get(d.etapa) || '')}${!d.disponible && d.publicar ? ' · ' + tx('Se publica el ', 'Opens ') + enCuba(d.publicar) : ''}</span></div>` +
        (abierto ? `<span class="pr-botones"><button type="button" class="pr-btn" data-ver="${esc(url)}">${tx('Ver aquí', 'View here')}</button><a class="pr-btn" href="${esc(bajar)}" download>${tx('Descargar', 'Download')}</a></span>` : `<span class="pr-estado">🔒</span>`) +
        `</div><div class="pr-visor" hidden></div></div>`;
    }).join('')));

  if (datos.profesores.length) partes.push(seccion('profesores', '👩‍🏫', tx('Profesores', 'Teachers') + (anio ? ' ' + anio : ''),
    '<div class="pr-grid">' + datos.profesores.map((p) => `<div class="pr-card pr-profe">${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '<span class="pr-avatar">👤</span>'}<b>${esc(p.nombre)}</b><span>${esc(p.tema)}</span></div>`).join('') + '</div>'));

  if (datos.participantes.length) partes.push(seccion('participantes', '🧑‍🔬', tx('Participantes', 'Participants'),
    datos.participantes.map((g) => `<div class="pr-card"><b>${esc(nombreEtapa.get(g.etapa))}</b> · ${g.personas.length}<ul class="pr-chips">${g.personas.map((p) => `<li>${quien(p)}</li>`).join('')}</ul></div>`).join('')));

  if (datos.resultados.length) partes.push(seccion('resultados', '📊', tx('Resultados', 'Results'),
    datos.resultados.map((r) => `<div class="pr-card"><b>${esc(nombreEtapa.get(r.etapa))}</b><div class="pr-tabla"><table><thead><tr><th>${tx('Pos.', 'Rank')}</th><th>${tx('Estudiante', 'Student')}</th><th>${tx('Promedio', 'Average')}</th>${r.evaluaciones.map((e) => `<th>${esc(e.nombre)}<small>/${e.nota_maxima} · ${tx('peso', 'weight')} ${e.peso}</small></th>`).join('')}</tr></thead><tbody>${
      r.filas.map((f) => `<tr><td>${f.posicion ?? '—'}${f.provisional && f.posicion ? '*' : ''}</td><td>${quien(f)}</td><td><b>${f.promedio === null ? '—' : f.promedio.toFixed(2)}</b></td>${r.evaluaciones.map((e) => `<td>${f.notas[e.id] === 'NP' ? 'NP' : f.notas[e.id] === 'PEND' ? '…' : esc(f.notas[e.id])}</td>`).join('')}</tr>`).join('')
    }</tbody></table></div><p class="pr-nota">${tx('Promedio sobre 100. NP: no se presentó (cuenta 0). …: pendiente de calificar (no cuenta). *: posición provisional.', 'Average out of 100. NP: absent (counts as 0). …: not graded yet (not counted). *: provisional rank.')}</p></div>`).join('')));

  if (datos.acuerdo) partes.push(seccion('acuerdo', '🤝', tx('Acuerdo de profesores', 'Teachers’ agreement'),
    `<div class="pr-card"><p class="pr-texto">${esc(datos.acuerdo.texto)}</p><p class="pr-nota">${esc(datos.acuerdo.firmantes)}${datos.acuerdo.fecha ? ' · ' + fecha(datos.acuerdo.fecha) : ''}</p></div>`));

  cont.innerHTML = partes.join('') || `<p class="pr-vacio">${tx('Aún no hay nada publicado para este año.', 'Nothing has been published for this year yet.')}</p>`;
  cont.querySelectorAll('[data-ver]').forEach((b) => b.addEventListener('click', () => {
    const area = b.closest('.pr-card').querySelector('.pr-visor');
    area.hidden = !area.hidden;
    b.textContent = area.hidden ? tx('Ver aquí', 'View here') : tx('Cerrar', 'Close');
    if (area.hidden) { area.textContent = ''; return; }
    const abrir = () => window.SitialPDF.pintar(area, { url: b.dataset.ver }).catch(() => window.SitialPDF.aviso(area, abrir));
    abrir();
  }));
}

function cabecera() {
  $('pr-titulo').textContent = '🎯 ' + tx('Preselección Nacional', 'National Pre-selection');
  $('pr-sub').textContent = tx('Orientaciones, materiales, exámenes y resultados', 'Guidelines, materials, exams and results');
  $('pr-mod').textContent = '🔑 ' + tx('Moderador', 'Moderator');
  $('pr-demo').hidden = !DEMO;
  $('pr-demo').textContent = tx('⚠️ Ejemplo: todos los nombres, fechas y notas son inventados.', '⚠️ Sample: all names, dates and marks are made up.');
}

function pintar() {
  cabecera();
  const cont = $('pr-contenido'), sel = $('pr-anio');
  if (!estado) return;
  sel.hidden = !estado.anios.length;
  sel.innerHTML = estado.anios.map((a) => `<option value="${a}"${a === estado.anio ? ' selected' : ''}>${a}</option>`).join('');
  if (estado.datos) pintarAnio(cont, estado.datos, { anio: estado.anio });
  else cont.innerHTML = `<p class="pr-vacio">${estado.anios.length ? tx('Aún no hay nada publicado para este año.', 'Nothing has been published for this year yet.') : tx('La Preselección Nacional 2027 se publicará aquí.', 'The 2027 National Pre-selection will be published here.')}</p>`;
}

export async function cargar() {
  cabecera();
  if (DEMO) { estado = { anios: [2027], anio: 2027, datos: demo() }; return pintar(); }
  $('pr-contenido').innerHTML = `<p class="pr-vacio">⏳ ${tx('Cargando…', 'Loading…')}</p>`;
  try {
    estado = await api('publico', { params: pedido ? { anio: pedido } : {} });
    pintar();
  } catch (e) {
    $('pr-contenido').innerHTML = `<div class="pr-vacio"><p>📡 ${esc(e.message)}</p><button type="button" class="pr-btn" id="pr-otra">${tx('Reintentar', 'Try again')}</button></div>`;
    $('pr-otra').onclick = cargar;
  }
}

$('pr-anio').addEventListener('change', (e) => {
  pedido = e.target.value;
  history.pushState(null, '', 'Preseleccion/' + pedido);
  cargar();
});
window.addEventListener('popstate', () => { pedido = (/\/Preseleccion\/(\d{4})/i.exec(location.pathname) || [])[1] || ''; cargar(); });
window.addEventListener('sitial:idioma', pintar);

$('pr-mod').addEventListener('click', async () => {
  const boton = $('pr-mod');
  boton.disabled = true;
  try {
    const { abrirModeracion } = await import('./moderador.js');
    await abrirModeracion({ alCerrar: () => { $('pr-publico').hidden = false; cargar(); } });
  } catch (e) {
    alert(e.message);
  } finally {
    boton.disabled = false;
  }
});

cargar();
