// 14 de marzo: un pastel de pi que va soltando decimales.
import { tarjeta } from './comun.js';
const PI = '3,14159265358979323846264338327950288';
export function montar({ raiz, lang }) {
  const t = tarjeta(raiz, 'temp-pi', `<button type="button" class="temp-figura" aria-label="Pi">
    <svg viewBox="0 0 160 100" width="150"><path d="M20 50h120l-14 40H34z" fill="#c98a4b"/><ellipse cx="80" cy="50" rx="64" ry="20" fill="#f2c078" stroke="#8a5a2b" stroke-width="3"/>
    <text x="80" y="61" text-anchor="middle" font-size="34" fill="#7a3f12">π</text></svg></button>`);
  if (!t) return () => {};
  let n = 4;
  t.caja.querySelector('button').addEventListener('click', () => {
    n = n >= PI.length ? 4 : n + 3;
    t.dato.textContent = PI.slice(0, n).replace(',', lang === 'en' ? '.' : ',') + '…';
  });
  return t.quitar;
}
