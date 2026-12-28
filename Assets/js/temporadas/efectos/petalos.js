import { caida } from './caida.js';
const COLORES = [['#fff0f5', '#f7b6cc', '#e0789e'], ['#ffe3ef', '#ee8fb0', '#c4567f'], ['#fdf0ff', '#e2a8d8', '#b56aa8']];
function forma(g, s) {
  g.beginPath(); g.moveTo(0, s * 0.85);
  g.bezierCurveTo(-s, s * 0.2, -s * 0.7, -s, -s * 0.12, -s * 0.72);
  g.quadraticCurveTo(0, -s * 0.55, s * 0.12, -s * 0.72);
  g.bezierCurveTo(s * 0.7, -s, s, s * 0.2, 0, s * 0.85);
  g.closePath();
}
export const montar = ({ movil }) => caida({ colores: COLORES, cantidad: movil ? 28 : 60, tam: [6, 8], forma, maximo: movil ? 90 : 180 });
