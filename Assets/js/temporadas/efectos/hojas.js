import { caida } from './caida.js';
// [claro, medio, oscuro]
const COLORES = [['#ffb347', '#d9631e', '#8f3a0c'], ['#ffd966', '#e0a106', '#9a6a00'], ['#e8654a', '#b32d17', '#6e1608'], ['#c9a15a', '#8c5a24', '#5a360f']];
function forma(g, s, variante) {
  g.beginPath();
  if (variante === 0) { // ovalada con punta
    g.moveTo(0, -s); g.bezierCurveTo(s, -s * 0.5, s * 0.7, s * 0.6, 0, s * 0.85); g.bezierCurveTo(-s * 0.7, s * 0.6, -s, -s * 0.5, 0, -s);
  } else {
    const puntas = variante === 1
      ? [[0, -1], [.22, -.5], [.75, -.65], [.55, -.2], [1, 0], [.5, .2], [.6, .65], [.12, .45], [0, .8]]   // arce
      : [[0, -1], [.35, -.7], [.25, -.45], [.65, -.3], [.4, -.05], [.7, .25], [.35, .35], [.4, .65], [0, .85]]; // roble
    puntas.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s)));
    puntas.slice(1, -1).reverse().forEach(([x, y]) => g.lineTo(-x * s, y * s));
  }
  g.closePath();
}
export const montar = ({ movil }) => caida({ colores: COLORES, cantidad: movil ? 32 : 65, tam: [9, 11], forma, maximo: movil ? 90 : 180 });
