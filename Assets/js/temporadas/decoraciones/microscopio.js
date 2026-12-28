// 15 de enero, Día de la Ciencia Cubana: un microscopio que enfoca un hito distinto en cada toque.
import { tarjeta } from './comun.js';
export const HITOS = [
  { es: '1861: nace la Academia de Ciencias de La Habana.', en: '1861: the Havana Academy of Sciences is founded.' },
  { es: '1881: Finlay señala al mosquito como transmisor de la fiebre amarilla.', en: '1881: Finlay points to the mosquito as the carrier of yellow fever.' },
  { es: '2004: se publica la vacuna sintética cubana contra Haemophilus influenzae tipo b.', en: '2004: Cuba publishes its synthetic vaccine against Haemophilus influenzae type b.' }
];
const VISTAS = [
  '<circle cx="92" cy="44" r="12" fill="#8fd18a"/><circle cx="118" cy="62" r="9" fill="#5fb3a1"/><circle cx="96" cy="68" r="6" fill="#c3e68a"/>',
  '<ellipse cx="106" cy="56" rx="16" ry="6" fill="#444"/><circle cx="87" cy="55" r="6" fill="#333"/><path d="M98 50l-6-14M108 50l2-16M116 50l10-12M98 62l-8 14M110 62l4 16M86 58L74 70" stroke="#333" stroke-width="1.6"/><ellipse cx="110" cy="42" rx="12" ry="5" fill="#bcd9ee" opacity=".8"/>',
  '<g stroke="#c0487a" stroke-width="3" fill="#f2a0c0"><path d="M76 62L92 46l18 16 18-18" fill="none"/><circle cx="76" cy="62" r="7"/><circle cx="92" cy="46" r="7"/><circle cx="110" cy="62" r="7"/><circle cx="128" cy="44" r="7"/></g>'
];

export function montar({ raiz, lang }) {
  const t = tarjeta(raiz, 'temp-micro', `<button type="button" class="temp-figura" aria-label="${lang === 'en' ? 'Microscope' : 'Microscopio'}">
    <svg viewBox="0 0 220 120" width="100%"><g fill="none" stroke="#5c7186" stroke-width="6" stroke-linecap="round">
      <path d="M18 112h46M32 112V96q-16-30 6-56M22 80h32M34 22l20 30"/></g><rect x="24" y="10" width="14" height="22" rx="3" fill="#33415c" transform="rotate(-34 31 21)"/>
    <circle cx="103" cy="56" r="44" fill="#f2f8ff" stroke="#33415c" stroke-width="4"/>
    <g class="temp-vista">${VISTAS[0]}</g></svg></button>`);
  if (!t) return () => {};
  const vista = t.caja.querySelector('.temp-vista');
  let i = -1;
  t.caja.querySelector('button').addEventListener('click', () => {
    i = (i + 1) % HITOS.length;
    vista.innerHTML = VISTAS[i];
    vista.getAnimations?.().forEach(a => { a.cancel(); a.play(); });
    t.dato.textContent = HITOS[i][lang];
  });
  return t.quitar;
}
