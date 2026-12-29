// Panel de moderación. Solo ayuda a editar: los permisos los comprueba el servidor.
import { api, esc, urlPdf } from './datos.js';
import { crearPlantilla, leerLibro, ID_VALIDO } from './excel.js';
import { claveNota } from './promedios.js';
import { pintarAnio } from './vista.js';

const zona = document.getElementById('pr-panel');
let yo = null, anio = null, servidor = null, datos = null, sucio = false, pestana = 'avisos', cerrar = () => {};

const nuevoId = () => Math.random().toString(36).slice(2, 8);
const $ = (s) => zona.querySelector(s);
const boton = (accion, texto, clase = '') => `<button type="button" class="pr-btn ${clase}" data-accion="${accion}">${texto}</button>`;
function mensaje(texto, mal) {
  const m = $('#pr-msg');
  if (m) { m.textContent = texto; m.className = 'pr-msg' + (mal ? ' mal' : ''); } else if (texto) alert(texto);
}
const marcar = () => { sucio = true; const e = $('#pr-estado-guardado'); if (e) e.textContent = 'Cambios sin guardar'; };
window.addEventListener('beforeunload', (e) => { if (sucio) e.preventDefault(); });

function publicoVisible(v) { document.getElementById('pr-publico').hidden = !v; zona.hidden = v; }

export async function abrirModeracion({ alCerrar }) {
  cerrar = alCerrar;
  const s = await api('yo');
  if (!s.configurado) throw new Error('La Preselección todavía no está configurada en el servidor (ver README).');
  publicoVisible(false);
  if (s.sesion) { yo = s.sesion; await elegirAnio(); } else formularioEntrada(!s.hayTitular);
}

// ── Entrar ──
function formularioEntrada(primeraVez) {
  const titulo = primeraVez ? 'Crear o recuperar la cuenta titular' : 'Entrar como moderador';
  zona.innerHTML = `<form class="pr-card pr-form" id="pr-entrar">
    <h3>${titulo}</h3>
    ${primeraVez ? '<label>Código de instalación<input name="codigo" type="password" required autocomplete="off"></label><label>Tu nombre<input name="nombre" required></label>' : ''}
    <label>Usuario<input name="usuario" required autocomplete="username" autocapitalize="none"></label>
    <label>Contraseña<input name="clave" type="password" required ${primeraVez ? 'minlength="10" autocomplete="new-password"' : 'autocomplete="current-password"'}></label>
    <div class="pr-botones"><button class="pr-btn primario">${primeraVez ? 'Guardar' : 'Entrar'}</button>${boton('volver', 'Volver')}${boton('otro', primeraVez ? 'Ya tengo cuenta' : 'Primera vez o contraseña titular perdida', 'enlace')}</div>
    <p class="pr-msg" id="pr-msg" role="status"></p></form>`;
  zona.onclick = (e) => {
    const a = e.target.closest('[data-accion]')?.dataset.accion;
    if (a === 'volver') salirDelPanel();
    if (a === 'otro') formularioEntrada(!primeraVez);
  };
  zona.oninput = zona.onchange = null;
  $('#pr-entrar').onsubmit = async (e) => {
    e.preventDefault();
    try {
      yo = (await api(primeraVez ? 'titular' : 'entrar', { body: Object.fromEntries(new FormData(e.target)) })).sesion;
      // Si la sesión caducó a mitad de edición, se vuelve sin perder lo escrito
      if (datos) panel(); else await elegirAnio();
    } catch (err) { mensaje(err.message, true); }
  };
}

function salirDelPanel() {
  if (sucio && !confirm('Hay cambios sin guardar. ¿Salir y perderlos?')) return;
  sucio = false; datos = servidor = null;
  publicoVisible(true);
  cerrar();
}

async function intentar(f) {
  try { mensaje(''); await f(); }
  catch (e) {
    if (e.estado === 401) formularioEntrada(false);
    else mensaje(e.message, true);
  }
}

async function elegirAnio(preferido) {
  const { anios } = await api('publico');
  anio = preferido || (anios.includes(anio) ? anio : anios[0]) || null;
  if (anio) cargarBorrador(await api('borrador', { params: { anio } }));
  else { servidor = datos = null; sucio = false; }
  panel(anios);
}
function cargarBorrador(v) {
  servidor = v; anio = v.anio; datos = structuredClone(v.borrador); sucio = false;
}

// ── Panel ──
const PESTANAS = [['avisos', 'Avisos'], ['etapas', 'Calendario'], ['documentos', 'Documentos'], ['profesores', 'Profesores'], ['participantes', 'Participantes'], ['evaluaciones', 'Evaluaciones'], ['notas', 'Notas'], ['excel', 'Excel'], ['acuerdo', 'Acuerdo'], ['historial', 'Historial'], ['cuentas', 'Cuentas']];

let listaAnios = [];
function panel(anios) {
  if (anios) listaAnios = anios;
  if (anio && !listaAnios.includes(anio)) listaAnios = [anio, ...listaAnios];
  zona.innerHTML = `
    <div class="pr-barra">
      <span>👤 ${esc(yo.nombre)}${yo.titular ? ' (titular)' : ''}</span>
      <select id="pr-manio" aria-label="Año">${listaAnios.map((a) => `<option${a === anio ? ' selected' : ''}>${a}</option>`).join('')}</select>
      ${boton('nuevo-anio', '+ Año')}${boton('volver', 'Ver página')}${boton('salir', 'Cerrar sesión')}
    </div>
    ${datos ? `<div class="pr-barra">
      <span id="pr-estado-guardado">${sucio ? 'Cambios sin guardar' : servidor.sinPublicar ? 'Borrador guardado, sin publicar' : 'Publicado'}</span>
      ${boton('guardar', 'Guardar borrador')}${boton('previa', 'Vista previa')}${boton('publicar', 'Publicar', 'primario')}
    </div>
    <div class="pr-tabs">${PESTANAS.map(([id, n]) => `<button type="button" data-pestana="${id}" class="${id === pestana ? 'activa' : ''}">${n}</button>`).join('')}</div>` : '<p class="pr-vacio">Crea el primer año con «+ Año».</p>'}
    <p class="pr-msg" id="pr-msg" role="status"></p>
    <div id="pr-cuerpo"></div>`;
  zona.onclick = alPulsar; zona.oninput = alEscribir; zona.onchange = alCambiar;
  if (datos) cuerpo();
}

const campo = (ruta, etiqueta, valor, tipo = 'text', opciones) => {
  const a = `data-ruta="${esc(ruta)}"`;
  if (tipo === 'area') return `<label class="ancho">${etiqueta}<textarea ${a} rows="3">${esc(valor)}</textarea></label>`;
  if (tipo === 'si') return `<label class="pr-check"><input type="checkbox" ${a}${valor ? ' checked' : ''}> ${etiqueta}</label>`;
  if (tipo === 'sel') return `<label>${etiqueta}<select ${a}>${opciones.map(([v, t]) => `<option value="${esc(v)}"${v === valor ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  return `<label>${etiqueta}<input type="${tipo}" ${a} value="${esc(valor)}"${tipo === 'number' ? ' step="any" min="0"' : ''}></label>`;
};
const etapas = () => [['', '— elige —'], ...datos.etapas.map((e) => [e.id, e.nombre_es || e.id])];

// Cada lista editable: cómo es una fila nueva y qué campos tiene
const LISTAS = {
  avisos: [() => ({ id: nuevoId(), fecha: new Date().toISOString().slice(0, 10), texto_es: '', texto_en: '' }),
    (x, r) => campo(r + 'fecha', 'Fecha', x.fecha, 'date') + campo(r + 'texto_es', 'Texto', x.texto_es, 'area') + campo(r + 'texto_en', 'Texto en inglés (opcional)', x.texto_en, 'area')],
  etapas: [() => ({ id: nuevoId(), nombre_es: '', nombre_en: '', fecha: '', hora: '', estado: 'pendiente', resultados: false }),
    (x, r) => campo(r + 'nombre_es', 'Nombre', x.nombre_es) + campo(r + 'nombre_en', 'Nombre en inglés', x.nombre_en) + campo(r + 'fecha', 'Fecha', x.fecha, 'date') + campo(r + 'hora', 'Hora (Cuba)', x.hora, 'time') +
      campo(r + 'estado', 'Estado', x.estado, 'sel', [['pendiente', 'Pendiente'], ['en_curso', 'En curso'], ['terminada', 'Terminada']]) + campo(r + 'resultados', 'Mostrar resultados de esta etapa', x.resultados, 'si')],
  documentos: [() => ({ id: nuevoId(), tipo: 'material', titulo: '', etapa: '', publicar: '', archivo: '', bytes: 0 }),
    (x, r, i) => campo(r + 'tipo', 'Tipo', x.tipo, 'sel', [['material', 'Material'], ['examen', 'Examen']]) + campo(r + 'titulo', 'Título', x.titulo) + campo(r + 'etapa', 'Etapa', x.etapa, 'sel', etapas()) +
      campo(r + 'publicar', 'Se abre el (hora de Cuba; obligatorio en exámenes)', x.publicar, 'datetime-local') +
      `<label>PDF (máx. 4 MB)<input type="file" accept="application/pdf,.pdf" data-subir="${i}"></label><p class="pr-nota">${x.archivo ? `✓ PDF subido (${Math.ceil(x.bytes / 1024)} KB) · <a href="${esc(urlPdf(anio, x.id, { borrador: 1 }))}" target="_blank" rel="noopener">abrir</a> (tras guardar)` : 'Sin archivo todavía'}</p>`],
  profesores: [() => ({ id: nuevoId(), nombre: '', tema: '', foto: '' }),
    (x, r) => campo(r + 'nombre', 'Nombre', x.nombre) + campo(r + 'tema', 'Tema que imparte', x.tema) + campo(r + 'foto', 'Enlace de la foto (https://…)', x.foto, 'url')],
  participantes: [() => ({ id: nuevoId(), nombre: '', provincia: '', grado: '', consentimiento: false }),
    (x, r) => `<p class="pr-nota ancho">id ${esc(x.id)}${x.codigo ? ' · código público ' + esc(x.codigo) : ''}</p>` + campo(r + 'nombre', 'Nombre', x.nombre) + campo(r + 'provincia', 'Provincia', x.provincia) + campo(r + 'grado', 'Año escolar', x.grado) +
      campo(r + 'consentimiento', 'Autoriza mostrar su nombre (y su familia, si es menor)', x.consentimiento, 'si') + (x.consentimientoPor ? `<p class="pr-nota ancho">Anotado por ${esc(x.consentimientoPor)} el ${esc(x.consentimientoFecha)}</p>` : '')],
  evaluaciones: [() => ({ id: nuevoId(), etapa: datos.etapas[0]?.id || '', nombre: '', fecha: '', nota_maxima: 100, peso: 1 }),
    (x, r) => campo(r + 'nombre', 'Nombre', x.nombre) + campo(r + 'etapa', 'Etapa', x.etapa, 'sel', etapas()) + campo(r + 'fecha', 'Fecha', x.fecha, 'date') + campo(r + 'nota_maxima', 'Nota máxima', x.nota_maxima, 'number') + campo(r + 'peso', 'Peso', x.peso, 'number')],
};

async function cuerpo() {
  const c = $('#pr-cuerpo');
  if (LISTAS[pestana]) {
    const [, campos] = LISTAS[pestana];
    c.innerHTML = datos[pestana].map((x, i) => `<div class="pr-card pr-form pr-rejilla">${campos(x, `${pestana}.${i}.`, i)}<div class="ancho">${boton('quitar:' + i, 'Quitar', 'enlace')}</div></div>`).join('') + boton('anadir', '+ Añadir', 'primario');
  } else if (pestana === 'notas') {
    c.innerHTML = '<p class="pr-nota">Escribe el número, <b>NP</b> (no se presentó, cuenta 0) o deja vacío (pendiente, no cuenta). <b>PEND</b> = asistió y falta calificar.</p>' + (datos.etapas.map((et) => {
      const evs = datos.evaluaciones.filter((e) => e.etapa === et.id);
      if (!evs.length || !datos.participantes.length) return '';
      return `<div class="pr-card"><b>${esc(et.nombre_es)}</b><div class="pr-tabla"><table><thead><tr><th>Participante</th>${evs.map((e) => `<th>${esc(e.nombre)}<small>/${e.nota_maxima}</small></th>`).join('')}</tr></thead><tbody>${datos.participantes.map((p) => `<tr><td>${esc(p.nombre || p.id)}</td>${evs.map((e) => `<td><input class="pr-celda" data-nota="${esc(claveNota(p.id, e.id))}" data-max="${e.nota_maxima}" value="${esc(datos.notas[claveNota(p.id, e.id)] ?? '')}" inputmode="decimal" aria-label="${esc(p.nombre + ' ' + e.nombre)}"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
    }).join('') || '<p class="pr-vacio">Primero añade etapas, evaluaciones y participantes.</p>');
  } else if (pestana === 'excel') {
    c.innerHTML = `<div class="pr-card pr-form"><p>1. Descarga la plantilla (trae lo que ya hay de ${anio}). 2. Complétala. 3. Súbela. Si hay un solo error no se importa nada. Al importar se <b>sustituyen</b> participantes, evaluaciones y notas; después revisa y pulsa «Guardar borrador».</p>
      <div>${boton('plantilla', 'Descargar plantilla .xlsx')}</div><label>Subir Excel completado<input type="file" accept=".xlsx" data-excel></label><div id="pr-errores"></div></div>`;
  } else if (pestana === 'acuerdo') {
    c.innerHTML = `<div class="pr-card pr-form">${campo('acuerdo.texto', 'Texto del compromiso (si está vacío no se muestra)', datos.acuerdo.texto, 'area')}${campo('acuerdo.firmantes', 'Quién lo suscribe', datos.acuerdo.firmantes)}${campo('acuerdo.fecha', 'Fecha', datos.acuerdo.fecha, 'date')}</div>`;
  } else if (pestana === 'historial') {
    const cuando = (s) => new Date(s).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
    c.innerHTML = `<div class="pr-card"><b>Versiones anteriores</b><p class="pr-nota">Restaurar cambia el borrador; después hay que publicar.</p>${servidor.versiones.map((v) => `<div class="pr-fila"><span>Antes del cambio de ${esc(v.quien)} · ${cuando(v.cuando)}</span>${boton('restaurar:' + v.id, 'Restaurar')}</div>`).join('') || '<p>Ninguna todavía.</p>'}</div>
      <div class="pr-card"><b>Quién cambió qué</b><ul>${servidor.cambios.map((h) => `<li>${cuando(h.cuando)} · ${esc(h.quien)} ${esc(h.accion)}</li>`).join('')}</ul></div>`;
  } else if (pestana === 'cuentas') {
    await intentar(async () => {
      const r = await api('moderadores');
      if (pestana !== 'cuentas') return;
      c.innerHTML = `<div class="pr-card"><b>Moderadores (${r.moderadores.length} de ${r.max})</b>${r.moderadores.map((m) => `<div class="pr-fila"><span>${esc(m.nombre)} · ${esc(m.usuario)}${m.titular ? ' · titular' : ''}</span>${yo.titular && !m.titular ? boton('baja:' + m.id, 'Quitar acceso', 'enlace') : ''}</div>`).join('')}</div>` +
        (yo.titular && r.moderadores.length < r.max ? `<form class="pr-card pr-form" data-form="alta"><b>Añadir moderador</b><label>Nombre<input name="nombre" required></label><label>Usuario<input name="usuario" required autocapitalize="none" autocomplete="off"></label><label>Contraseña inicial (10 o más; que la cambie al entrar)<input name="clave" type="text" required minlength="10" autocomplete="off"></label><button class="pr-btn primario">Crear</button></form>` : '') +
        `<form class="pr-card pr-form" data-form="clave"><b>Cambiar mi contraseña</b><label>Actual<input name="actual" type="password" required autocomplete="current-password"></label><label>Nueva<input name="nueva" type="password" required minlength="10" autocomplete="new-password"></label><button class="pr-btn">Cambiar</button></form>`;
      c.querySelectorAll('form').forEach((f) => (f.onsubmit = (e) => {
        e.preventDefault();
        const b = Object.fromEntries(new FormData(f));
        intentar(async () => {
          if (f.dataset.form === 'alta') { await api('moderadores', { body: { ...b, op: 'crear' } }); await cuerpo(); mensaje('Cuenta creada.'); }
          else { await api('clave', { body: b }); f.reset(); mensaje('Contraseña cambiada.'); }
        });
      }));
    });
  }
}

function alEscribir(e) {
  const t = e.target;
  if (t.dataset.ruta) {
    const partes = t.dataset.ruta.split('.'), ultima = partes.pop();
    partes.reduce((o, k) => o[k], datos)[ultima] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Number(t.value) : t.value;
    marcar();
  } else if (t.dataset.nota !== undefined) {
    const v = t.value.trim().toUpperCase(), n = Number(v.replace(',', '.'));
    let valor = null;
    if (v === 'NP' || v === 'PEND') valor = v;
    else if (v !== '' && n >= 0 && n <= Number(t.dataset.max)) valor = n;
    t.classList.toggle('mal', v !== '' && valor === null);
    if (valor === null) delete datos.notas[t.dataset.nota]; else datos.notas[t.dataset.nota] = valor;
    marcar();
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
  if (t.id === 'pr-manio') {
    if (sucio && !confirm('Hay cambios sin guardar. ¿Cambiar de año y perderlos?')) { t.value = anio; return; }
    await intentar(async () => { cargarBorrador(await api('borrador', { params: { anio: t.value } })); panel(); });
  } else if (t.dataset.subir !== undefined && t.files[0]) {
    const doc = datos.documentos[t.dataset.subir], f = t.files[0];
    await intentar(async () => {
      if (f.size > 4 * 1024 * 1024) throw new Error('El PDF pasa de 4 MB. Comprímelo antes de subirlo.');
      mensaje('Subiendo…');
      const r = await api('subir', { pdf: f });
      Object.assign(doc, r);
      if (!doc.titulo) doc.titulo = f.name.replace(/\.pdf$/i, '');
      marcar(); await cuerpo(); mensaje('PDF subido. Falta «Guardar borrador».');
    });
  } else if (t.dataset.excel !== undefined && t.files[0]) {
    await intentar(async () => {
      const r = leerLibro(await cargarXlsx(), await t.files[0].arrayBuffer(), datos.etapas);
      t.value = '';
      if (r.errores.length) {
        $('#pr-errores').innerHTML = `<p class="pr-msg mal">No se importó nada: ${r.errores.length} errores.</p><ul>${r.errores.slice(0, 100).map((x) => `<li>${esc(x.hoja)}, fila ${x.fila}: ${esc(x.msg)}</li>`).join('')}</ul>`;
        return;
      }
      if (!confirm(`Se importarán ${r.participantes.length} participantes, ${r.evaluaciones.length} evaluaciones y ${Object.keys(r.notas).length} notas, sustituyendo los actuales. ¿Seguir?`)) return;
      // Se conserva el permiso de quien no cambió de nombre
      const previos = new Map(datos.participantes.map((p) => [p.id, p]));
      datos.participantes = r.participantes.map((p) => ({ ...p, consentimiento: previos.get(p.id)?.nombre === p.nombre && previos.get(p.id).consentimiento === true }));
      datos.evaluaciones = r.evaluaciones; datos.notas = r.notas;
      marcar(); $('#pr-errores').innerHTML = ''; mensaje('Importado al borrador. Revisa y pulsa «Guardar borrador».');
    });
  }
}

async function guardar() {
  for (const l of ['participantes', 'evaluaciones']) {
    if (datos[l].some((x) => !ID_VALIDO.test(x.id))) throw new Error('Hay un id no válido en ' + l + '.');
  }
  cargarBorrador(await api('guardar', { body: { anio, rev: servidor.rev, datos } }));
  panel();
}

async function alPulsar(e) {
  const p = e.target.closest('[data-pestana]');
  if (p) { pestana = p.dataset.pestana; zona.querySelectorAll('[data-pestana]').forEach((b) => b.classList.toggle('activa', b === p)); mensaje(''); return cuerpo(); }
  const b = e.target.closest('[data-accion]');
  if (!b) return;
  const [accion, arg] = b.dataset.accion.split(':');
  if (accion === 'volver') return salirDelPanel();
  if (accion === 'previa-cerrar') return panel();
  b.disabled = true;
  await intentar(async () => {
    if (accion === 'salir') { if (sucio && !confirm('Hay cambios sin guardar. ¿Salir?')) return; sucio = false; await api('salir', { body: {} }); salirDelPanel(); }
    else if (accion === 'nuevo-anio') {
      if (sucio) throw new Error('Guarda antes de crear otro año.');
      const n = prompt('Año nuevo:', String((listaAnios.length ? Math.max(...listaAnios) + 1 : 2027)));
      if (!n) return;
      cargarBorrador(await api('crear-anio', { body: { anio: Number(n) } })); panel();
    } else if (accion === 'anadir') { datos[pestana].push(LISTAS[pestana][0]()); marcar(); await cuerpo(); }
    else if (accion === 'quitar') { if (confirm('¿Quitar esta fila?')) { datos[pestana].splice(Number(arg), 1); marcar(); await cuerpo(); } }
    else if (accion === 'guardar') { await guardar(); mensaje('Borrador guardado.'); }
    else if (accion === 'previa') {
      await guardar();
      zona.innerHTML = `<div class="pr-barra"><b>Vista previa (no publicada)</b>${boton('previa-cerrar', 'Volver al panel', 'primario')}</div><div id="pr-previa"></div>`;
      pintarAnio($('#pr-previa'), servidor.vistaPrevia, { anio, borrador: true });
    } else if (accion === 'publicar') {
      await guardar();
      if (!confirm(`¿Publicar ${anio}? Lo verá cualquiera.`)) return;
      cargarBorrador(await api('publicar', { body: { anio, rev: servidor.rev } })); panel();
      mensaje('Publicado. Puede tardar hasta un minuto en verse.');
    } else if (accion === 'restaurar') {
      if (sucio && !confirm('Se perderán los cambios sin guardar. ¿Seguir?')) return;
      cargarBorrador(await api('restaurar', { body: { anio, rev: servidor.rev, version: arg } })); panel();
      mensaje('Versión restaurada en el borrador.');
    } else if (accion === 'plantilla') {
      const bytes = crearPlantilla(await cargarXlsx(), datos);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      a.download = `preseleccion-${anio}.xlsx`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } else if (accion === 'baja') {
      if (confirm('¿Quitar el acceso a este moderador?')) { await api('moderadores', { body: { op: 'quitar', id: arg } }); await cuerpo(); }
    }
  });
  b.disabled = false;
}
