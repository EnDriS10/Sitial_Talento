// Sombrero de Santa y dos árboles químicos: material de laboratorio y orden de llenado.
import { delDia } from './comun.js';

const NS = 'http://www.w3.org/2000/svg';

const SOMBRERO = `<svg viewBox="0 0 80 64" width="100%" aria-hidden="true">
  <path d="M10 50C14 24 32 6 52 10c12 3 18 14 19 26l-9-3c-2-9-6-13-11-13 5 8 8 19 9 30z" fill="#d62828"/>
  <rect x="5" y="46" width="62" height="14" rx="7" fill="#fff" stroke="#c9d2de"/>
  <circle cx="70" cy="40" r="9" fill="#fff" stroke="#c9d2de"/></svg>`;

const COLORES = { r: '#e5383b', v: '#2bb24c', a: '#2563eb', o: '#f4b400' };
// [x del cuello, y del cuello, tamaño, color, tipo, texto es, texto en]
const FRASCOS = [
  [62,62,1,'r','balon','Matraz aforado: medir con exactitud','Volumetric flask: exact volumes'],
  [138,58,1,'o','probeta','Probeta: lee el menisco','Cylinder: read the meniscus'],
  [88,100,1,'v','erlen','Erlenmeyer: agita sin derramar','Erlenmeyer: swirl without spilling'],
  [156,126,.9,'v','balon','Cu²⁺ puede dar tonos verdes','Cu²⁺ can look green'],
  [46,142,1.2,'a','erlen','[Cu(NH₃)₄]²⁺: azul intenso','[Cu(NH₃)₄]²⁺: deep blue'],
  [74,190,1.3,'r','balon','Fe(SCN)²⁺: rojo sangre','Fe(SCN)²⁺: blood red'],
  [152,192,1.3,'a','erlen','¡No olvides las gafas!','Wear your goggles!'],
  [48,236,1.2,'a','balon','Valorando... una gota más','Titrating... one more drop'],
  [116,238,1.5,'o','balon','CrO₄²⁻: amarillo','CrO₄²⁻: yellow'],
  [170,252,.9,'r','balon','MnO₄⁻ diluido: rosa violáceo','Dilute MnO₄⁻: pinkish purple']
];

function frasco([x, y, t, c, tipo, es, en], lang) {
  const forma = {
    balon: '<path d="M-4 0h8v10a14 14 0 1 1-8 0z" fill="#fff" fill-opacity=".35"/><path d="M-13 21h26a14 14 0 0 1-26 0z" fill="COLOR"/>',
    erlen: '<path d="M-4 0h8v10l12 24q2 5-4 5h-24q-6 0-4-5l12-24z" fill="#fff" fill-opacity=".35"/><path d="M-10 22h20l6 12q2 4-3 4h-26q-5 0-3-4z" fill="COLOR"/>',
    probeta: '<path d="M-5 0h10v40h-10z" fill="#fff" fill-opacity=".35"/><path d="M-4 12h8v27h-8z" fill="COLOR"/><path d="M-9 40h18v3h-18z"/>'
  }[tipo].replaceAll('COLOR', COLORES[c]);
  const dato = lang === 'en' ? en : es;
  return `<path d="M110 ${y - 2}H${x}" stroke="#8a94a6" stroke-width="3"/>
    <g transform="translate(${x} ${y}) scale(${t})" stroke="#7d8aa0" class="temp-pieza"
       tabindex="0" role="button" aria-label="${dato}" data-dato="${dato}">${forma}</g>`;
}

function arbolFrascos(lang) {
  return `<svg xmlns="${NS}" viewBox="0 0 220 320" width="100%">
    <path d="M108 34h4v262h-4z" fill="#8b5a3c"/><path d="M62 296h96v12H62z" fill="#6b5326"/>
    ${FRASCOS.map(f => frasco(f, lang)).join('')}
    <path d="M110 6q16 20 8 30h-16q-8-10 8-30z" fill="#ffe9a8" stroke="#c9a227"/></svg>`;
}

// Regla de Madelung: menor n+l primero y, a igualdad, menor n.
export function ordenLlenado() {
  const L = { s: 0, p: 1, d: 2, f: 3 };
  return '1s 2s 2p 3s 3p 3d 4s 4p 4d 4f 5s 5p 5d 5f 6s 6p 6d 7s 7p'.split(' ')
    .sort((a, b) => (+a[0] + L[a[1]]) - (+b[0] + L[b[1]]) || a[0] - b[0]);
}

function arbolOrbitales(lang) {
  const estilo = { s: ['#ffe14d', '#111', 2], p: ['#e5383b', '#fff', 6], d: ['#1d6fb8', '#fff', 10], f: ['#6b21a8', '#fff', 14] };
  const orden = ordenLlenado();
  const pos = o => [40 + 'spdf'.indexOf(o[1]) * 45, 34 + (o[0] - 1) * 40];
  const nodos = orden.map((o, i) => {
    const [x, y] = pos(o), [fondo, tinta, e] = estilo[o[1]];
    const dato = lang === 'en' ? `${i + 1}. ${o}: up to ${e} electrons` : `${i + 1}.º ${o}: hasta ${e} electrones`;
    return `<g class="temp-pieza temp-orbital" style="animation-delay:${i * 0.25}s" tabindex="0" role="button" aria-label="${dato}" data-dato="${dato}">
      <circle cx="${x}" cy="${y}" r="16" fill="${fondo}"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="12" fill="${tinta}">${o}<tspan font-size="8" dy="-5">${e}</tspan></text></g>`;
  }).join('');
  const guirnalda = orden.map(o => pos(o).join(' ')).join(' L');
  return `<svg xmlns="${NS}" viewBox="0 0 220 320" width="100%">
    <path d="M${guirnalda}" fill="none" stroke="#1f9d55" stroke-width="3" stroke-linejoin="round" opacity=".75"/>
    ${nodos}<text x="20" y="22" font-size="26" text-anchor="middle" fill="#f4b400">★</text></svg>`;
}

export function montar({ raiz, lang, fecha = new Date(), variante = delDia(fecha, 2) }) {
  const hero = raiz.querySelector('.hm-hero');
  const buscador = raiz.querySelector('.hm-search');
  if (!hero || !buscador) return () => {};

  const gorro = document.createElement('button');
  gorro.type = 'button';
  gorro.className = 'temp-gorro';
  gorro.setAttribute('aria-label', lang === 'en' ? 'Santa hat' : 'Gorro de Santa');
  gorro.innerHTML = SOMBRERO;
  // En <body> y con z-index mayor que el lienzo: la nieve nunca lo tapa
  document.body.appendChild(gorro);
  const colocar = () => {
    const r = buscador.getBoundingClientRect();
    gorro.style.left = `${Math.max(0, r.left + scrollX - 14)}px`;
    gorro.style.top = `${r.top + scrollY - 30}px`;
  };
  const observador = new ResizeObserver(colocar);
  [hero, raiz, document.body].forEach(el => observador.observe(el));
  addEventListener('resize', colocar);
  const relojes = [300, 1000, 2500].map(ms => setTimeout(colocar, ms)); // tipografías y animaciones de entrada
  colocar();
  gorro.addEventListener('click', () => {
    gorro.animate([{ rotate: '0deg' }, { rotate: '-22deg' }, { rotate: '14deg' }, { rotate: '0deg' }], 600);
  });

  const caja = document.createElement('div');
  caja.className = 'temp-arbol';
  caja.innerHTML = '<div class="temp-dibujo"></div><p class="temp-dato" aria-live="polite"></p>';
  hero.after(caja);
  const [dibujo, dato] = caja.children;
  dibujo.innerHTML = [arbolFrascos, arbolOrbitales][variante](lang);
  const mostrar = e => {
    const pieza = e.target.closest('[data-dato]');
    if (pieza) dato.textContent = pieza.dataset.dato;
  };
  dibujo.addEventListener('click', mostrar);
  dibujo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mostrar(e); } });

  return () => {
    observador.disconnect(); removeEventListener('resize', colocar); relojes.forEach(clearTimeout);
    gorro.remove(); caja.remove();
  };
}
