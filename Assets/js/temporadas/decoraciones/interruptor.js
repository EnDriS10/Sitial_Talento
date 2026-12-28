// Interruptor antiguo de cuerda: se toca o se jala hacia abajo.
export function crearInterruptor(etiqueta, alCambiar) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'temp-cuerda';
  b.setAttribute('aria-label', etiqueta);
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<svg viewBox="0 0 30 90" width="30" aria-hidden="true">
    <rect x="6" y="0" width="18" height="7" rx="3" fill="#8a6d3b"/>
    <g class="temp-tirador"><path d="M15 -20V62" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="15" cy="66" r="3" fill="#c9a227"/><path d="M15 68q-9 14 0 18q9-4 0-18z" fill="#c9a227"/></g></svg>`;
  const tirador = b.querySelector('.temp-tirador');
  let inicio = null, jalado = 0, ignorarClic = false;
  const cambiar = () => {
    const encendido = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', encendido); // quien lo usa puede corregirlo
    tirador.animate?.([{ translate: '0 14px' }, { translate: '0 -5px' }, { translate: '0 3px' }, { translate: '0 0' }], 450);
    alCambiar(encendido);
  };
  b.addEventListener('pointerdown', e => { inicio = e.clientY; jalado = 0; ignorarClic = false; b.setPointerCapture(e.pointerId); });
  b.addEventListener('pointermove', e => {
    if (inicio === null) return;
    jalado = Math.max(0, Math.min(e.clientY - inicio, 24));
    tirador.style.translate = `0 ${jalado}px`;
  });
  const soltar = () => {
    if (inicio === null) return;
    inicio = null;
    tirador.style.translate = '';
    if (jalado > 10) { ignorarClic = true; cambiar(); }
  };
  b.addEventListener('pointerup', soltar);
  b.addEventListener('pointercancel', soltar);
  b.addEventListener('click', () => { if (!ignorarClic) cambiar(); ignorarClic = false; });
  return b;
}
