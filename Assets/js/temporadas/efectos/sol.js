import { crearLienzo, azar } from '../lienzo.js';
export function montar({ movil }) {
  const nueva = y => ({ x: azar(0, innerWidth), y, r: azar(4, 11), v: azar(25, 60), f: azar(0, 6) });
  const burbujas = Array.from({ length: movil ? 14 : 28 }, () => nueva(azar(0, innerHeight * 2)));
  let t = 0;
  return crearLienzo((g, dt, ancho, alto) => {
    t += dt;
    const brillo = g.createRadialGradient(ancho, 0, 0, ancho, 0, ancho * 0.8);
    brillo.addColorStop(0, `rgba(255,200,40,${0.22 + 0.05 * Math.sin(t)})`);
    brillo.addColorStop(1, 'rgba(255,200,40,0)');
    g.fillStyle = brillo; g.fillRect(0, 0, ancho, alto);
    g.strokeStyle = 'rgba(30,140,200,.55)'; g.lineWidth = 1.5;
    for (const b of burbujas) {
      b.y -= b.v * dt; b.f += dt; b.x += Math.sin(b.f * 2) * 12 * dt;
      if (b.y < -b.r) Object.assign(b, nueva(alto + b.r));
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.stroke();
    }
  }, { alTocar(x, y) { // explotar burbujas
    for (const b of burbujas) if (Math.hypot(b.x - x, b.y - y) < b.r + 14) Object.assign(b, nueva(innerHeight + b.r));
  } });
}
