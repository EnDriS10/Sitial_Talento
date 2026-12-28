// 3 de diciembre: el mosquito de Finlay vuela por Inicio, se posa y huye.
import { TARJETAS, ponerSplash, tarjeta } from './comun.js';

const FOTO = new URL('../../../img/finlay.webp', import.meta.url).href;

// Retrato de Carlos J. Finlay bajo la cabecera de Inicio
function retrato(raiz, lang) {
  const en = lang === 'en';
  const t = tarjeta(raiz, 'temp-finlay', `<img class="temp-foto" src="${FOTO}" width="360" height="457" alt="Carlos J. Finlay">
    <p class="temp-titulo">Carlos J. Finlay · 1833–1915</p>
    <p class="temp-nota">${en ? 'Cuban physician who showed the way against yellow fever: the culprit was a mosquito.'
      : 'El médico cubano que abrió el camino contra la fiebre amarilla: el culpable era un mosquito.'}</p>`);
  return t ? t.quitar : () => {};
}
const BICHO = `<svg viewBox="0 0 70 50" width="46" aria-hidden="true"><g class="temp-alas" fill="#bcd9ee" stroke="#5c7186"><ellipse cx="28" cy="14" rx="16" ry="7"/><ellipse cx="46" cy="14" rx="14" ry="6"/></g>
  <ellipse cx="42" cy="27" rx="18" ry="6" fill="#444"/><path d="M36 22v10M44 21v12M52 23v8" stroke="#fff"/><circle cx="21" cy="26" r="7" fill="#333"/>
  <path d="M15 29L2 40M34 31l-6 14M44 32l2 14M54 30l10 13" stroke="currentColor" fill="none" stroke-width="1.5"/></svg>`;
const DATOS = {
  es: ['¡Finlay tenía razón!', 'La Habana, 1881', '¡Aedes aegypti!'],
  en: ['Finlay was right!', 'Havana, 1881', 'Aedes aegypti!']
};

export function montar({ raiz, lang = 'es' }) {
  const bicho = document.createElement('div');
  bicho.className = 'temp-mosquito';
  bicho.innerHTML = BICHO;
  bicho.setAttribute('role', 'button');
  bicho.setAttribute('tabindex', '0');
  bicho.setAttribute('aria-label', lang === 'en' ? "Finlay's mosquito" : 'Mosquito de Finlay');
  document.body.appendChild(bicho);
  let n = 0, frase = null;
  const contar = () => { frase = ponerSplash(DATOS[lang][n++ % DATOS[lang].length]); };
  bicho.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); contar(); } });
  // Tocarlo no activa lo que haya debajo, aunque el mosquito ya se haya ido
  bicho.addEventListener('touchend', e => e.preventDefault(), { passive: false });
  const quitarRetrato = retrato(raiz, lang);
  const quitarTodo = () => { bicho.remove(); frase?.quitar(); quitarRetrato(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    bicho.style.transform = `translate(${innerWidth - 60}px, 130px)`;
    bicho.addEventListener('click', contar);
    return quitarTodo;
  }

  let x = -40, y = innerHeight * 0.4, destino, percha = null, descanso = 0, susto = 0;
  let id = 0, previo = 0;
  const azar = (a, b) => a + Math.random() * (b - a);
  const libre = () => ({ x: azar(20, innerWidth - 60), y: azar(90, innerHeight - 80) });

  function elegirDestino() {
    percha = null;
    const visibles = [...raiz.querySelectorAll(TARJETAS)].filter(el => {
      const r = el.getBoundingClientRect();
      return r.top > 90 && r.top < innerHeight - 60;
    });
    if (visibles.length && Math.random() < 0.55) {
      percha = { el: visibles[Math.floor(azar(0, visibles.length))], dx: azar(0.1, 0.8), dy: azar(0.1, 0.7) };
    } else destino = libre();
  }
  function huir(px, py) {
    const cx = x + 23, cy = y + 16;
    if (Math.hypot(cx - px, cy - py) > 70) return;
    // huye en dirección contraria al dedo, sin salirse de la pantalla
    const a = Math.atan2(cy - py, cx - px) + azar(-0.7, 0.7);
    destino = { x: cx + Math.cos(a) * 220, y: cy + Math.sin(a) * 220 };
    if (destino.x < 10 || destino.x > innerWidth - 60 || destino.y < 80 || destino.y > innerHeight - 60) destino = libre();
    percha = null; descanso = 0; susto = 0.6;
  }
  const tocar = e => {
    const cerca = Math.hypot(x + 23 - e.clientX, y + 16 - e.clientY) <= 70;
    huir(e.clientX, e.clientY);
    if (!cerca) return;
    contar();
  };
  const mover = e => huir(e.clientX, e.clientY);
  addEventListener('pointerdown', tocar, { passive: true });
  addEventListener('pointermove', mover, { passive: true });

  function cuadro(t) {
    const dt = Math.min((t - previo) / 1000 || 0, 0.05);
    previo = t;
    susto = Math.max(0, susto - dt);
    if (percha) { // la tarjeta se mueve al hacer scroll: seguirla
      const r = percha.el.getBoundingClientRect();
      destino = { x: r.left + r.width * percha.dx, y: r.top + r.height * percha.dy };
    }
    const dx = destino.x - x, dy = destino.y - y, d = Math.hypot(dx, dy);
    const posado = d < 4;
    if (!posado) {
      const paso = Math.min(d, (susto ? 520 : 140) * dt);
      x += (dx / d) * paso + Math.sin(t / 60) * 1.2;
      y += (dy / d) * paso + Math.cos(t / 45) * 1.2;
    } else if (!descanso) descanso = percha ? azar(2.5, 5) : 0.2;
    else {
      if (percha) { x = destino.x; y = destino.y; }
      descanso -= dt;
      if (descanso <= 0) { descanso = 0; elegirDestino(); }
    }
    bicho.classList.toggle('temp-posado', posado && !!percha);
    bicho.style.transform = `translate(${x}px, ${y}px) scaleX(${dx > 4 ? -1 : 1})`;
    id = requestAnimationFrame(cuadro);
  }
  elegirDestino();
  if (!destino) destino = libre();
  id = requestAnimationFrame(cuadro);

  return () => {
    cancelAnimationFrame(id);
    removeEventListener('pointerdown', tocar);
    removeEventListener('pointermove', mover);
    quitarTodo();
  };
}
