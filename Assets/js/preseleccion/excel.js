// Plantilla e importación de Excel. Todo se valida antes de tocar nada:
// si hay un solo error no se importa ninguna fila.
import { claveNota } from './promedios.js';

export const HOJAS = {
  Participantes: ['id', 'nombre', 'provincia', 'año escolar'],
  Evaluaciones: ['id_evaluacion', 'etapa', 'nombre', 'fecha', 'nota_maxima', 'peso'],
  Notas: ['id_participante', 'id_evaluacion', 'nota'],
};
export const ID_VALIDO = /^[A-Za-z0-9_.-]{1,30}$/;

const texto = (v) => String(v ?? '').trim();
const sinTildes = (v) => texto(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const numero = (v) => (typeof v === 'number' ? v : /^-?\d+([.,]\d+)?$/.test(texto(v)) ? Number(texto(v).replace(',', '.')) : NaN);

function fechaISO(v) {
  if (typeof v === 'number') return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10);
  let m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(texto(v));
  const s = m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : texto(v);
  const d = new Date(s + 'T00:00:00Z');
  return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : null;
}

// hojas: { Participantes: [[cabecera], [fila]…], Evaluaciones: …, Notas: … }
export function validarFilas(hojas, etapas) {
  const errores = [];
  const fallo = (hoja, fila, msg) => errores.push({ hoja, fila, msg });
  const filasDe = (nombre) => {
    const h = hojas[nombre];
    if (!h || !h.length) { fallo(nombre, 1, 'falta la hoja'); return []; }
    const cab = h[0].map(sinTildes);
    const cols = HOJAS[nombre].map((c) => cab.indexOf(sinTildes(c)));
    const faltan = HOJAS[nombre].filter((c, i) => cols[i] < 0);
    if (faltan.length) { fallo(nombre, 1, 'faltan las columnas: ' + faltan.join(', ')); return []; }
    return h.slice(1)
      .map((f, i) => ({ fila: i + 2, v: cols.map((c) => f[c]) }))
      .filter((f) => f.v.some((x) => texto(x) !== ''));
  };
  const revisarId = (hoja, fila, id, vistos) => {
    if (!ID_VALIDO.test(id)) fallo(hoja, fila, id ? `id «${id}» no válido (letras, números, . _ -)` : 'id vacío');
    else if (vistos.has(id)) fallo(hoja, fila, `id «${id}» repetido`);
    else { vistos.add(id); return true; }
    return false;
  };

  const participantes = [], idsP = new Set();
  for (const { fila, v } of filasDe('Participantes')) {
    const [id, nombre, provincia, grado] = v.map(texto);
    revisarId('Participantes', fila, id, idsP);
    if (!nombre || !provincia || !grado) fallo('Participantes', fila, 'hay celdas vacías');
    participantes.push({ id, nombre, provincia, grado });
  }

  const evaluaciones = [], idsE = new Set(), porId = new Map();
  for (const { fila, v } of filasDe('Evaluaciones')) {
    const id = texto(v[0]), nombre = texto(v[2]);
    revisarId('Evaluaciones', fila, id, idsE);
    const etapa = etapas.find((e) => e.id === texto(v[1]) || sinTildes(e.nombre_es) === sinTildes(v[1]));
    if (!etapa) fallo('Evaluaciones', fila, `la etapa «${texto(v[1])}» no existe en el calendario`);
    const fecha = fechaISO(v[3]), max = numero(v[4]), peso = numero(v[5]);
    if (!nombre) fallo('Evaluaciones', fila, 'nombre vacío');
    if (!fecha) fallo('Evaluaciones', fila, 'fecha no válida (usa AAAA-MM-DD)');
    if (!(max > 0)) fallo('Evaluaciones', fila, 'nota_maxima debe ser un número mayor que 0');
    if (!(peso > 0)) fallo('Evaluaciones', fila, 'peso debe ser un número mayor que 0');
    const ev = { id, etapa: etapa ? etapa.id : '', nombre, fecha, nota_maxima: max, peso };
    evaluaciones.push(ev);
    porId.set(id, ev);
  }

  const notas = {};
  for (const { fila, v } of filasDe('Notas')) {
    const p = texto(v[0]), e = texto(v[1]), bruto = texto(v[2]).toUpperCase();
    if (!idsP.has(p)) fallo('Notas', fila, p ? `el participante «${p}» no existe` : 'id_participante vacío');
    if (!idsE.has(e)) fallo('Notas', fila, e ? `la evaluación «${e}» no existe` : 'id_evaluacion vacío');
    if (claveNota(p, e) in notas) fallo('Notas', fila, `nota repetida para ${p} en ${e}`);
    let n = bruto === 'NP' || bruto === 'PEND' ? bruto : numero(v[2]);
    if (bruto === '') fallo('Notas', fila, 'nota vacía (escribe un número, NP o PEND)');
    else if (typeof n === 'number') {
      const max = porId.get(e)?.nota_maxima;
      if (!(n >= 0) || (max > 0 && n > max)) fallo('Notas', fila, `nota «${texto(v[2])}» fuera de rango (0–${max ?? '?'}; o NP, PEND)`);
    }
    notas[claveNota(p, e)] = n;
  }
  return errores.length ? { errores } : { errores, participantes, evaluaciones, notas };
}

export function leerLibro(XLSX, buffer, etapas) {
  const libro = XLSX.read(new Uint8Array(buffer), { type: 'array' });
  const hojas = {};
  for (const n of Object.keys(HOJAS)) {
    if (libro.Sheets[n]) hojas[n] = XLSX.utils.sheet_to_json(libro.Sheets[n], { header: 1, raw: true, defval: '', blankrows: true });
  }
  return validarFilas(hojas, etapas);
}

// Plantilla con los datos actuales del año (así se puede descargar, completar y volver a subir)
export function crearPlantilla(XLSX, datos) {
  const libro = XLSX.utils.book_new();
  const etapa = (id) => datos.etapas.find((e) => e.id === id)?.nombre_es || id;
  const filas = {
    Participantes: datos.participantes.map((p) => [p.id, p.nombre, p.provincia, p.grado]),
    Evaluaciones: datos.evaluaciones.map((e) => [e.id, etapa(e.etapa), e.nombre, e.fecha, e.nota_maxima, e.peso]),
    Notas: Object.entries(datos.notas).map(([k, n]) => [...k.split('|'), n]),
  };
  for (const [nombre, cab] of Object.entries(HOJAS)) {
    const hoja = XLSX.utils.aoa_to_sheet([cab, ...filas[nombre]]);
    hoja['!cols'] = cab.map((c) => ({ wch: Math.max(14, c.length + 2) }));
    XLSX.utils.book_append_sheet(libro, hoja, nombre);
  }
  return XLSX.write(libro, { type: 'array', bookType: 'xlsx' });
}
