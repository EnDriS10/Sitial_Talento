// Confeti lanzado desde los lados de la tarta. El que toca una vela encendida sigue volando en llamas.
export const GRAVEDAD = 520;

// Velocidad inicial para pasar por (tx, ty) al cabo de t segundos
export const punteria = (x0, y0, tx, ty, t) => ({ vx: (tx - x0) / t, vy: (ty - y0 - 0.5 * GRAVEDAD * t * t) / t });

export function lanzarConfeti(zona, llamas, colores, alTerminar) {
  const c = document.createElement('canvas');
  c.className = 'temp-lienzo temp-fiesta';
  c.setAttribute('aria-hidden', 'true');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext('2d');
  g.scale(dpr, dpr);

  const r = zona.getBoundingClientRect(), al = scrollY;
  const azar = (a, b) => a + Math.random() * (b - a);
  const metas = llamas.map(l => { const b = l.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  let prendidas = 0; // solo unas pocas arden, para que se note cuáles
  const piezas = Array.from({ length: 54 }, (_, i) => {
    const izq = i % 2 === 0;
    const x = izq ? r.left + 6 : r.right - 6, y = r.top + r.height * 0.85;
    // unas cuantas van directas a las velas; el resto, al aire
    const v = i < 6 && metas.length
      ? punteria(x, y, metas[i % metas.length].x, metas[i % metas.length].y, azar(0.45, 0.8))
      : { vx: (izq ? 1 : -1) * azar(30, 260), vy: -azar(220, 520) };
    return { x, y, ...v, a: azar(0, 6), giro: azar(-9, 9), color: colores[i % colores.length], arde: false, humo: [] };
  });

  let previo = 0, t = 0, id = 0;
  function cuadro(ahora) {
    const dt = Math.min((ahora - previo) / 1000 || 0, 0.033);
    previo = ahora; t += dt;
    g.clearRect(0, 0, innerWidth, innerHeight);
    const corrido = al - scrollY; // si la página se mueve, el confeti va con ella
    for (const p of piezas) {
      p.vy += GRAVEDAD * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.giro * dt;
      if (!p.arde && prendidas < 6 && metas.some(m => Math.hypot(m.x - p.x, m.y - p.y) < 9)) { p.arde = true; prendidas++; }
      if (p.arde) {
        p.humo.push({ x: p.x + azar(-3, 3), y: p.y + azar(-3, 3), vida: 1 });
        for (const h of p.humo) {
          h.vida -= dt * 3; h.y -= 30 * dt;
          g.globalAlpha = Math.max(0, h.vida);
          g.fillStyle = h.vida > 0.6 ? '#ffe45c' : h.vida > 0.3 ? '#ff8a1f' : '#d9381e';
          g.beginPath(); g.arc(h.x, h.y + corrido, 1.5 + 4 * h.vida, 0, 7); g.fill();
        }
        p.humo = p.humo.filter(h => h.vida > 0);
      }
      g.globalAlpha = Math.max(0, Math.min(1, (2.8 - t) * 2));
      g.save(); g.translate(p.x, p.y + corrido); g.rotate(p.a);
      g.fillStyle = p.arde ? '#4a2a14' : p.color;
      g.fillRect(-3.5, -5.5, 7, 11);
      g.restore();
    }
    g.globalAlpha = 1;
    if (t < 2.8) id = requestAnimationFrame(cuadro);
    else { c.remove(); alTerminar(); }
  }
  id = requestAnimationFrame(cuadro);
  return () => { cancelAnimationFrame(id); c.remove(); };
}
