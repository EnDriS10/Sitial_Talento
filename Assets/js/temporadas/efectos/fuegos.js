import { crearLienzo, azar } from '../lienzo.js';
const SALES = [['Sr', '#ff3b30'], ['Cu', '#1fc7a6'], ['Na', '#ffc400'], ['K', '#b07cff'], ['Ba', '#6fdc4a']];

export function montar({ movil }) {
  let cohetes = [], chispas = [], textos = [], espera = 0.3;
  const lanzar = (x, meta) => {
    if (cohetes.length < 5) cohetes.push({ x, y: innerHeight, meta, sal: SALES[Math.floor(azar(0, SALES.length))] });
  };
  return crearLienzo((g, dt, ancho, alto) => {
    espera -= dt;
    if (espera <= 0) { lanzar(azar(30, ancho - 30), azar(alto * 0.15, alto * 0.45)); espera = azar(0.7, 1.6); }
    for (const c of cohetes) {
      c.y -= 520 * dt;
      g.fillStyle = c.sal[1]; g.fillRect(c.x - 1.5, c.y, 3, 10);
      if (c.y > c.meta) continue;
      const n = movil ? 30 : 60;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI + azar(-0.1, 0.1), v = azar(60, 170);
        chispas.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, color: c.sal[1] });
      }
      textos.push({ x: c.x, y: c.y, t: c.sal[0], color: c.sal[1], vida: 1 });
    }
    cohetes = cohetes.filter(c => c.y > c.meta);
    for (const p of chispas) {
      p.vy += 90 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt * 0.8;
      g.globalAlpha = Math.max(p.vida, 0); g.fillStyle = p.color;
      g.beginPath(); g.arc(p.x, p.y, 2, 0, 7); g.fill();
    }
    g.font = 'bold 18px system-ui'; g.textAlign = 'center';
    for (const s of textos) {
      s.vida -= dt * 0.8; g.globalAlpha = Math.max(s.vida, 0);
      g.lineWidth = 3; g.strokeStyle = 'rgba(10,15,35,.75)'; g.strokeText(s.t, s.x, s.y);
      g.fillStyle = s.color; g.fillText(s.t, s.x, s.y);
    }
    g.globalAlpha = 1;
    chispas = chispas.filter(p => p.vida > 0);
    textos = textos.filter(s => s.vida > 0);
  }, { alTocar: (x, y) => lanzar(x, y) });
}
