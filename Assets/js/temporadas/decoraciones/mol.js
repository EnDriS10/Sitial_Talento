// 23 de octubre: un topo de laboratorio ("mole" en inglés) cuenta hasta un mol.
import { tarjeta } from './comun.js';
const TOPO = `<svg viewBox="0 0 160 130" width="150" aria-hidden="true">
  <path d="M40 120V70a40 45 0 0 1 80 0v50z" fill="#7a5c4a"/>
  <path d="M50 120V88l30 14 30-14v32z" fill="#fff" stroke="#c9d2de"/>
  <g fill="none" stroke="#222" stroke-width="3"><circle cx="65" cy="62" r="11"/><circle cx="95" cy="62" r="11"/><path d="M76 62h8"/></g>
  <circle cx="65" cy="62" r="3"/><circle cx="95" cy="62" r="3"/>
  <ellipse cx="80" cy="78" rx="10" ry="7" fill="#f2a3a3"/><path d="M75 87h4v7h-4zM81 87h4v7h-4z" fill="#fff"/>
  <path d="M10 120q70-18 140 0z" fill="#8d6e3f"/></svg>`;

export function montar({ raiz, lang }) {
  const t = tarjeta(raiz, 'temp-mol', `<button type="button" class="temp-figura" aria-label="Mol">${TOPO}</button>`);
  if (!t) return () => {};
  const pasos = ['1', '12', '1000', '10⁶', '10¹²', '10¹⁸', '6,022 × 10²³'];
  let i = -1;
  t.caja.querySelector('button').addEventListener('click', () => {
    i = (i + 1) % pasos.length;
    t.dato.textContent = i === pasos.length - 1
      ? (lang === 'en' ? `${pasos[i].replace(',', '.')}: one mole!` : `${pasos[i]}: ¡un mol!`)
      : pasos[i];
  });
  return t.quitar;
}
