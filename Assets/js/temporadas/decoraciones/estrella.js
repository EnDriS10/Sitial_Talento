// Estrella fugaz de Navidad: cruza la parte alta de la pantalla de cuando en cuando.
export function estrellaFugaz() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const e = document.createElement('div');
  e.className = 'temp-fugaz';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = '<i></i><svg viewBox="-12 -12 24 24" width="24"><path d="M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3z" fill="#ffd84d" stroke="#c98a00" stroke-width="1"/></svg>';
  document.body.appendChild(e);
  let reloj = 0, vuelo = null;
  const cruzar = () => {
    const izq = Math.random() < 0.5; // unas veces desde cada lado
    const w = innerWidth, h = innerHeight;
    const x0 = izq ? -40 : w + 40, x1 = izq ? w * (0.7 + Math.random() * 0.4) : w * (0.3 - Math.random() * 0.4);
    const y0 = h * (0.04 + Math.random() * 0.2), y1 = y0 + h * (0.15 + Math.random() * 0.2);
    const giro = Math.atan2(y1 - y0, x1 - x0);
    vuelo = e.animate?.([
      { transform: `translate(${x0}px, ${y0}px) rotate(${giro}rad)`, opacity: 0 },
      { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 },
      { transform: `translate(${x1}px, ${y1}px) rotate(${giro}rad)`, opacity: 0 }
    ], { duration: 1900, easing: 'cubic-bezier(.35,.1,.7,1)' });
    reloj = setTimeout(cruzar, 4500 + Math.random() * 4500);
  };
  reloj = setTimeout(cruzar, 900);
  return () => { clearTimeout(reloj); vuelo?.cancel(); e.remove(); };
}
