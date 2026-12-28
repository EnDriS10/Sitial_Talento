// Crea una tarjeta bajo la cabecera de Inicio, con un texto que se puede actualizar.
export function tarjeta(raiz, clase, html) {
  const hero = raiz.querySelector('.hm-hero');
  if (!hero) return null;
  const caja = document.createElement('div');
  caja.className = `temp-tarjeta ${clase}`;
  caja.innerHTML = `${html}<p class="temp-dato" aria-live="polite"></p>`;
  hero.after(caja);
  return { caja, dato: caja.querySelector('.temp-dato'), quitar: () => caja.remove() };
}

// Número propio de cada teléfono o navegador, guardado la primera vez.
function semilla() {
  try {
    let s = localStorage.getItem('temp-semilla');
    if (!s) localStorage.setItem('temp-semilla', s = String(Math.floor(Math.random() * 1e9)));
    return s;
  } catch { return ''; }
}

// Variante al azar, distinta según el teléfono, que no cambia durante el día.
export function delDia(fecha, n) {
  let h = 0;
  for (const c of semilla() + fecha.toDateString()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % n;
}

export const TARJETAS = '.hm-tile, .prep-card, .icho-cd-card, .en-numeros-wrap';

// Generador de números pseudoaleatorios: misma semilla (el día), mismo resultado.
export function azarDelDia(fecha) {
  let s = delDia(fecha, 2147483646) + 1;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
}

// Variante que se elige al azar en cada sesión y se mantiene mientras dure.
export function deSesion(clave, n) {
  try {
    const guardada = sessionStorage.getItem(clave);
    if (guardada !== null && +guardada < n) return +guardada;
    const nueva = Math.floor(Math.random() * n);
    sessionStorage.setItem(clave, String(nueva));
    return nueva;
  } catch { return Math.floor(Math.random() * n); }
}

// Frase al estilo Minecraft, sobre el borde de la cabecera. Solo una a la vez.
// Va en <body> para que la barra de navegación no la tape.
let quitarSplash = null;
export function ponerSplash(texto, autor) {
  const cabecera = document.querySelector('header.sitial-cab') || document.querySelector('header');
  if (!cabecera) return null;
  quitarSplash?.();
  const s = document.createElement('p');
  s.className = 'temp-splash';
  s.setAttribute('role', 'status');
  s.textContent = autor ? `${texto} — ${autor}` : texto;
  if (s.textContent.length > 34) s.classList.add('temp-larga');
  document.body.appendChild(s);
  // la cabecera cambia de tamaño (grande/compacta): se recoloca cuando eso pasa
  const colocar = () => {
    // pegada a la última ficha del logo, como en la portada de Minecraft, y sin salirse de la pantalla
    const ficha = [...cabecera.querySelectorAll('.el')].pop();
    const r = (ficha || cabecera).getBoundingClientRect();
    const ancho = s.offsetWidth, limite = document.documentElement.clientWidth - ancho - 16;
    s.style.left = `${Math.max(10, Math.min(r.right - ancho * 0.45, limite))}px`;
    s.style.top = `${r.bottom + scrollY - 5}px`;
    s.style.opacity = scrollY > 20 ? 0 : 1; // al bajar, no tapa la navegación
  };
  const observador = new ResizeObserver(colocar);
  observador.observe(cabecera);
  addEventListener('scroll', colocar, { passive: true });
  addEventListener('resize', colocar);
  const relojes = [300, 1200].map(ms => setTimeout(colocar, ms)); // tipografía y animación de la cabecera
  document.fonts?.ready.then(colocar);
  colocar();
  const quitar = () => { observador.disconnect(); removeEventListener('scroll', colocar);
    removeEventListener('resize', colocar); relojes.forEach(clearTimeout); s.remove();
  };
  quitarSplash = quitar;
  s.quitar = quitar;
  return s;
}
