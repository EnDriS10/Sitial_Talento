// 10 de marzo: cumpleaños del Sitial (nació en 2026). Tarta con velitas que se soplan al tocarla.
import { tarjeta } from './comun.js';
import { edad } from '../mensajes.js';

const COLORES = ['#e5383b', '#1fc7a6', '#f4b400', '#8b5cf6', '#3b82f6']; // colores a la llama
const llama = (x, y, i) => `<g class="temp-llama" style="animation-delay:${i * 0.13}s">
  <path d="M${x} ${y - 13}q7 9 0 13q-7-4 0-13z" fill="#ffb020"/><path d="M${x} ${y - 7}q3 4 0 6q-3-2 0-6z" fill="#fff3b0"/></g>
  <path class="temp-humo" d="M${x} ${y - 3}q-5-6 0-11t0-11" fill="none" stroke="#9aa7b5" stroke-width="2" stroke-linecap="round"/>`;

function tarta(anios) {
  const velitas = [48, 70, 150, 172].map((x, i) =>
    `<rect x="${x - 3}" y="70" width="6" height="24" rx="2" fill="${COLORES[i]}"/>
     <path d="M${x - 3} 77l6-4M${x - 3} 86l6-4" stroke="#fff" stroke-width="1.6"/>${llama(x, 68, i)}`).join('');
  // la vela grande lleva la edad
  const numero = `<text x="110" y="92" text-anchor="middle" font-size="40" font-weight="800" fill="#f4c542" stroke="#8a5a00" stroke-width="1.6">${anios}</text>${llama(110, 58, 4)}`;
  const gotas = (x0, y, ancho) => {
    let d = `M${x0} ${y}h${ancho}v8`;
    for (let x = x0 + ancho; x > x0; x -= 16) d += `q-4 ${9 + (x % 3) * 4} -8 0t-8 0`;
    return d + 'z';
  };
  const grageas = Array.from({ length: 22 }, (_, i) =>
    `<rect x="${36 + (i * 43) % 148}" y="${134 + (i * 17) % 24}" width="6" height="2.4" rx="1.2" fill="${COLORES[i % 5]}" transform="rotate(${(i * 67) % 180} ${39 + (i * 43) % 148} ${135 + (i * 17) % 24})"/>`).join('');
  return `<svg viewBox="0 0 220 190" width="100%" aria-hidden="true">
    <ellipse cx="110" cy="174" rx="102" ry="12" fill="#c9d2de"/><ellipse cx="110" cy="171" rx="102" ry="11" fill="#eef2f8"/>
    <rect x="28" y="118" width="164" height="52" rx="10" fill="#d99a5b"/>${grageas}
    <path d="${gotas(28, 116, 164)}" fill="#f48fb1"/>
    <rect x="40" y="94" width="140" height="28" rx="9" fill="#f3c98b"/>
    <path d="${gotas(40, 92, 140)}" fill="#fff7fb" stroke="#f1c6da"/>
    ${velitas}${numero}
    <path d="M110 138l14 8v16l-14 8-14-8v-16z" fill="#002a8f" stroke="#f4c542" stroke-width="2"/><circle cx="110" cy="154" r="7" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`;
}

export function montar({ raiz, lang, fecha }) {
  const e = edad(fecha.getFullYear());
  const t = tarjeta(raiz, 'temp-cumple', `<button type="button" class="temp-figura" aria-pressed="false"
    aria-label="${lang === 'en' ? 'Birthday cake' : 'Tarta de cumpleaños'}">${tarta(e.n)}</button>`);
  if (!t) return () => {};
  const texto = lang === 'en' ? `Sitial de Talentos Cubanos turns ${e.n}! 🎉` : `¡El Sitial de Talentos Cubanos cumple ${e.es}! 🎉`;
  t.dato.textContent = texto;
  const boton = t.caja.querySelector('button');
  const relojes = new Set();
  boton.addEventListener('click', () => {
    const sopladas = t.caja.classList.toggle('temp-sopladas');
    boton.setAttribute('aria-pressed', sopladas);
    if (!sopladas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 30; i++) {
      const c = document.createElement('i');
      c.className = 'temp-confeti';
      c.style.background = COLORES[i % 5];
      c.style.setProperty('--x', `${Math.random() * 220 - 110}px`);
      c.style.setProperty('--y', `${-30 - Math.random() * 90}px`);
      t.caja.appendChild(c);
      const id = setTimeout(() => { c.remove(); relojes.delete(id); }, 1500);
      relojes.add(id);
    }
  });
  return () => { relojes.forEach(clearTimeout); t.quitar(); };
}
