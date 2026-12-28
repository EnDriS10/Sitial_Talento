// Fuegos artificiales: estallan en sitios al azar de todo el Inicio, con colores de ensayo a la llama.
import { crearLienzo, azar } from '../lienzo.js';
export const SALES = [['Sr', '#ff3b30'], ['Cu', '#14b89a'], ['Na', '#f5a800'], ['K', '#a566ff'], ['Ba', '#4cc22e'], ['Li', '#ff2d78'], ['Ca', '#ff7a1a'], ['Mg', '#8fb8ff']];
const TIPOS = ['esfera', 'anillo', 'sauce', 'doble', 'palmera'];
const elegir = lista => lista[Math.floor(Math.random() * lista.length)];

// Chispas de una explosión (función pura salvo el azar)
export function explosion(x, y, tipo, color, n, radio) {
  const chispas = [];
  const poner = (a, v, c, extra) => chispas.push({ x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
    vida: 1, gasto: 0.75, peso: 90, freno: 1.4, grosor: 3, color: c, ...extra });
  const giro = azar(0, 6.283);
  if (tipo === 'palmera') { // pocas ramas gruesas
    for (let r = 0; r < 7; r++) for (let i = 1; i <= 4; i++) poner(giro + r * 0.898, radio * i * 0.45, color, { peso: 150, grosor: 4 });
    return chispas;
  }
  for (let i = 0; i < n; i++) {
    const a = giro + (i / n) * 6.283 + azar(-0.12, 0.12);
    if (tipo === 'anillo') poner(a, radio * 1.6, color);
    else if (tipo === 'sauce') poner(a, azar(0.3, 1.3) * radio, color, { gasto: 0.45, peso: 130, freno: 2, grosor: 2.2 });
    else if (tipo === 'doble') poner(a, radio * (i % 2 ? 0.8 : 1.7), i % 2 ? elegir(SALES)[1] : color);
    else poner(a, azar(0.35, 1.7) * radio, color);
  }
  return chispas;
}

export function montar({ movil }) {
  const tope = movil ? 320 : 750;
  let chispas = [], textos = [], destellos = [], espera = 0.2;

  function estallar(x, y) {
    if (chispas.length > tope) return;
    const [simbolo, color] = elegir(SALES);
    const radio = azar(55, movil ? 115 : 170);
    chispas.push(...explosion(x, y, elegir(TIPOS), color, movil ? 34 : 60, radio));
    destellos.push({ x, y, color, r: radio * 0.5, vida: 1 });
    if (Math.random() < 0.6) textos.push({ x, y, t: simbolo, color, vida: 1 });
  }

  return crearLienzo((g, dt, ancho, alto) => {
    espera -= dt;
    if (espera <= 0) {
      // de una a tres a la vez, repartidas por toda la pantalla
      const cuantas = Math.random() < 0.18 ? 3 : Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < cuantas; i++) estallar(azar(ancho * 0.05, ancho * 0.95), azar(alto * 0.08, alto * 0.9));
      espera = azar(0.35, 1.1);
    }
    for (const d of destellos) {
      d.vida -= dt * 4;
      g.globalAlpha = Math.max(0, d.vida) * 0.22; g.fillStyle = d.color;
      g.beginPath(); g.arc(d.x, d.y, d.r * (1.4 - d.vida * 0.4), 0, 7); g.fill();
    }
    g.lineCap = 'round';
    for (const p of chispas) {
      const freno = 1 - Math.min(1, p.freno * dt);
      p.vx *= freno; p.vy = p.vy * freno + p.peso * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vida -= p.gasto * dt;
      // estela: la cola sigue a la chispa con retraso
      p.px += (p.x - p.px) * Math.min(1, 7 * dt); p.py += (p.y - p.py) * Math.min(1, 7 * dt);
      g.globalAlpha = Math.max(0, Math.min(1, p.vida * 1.8)); g.strokeStyle = p.color; g.lineWidth = p.grosor;
      g.beginPath(); g.moveTo(p.px, p.py); g.lineTo(p.x, p.y); g.stroke();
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
    destellos = destellos.filter(d => d.vida > 0);
  }, { alTocar: estallar });
}
