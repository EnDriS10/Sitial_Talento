// 22 de diciembre, Día del Educador: un catalizador con birrete que baja la energía de activación.
import { tarjeta } from './comun.js';
const ALTA = 'M10 96H40C70 96 80 14 110 14S150 112 185 112H210';
const BAJA = 'M10 96H40C70 96 80 58 110 58S150 112 185 112H210';

export function montar({ raiz, lang }) {
  const en = lang === 'en';
  const t = tarjeta(raiz, 'temp-birrete', `<button type="button" class="temp-figura" aria-pressed="false" aria-label="${en ? 'Catalyst' : 'Catalizador'}">
    <svg viewBox="0 0 220 124" width="100%">
    <path d="${ALTA}" fill="none" stroke="#9aa7b5" stroke-width="2" stroke-dasharray="5 4"/>
    <path class="temp-camino" d="${ALTA}" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(184 58)"><circle r="20" fill="#c9d2de" stroke="#5c7186" stroke-width="2"/>
      <circle cx="-7" cy="-1" r="2.5"/><circle cx="7" cy="-1" r="2.5"/><path d="M-7 8q7 6 14 0" fill="none" stroke="#222" stroke-width="2"/>
      <path d="M0-34l26 9-26 9-26-9z" fill="#1c2340"/><path d="M-12-21v7q12 6 24 0v-7" fill="#2b3461"/><path d="M20-24v14" stroke="#f4b400" stroke-width="2"/><circle cx="20" cy="-9" r="3" fill="#f4b400"/></g></svg></button>`);
  if (!t) return () => {};
  const boton = t.caja.querySelector('button'), camino = t.caja.querySelector('.temp-camino');
  boton.addEventListener('click', () => {
    const con = boton.getAttribute('aria-pressed') !== 'true';
    boton.setAttribute('aria-pressed', con);
    camino.setAttribute('d', con ? BAJA : ALTA);
    t.dato.textContent = !con ? '' : en
      ? 'A good teacher, like a catalyst: lowers the barrier without taking your place.'
      : 'Como un catalizador, un buen profe baja la barrera sin hacer el camino por ti.';
  });
  return t.quitar;
}
