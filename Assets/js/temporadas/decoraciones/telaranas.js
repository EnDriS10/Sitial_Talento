// Telarañas en algunas tarjetas; cuáles y en qué esquina cambia cada día.
import { TARJETAS, azarDelDia } from './comun.js';

// Hilos radiales desde la esquina y arcos que cuelgan entre ellos.
export function dibujoTelarana(azar, conArana) {
  const angulos = [0, 18, 37, 55, 73, 90].map(a => a * Math.PI / 180);
  const punto = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  const radios = angulos.map(a => `M0 0L${punto(a, 96)}`).join('');
  const arcos = [20, 38, 58, 80].map(r => angulos.slice(1).map((a, i) => {
    const medio = (a + angulos[i]) / 2;
    return `M${punto(angulos[i], r)}Q${punto(medio, r * (0.78 + azar() * 0.08))} ${punto(a, r)}`;
  }).join('')).join('');
  const arana = conArana ? `<g class="temp-arana"><path d="M52 34V68" /><ellipse cx="52" cy="74" rx="4.5" ry="6" fill="currentColor"/>
    <circle cx="52" cy="67" r="3" fill="currentColor"/>
    <path d="M49 71l-7-4-3 5M49 74l-8 1-2 5M49 77l-6 5 0 4M55 71l7-4 3 5M55 74l8 1 2 5M55 77l6 5 0 4"/></g>` : '';
  return `<svg viewBox="0 0 100 100" width="100%" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round" aria-hidden="true">
    <path d="${radios}${arcos}"/>${arana}</svg>`;
}

export function colocarTelaranas(raiz, fecha) {
  const azar = azarDelDia(fecha);
  const tarjetas = [...raiz.querySelectorAll(TARJETAS)]
    .map(el => ({ el, orden: azar() })).sort((a, b) => a.orden - b.orden);
  const cuantas = Math.min(tarjetas.length, Math.max(2, Math.round(tarjetas.length * 0.4)));
  const puestas = tarjetas.slice(0, cuantas).map(({ el }, i) => {
    const antes = el.style.position;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const tela = document.createElement('span');
    tela.className = `temp-tela temp-esquina-${Math.floor(azar() * 2)}`; // arriba izquierda o derecha
    tela.innerHTML = dibujoTelarana(azar, i % 3 === 0);
    el.appendChild(tela);
    return { el, tela, antes };
  });
  return () => puestas.forEach(({ el, tela, antes }) => { tela.remove(); el.style.position = antes; });
}
