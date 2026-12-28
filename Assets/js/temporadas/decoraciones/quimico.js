// Cumpleaños de grandes químicos, con retratos dibujados para el Sitial.
import { tarjeta } from './comun.js';
import { mmdd } from '../calendario.js';

const PIEL = '#f1c9a5';
const cara = (extra = '') => `<circle cx="60" cy="58" r="25" fill="${PIEL}"/><circle cx="51" cy="56" r="2.6"/><circle cx="69" cy="56" r="2.6"/>${extra}`;
const boca = '<path d="M52 70q8 6 16 0" fill="none" stroke="#7a3f12" stroke-width="2.2" stroke-linecap="round"/>';
const gafas = '<g fill="none" stroke="#333" stroke-width="1.8"><circle cx="51" cy="56" r="7"/><circle cx="69" cy="56" r="7"/><path d="M58 56h4"/></g>';
const busto = color => `<path d="M18 120q4-34 42-34t42 34z" fill="${color}"/>`;

export const QUIMICOS = {
  '02-08': { nombre: 'Dmitri Mendeléyev', en: 'Dmitri Mendeleev', anio: 1834,
    dato: ['Ordenó los elementos y dejó huecos para los que faltaban.', 'He ordered the elements and left gaps for the missing ones.'],
    dibujo: `${busto('#3b4252')}<path d="M30 62q-6-46 30-46t30 46l-6 12H36z" fill="#d9d4c7"/>${cara()}<path d="M36 64q10 8 24 2q14 6 24-2q2 36-24 46q-26-10-24-46z" fill="#e8e3d6"/><path d="M50 68q10-6 20 0" fill="none" stroke="#bdb7a6" stroke-width="3"/>` },
  '02-28': { nombre: 'Linus Pauling', en: 'Linus Pauling', anio: 1901,
    dato: ['Dos premios Nobel: de Química (1954) y de la Paz (1962).', 'Two Nobel Prizes: Chemistry (1954) and Peace (1962).'],
    dibujo: `${busto('#6b5b4a')}<circle cx="37" cy="52" r="10" fill="#e6e6ea"/><circle cx="83" cy="52" r="10" fill="#e6e6ea"/>${cara(boca)}<path d="M30 40q8-22 40-18q24 3 20 18q-28-10-60 0z" fill="#2b2b33"/><circle cx="62" cy="21" r="3" fill="#2b2b33"/>` },
  '05-12': { nombre: 'Dorothy Hodgkin', en: 'Dorothy Hodgkin', anio: 1910,
    dato: ['Nobel de Química 1964: descifró con rayos X moléculas como la vitamina B12.', 'Chemistry Nobel 1964: solved molecules such as vitamin B12 with X-rays.'],
    dibujo: `${busto('#2f7d6d')}<g fill="#a8835a"><circle cx="38" cy="46" r="13"/><circle cx="48" cy="33" r="13"/><circle cx="65" cy="31" r="13"/><circle cx="79" cy="42" r="13"/><circle cx="85" cy="58" r="9"/><circle cx="35" cy="60" r="9"/></g>${cara(boca)}<path d="M36 46q24-4 44-12q4 6 4 14q-4-18-24-16q-18 0-24 14z" fill="#a8835a"/>` },
  '07-25': { nombre: 'Rosalind Franklin', en: 'Rosalind Franklin', anio: 1920,
    dato: ['Su "Foto 51" fue clave para descifrar la doble hélice del ADN.', 'Her "Photo 51" was key to solving the DNA double helix.'],
    dibujo: `${busto('#8a3b57')}<path d="M29 82q-8-62 31-62t31 62l-14-4q6-20 2-34q-18 2-36-6q-8 20 0 40z" fill="#3a241c"/>${cara(boca)}<path d="M35 48q2-22 27-22q21 2 23 22q-14 0-24-12q-10 12-26 12z" fill="#3a241c"/>` },
  '08-26': { nombre: 'Antoine Lavoisier', en: 'Antoine Lavoisier', anio: 1743,
    dato: ['La masa se conserva: con él la química aprendió a pesar.', 'Mass is conserved: with him chemistry learned to weigh.'],
    dibujo: `${busto('#2b4a7a')}<path d="M50 88l10 22 10-22z" fill="#fff"/><g fill="#ecebe6" stroke="#cfccc2"><circle cx="34" cy="50" r="11"/><circle cx="32" cy="68" r="10"/><circle cx="86" cy="50" r="11"/><circle cx="88" cy="68" r="10"/></g>${cara(boca)}<path d="M34 46q2-24 26-24t26 24q-12-12-26-10q-14-2-26 10z" fill="#ecebe6"/>` },
  '11-07': { nombre: 'Marie Curie', en: 'Marie Curie', anio: 1867,
    dato: ['Dos Nobel en dos ciencias: Física (1903) y Química (1911).', 'Two Nobels in two sciences: Physics (1903) and Chemistry (1911).'],
    dibujo: `${busto('#2b2b33')}<circle cx="60" cy="24" r="14" fill="#8d7560"/><path d="M31 66q-6-42 29-42t29 42z" fill="#8d7560"/>${cara(boca)}<path d="M36 50q4-20 24-20t24 20q-12-10-24-8q-12-2-24 8z" fill="#8d7560"/>` }
};

export function montar({ raiz, lang, fecha }) {
  const q = QUIMICOS[mmdd(fecha)];
  if (!q) return () => {};
  const en = lang === 'en';
  const nombre = en ? q.en : q.nombre;
  const t = tarjeta(raiz, 'temp-quimico', `<button type="button" class="temp-figura" aria-label="${nombre}">
    <svg viewBox="0 0 120 120" width="130" aria-hidden="true"><circle cx="60" cy="60" r="59" fill="#f6e7b8" stroke="#c9a227" stroke-width="2"/>
    <clipPath id="temp-marco"><circle cx="60" cy="60" r="57"/></clipPath><g clip-path="url(#temp-marco)">${q.dibujo}${mmdd(fecha) === '02-28' || mmdd(fecha) === '05-12' ? gafas : ''}</g></svg></button>
    <p class="temp-titulo">${nombre} · ${q.anio}</p>`);
  if (!t) return () => {};
  t.caja.querySelector('button').addEventListener('click', () => { t.dato.textContent = q.dato[en ? 1 : 0]; });
  return t.quitar;
}
