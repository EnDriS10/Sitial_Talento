// Halloween de laboratorio: telarañas, calavera, fantasma, calabaza, lápidas y luminol.
import { azarDelDia } from './comun.js';
import { colocarTelaranas, dibujoTelarana } from './telaranas.js';
import { crearAcertijo } from './acertijo.js';
import { crearInterruptor } from './interruptor.js';
import { crearPocion } from './pocion.js';
import { crearMaldito } from './maldito.js';
import { soltarMurcielago } from './murcielago.js';

const T = {
  es: { calabaza: 'Calabaza', espuma: '¡Pasta de dientes de elefante! El KI cataliza la descomposición del H₂O₂',
    luz: 'Interruptor de la luz',
    calavera: 'Calavera', lapidas: [['Flogisto', 'Lavoisier lo enterró'],
    ['Éter', 'Michelson y Morley no lo hallaron (1887)'], ['Pudín', 'Rutherford le dio el golpe (1911)']] },
  en: { calabaza: 'Pumpkin', espuma: 'Elephant toothpaste! KI catalyses the breakdown of H₂O₂',
    luz: 'Light switch',
    calavera: 'Skull', lapidas: [['Phlogiston', 'Buried by Lavoisier'],
    ['Aether', 'Michelson and Morley found none (1887)'], ['Pudding', 'Rutherford struck it down (1911)']] }
};

const CALAVERA = `<svg viewBox="0 0 60 64" width="60" aria-hidden="true">
  <path d="M30 4C14 4 6 16 6 28c0 8 4 13 10 15v9h28v-9c6-2 10-7 10-15C54 16 46 4 30 4z" fill="#f4f1e8" stroke="#555"/>
  <circle cx="20" cy="28" r="8" fill="#222"/><circle cx="40" cy="28" r="8" fill="#222"/>
  <circle class="temp-pupila" cx="20" cy="28" r="3" fill="#8cff66"/><circle class="temp-pupila" cx="40" cy="28" r="3" fill="#8cff66"/>
  <path d="M30 36l-4 7h8zM23 46v6M30 46v6M37 46v6" stroke="#555" fill="#555"/></svg>`;

const FANTASMA = `<svg viewBox="0 0 60 70" width="56" aria-hidden="true">
  <path d="M8 60V30a22 22 0 0 1 44 0v30l-7-6-7 8-8-8-8 8-7-8z" fill="#fff" stroke="#9db4c8"/>
  <circle cx="23" cy="28" r="3"/><circle cx="38" cy="28" r="3"/><ellipse cx="30" cy="40" rx="4" ry="6"/>
  <text x="30" y="55" text-anchor="middle" font-size="10">CO₂</text></svg>`;

const CALABAZA = `<svg viewBox="0 0 120 108" width="110" aria-hidden="true">
  <ellipse class="temp-vela" cx="60" cy="66" rx="58" ry="40" fill="#ffb020" opacity=".25"/>
  <path d="M55 30q-1-16 12-22l6 7q-9 5-7 15z" fill="#4f7a28"/>
  <ellipse cx="34" cy="66" rx="26" ry="34" fill="#e8690b"/><ellipse cx="86" cy="66" rx="26" ry="34" fill="#e8690b"/>
  <ellipse cx="47" cy="66" rx="24" ry="37" fill="#f57c14"/><ellipse cx="73" cy="66" rx="24" ry="37" fill="#f57c14"/>
  <ellipse cx="60" cy="66" rx="19" ry="39" fill="#ff8f1f"/>
  <g class="temp-vela" fill="#ffe56b" stroke="#8a3b00" stroke-width="1.5">
    <path d="M33 58l12-15 7 17zM87 58l-12-15-7 17zM60 58l-5 10h10z"/>
    <path d="M30 76q9 4 15 1l5 7 6-5 4 6 4-6 6 5 5-7q6 3 15-1-10 22-30 22T30 76z"/></g></svg>`;

export function montar({ raiz, lang, fecha = new Date() }) {
  const hero = raiz.querySelector('.hm-hero');
  if (!hero) return () => {};
  const t = T[lang];
  const control = new AbortController();
  const relojes = new Set();

  hero.classList.add('temp-ancla');
  const web = document.createElement('div');
  web.className = 'temp-telarana';
  web.innerHTML = dibujoTelarana(azarDelDia(fecha), true);
  hero.appendChild(web);

  const caja = document.createElement('div');
  caja.className = 'temp-hallo';
  caja.innerHTML = `
    <div class="temp-fila">
      <button type="button" class="temp-calavera" aria-label="${t.calavera}">${CALAVERA}</button>
      <button type="button" class="temp-calabaza" aria-label="${t.calabaza}">${CALABAZA}</button>
      <div class="temp-fantasma">${FANTASMA}</div>
    </div>
    <div class="temp-fila">${t.lapidas.map(([n, d]) =>
      `<button type="button" class="temp-lapida" data-dato="${d}"><small>R.I.P.</small>${n}</button>`).join('')}</div>
    <p class="temp-dato" aria-live="polite"></p>`;
  hero.after(caja);
  const quitarTelas = colocarTelaranas(raiz, fecha);

  const q0 = s => caja.querySelector(s);
  q0('.temp-fila').appendChild(crearPocion(lang, texto => { q0('.temp-dato').textContent = texto; }));
  caja.appendChild(crearMaldito(fecha, lang));
  caja.appendChild(crearAcertijo(lang));
  const quitarMurcielago = soltarMurcielago();
  const q = s => caja.querySelector(s);
  const dato = q('.temp-dato');
  caja.querySelectorAll('.temp-lapida').forEach(l =>
    l.addEventListener('click', () => { dato.textContent = l.dataset.dato; }));

  // Calabaza: erupción de espuma
  q('.temp-calabaza').addEventListener('click', e => {
    dato.textContent = t.espuma;
    const boton = e.currentTarget;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || boton.querySelector('.temp-espuma')) return;
    for (let i = 0; i < 24; i++) {
      const b = document.createElement('i');
      b.className = 'temp-espuma';
      b.style.setProperty('--x', `${Math.random() * 90 - 45}px`);
      b.style.animationDelay = `${i * 30}ms`;
      boton.appendChild(b);
    }
    const id = setTimeout(() => { boton.querySelectorAll('.temp-espuma').forEach(b => b.remove()); relojes.delete(id); }, 1800);
    relojes.add(id);
  });

  // Interruptor de cuerda: el luminol brilla solo dentro de este bloque
  // Jalar el cordón cambia toda la página entre claro y oscuro; a oscuras, el bloque brilla como luminol
  const oscuro = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const cordon = crearInterruptor(t.luz, () => { window.toggleTheme?.(); dato.textContent = ''; });
  const vestir = () => {
    caja.classList.toggle('temp-oscuro', oscuro());
    cordon.setAttribute('aria-pressed', oscuro());
  };
  const tema = new MutationObserver(vestir);
  tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  caja.appendChild(cordon);
  vestir();

  // La calavera sigue el dedo o el ratón con la mirada
  const calavera = q('.temp-calavera');
  const mirar = e => {
    const r = calavera.getBoundingClientRect();
    const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    calavera.querySelectorAll('.temp-pupila').forEach(p =>
      p.setAttribute('transform', `translate(${Math.cos(a) * 4} ${Math.sin(a) * 4})`));
  };
  window.addEventListener('pointermove', mirar, { passive: true, signal: control.signal });
  window.addEventListener('pointerdown', mirar, { passive: true, signal: control.signal });

  return () => {
    control.abort();
    tema.disconnect();
    relojes.forEach(clearTimeout);
    quitarTelas();
    quitarMurcielago();
    web.remove(); caja.remove();
    hero.classList.remove('temp-ancla');
  };
}
