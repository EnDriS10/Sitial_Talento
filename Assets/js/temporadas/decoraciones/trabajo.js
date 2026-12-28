// 1 de mayo: duerme el matraz o el hierro, según la sesión; al tocarlo salta del sofá y protesta.
import { deSesion } from './comun.js';
const CARA_DORMIDA = '<path d="M-14-6q5 5 10 0M4-6q5 5 10 0M-5 8q5 3 10 0" fill="none" stroke="#222" stroke-width="2"/>';
const CARA_ENFADADA = `<path d="M-16-14l12 6M16-14l-12 6" stroke="#222" stroke-width="3"/><circle cx="-8" cy="-3" r="3"/><circle cx="8" cy="-3" r="3"/>
  <path d="M-8 13q8-9 16 0" fill="none" stroke="#222" stroke-width="2.5"/>`;

const CUERPOS = {
  matraz: cara => `<path d="M-10-46h20v20l24 44q6 12-8 12h-52q-14 0-8-12l24-44z" fill="#e8f6ff" stroke="#3c6e8f" stroke-width="2"/>
    <path d="M-22 4h44l9 16q3 8-6 8h-50q-9 0-6-8z" fill="#2bb24c" opacity=".75"/><g transform="translate(0 -4)">${cara}</g>`,
  hierro: cara => `<rect x="-30" y="-34" width="60" height="62" rx="7" fill="#d9822b" stroke="#7a4310" stroke-width="2"/>
    <text x="-24" y="-22" font-size="9">26</text><text y="23" text-anchor="middle" font-size="15" font-weight="700">Fe</text>
    <g transform="translate(0 -6)">${cara}</g><path d="M-27-34a27 17 0 0 1 54 0z" fill="#ffd21f" stroke="#9a7b00"/>`
};

const guante = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#4aa3ff" stroke="#1d5f99"/>`;
const zapato = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="#333"/>`;

function personaje(tipo) {
  const cuerpo = CUERPOS[tipo];
  return `<svg viewBox="0 0 180 170" width="100%" aria-hidden="true">
    <rect x="14" y="78" width="152" height="58" rx="18" fill="#7a3b8f"/>
    <rect x="3" y="100" width="30" height="50" rx="13" fill="#8e48a6"/><rect x="147" y="100" width="30" height="50" rx="13" fill="#8e48a6"/>
    <rect x="24" y="124" width="132" height="24" rx="10" fill="#9b59b6"/><path d="M28 148v10M152 148v10" stroke="#4a2358" stroke-width="6"/>
    <g class="temp-dormido">
      <g transform="translate(92 108) rotate(-78) scale(.8)"><g class="temp-pecho">${cuerpo(CARA_DORMIDA)}</g></g>
      <path d="M92 112q4 20 22 14M122 118q18 4 30-6M124 104q20-8 32 0" fill="none" stroke="#333" stroke-width="3"/>
      ${guante(116, 126)}${zapato(154, 111)}${zapato(158, 104)}
      <g font-weight="700" fill="currentColor"><text class="temp-z z1" x="52" y="80" font-size="12">z</text>
      <text class="temp-z z2" x="40" y="64" font-size="16">z</text><text class="temp-z z3" x="26" y="44" font-size="21">Z</text></g>
    </g>
    <g class="temp-despierto">
      <path d="M78 110l-8 48M102 110l8 48M62 84q-22 6-6 28" fill="none" stroke="#333" stroke-width="4"/>
      ${zapato(66, 160)}${zapato(114, 160)}${guante(58, 112)}
      <g transform="translate(90 82)">${cuerpo(CARA_ENFADADA)}</g>
      <g class="temp-puno"><path d="M120 86q26-4 26-42" fill="none" stroke="#333" stroke-width="4"/>${guante(146, 40)}</g>
      <path d="M40 30l12 10M36 46h14M50 18l6 14" stroke="#e5383b" stroke-width="3"/>
    </g></svg>`;
}

export function montar({ raiz, lang, variante = deSesion('temp-obrero', 2) }) {
  const hero = raiz.querySelector('.hm-hero');
  if (!hero) return () => {};
  const caja = document.createElement('div');
  caja.className = 'temp-obreros';
  const relojes = {};
  for (const tipo of [['matraz', 'hierro'][variante]]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'temp-obrero';
    const nombre = { matraz: lang === 'en' ? 'Flask' : 'Matraz', hierro: lang === 'en' ? 'Iron' : 'Hierro' }[tipo];
    b.setAttribute('aria-label', nombre);
    b.innerHTML = personaje(tipo);
    b.addEventListener('click', () => {
      b.classList.add('temp-enfadado');
      clearTimeout(relojes[tipo]);
      relojes[tipo] = setTimeout(() => b.classList.remove('temp-enfadado'), 3200);
    });
    caja.appendChild(b);
  }
  hero.after(caja);
  return () => { Object.values(relojes).forEach(clearTimeout); caja.remove(); };
}
