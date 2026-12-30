// Comunicación con /api/preseleccion, textos y datos de EJEMPLO (inventados).
import { rankingSelectiva, rankingGeneral } from './promedios.js';

export const idioma = () => (window._lang === 'en' ? 'en' : 'es');
export const tx = (es, en) => (idioma() === 'en' ? en : es);
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export class ErrorApi extends Error {
  constructor(msg, estado) { super(msg); this.estado = estado; }
}

export async function api(accion, { params = {}, body, bytes } = {}) {
  const q = new URLSearchParams({ a: accion, ...params });
  const op = { cache: 'no-store' };
  if (body !== undefined) Object.assign(op, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (bytes) Object.assign(op, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes });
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

// Sube un PDF en trozos de 1 MB; cada trozo se reintenta si la conexión falla
export async function subirPdf(archivo, avance) {
  const TROZO = 1024 * 1024;
  if (archivo.size > 25 * TROZO) throw new Error('El PDF pasa de 25 MB. Comprímelo antes de subirlo.');
  const subida = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const partes = Math.max(1, Math.ceil(archivo.size / TROZO));
  for (let i = 0; i < partes; i++) {
    avance(Math.round(i / partes * 100));
    for (let intento = 1; ; intento++) {
      try { await api('parte', { params: { subida, i }, bytes: archivo.slice(i * TROZO, (i + 1) * TROZO) }); break; }
      catch (e) {
        if (intento >= 4 || e.estado === 401) throw e;
        await new Promise((ok) => setTimeout(ok, intento * 1500));
      }
    }
  }
  return api('subir-fin', { body: { subida, partes } });
}

export const urlPdf = (anio, id, extra = {}) => '/api/preseleccion?' + new URLSearchParams({ a: 'pdf', anio, doc: id, ...extra });

// ── Ejemplo (/Preseleccion?demo): nombres y notas completamente inventados ──
export function demo() {
  const participantes = [{ id: 'a', nombre: 'Estudiante Ejemplo Uno', provincia: 'Provincia A' }, { id: 'b', nombre: 'Estudiante Ejemplo Dos', provincia: 'Provincia B' }, { id: 'c', nombre: 'Estudiante Ejemplo Tres', provincia: 'Provincia C' }];
  const preguntas = [{ max: 20 }, { max: 20 }, { max: 10 }];
  const selectivas = [
    { id: 's1', nombre: 'Selectiva 1', fecha: '2027-02-15', preguntas, puntos: { a: [18, 15, 9], b: [20, 12, 7], c: [11, 17, 8] } },
    { id: 's2', nombre: 'Selectiva 2', fecha: '2027-03-15', preguntas, puntos: { a: [16, 19, 7], b: [17, 18, 9], c: [14, 13, 6] } },
  ];
  return {
    minimo: 2,
    selectivas: selectivas.map((s) => ({ ...s, filas: rankingSelectiva(s, participantes) })),
    general: rankingGeneral(selectivas, participantes, 2),
    materiales: [{ id: 'x', tipo: 'selectiva', titulo: 'Examen de ejemplo', url: 'Assets/docs/home.pdf' }],
    avisos: [{ fecha: '2027-01-10', texto_es: 'Aviso de ejemplo: aquí irán las orientaciones.', texto_en: 'Sample notice: the guidelines will appear here.' }],
    calendario: [{ fecha: '2027-02-15', actividad: 'Selectiva 1' }, { fecha: '2027-03-15', actividad: 'Selectiva 2' }],
    profesores: [{ nombre: 'Profesora Ejemplo', tema: 'Química Orgánica', foto: '' }],
    acuerdo: null,
  };
}
