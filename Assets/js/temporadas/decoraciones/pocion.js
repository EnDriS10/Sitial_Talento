// Poción de col lombarda: cada toque añade algo y el indicador cambia de color.
export const PASOS = [
  { color: '#8e44ad', es: 'Jugo de col lombarda: neutro, morado.', en: 'Red cabbage juice: neutral, purple.' },
  { color: '#e5383b', es: '+ vinagre: medio ácido, rojo.', en: '+ vinegar: acidic, red.' },
  { color: '#8e44ad', es: '+ bicarbonato: de vuelta al morado.', en: '+ baking soda: back to purple.' },
  { color: '#1f9d8a', es: '+ más base: verde azulado.', en: '+ more base: blue-green.' },
  { color: '#e3c21a', es: '+ base fuerte: amarillo. ¡No la bebas!', en: '+ strong base: yellow. Do not drink it!' }
];

export function crearPocion(lang, alCambiar) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'temp-pocion';
  b.setAttribute('aria-label', lang === 'en' ? 'Potion' : 'Poción');
  b.innerHTML = `<svg viewBox="0 0 50 72" width="46" aria-hidden="true">
    <path class="temp-caldo" d="M14 40h22l8 17q4 10-6 11H12Q2 67 6 57z" fill="${PASOS[0].color}"/>
    <path d="M18 8h14v18l13 31q5 12-7 13H12Q0 69 5 57l13-31z" fill="none" stroke="#7d8aa0" stroke-width="2.5"/>
    <rect x="16" y="3" width="18" height="6" rx="2" fill="#8a6d3b"/>
    <g fill="#fff" opacity=".8"><circle class="temp-pompa" cx="18" cy="62" r="2.5"/><circle class="temp-pompa" cx="28" cy="64" r="2" style="animation-delay:.5s"/><circle class="temp-pompa" cx="35" cy="62" r="3" style="animation-delay:1s"/></g></svg>`;
  const caldo = b.querySelector('.temp-caldo');
  let i = 0;
  b.addEventListener('click', () => {
    i = (i + 1) % PASOS.length;
    caldo.style.fill = PASOS[i].color;
    alCambiar(PASOS[i][lang]);
  });
  return b;
}
