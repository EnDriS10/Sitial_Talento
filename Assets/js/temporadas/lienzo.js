// Canvas único compartido. Devuelve la función que lo desmonta todo.
export function crearLienzo(dibujar, { alMover, alTocar } = {}) {
  const c = document.createElement('canvas');
  c.className = 'temp-lienzo';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const g = c.getContext('2d');
  const control = new AbortController();
  const opciones = { passive: true, signal: control.signal };
  let ancho = 0, alto = 0, id = 0, previo = 0;

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth; alto = window.innerHeight;
    c.width = ancho * dpr; c.height = alto * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function cuadro(t) {
    const dt = Math.min((t - previo) / 1000 || 0, 0.05); // segundos
    previo = t;
    g.clearRect(0, 0, ancho, alto);
    dibujar(g, dt, ancho, alto);
    id = requestAnimationFrame(cuadro);
  }
  medir();
  window.addEventListener('resize', medir, opciones);
  if (alMover) {
    // touchmove sigue llegando mientras la página hace scroll; pointermove no
    let ux = null, uy = 0, ut = 0;
    const mover = (x, y) => {
      const t = performance.now(), seg = Math.max((t - ut) / 1000, 0.008);
      const vx = ux === null || t - ut > 120 ? 0 : (x - ux) / seg;
      const vy = ux === null || t - ut > 120 ? 0 : (y - uy) / seg;
      ux = x; uy = y; ut = t;
      alMover(x, y, vx, vy);
    };
    window.addEventListener('mousemove', e => mover(e.clientX, e.clientY), opciones);
    window.addEventListener('touchmove', e => mover(e.touches[0].clientX, e.touches[0].clientY), opciones);
    window.addEventListener('touchend', () => { ux = null; }, opciones);
  }
  if (alTocar) window.addEventListener('pointerdown', e => alTocar(e.clientX, e.clientY), opciones);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(id);
    previo = 0;
    if (!document.hidden) id = requestAnimationFrame(cuadro);
  }, { signal: control.signal });
  id = requestAnimationFrame(cuadro);

  return () => { cancelAnimationFrame(id); control.abort(); c.remove(); };
}
export const azar = (a, b) => a + Math.random() * (b - a);

// Todo lo que puede acumular nieve u hojas.
export const SUPERFICIES = '.hm-search, .hm-tile, .prep-card, .icho-cd-card, .en-numeros-wrap, .temp-tarjeta';
let lista = [], leida = -1e9;
export function superficies(alto) {
  // La lista se revisa dos veces por segundo; las posiciones, en cada cuadro
  if (performance.now() - leida > 500) { leida = performance.now(); lista = [...document.querySelectorAll(SUPERFICIES)]; }
  return lista
    .map(el => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.bottom > -40 && r.top < alto + 40);
}

// Relieve al azar para que cada montón salga distinto: devuelve una función x -> 0.15..1
export function perfil(ancho) {
  const ondas = [[azar(90, 240), 0.22], [azar(40, 90), 0.16], [azar(14, 34), 0.08]]
    .map(([largo, peso]) => ({ f: 6.283 / largo, fase: azar(0, 6.283), peso }));
  const lomas = Array.from({ length: Math.ceil(azar(0, 1 + ancho / 220)) },
    () => ({ x: azar(0, ancho), r: azar(14, 55), alto: azar(0.2, 0.5) }));
  return x => {
    let v = 0.45;
    for (const o of ondas) v += o.peso * Math.sin(x * o.f + o.fase);
    for (const l of lomas) v += l.alto * Math.exp(-(((x - l.x) / l.r) ** 2));
    return Math.max(0.15, Math.min(1, v));
  };
}
