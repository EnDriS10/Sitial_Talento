// 8 de marzo: un jardín de cristales que crece al tocarlo.
import { tarjeta } from './comun.js';
const SALES = [['#2f6fe0', 'CuSO₄·5H₂O'], ['#8e44ad', 'KCr(SO₄)₂·12H₂O'], ['#e8749a', 'CoCl₂·6H₂O'], ['#35a86b', 'NiSO₄·6H₂O'], ['#f4b400', 'K₂CrO₄']];

export function montar({ raiz }) {
  const cristales = SALES.map(([color], i) => {
    const x = 30 + i * 40, h = 45 + (i % 3) * 14;
    return `<path class="temp-cristal" style="animation-delay:${i * 0.2}s" fill="${color}"
      d="M${x - 12} 110V${110 - h}L${x} ${96 - h}L${x + 12} ${110 - h}V110z"/>`;
  }).join('');
  const t = tarjeta(raiz, 'temp-cristales', `<button type="button" class="temp-figura" aria-label="CuSO₄">
    <svg viewBox="0 0 220 120" width="100%">${cristales}<path d="M8 110h204v8H8z" fill="#8a94a6"/></svg></button>`);
  if (!t) return () => {};
  let i = 0;
  t.caja.querySelector('button').addEventListener('click', () => {
    t.dato.textContent = SALES[i++ % SALES.length][1];
    t.caja.querySelectorAll('.temp-cristal').forEach(c => c.getAnimations().forEach(a => { a.cancel(); a.play(); }));
  });
  return t.quitar;
}
