// Panel de moderación. Solo ayuda a editar: los permisos los comprueba el servidor.
import { api, esc, subirPdf, urlPdf } from './datos.js';
import { crearPlantilla, leerLibro, numero, sinTildes } from './excel.js';
import { notaFila, rankingSelectiva, rankingGeneral } from './promedios.js';
import { pintarAnio } from './vista.js';

const zona = document.getElementById('pr-panel');
let yo = null, anio = null, anios = [], servidor = null, datos = null, sucio = false, pestana = 'selectivas', abierta = null, cerrar = () => {};

const nuevoId = () => Math.random().toString(36).slice(2, 9);
const $ = (s) => zona.querySelector(s);
const boton = (accion, texto, clase = '') => `<button type="button" class="pr-btn ${clase}" data-accion="${accion}">${texto}</button>`;
const hoy = () => new Date().toISOString().slice(0, 10);
function mensaje(texto, mal) {
  const m = $('#pr-msg');
  if (m) { m.textContent = texto; m.className = 'pr-msg' + (mal ? ' mal' : ''); } else if (texto) alert(texto);
}
function marcar() {
  sucio = true;
  const e = $('#pr-estado-guardado');
  if (e) e.textContent = '● Cambios sin guardar';
}
window.addEventListener('beforeunload', (e) => { if (sucio) e.preventDefault(); });
const verPublico = (v) => { document.getElementById('pr-publico').hidden = !v; zona.hidden = v; };

export async function abrirModeracion({ anio: pedido, alCerrar }) {
  cerrar = alCerrar;
  // Lo primero, abrir el panel: así siempre se ve algo, también si el servidor falla
  verPublico(false);
  zona.onclick = zona.oninput = zona.onchange = zona.onpaste = null;
  zona.innerHTML = '<p class="pr-vacio">⏳ Abriendo el acceso de moderadores…</p>';
  zona.scrollIntoView({ block: 'start' });
  let s;
  try { s = await api('yo'); }
  catch (e) { return avisoAcceso(e.message); }
  if (!s.configurado) return avisoAcceso('El acceso de moderador todavía no está configurado en el servidor.');
  if (s.sesion) { yo = s.sesion; if (yo.cambiar) formularioCuenta(pedido); else await elegirAnio(pedido); } else formularioEntrada();
}

// Si no se puede entrar, se explica en la página qué falta (sin mostrar ninguna clave)
async function avisoAcceso(motivo) {
  zona.innerHTML = `<div class="pr-card pr-form pr-entrar"><h3>⚠️ No se puede entrar todavía</h3><p>${esc(motivo)}</p><ul id="pr-revision"><li>Revisando la configuración…</li></ul>
    <div class="pr-botones">${boton('volver', 'Volver')}</div></div>`;
  zona.onclick = (e) => { if (e.target.closest('[data-accion=volver]')) salirDelPanel(); };
  let filas;
  try { filas = Object.entries(await api('estado')).map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join(''); }
  catch (e) { filas = `<li>El servidor no responde (${esc(e.estado || 'sin conexión')}). Revisa en Vercel que el último despliegue esté en «Ready» y mira sus «Logs».</li>`; }
  const lista = $('#pr-revision');
  if (lista) lista.innerHTML = filas;
}

// ── Entrar ──
function formularioEntrada() {
  zona.innerHTML = `<form class="pr-card pr-form pr-entrar" id="pr-entrar">
    <h3>🔐 Acceso de moderadores</h3>
    <p class="pr-suave">Tu usuario y contraseña provisionales llegan a tu correo.</p>
    <label>Usuario o correo<input name="usuario" required autocomplete="username" autocapitalize="none"></label>
    <label>Contraseña<input name="clave" type="password" required autocomplete="current-password"></label>
    <div class="pr-botones"><button class="pr-btn primario">Entrar</button>${boton('volver', 'Volver')}</div>
    <div>${boton('reenviar', 'No me ha llegado / olvidé la contraseña', 'enlace')}</div>
    <p class="pr-msg" id="pr-msg" role="status"></p></form>`;
  zona.oninput = zona.onchange = zona.onpaste = null;
  zona.onclick = (e) => {
    const a = e.target.closest('[data-accion]')?.dataset.accion;
    if (a === 'volver') salirDelPanel();
    if (a === 'reenviar') {
      const usuario = $('[name=usuario]').value.trim();
      if (!usuario) return mensaje('Escribe primero tu usuario o tu correo.', true);
      intentar(async () => mensaje((await api('reenviar', { body: { usuario } })).mensaje));
    }
  };
  $('#pr-entrar').onsubmit = async (e) => {
    e.preventDefault();
    try {
      yo = (await api('entrar', { body: Object.fromEntries(new FormData(e.target)) })).sesion;
      // Si la sesión caducó a mitad de edición, se vuelve sin perder lo escrito
      if (yo.cambiar) formularioCuenta(); else if (datos) panel(); else await elegirAnio();
    } catch (err) { mensaje(err.message, true); }
  };
}

// ── Usuario y contraseña propios ──
function camposCuenta(conActual) {
  return `${conActual ? '<label>Contraseña actual<input name="actual" type="password" required autocomplete="current-password"></label>' : ''}
    <label>Usuario<input name="usuario" required minlength="3" maxlength="30" autocomplete="username" autocapitalize="none" value="${yo.usuario.startsWith('mod-') ? '' : esc(yo.usuario)}"></label>
    <label>Contraseña nueva (mínimo 10 caracteres)<input name="clave" type="password" required minlength="10" autocomplete="new-password"></label>
    <label>Repite la contraseña<input name="repetida" type="password" required autocomplete="new-password"></label>`;
}
async function guardarCuenta(form, despues) {
  const { repetida, ...body } = Object.fromEntries(new FormData(form));
  if (body.clave !== repetida) return mensaje('Las dos contraseñas no coinciden.', true);
  try { yo = (await api('cuenta', { body })).sesion; form.reset(); await despues(); }
  catch (err) { if (err.estado === 401) formularioEntrada(); mensaje(err.message, true); }
}
// La primera vez es obligatorio: hasta entonces el servidor no deja hacer nada más
function formularioCuenta(pedido) {
  zona.innerHTML = `<form class="pr-card pr-form pr-entrar" id="pr-cuenta">
    <h3>👋 Elige tu usuario y contraseña</h3>
    <p class="pr-suave">Es la primera vez que entras (${esc(yo.correo)}). Cámbialos por los tuyos para continuar.</p>
    ${camposCuenta(false)}
    <div class="pr-botones"><button class="pr-btn primario">Guardar y entrar</button>${boton('volver', 'Volver')}</div>
    <p class="pr-msg" id="pr-msg" role="status"></p></form>`;
  zona.oninput = zona.onchange = zona.onpaste = null;
  zona.onclick = (e) => { if (e.target.closest('[data-accion=volver]')) salirDelPanel(); };
  $('#pr-cuenta').onsubmit = (e) => {
    e.preventDefault();
    guardarCuenta(e.target, async () => { if (datos) panel(); else await elegirAnio(pedido); });
  };
}

function salirDelPanel() {
  if (sucio && !confirm('Hay cambios sin guardar. ¿Salir y perderlos?')) return;
  sucio = false; datos = servidor = null;
  verPublico(true);
  cerrar();
}
async function intentar(f) {
  try { await f(); }
  catch (e) {
    if (e.estado === 401) formularioEntrada();
    else mensaje(e.message, true);
  }
}
async function elegirAnio(preferido) {
  anios = (await api('publico')).anios;
  anio = [preferido, anio].find((a) => anios.includes(a)) || anios[0] || null;
  if (anio) cargarDatos(await api('datos', { params: { anio } }));
  else { servidor = datos = null; sucio = false; }
  panel();
}
function cargarDatos(v) {
  servidor = v; anio = v.anio; datos = structuredClone(v.datos); sucio = false;
  if (!anios.includes(anio)) anios = [anio, ...anios];
}

// ── Panel ──
const PESTANAS = [['selectivas', '🏆 Notas'], ['materiales', '📚 Archivos'], ['avisos', '📣 Avisos'], ['calendario', '🗓️ Calendario'], ['profesores', '👩‍🏫 Profesores'], ['acuerdo', '🤝 Acuerdo'], ['historial', '🕘 Historial'], ['cuenta', '🔑 Mi cuenta']];

function panel() {
  zona.innerHTML = `
    <div class="pr-barra">
      <span>👤 ${esc(yo.usuario)}</span>
      ${anios.length ? `<select id="pr-manio" aria-label="Año">${anios.map((a) => `<option${a === anio ? ' selected' : ''}>${a}</option>`).join('')}</select>` : ''}
      ${boton('nuevo-anio', '+ Año')}${boton('volver', 'Ver página')}${boton('salir', 'Cerrar sesión')}
    </div>
    ${datos ? `<div class="pr-barra pr-guardar"><span id="pr-estado-guardado">${sucio ? '● Cambios sin guardar' : '✓ Todo guardado'}</span>${boton('previa', '👁 Vista previa')}${boton('guardar', 'Guardar', 'primario')}</div>
    <div class="pr-tabs">${PESTANAS.map(([id, n]) => `<button type="button" data-pestana="${id}" class="${id === pestana ? 'activa' : ''}">${n}</button>`).join('')}</div>` : '<p class="pr-vacio">Crea el primer año con «+ Año».</p>'}
    <p class="pr-msg" id="pr-msg" role="status"></p>
    <div id="pr-cuerpo"></div>`;
  zona.onclick = alPulsar; zona.oninput = alEscribir; zona.onchange = alCambiar; zona.onpaste = alPegar;
  if (datos) cuerpo();
}

const campo = (ruta, etiqueta, valor, tipo = 'text', opciones) => {
  const a = `data-ruta="${esc(ruta)}"`;
  if (tipo === 'area') return `<label class="ancho">${etiqueta}<textarea ${a} rows="3">${esc(valor)}</textarea></label>`;
  if (tipo === 'sel') return `<label>${etiqueta}<select ${a}>${opciones.map(([v, t]) => `<option value="${esc(v)}"${v === valor ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  if (tipo === 'ver') return `<label class="pr-check ancho"><input type="checkbox" ${a}${valor ? ' checked' : ''}> ${valor ? '👁 Público' : '🔒 Solo lo ven los moderadores'}</label>`;
  return `<label>${etiqueta}<input type="${tipo}" ${a} value="${esc(valor)}"${tipo === 'number' ? ' step="1" min="1"' : ''}></label>`;
};

// Listas sencillas: cómo es una fila nueva y qué campos tiene
const LISTAS = {
  materiales: [() => ({ id: nuevoId(), tipo: 'selectiva', titulo: '', visible: false, archivo: '', bytes: 0 }),
    (x, r, i) => campo(r + 'tipo', 'Tipo', x.tipo, 'sel', [['selectiva', 'Examen (selectiva)'], ['libro', 'Libro'], ['folleto', 'Folleto'], ['material', 'Otro material']]) + campo(r + 'titulo', 'Título', x.titulo) +
      `<label>PDF (máx. 25 MB)<input type="file" accept="application/pdf,.pdf" data-subir="${i}"></label><p class="pr-suave" data-avance="${i}">${x.archivo ? `✓ PDF subido (${(x.bytes / 1048576).toFixed(1)} MB) · <a href="${esc(urlPdf(anio, x.id))}" target="_blank" rel="noopener">abrir</a> (tras guardar)` : 'Sin archivo todavía'}</p>` + campo(r + 'visible', '', x.visible, 'ver')],
  avisos: [() => ({ id: nuevoId(), fecha: hoy(), visible: false, texto_es: '', texto_en: '' }),
    (x, r) => campo(r + 'fecha', 'Fecha', x.fecha, 'date') + campo(r + 'texto_es', 'Texto', x.texto_es, 'area') + campo(r + 'texto_en', 'Texto en inglés (opcional)', x.texto_en, 'area') + campo(r + 'visible', '', x.visible, 'ver')],
  calendario: [() => ({ id: nuevoId(), fecha: '', actividad: '' }), (x, r) => campo(r + 'fecha', 'Fecha', x.fecha, 'date') + campo(r + 'actividad', 'Actividad', x.actividad)],
  profesores: [() => ({ id: nuevoId(), nombre: '', tema: '', foto: '' }), (x, r) => campo(r + 'nombre', 'Nombre', x.nombre) + campo(r + 'tema', 'Tema que imparte', x.tema) + campo(r + 'foto', 'Enlace de la foto (https://…)', x.foto, 'url')],
};

// ── Notas: una rejilla como la de Excel ──
const fmt = (n) => (n === null || n === undefined ? '' : String(n).replace('.', ','));
function totalTexto(s, pid) {
  const n = notaFila(s.preguntas, s.puntos[pid]);
  return n ? [fmt(n.total), fmt(n.porciento)] : ['—', '—'];
}
function rejilla(s) {
  return `<div class="pr-tabla pr-rejilla-notas"><table>
    <thead><tr><th>Estudiante</th><th>Provincia</th>${s.preguntas.map((q, i) => `<th>P${i + 1}</th>`).join('')}<th>Total</th><th>/100</th><th></th></tr>
    <tr class="pr-maximos"><th>Máximo de cada pregunta →</th><th></th>${s.preguntas.map((q, i) => `<th><input class="pr-celda" data-max="${i}" value="${fmt(q.max)}" inputmode="decimal" aria-label="Máximo P${i + 1}"></th>`).join('')}<th></th><th></th><th></th></tr></thead>
    <tbody>${datos.participantes.map((p, f) => { const [t, c] = totalTexto(s, p.id); return `<tr data-pid="${esc(p.id)}"><td><input class="pr-nombre" data-ruta="participantes.${f}.nombre" data-f="${f}" data-c="0" value="${esc(p.nombre)}" aria-label="Nombre"></td><td><input class="pr-prov" data-ruta="participantes.${f}.provincia" data-f="${f}" data-c="1" value="${esc(p.provincia)}" aria-label="Provincia"></td>${s.preguntas.map((q, i) => `<td><input class="pr-celda" data-punto="${i}" data-f="${f}" data-c="${i + 2}" value="${fmt(s.puntos[p.id]?.[i])}" inputmode="decimal" aria-label="${esc(p.nombre)} P${i + 1}"></td>`).join('')}<td data-total>${t}</td><td data-ciento>${c}</td><td>${boton('quitar-est:' + p.id, '✕', 'enlace')}</td></tr>`; }).join('')}</tbody></table></div>`;
}
function selectivasHtml() {
  const publicadas = datos.selectivas.filter((s) => s.visible);
  const s = datos.selectivas.find((x) => x.id === abierta);
  if (s) {
    const i = datos.selectivas.indexOf(s);
    return `<div>${boton('cerrar-selectiva', '← Todas las selectivas', 'enlace')}</div>
      <div class="pr-card pr-form pr-rejilla">${campo(`selectivas.${i}.nombre`, 'Nombre', s.nombre)}${campo(`selectivas.${i}.fecha`, 'Fecha', s.fecha, 'date')}</div>
      <div class="pr-card"><p class="pr-suave">Escribe los puntos de cada pregunta. En blanco = 0; si toda la fila está en blanco, no se presentó. Puedes <b>pegar desde Excel</b> (nombre, provincia y notas) sobre una casilla.</p>
        ${rejilla(s)}
        <div class="pr-botones">${boton('mas-est', '+ Estudiante')}${boton('mas-preg', '+ Pregunta')}${boton('menos-preg', '− Pregunta')}</div></div>
      <div class="pr-card pr-form"><b>O sube un Excel</b><div class="pr-botones">${boton('plantilla', 'Descargar plantilla')}</div><label>Excel completado<input type="file" accept=".xlsx" data-excel></label><div id="pr-errores"></div></div>
      <div class="pr-card pr-publicar"><p>Estado: <b>${s.visible ? '👁 Publicada' : '🔒 Oculta (solo moderadores)'}</b></p><div class="pr-botones">${s.visible ? boton('ocultar', 'Ocultar') : boton('guardar', 'Guardar sin publicar') + boton('publicar', 'Guardar y publicar', 'primario')}${boton('quitar-selectiva', 'Borrar selectiva', 'enlace')}</div></div>`;
  }
  const general = rankingGeneral(publicadas, datos.participantes, datos.minimo);
  return datos.selectivas.map((x) => `<div class="pr-card pr-fila"><div><b>${esc(x.nombre)}</b><br><span class="pr-suave">${Object.keys(x.puntos).length} con notas · ${x.visible ? '👁 Publicada' : '🔒 Oculta'}</span></div>${boton('abrir:' + x.id, 'Editar notas')}</div>`).join('') +
    `<div>${boton('mas-selectiva', '+ Nueva selectiva', 'primario')}</div>
    <div class="pr-card pr-form"><b>🏆 Resultado general</b>${campo('minimo', 'Se muestra cuando haya estas selectivas publicadas', datos.minimo, 'number')}<p class="pr-suave">Publicadas: ${publicadas.length} de ${datos.minimo}. ${general.length ? 'Ya se ve en la página (al guardar).' : 'Todavía no se muestra.'}</p></div>`;
}

async function cuerpo() {
  const c = $('#pr-cuerpo');
  if (pestana === 'selectivas') c.innerHTML = selectivasHtml();
  else if (LISTAS[pestana]) {
    const campos = LISTAS[pestana][1];
    c.innerHTML = datos[pestana].map((x, i) => `<div class="pr-card pr-form pr-rejilla">${campos(x, `${pestana}.${i}.`, i)}<div class="ancho">${boton('quitar:' + i, 'Quitar', 'enlace')}</div></div>`).join('') + boton('anadir', '+ Añadir', 'primario');
  } else if (pestana === 'acuerdo') {
    c.innerHTML = `<div class="pr-card pr-form">${campo('acuerdo.texto', 'Texto del compromiso (si está vacío no se muestra)', datos.acuerdo.texto, 'area')}${campo('acuerdo.firmantes', 'Quién lo suscribe', datos.acuerdo.firmantes)}${campo('acuerdo.fecha', 'Fecha', datos.acuerdo.fecha, 'date')}</div>`;
  } else if (pestana === 'historial') {
    const cuando = (s) => new Date(s).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
    c.innerHTML = `<div class="pr-card"><b>Versiones anteriores</b>${servidor.versiones.map((v) => `<div class="pr-fila"><span>Antes del cambio de ${esc(v.quien)} · ${cuando(v.cuando)}</span>${boton('restaurar:' + v.id, 'Restaurar')}</div>`).join('') || '<p>Ninguna todavía.</p>'}</div>
      <div class="pr-card"><b>Quién cambió qué</b><ul>${servidor.cambios.map((h) => `<li>${cuando(h.cuando)} · ${esc(h.quien)} ${esc(h.accion)}</li>`).join('')}</ul></div>`;
  } else if (pestana === 'cuenta') {
    c.innerHTML = `<form class="pr-card pr-form" id="pr-micuenta"><b>Cambiar mi usuario o contraseña</b><p class="pr-suave">${esc(yo.correo)}</p>${camposCuenta(true)}<div><button class="pr-btn primario">Guardar</button></div></form>
      <div class="pr-card pr-form"><p>El 1 de enero llegan datos nuevos el 1 de enero por correo y hay que volver a elegir contraseña. Si crees que alguien más conoce una, anúlalas todas: se cierran las sesiones y cada moderador recibe datos nuevos.</p><div>${boton('cambiar-claves', 'Anular todas las contraseñas ahora')}</div></div>`;
    $('#pr-micuenta').onsubmit = (e) => { e.preventDefault(); guardarCuenta(e.target, async () => { panel(); mensaje('Usuario y contraseña guardados.'); }); };
  }
}

function alEscribir(e) {
  const t = e.target;
  if (t.closest('#pr-micuenta')) return;
  const s = datos?.selectivas.find((x) => x.id === abierta);
  if (t.dataset.punto !== undefined) {
    const pid = t.closest('tr').dataset.pid, i = Number(t.dataset.punto), v = t.value.trim(), n = numero(v);
    const bien = v === '' || (n >= 0 && n <= s.preguntas[i].max);
    t.classList.toggle('mal', !bien);
    const fila = (s.puntos[pid] ||= s.preguntas.map(() => null));
    fila[i] = v !== '' && bien ? n : null;
    actualizarTotal(s, t.closest('tr'));
    marcar();
  } else if (t.dataset.max !== undefined && s) {
    const n = numero(t.value);
    t.classList.toggle('mal', !(n > 0));
    if (n > 0) { s.preguntas[t.dataset.max].max = n; zona.querySelectorAll('tbody tr').forEach((tr) => actualizarTotal(s, tr)); marcar(); }
  } else if (t.dataset.ruta) {
    const partes = t.dataset.ruta.split('.'), ultima = partes.pop();
    partes.reduce((o, k) => o[k], datos)[ultima] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Number(t.value) : t.value;
    marcar();
  }
}
function actualizarTotal(s, tr) {
  const [total, ciento] = totalTexto(s, tr.dataset.pid);
  tr.querySelector('[data-total]').textContent = total;
  tr.querySelector('[data-ciento]').textContent = ciento;
}

// Pegar un bloque copiado de Excel a partir de la casilla elegida
function alPegar(e) {
  const t = e.target;
  if (t.dataset.f === undefined) return;
  const texto = e.clipboardData.getData('text/plain').replace(/\r/g, '').replace(/\n$/, '');
  if (!/[\t\n]/.test(texto)) return;
  e.preventDefault();
  const s = datos.selectivas.find((x) => x.id === abierta);
  const f0 = Number(t.dataset.f), c0 = Number(t.dataset.c);
  let malas = 0;
  texto.split('\n').forEach((linea, df) => {
    const p = (datos.participantes[f0 + df] ||= { id: nuevoId(), nombre: '', provincia: '' });
    linea.split('\t').forEach((v, dc) => {
      const c = c0 + dc, q = c - 2;
      v = v.trim();
      if (c === 0) p.nombre = v;
      else if (c === 1) p.provincia = v;
      else if (q < s.preguntas.length) {
        const n = numero(v), bien = v === '' || (n >= 0 && n <= s.preguntas[q].max);
        if (!bien) malas++;
        (s.puntos[p.id] ||= s.preguntas.map(() => null))[q] = v !== '' && bien ? n : null;
      }
    });
  });
  marcar(); cuerpo();
  mensaje(malas ? `Pegado, pero ${malas} notas no eran válidas y quedaron en blanco.` : 'Pegado. Revisa y guarda.', !!malas);
}

// Sustituye las notas de la selectiva por las del Excel, casando por nombre
function importar(s, r) {
  const porNombre = new Map(datos.participantes.map((p) => [sinTildes(p.nombre), p]));
  s.preguntas = r.preguntas; s.puntos = {};
  for (const f of r.filas) {
    let p = porNombre.get(sinTildes(f.nombre));
    if (!p) { p = { id: nuevoId(), nombre: f.nombre, provincia: f.provincia }; datos.participantes.push(p); }
    else if (f.provincia) p.provincia = f.provincia;
    s.puntos[p.id] = f.puntos;
  }
}
function cargarXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = 'Assets/vendor/xlsx.mini.min.js';
    s.onload = () => ok(window.XLSX);
    s.onerror = () => { s.remove(); mal(new Error('No se pudo cargar el lector de Excel. Revisa la conexión.')); };
    document.head.appendChild(s);
  });
}

async function alCambiar(e) {
  const t = e.target;
  if (t.closest('#pr-micuenta')) return;
  if (t.id === 'pr-manio') {
    if (sucio && !confirm('Hay cambios sin guardar. ¿Cambiar de año y perderlos?')) { t.value = anio; return; }
    await intentar(async () => { cargarDatos(await api('datos', { params: { anio: t.value } })); abierta = null; panel(); });
  } else if (t.type === 'checkbox' && t.dataset.ruta) {
    alEscribir(e); cuerpo();
  } else if (t.dataset.subir !== undefined && t.files[0]) {
    const doc = datos.materiales[t.dataset.subir], f = t.files[0], aviso = $(`[data-avance="${t.dataset.subir}"]`);
    await intentar(async () => {
      const r = await subirPdf(f, (p) => { aviso.textContent = `Subiendo… ${p} %`; });
      Object.assign(doc, r);
      if (!doc.titulo) doc.titulo = f.name.replace(/\.pdf$/i, '');
      marcar(); await cuerpo(); mensaje('PDF subido. Falta «Guardar».');
    });
  } else if (t.dataset.excel !== undefined && t.files[0]) {
    await intentar(async () => {
      const r = leerLibro(await cargarXlsx(), await t.files[0].arrayBuffer());
      t.value = '';
      if (r.errores.length) {
        $('#pr-errores').innerHTML = `<p class="pr-msg mal">No se importó nada: ${r.errores.length} errores.</p><ul>${r.errores.slice(0, 100).map((x) => `<li>Fila ${x.fila}: ${esc(x.msg)}</li>`).join('')}</ul>`;
        return;
      }
      if (!confirm(`Se importarán ${r.filas.length} estudiantes y ${r.preguntas.length} preguntas, sustituyendo las notas de esta selectiva. ¿Seguir?`)) return;
      importar(datos.selectivas.find((x) => x.id === abierta), r);
      marcar(); await cuerpo(); mensaje('Importado. Revisa y guarda.');
    });
  }
}

// Cómo quedaría si se publicara todo; lo oculto va marcado con 🔒. No guarda nada.
function vistaPrevia() {
  const marca = (x, t) => (x.visible ? t : '🔒 ' + t);
  zona.innerHTML = `<div class="pr-barra"><b>Vista previa (solo la ves tú)</b>${boton('previa-cerrar', 'Volver al panel', 'primario')}</div><div id="pr-previa"></div>`;
  zona.oninput = zona.onchange = zona.onpaste = null;
  pintarAnio($('#pr-previa'), {
    ...datos,
    selectivas: datos.selectivas.map((s) => ({ ...s, nombre: marca(s, s.nombre), filas: rankingSelectiva(s, datos.participantes) })),
    general: rankingGeneral(datos.selectivas, datos.participantes, datos.minimo),
    materiales: datos.materiales.filter((x) => x.archivo).map((x) => ({ ...x, titulo: marca(x, x.titulo) })),
    avisos: datos.avisos.map((a) => ({ ...a, texto_es: marca(a, a.texto_es) })),
    acuerdo: datos.acuerdo.texto ? datos.acuerdo : null,
  }, anio);
}

async function guardar() {
  // Las filas totalmente vacías no se guardan
  const conNotas = (p) => datos.selectivas.some((s) => s.puntos[p.id]?.some((n) => n !== null));
  datos.participantes = datos.participantes.filter((p) => p.nombre.trim() || p.provincia.trim() || conNotas(p));
  if (zona.querySelector('.pr-celda.mal')) throw new Error('Hay casillas en rojo: corrígelas antes de guardar.');
  cargarDatos(await api('guardar', { body: { anio, rev: servidor.rev, datos } }));
  panel();
}

async function alPulsar(e) {
  const p = e.target.closest('[data-pestana]');
  if (p) { pestana = p.dataset.pestana; abierta = null; zona.querySelectorAll('[data-pestana]').forEach((b) => b.classList.toggle('activa', b === p)); mensaje(''); return cuerpo(); }
  const b = e.target.closest('[data-accion]');
  if (!b) return;
  const [accion, arg] = b.dataset.accion.split(':');
  if (accion === 'volver') return salirDelPanel();
  if (accion === 'previa') return vistaPrevia();
  if (accion === 'previa-cerrar') return panel();
  b.disabled = true;
  await intentar(async () => {
    const s = datos?.selectivas.find((x) => x.id === abierta);
    const repintar = async () => { marcar(); await cuerpo(); };
    if (accion === 'salir') { if (sucio && !confirm('Hay cambios sin guardar. ¿Salir?')) return; sucio = false; await api('salir', { body: {} }); salirDelPanel(); }
    else if (accion === 'nuevo-anio') {
      if (sucio) throw new Error('Guarda antes de crear otro año.');
      const n = prompt('Año nuevo:', String(anios.length ? Math.max(...anios) + 1 : 2027));
      if (!n) return;
      cargarDatos(await api('crear-anio', { body: { anio: Number(n) } })); abierta = null; panel();
    } else if (accion === 'anadir') { datos[pestana].push(LISTAS[pestana][0]()); await repintar(); }
    else if (accion === 'quitar') { if (confirm('¿Quitar esta fila?')) { datos[pestana].splice(Number(arg), 1); await repintar(); } }
    else if (accion === 'mas-selectiva') {
      const previa = datos.selectivas.at(-1);
      const nueva = { id: nuevoId(), nombre: 'Selectiva ' + (datos.selectivas.length + 1), fecha: hoy(), visible: false, preguntas: previa ? structuredClone(previa.preguntas) : Array.from({ length: 5 }, () => ({ max: 10 })), puntos: {} };
      datos.selectivas.push(nueva); abierta = nueva.id;
      if (!datos.participantes.length) datos.participantes.push({ id: nuevoId(), nombre: '', provincia: '' });
      await repintar();
    } else if (accion === 'abrir') { abierta = arg; await cuerpo(); }
    else if (accion === 'cerrar-selectiva') { abierta = null; await cuerpo(); }
    else if (accion === 'mas-est') { datos.participantes.push({ id: nuevoId(), nombre: '', provincia: '' }); await repintar(); zona.querySelector('tbody tr:last-child input')?.focus(); }
    else if (accion === 'mas-preg') { s.preguntas.push({ max: 10 }); Object.values(s.puntos).forEach((f) => f.push(null)); await repintar(); }
    else if (accion === 'menos-preg') {
      if (s.preguntas.length > 1 && confirm('¿Quitar la última pregunta y sus notas?')) { s.preguntas.pop(); Object.values(s.puntos).forEach((f) => f.pop()); await repintar(); }
    } else if (accion === 'quitar-est') {
      const est = datos.participantes.find((x) => x.id === arg);
      if (confirm(`¿Quitar a ${est.nombre || 'esta fila'} de TODAS las selectivas de ${anio}?`)) {
        datos.participantes = datos.participantes.filter((x) => x !== est);
        datos.selectivas.forEach((x) => delete x.puntos[arg]);
        await repintar();
      }
    } else if (accion === 'quitar-selectiva') {
      if (confirm(`¿Borrar «${s.nombre}» y sus notas?`)) { datos.selectivas = datos.selectivas.filter((x) => x !== s); abierta = null; await repintar(); }
    } else if (accion === 'guardar') { await guardar(); mensaje('Guardado.'); }
    else if (accion === 'publicar' || accion === 'ocultar') {
      if (accion === 'publicar' && !confirm(`¿Publicar las notas de «${s.nombre}»? Las verá cualquiera.`)) return;
      const antes = s.visible;
      s.visible = accion === 'publicar';
      try { await guardar(); } catch (err) { s.visible = antes; throw err; }
      mensaje(accion === 'publicar' ? 'Publicada. Puede tardar un minuto en verse.' : 'Oculta. Puede tardar un minuto en desaparecer.');
    } else if (accion === 'plantilla') {
      const filas = datos.participantes.map((x) => ({ nombre: x.nombre, provincia: x.provincia, puntos: s.puntos[x.id] || [] }));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([crearPlantilla(await cargarXlsx(), s.preguntas, filas)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      a.download = `${s.nombre.replace(/[^\p{L}\p{N} _-]/gu, '')} ${anio}.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } else if (accion === 'restaurar') {
      if (sucio && !confirm('Se perderán los cambios sin guardar. ¿Seguir?')) return;
      if (!confirm('Lo que estaba publicado en esa versión volverá a verse. ¿Restaurar?')) return;
      cargarDatos(await api('restaurar', { body: { anio, rev: servidor.rev, version: arg } })); panel(); mensaje('Versión restaurada.');
    } else if (accion === 'cambiar-claves') {
      if (!confirm('Se anulan todas las contraseñas y se cierran las sesiones. ¿Seguir?')) return;
      const r = await api('cambiar-claves', { body: {} });
      sucio = false; formularioEntrada();
      mensaje(r.fallos ? 'Cambiadas, pero algún correo no salió: usa «enviármela».' : 'Cambiadas. Revisa tu correo.', !!r.fallos);
    }
  });
  b.disabled = false;
}

