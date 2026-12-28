// Nieve con profundidad que se amontona en tarjetas, buscador y suelo.
// Juegos: barrer con el dedo, y tocar un montón para hacer una bola que se golpea.
import { crearLienzo, superficies, azar, perfil } from '../lienzo.js';
const COL = 4, MAX = 9, MAX_SUELO = 14;

function sprite(desenfoque) { // copo redondo y suave, se dibuja una sola vez
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  const luz = g.createRadialGradient(13, 12, 1, 16, 16, 15);
  luz.addColorStop(0, '#fff'); luz.addColorStop(desenfoque, '#cfe4ff'); luz.addColorStop(0.85, 'rgba(95,140,205,.85)'); luz.addColorStop(1, 'rgba(95,140,205,0)');
  g.fillStyle = luz; g.fillRect(0, 0, 32, 32);
  return c;
}

export function montar({ movil }) {
  const nitido = sprite(0.6), borroso = sprite(0.15);
  const nuevo = y => { const z = azar(0.35, 1); return { x: azar(0, innerWidth), y, z, f: azar(0, 6) }; };
  const copos = Array.from({ length: movil ? 110 : 240 }, () => nuevo(azar(-innerHeight, innerHeight)));
  const montones = new Map(); // elemento (o 'suelo') -> alturas por columna
  let sueltos = [], bolas = [], zonas = [];

  // Cada superficie tiene su propio relieve al azar: ningún montón sale igual
  const monton = (clave, ancho, max) => {
    const n = Math.ceil(ancho / COL);
    let m = montones.get(clave);
    // empieza vacío: la nieve se junta mientras la persona está en la página
    if (!m || m.h.length !== n) {
      const relieve = perfil(ancho);
      const ritmo = Float32Array.from({ length: n }, (_, i) => relieve(i * COL));
      montones.set(clave, m = { h: new Float32Array(n), ritmo, tope: ritmo.map(v => max * (0.25 + 0.75 * v)) });
    }
    return m;
  };
  function depositar(z, x, cuanto) {
    const i = Math.floor((x - z.r.left) / COL);
    const radio = 1 + Math.floor(azar(0, 3)), peso = azar(0.5, 1.6);
    for (let d = -radio; d <= radio; d++) {
      const j = i + d;
      if (j >= 0 && j < z.h.length && z.h[j] < z.tope[j]) {
        z.h[j] = Math.min(z.tope[j], z.h[j] + cuanto * peso * (0.4 + z.ritmo[j]) * (1 - Math.abs(d) / (radio + 1)));
      }
    }
  }
  const polvo = (x, y, n, vx = 0, vy = 0) => {
    for (let i = 0; i < n && sueltos.length < 260; i++) {
      sueltos.push({ x, y, vx: vx * 0.25 + azar(-90, 90), vy: vy * 0.2 + azar(-150, 20), t: azar(2, 5), vida: azar(0.5, 1.2) });
    }
  };

  function barrer(x, y, vx, vy) {
    for (const z of zonas) {
      if (x < z.r.left - 20 || x > z.r.right + 20 || y < z.r.top - MAX_SUELO - 14 || y > z.r.top + 18) continue;
      z.h.forEach((a, i) => {
        const px = z.r.left + i * COL;
        if (a > 0.6 && Math.abs(px - x) < 22) {
          polvo(px, z.r.top - a, Math.ceil(a / 4), vx, vy);
          z.h[i] = 0;
        }
      });
    }
    for (const b of bolas) { // golpear la bola
      if (Math.hypot(b.x - x, b.y - y) < b.t + 22) { b.vx = vx * 0.7 + azar(-40, 40); b.vy = Math.min(vy * 0.7, -220); }
    }
  }
  function tocar(x, y) {
    for (const z of zonas) {
      const i = Math.floor((x - z.r.left) / COL);
      const a = z.h[i];
      if (a > 3 && Math.abs(y - (z.r.top - a / 2)) < a + 16 && bolas.length < 4) {
        for (let d = -5; d <= 5; d++) if (z.h[i + d] !== undefined) z.h[i + d] *= Math.abs(d) / 6;
        bolas.push({ x, y: z.r.top - 24, vx: azar(-70, 70), vy: -330, t: 5 + a / 3 });
        polvo(x, z.r.top - a, 8);
        return;
      }
    }
  }

  return crearLienzo((g, dt, ancho, alto) => {
    zonas = superficies(alto).map(({ el, r }) => ({ r, ...monton(el, r.width, MAX), max: MAX }));
    zonas.push({ r: { left: 0, right: ancho, width: ancho, top: alto }, ...monton('suelo', ancho, MAX_SUELO), max: MAX_SUELO });

    for (const c of copos) {
      const antes = c.y;
      c.f += dt; c.y += (25 + 70 * c.z) * dt; c.x += Math.sin(c.f) * 18 * c.z * dt;
      // solo los copos cercanos (grandes) se posan; los lejanos pasan de largo
      const z = c.z > 0.6 && zonas.find(z => c.x >= z.r.left && c.x < z.r.right &&
        antes <= z.r.top - (z.h[Math.floor((c.x - z.r.left) / COL)] || 0) && c.y >= z.r.top - (z.h[Math.floor((c.x - z.r.left) / COL)] || 0));
      if (z) depositar(z, c.x, 1.1 * c.z);
      if (z || c.y > alto + 6) Object.assign(c, nuevo(-8), { x: azar(0, ancho) });
      const d = 2.5 + 3.5 * c.z; // copos pequeños
      g.globalAlpha = 0.6 + 0.4 * c.z;
      g.drawImage(c.z > 0.6 ? nitido : borroso, c.x - d / 2, c.y - d / 2, d, d);
    }
    g.globalAlpha = 1;

    for (const z of zonas) { // montones con volumen: sombra, degradado y borde brillante
      const { r, h } = z;
      // avalancha: la nieve solo resbala si la pendiente es fuerte, así quedan lomas
      for (let i = 0; i < h.length - 1; i++) {
        const salto = h[i] - h[i + 1];
        if (Math.abs(salto) > 2.5) { const paso = (salto - Math.sign(salto) * 2.5) / 2; h[i] -= paso; h[i + 1] += paso; }
      }
      if (!h.some(a => a > 0.6)) continue;
      const tono = g.createLinearGradient(0, r.top - z.max, 0, r.top + 3);
      tono.addColorStop(0, '#ffffff'); tono.addColorStop(0.55, '#e3effc'); tono.addColorStop(1, '#9dbfe6');
      g.beginPath(); g.moveTo(r.left + 3, r.top + 2);
      for (let i = 0; i < h.length; i++) {
        const x = Math.min(r.left + i * COL + COL / 2, r.right - 2);
        g.lineTo(x, r.top - h[i]);
      }
      g.lineTo(r.right - 3, r.top + 2); g.closePath();
      g.save(); g.translate(0, 2); g.fillStyle = 'rgba(30,60,110,.16)'; g.fill(); g.restore();
      g.fillStyle = tono; g.fill();
      g.strokeStyle = 'rgba(110,150,200,.55)'; g.lineWidth = 1; g.stroke();
    }

    for (const p of sueltos) {
      p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= dt;
      g.globalAlpha = Math.max(0, Math.min(1, p.vida));
      g.drawImage(nitido, p.x - p.t / 2, p.y - p.t / 2, p.t, p.t);
    }
    g.globalAlpha = 1;
    sueltos = sueltos.filter(p => p.vida > 0 && p.y < alto);

    bolas = bolas.filter(b => {
      const antes = b.y;
      b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.t || b.x > ancho - b.t) { b.vx *= -0.7; b.x = Math.max(b.t, Math.min(b.x, ancho - b.t)); }
      const z = b.vy > 0 && zonas.find(z => b.x > z.r.left && b.x < z.r.right && antes + b.t <= z.r.top && b.y + b.t >= z.r.top);
      if (z) { depositar(z, b.x, b.t / 2); polvo(b.x, z.r.top, 22, b.vx, -120); return false; }
      g.drawImage(nitido, b.x - b.t * 1.25, b.y - b.t * 1.25, b.t * 2.5, b.t * 2.5);
      return b.y < alto + 40;
    });
  }, { alMover: barrer, alTocar: tocar });
}
