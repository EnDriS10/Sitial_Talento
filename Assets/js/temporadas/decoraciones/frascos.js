// Árbol químico: material de vidrio con el líquido ajustado a su forma, que se agita y cambia.
export const SUSTANCIAS = [
  ['#2f7fe0', 'CuSO₄(aq): azul', 'CuSO₄(aq): blue'],
  ['#1b2fb8', '[Cu(NH₃)₄]²⁺: azul intenso', '[Cu(NH₃)₄]²⁺: deep blue'],
  ['#35a853', 'Ni²⁺(aq): verde', 'Ni²⁺(aq): green'],
  ['#5b5bd6', '[Ni(NH₃)₆]²⁺: azul violáceo', '[Ni(NH₃)₆]²⁺: violet-blue'],
  ['#ee7ba6', 'Co²⁺(aq): rosa', 'Co²⁺(aq): pink'],
  ['#1667c9', '[CoCl₄]²⁻: azul cobalto', '[CoCl₄]²⁻: cobalt blue'],
  ['#f07b16', 'Cr₂O₇²⁻: naranja', 'Cr₂O₇²⁻: orange'],
  ['#f5cf1d', 'CrO₄²⁻: amarillo', 'CrO₄²⁻: yellow'],
  ['#7b1f8c', 'MnO₄⁻: púrpura', 'MnO₄⁻: purple'],
  ['#0f8a4f', 'MnO₄²⁻: verde', 'MnO₄²⁻: green'],
  ['#a5121b', 'Fe(SCN)²⁺: rojo sangre', 'Fe(SCN)²⁺: blood red'],
  ['#a9cf9c', 'Fe²⁺(aq): verde pálido', 'Fe²⁺(aq): pale green'],
  ['#8a4b16', 'I₂ en KI: pardo', 'I₂ in KI: brown'],
  ['#141a5c', 'I₂ con almidón: azul muy oscuro', 'I₂ with starch: blue-black'],
  ['#7d3fb5', 'V²⁺(aq): violeta', 'V²⁺(aq): violet'],
  ['#2c7a3f', 'V³⁺(aq): verde', 'V³⁺(aq): green'],
  ['#1f8fd6', 'VO²⁺(aq): azul', 'VO²⁺(aq): blue'],
  ['#e6007e', 'Fenolftaleína en base: fucsia', 'Phenolphthalein in base: fuchsia'],
  ['#b6e820', 'Fluoresceína: verde fluorescente', 'Fluorescein: fluorescent green'],
  ['#d9641e', 'Br₂(aq): anaranjado', 'Br₂(aq): orange']
];

// [vidrio (contorno), altura del líquido] con la boca en (0,0)
export const VIDRIOS = {
  balon: ['M-4 0V11.6A14 14 0 1 0 4 11.6V0', 21],
  erlen: ['M-4 0V11L-15 34Q-18 40 -11 40H11Q18 40 15 34L4 11V0', 23],
  probeta: ['M-6 0V36Q-6 40 -2 40H2Q6 40 6 36V0', 14]
};

// [x, y, tamaño, vidrio, sustancia inicial o consejo]
export const PUESTOS = [
  [62, 62, 1, 'balon', 0], [138, 58, 1, 'probeta', 6], [88, 100, 1, 'erlen', 2], [156, 126, .9, 'balon', 4],
  [46, 142, 1.2, 'erlen', 1], [74, 190, 1.3, 'balon', 10],
  [152, 192, 1.3, 'erlen', { color: '#2563eb', es: '¡No olvides las gafas!', en: 'Wear your goggles!' }],
  [48, 236, 1.2, 'balon', { color: '#e3309a', es: 'Valorando... una gota más', en: 'Titrating... one more drop' }],
  [116, 238, 1.5, 'balon', 7], [170, 252, .9, 'balon', 8]
];

const ola = y => `M-48 ${y}q8-3 16 0t16 0t16 0t16 0t16 0t16 0V70H-48z`;

function pieza([x, y, t, tipo, que], i, lang) {
  const [contorno, nivel] = VIDRIOS[tipo];
  const fija = typeof que === 'object';
  const color = fija ? que.color : SUSTANCIAS[que][0];
  const texto = fija ? que[lang] : SUSTANCIAS[que][lang === 'en' ? 2 : 1];
  return `<path d="M110 ${y - 2}H${x}" stroke="#8a94a6" stroke-width="3"/>
    <g transform="translate(${x} ${y}) scale(${t})" class="temp-pieza" data-i="${i}" tabindex="0" role="button" aria-label="${texto}">
      <clipPath id="temp-v${i}"><path d="${contorno}z"/></clipPath>
      <path d="${contorno}z" fill="#eef6ff" fill-opacity=".45"/>
      <g clip-path="url(#temp-v${i})"><g class="temp-liq"><path class="temp-sust" d="${ola(nivel)}" fill="${color}"/>
        <circle cx="-3" cy="${nivel + 9}" r="1.4" fill="#fff" opacity=".65"/><circle cx="4" cy="${nivel + 5}" r="1" fill="#fff" opacity=".65"/></g></g>
      <path d="${contorno}" fill="none" stroke="#7d8aa0" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M-6 0H6" stroke="#7d8aa0" stroke-width="2.4" stroke-linecap="round"/>
      <path d="${tipo === 'balon' ? 'M-10 21Q-11 30 -5 35' : tipo === 'erlen' ? 'M-10 30L-5 19' : 'M-3 6V30'}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>
      ${tipo === 'probeta' ? '<path d="M-10 41h20v3h-20zM1 20h4M1 26h4M1 32h4" stroke="#7d8aa0" stroke-width="1"/>' : ''}
    </g>`;
}

export function arbolFrascos(lang) {
  return `<svg viewBox="0 0 220 320" width="100%">
    <path d="M108 34h4v262h-4z" fill="#8b5a3c"/><path d="M62 296h96v12H62z" fill="#6b5326"/>
    ${PUESTOS.map((p, i) => pieza(p, i, lang)).join('')}
    <path d="M110 6q16 20 8 30h-16q-8-10 8-30z" fill="#ffe9a8" stroke="#c9a227"/></svg>`;
}

// Da vida al árbol ya dibujado. Devuelve la función que detiene todo.
export function animarFrascos(dibujo, dato, lang) {
  const piezas = [...dibujo.querySelectorAll('[data-i]')];
  const actual = PUESTOS.map(p => p[4]);
  const cambiantes = actual.map((q, i) => [q, i]).filter(([q]) => typeof q === 'number').map(([, i]) => i);
  let elegida = -1, turno = 0, siguiente = Math.max(...cambiantes.map(i => actual[i]));
  const texto = i => typeof actual[i] === 'object' ? actual[i][lang] : SUSTANCIAS[actual[i]][lang === 'en' ? 2 : 1];
  const agitar = i => {
    const l = piezas[i].querySelector('.temp-liq');
    l.classList.remove('temp-agita');
    void l.getBoundingClientRect(); // reinicia la animación
    l.classList.add('temp-agita');
  };
  const tocar = e => {
    const p = e.target.closest('[data-i]');
    if (!p) return;
    elegida = +p.dataset.i;
    dato.textContent = texto(elegida);
    agitar(elegida);
  };
  const tecla = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e); } };
  dibujo.addEventListener('click', tocar);
  dibujo.addEventListener('keydown', tecla);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // cada poco cambia un frasco (de uno en uno) y algún redondo se mece
  const cambio = quieto ? 0 : setInterval(() => {
    const i = cambiantes[turno++ % cambiantes.length];
    do { siguiente = (siguiente + 1) % SUSTANCIAS.length; } while (cambiantes.some(j => actual[j] === siguiente));
    actual[i] = siguiente;
    piezas[i].querySelector('.temp-sust').style.fill = SUSTANCIAS[siguiente][0];
    piezas[i].setAttribute('aria-label', texto(i));
    if (i === elegida) dato.textContent = texto(i);
  }, 900);
  const redondos = PUESTOS.map((p, i) => [p, i]).filter(([p]) => p[3] === 'balon').map(([, i]) => i);
  const vaiven = quieto ? 0 : setInterval(() => agitar(redondos[Math.floor(Math.random() * redondos.length)]), 2300);
  return () => { clearInterval(cambio); clearInterval(vaiven); };
}
