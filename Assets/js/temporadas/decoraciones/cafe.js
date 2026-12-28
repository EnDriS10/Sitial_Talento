// 17 de noviembre: un matraz de café que burbujea y se vacía a sorbos.
import { tarjeta } from './comun.js';
const MATRAZ = 'M48 20h24v30l30 60q4 12-10 12H28q-14 0-10-12l30-60z';

export function montar({ raiz, lang }) {
  const burbujas = Array.from({ length: 9 }, (_, i) =>
    `<circle class="temp-pompa" cx="${36 + (i * 17) % 50}" cy="114" r="${2 + i % 3}" style="animation-delay:${i * 0.23}s"/>`).join('');
  const t = tarjeta(raiz, 'temp-cafe', `<button type="button" class="temp-figura" aria-label="${lang === 'en' ? 'Coffee' : 'Café'}">
    <svg viewBox="0 0 120 130" width="120"><defs><clipPath id="temp-matraz"><path d="${MATRAZ}"/></clipPath></defs>
    <g clip-path="url(#temp-matraz)"><g class="temp-liquido"><rect y="55" width="120" height="90" fill="#6f4327"/>
    <ellipse cx="60" cy="55" rx="50" ry="4" fill="#b98a5e"/></g><g fill="#e9cba8">${burbujas}</g></g>
    <path d="${MATRAZ}" fill="none" stroke="#5c7186" stroke-width="3"/>
    <path class="temp-vapor" d="M52 16q-6-6 0-12M66 16q6-6 0-12" fill="none" stroke="#9aa7b5" stroke-width="2"/></svg></button>`);
  if (!t) return () => {};
  const liquido = t.caja.querySelector('.temp-liquido');
  const pompas = [...t.caja.querySelectorAll('.temp-pompa')];
  let n = 0;
  t.caja.querySelector('button').addEventListener('click', () => {
    n = (n + 1) % 4; // tres sorbos y se rellena
    liquido.style.translate = `0 ${n * 22}px`;
    pompas.forEach(p => {
      p.style.visibility = n === 3 ? 'hidden' : '';
      p.getAnimations().forEach(a => { a.cancel(); a.play(); });
    });
  });
  return t.quitar;
}
