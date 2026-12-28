// 14 de febrero: dos átomos que se acercan y forman un enlace covalente.
import { tarjeta } from './comun.js';
const atomo = (x, lado) => `<g class="temp-atomo ${lado}"><circle cx="${x}" cy="50" r="32" fill="#ff6b8b"/>
  <circle cx="${x - 9}" cy="44" r="3"/><circle cx="${x + 9}" cy="44" r="3"/>
  <path d="M${x - 9} 58q9 9 18 0" fill="none" stroke="#222" stroke-width="2"/>
  <text x="${x}" y="76" text-anchor="middle" font-size="12" fill="#fff">H</text></g>`;

export function montar({ raiz, lang }) {
  const t = tarjeta(raiz, 'temp-amor', `<button type="button" class="temp-figura" aria-pressed="false" aria-label="H₂">
    <svg viewBox="0 0 220 100" width="100%">${atomo(55, 'izq')}${atomo(165, 'der')}
    <g class="temp-electrones"><circle cx="110" cy="42" r="5" fill="#2563eb"/><circle cx="110" cy="58" r="5" fill="#2563eb"/></g></svg></button>`);
  if (!t) return () => {};
  const boton = t.caja.querySelector('button');
  const textos = lang === 'en' ? ['', 'H₂: sharing is caring'] : ['', 'H₂: compartir es querer'];
  t.dato.textContent = textos[0];
  boton.addEventListener('click', () => {
    const unidos = t.caja.classList.toggle('temp-unidos');
    boton.setAttribute('aria-pressed', unidos);
    t.dato.textContent = textos[unidos ? 1 : 0];
  });
  return t.quitar;
}
