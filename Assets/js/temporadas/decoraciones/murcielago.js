// Un murciélago cruza la pantalla una sola vez por sesión.
export function soltarMurcielago() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  try {
    if (sessionStorage.getItem('temp-murcielago')) return () => {};
    sessionStorage.setItem('temp-murcielago', '1');
  } catch {}
  const m = document.createElement('div');
  m.className = 'temp-murcielago';
  m.setAttribute('aria-hidden', 'true');
  m.innerHTML = `<svg viewBox="0 0 80 40" width="70"><g class="temp-alas-m" fill="#2b2140">
    <path d="M36 20Q22 2 2 8q10 4 9 14q8-5 12 4q7-6 13-1z"/><path d="M44 20Q58 2 78 8q-10 4-9 14q-8-5-12 4q-7-6-13-1z"/></g>
    <ellipse cx="40" cy="23" rx="7" ry="10" fill="#2b2140"/><path d="M34 16l1-10 5 7 5-7 1 10z" fill="#2b2140"/>
    <circle cx="37" cy="19" r="1.6" fill="#ffd23f"/><circle cx="43" cy="19" r="1.6" fill="#ffd23f"/></svg>`;
  document.body.appendChild(m);
  m.addEventListener('animationend', e => { if (e.target === m) m.remove(); });
  return () => m.remove();
}
