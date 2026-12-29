// Comunicación con /api/preseleccion, textos y datos de EJEMPLO (inventados).
import { tablaEtapa } from './promedios.js';

export const idioma = () => (window._lang === 'en' ? 'en' : 'es');
export const tx = (es, en) => (idioma() === 'en' ? en : es);
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export class ErrorApi extends Error {
  constructor(msg, estado) { super(msg); this.estado = estado; }
}

export async function api(accion, { params = {}, body, pdf } = {}) {
  const q = new URLSearchParams({ a: accion, ...params });
  const op = { cache: 'no-store' };
  if (body !== undefined) Object.assign(op, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (pdf) Object.assign(op, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: pdf });
  let r, j;
  try {
    r = await fetch('/api/preseleccion?' + q, op);
    j = await r.json();
  } catch (e) {
    throw new ErrorApi('No hay conexión con el servidor. Inténtalo de nuevo.', r?.status || 0);
  }
  if (!r.ok) throw new ErrorApi(j.error || 'Error ' + r.status, r.status);
  return j;
}

export const urlPdf = (anio, id, extra = {}) => '/api/preseleccion?' + new URLSearchParams({ a: 'pdf', anio, doc: id, ...extra });

// ── Ejemplo (/Preseleccion?demo): nombres y notas completamente inventados ──
export function demo() {
  const d = {
    etapas: [
      { id: 'e1', nombre_es: 'Primera etapa', nombre_en: 'First round', fecha: '2027-02-15', hora: '09:00', estado: 'terminada', resultados: true },
      { id: 'e2', nombre_es: 'Segunda etapa', nombre_en: 'Second round', fecha: '2027-04-05', hora: '09:00', estado: 'pendiente', resultados: false },
    ],
    evaluaciones: [{ id: 't1', etapa: 'e1', nombre: 'Teórico', nota_maxima: 100, peso: 3 }, { id: 't2', etapa: 'e1', nombre: 'Práctico', nota_maxima: 40, peso: 2 }],
    participantes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    notas: { 'a|t1': 82, 'a|t2': 33, 'b|t1': 90, 'b|t2': 'NP', 'c|t1': 71, 'c|t2': 36 },
  };
  const quien = { a: { codigo: 'P-1024', nombre: 'Estudiante Ejemplo', provincia: 'Provincia de ejemplo', grado: '12.º' }, b: { codigo: 'P-2048' }, c: { codigo: 'P-4096' } };
  const filas = tablaEtapa(d, 'e1');
  return {
    avisos: [{ fecha: '2027-01-10', texto_es: 'Esto es un aviso de ejemplo: aquí irán las orientaciones de la preselección.', texto_en: 'This is a sample notice: the selection guidelines will appear here.' }],
    etapas: d.etapas,
    documentos: [
      { id: 'm', tipo: 'material', titulo: 'Material de ejemplo', etapa: 'e1', publicar: '', abreUtc: null, disponible: true, url: 'Assets/docs/home.pdf' },
      { id: 'x', tipo: 'examen', titulo: 'Examen de ejemplo', etapa: 'e2', publicar: '2027-04-05T09:00', abreUtc: Date.UTC(2027, 3, 5, 13), disponible: false },
    ],
    profesores: [{ nombre: 'Profesora Ejemplo', tema: 'Química Orgánica', foto: '' }, { nombre: 'Profesor Ejemplo', tema: 'Fisicoquímica', foto: '' }],
    participantes: [{ etapa: 'e1', personas: ['a', 'b', 'c'].map((k) => quien[k]) }],
    resultados: [{ etapa: 'e1', evaluaciones: d.evaluaciones, filas: filas.map((f) => ({ ...quien[f.pid], notas: f.notas, promedio: f.promedio, posicion: f.posicion, provisional: f.provisional })) }],
    acuerdo: null,
  };
}
