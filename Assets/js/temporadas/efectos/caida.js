// Hojas y pétalos con volumen: caen girando, se amontonan y se pueden patear.
import { crearLienzo, superficies, azar, perfil } from '../lienzo.js';

export function caida({ colores, cantidad, tam, forma, maximo = 220 }) {
  // Cada pieza se pinta una vez: cara y envés con degradado y nervios.
  const pintar = (color, variante, enves) => {
    const c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    g.translate(48, 48);
    const luz = g.createLinearGradient(-30, -30, 30, 30);
    luz.addColorStop(0, color[enves ? 1 : 0]); luz.addColorStop(1, color[enves ? 2 : 1]);
    g.fillStyle = luz; forma(g, 36, variante); g.fill();
    g.save(); g.clip();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, -48, 48, 96); // medio pliegue en sombra
    g.restore();
    g.strokeStyle = 'rgba(70,30,0,.45)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(3, 0, 0, 44);
    for (const y of [-14, 0, 14]) { g.moveTo(1, y + 8); g.lineTo(-18, y - 6); g.moveTo(1, y + 8); g.lineTo(18, y - 6); }
    g.stroke();
    return c;
  };
  const sprites = colores.flatMap(color => [0, 1, 2].map(v => [pintar(color, v, false), pintar(color, v, true)]));

  const nueva = y => ({ x: azar(0, innerWidth), y, z: azar(0.45, 1), t: azar(...tam), vx: 0, vy: 0,
    a: azar(0, 6), giro: azar(-1.6, 1.6), volteo: azar(0, 6), ritmo: azar(1.5, 3.5),
    img: sprites[Math.floor(azar(0, sprites.length))] });
  const aire = Array.from({ length: cantidad }, () => nueva(azar(-innerHeight * 0.4, innerHeight * 0.7)));
  let posadas = [];
  // Relieve propio y al azar de cada superficie: las piezas se juntan en sitios distintos cada vez
  const relieves = new Map();
  const relieve = (clave, ancho) => relieves.get(clave) || relieves.set(clave, perfil(ancho)).get(clave);

  function dibujar(g, p, x, y, plana) {
    const lado = p.t * (plana ? 2.6 : 2.5) * p.z; // en el montón, algo mayores
    const giro = Math.cos(p.volteo);
    g.save(); g.translate(x, y);
    // sombra: más separada y tenue cuanto más en el aire
    g.fillStyle = `rgba(40,25,10,${plana ? 0.22 : 0.06})`;
    g.beginPath(); g.ellipse(plana ? 2 : 5 * p.z, plana ? 3 : 7 * p.z, lado * 0.3, lado * (plana ? 0.11 : 0.18), p.a, 0, 7); g.fill();
    if (plana) g.scale(1, 0.55); // tumbada, en perspectiva
    g.rotate(p.a);
    if (!plana) g.scale(Math.sign(giro) * Math.max(0.18, Math.abs(giro)), 1);
    g.globalAlpha = 0.55 + 0.45 * p.z;
    g.drawImage(p.img[giro >= 0 ? 0 : 1], -lado / 2, -lado / 2, lado, lado);
    g.restore();
  }

  function patear(x, y, vx, vy) {
    const fuerza = Math.min(Math.hypot(vx, vy), 1200);
    for (const p of aire) {
      if (Math.hypot(p.x - x, p.y - y) < 55) { p.vx += (p.x < x ? -90 : 90) + vx * 0.25; p.vy -= 80; }
    }
    const zonas = new Map(superficies(innerHeight).map(s => [s.el, s.r]));
    posadas = posadas.filter(p => {
      const r = p.el === 'suelo' ? { left: 0, top: innerHeight } : zonas.get(p.el);
      if (!r || Math.hypot(r.left + p.dx - x, r.top + p.dy - y) > 42) return true;
      aire.push({ ...p, x: r.left + p.dx, y: r.top + p.dy - 4, vx: vx * 0.3 + azar(-130, 130),
        vy: -azar(120, 260) - fuerza * 0.12, extra: true });
      return false;
    });
  }

  return crearLienzo((g, dt, ancho, alto) => {
    const zonas = superficies(alto);
    const visibles = new Map(zonas.map(s => [s.el, s.r]));
    for (const p of posadas) {
      const r = p.el === 'suelo' ? { left: 0, top: alto } : visibles.get(p.el);
      if (r) dibujar(g, p, r.left + p.dx, r.top + p.dy, true);
    }
    for (let i = aire.length - 1; i >= 0; i--) {
      const p = aire[i], antes = p.y;
      p.vy += ((30 + 55 * p.z) - p.vy) * Math.min(1, 2.2 * dt); // frenado por el aire
      p.vx *= 1 - Math.min(1, 1.6 * dt);
      p.volteo += p.ritmo * dt; p.a += p.giro * dt;
      p.x += (p.vx + Math.sin(p.volteo * 0.7) * 34) * dt; p.y += p.vy * dt;
      let donde = null;
      if (p.vy > 0 && p.z > 0.7) {
        const s = zonas.find(s => p.x > s.r.left && p.x < s.r.right && antes <= s.r.top && p.y >= s.r.top);
        const v = s ? relieve(s.el, s.r.width)(p.x - s.r.left) : 0;
        if (s && Math.random() < v * v) donde = { el: s.el, dx: p.x - s.r.left, dy: azar(-2 - 5 * v, 4) };
        else if (p.y >= alto - 6) donde = { el: 'suelo', dx: p.x, dy: -azar(1, 4 + 20 * relieve('suelo', ancho)(p.x)) };
      }
      if (donde) {
        posadas.push({ ...p, ...donde, extra: false });
        if (posadas.length > maximo) posadas.shift();
      }
      if (donde || p.y > alto + 40) {
        if (p.extra) aire.splice(i, 1); else Object.assign(p, nueva(-30), { x: azar(0, ancho) });
        continue;
      }
      dibujar(g, p, p.x, p.y, false);
    }
  }, { alMover: patear, alTocar: (x, y) => patear(x, y, 0, -200) });
}
