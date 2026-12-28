// Script clásico: decide qué toca en esta fecha y lo monta solo mientras Inicio está visible.
(() => {
  const inicio = document.getElementById('inicio');
  if (!inicio) return;
  const base = new URL('.', document.currentScript.src);
  const modulo = ruta => import(new URL(ruta, base));
  const aviso = e => console.warn('Temporadas:', e);

  (async () => {
    const { eventosActivos, fechaDeVisita } = await modulo('calendario.js');
    // La web reescribe la URL al arrancar: ?fecha= se lee de la dirección original de la visita
    const fecha = fechaDeVisita(performance.getEntriesByType('navigation')[0]?.name || location.href);
    const activos = eventosActivos(fecha);
    const nombreEfecto = activos.find(e => e.efecto)?.efecto;
    // Puede haber más de una decoración el mismo día (gorro de Santa y birrete)
    const decos = [...new Set(activos.map(e => e.deco).filter(Boolean))];
    const reducido = matchMedia('(prefers-reduced-motion: reduce)');
    let apagado = false;
    try { apagado = localStorage.getItem('temp-off') === '1'; } catch {}

    const [comun, mensajes, icho, nobel] = await Promise.all(
      ['decoraciones/comun.js', 'mensajes.js', 'decoraciones/icho.js', 'decoraciones/nobel.js'].map(modulo));
    // La frase se elige una sola vez por visita; al cambiar de idioma solo se traduce
    const animo = await icho.elegirAnimo({ fecha });
    const elegida = await mensajes.prepararFrase({ fecha, libre: !animo });
    const frase = elegida || animo;

    const controles = document.createElement('div');
    controles.className = 'temp-controles';
    inicio.append(controles);

    let boton = null;
    if (nombreEfecto || decos.length) {
      boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'temp-boton temp-interruptor';
      controles.append(boton);
      boton.addEventListener('click', () => {
        apagado = !apagado;
        try { localStorage.setItem('temp-off', apagado ? '1' : '0'); } catch {}
        desmontar();
        actualizar();
      });
    }

    let quitar = [], turno = 0, clave = '';
    function desmontar() {
      turno++;
      quitar.forEach(f => { try { f?.(); } catch (e) { aviso(e); } });
      quitar = [];
      clave = '';
    }

    async function montarPieza(mio, ruta, ctx) {
      try {
        const m = await modulo(ruta);
        if (mio !== turno) return;
        const fin = await m.montar(ctx);
        if (typeof fin !== 'function') return;
        if (mio !== turno) fin(); else quitar.push(fin);
      } catch (e) { aviso(e); }
    }

    function actualizar() {
      const lang = window._lang === 'en' ? 'en' : 'es';
      if (boton) {
        boton.textContent = apagado
          ? (lang === 'en' ? 'Turn effects on' : 'Activar efectos')
          : (lang === 'en' ? 'Turn effects off' : 'Quitar efectos');
      }
      if (!inicio.classList.contains('activa')) return desmontar();
      const nueva = `${lang}|${apagado}|${reducido.matches}`;
      if (nueva === clave) return;
      desmontar();
      clave = nueva;
      const mio = turno;
      const ctx = { raiz: inicio, fecha, lang, movil: matchMedia('(max-width: 700px)').matches };
      if (frase) {
        const s = comun.ponerSplash(frase[lang], frase.autor);
        quitar.push(() => s?.quitar());
      }
      montarPieza(mio, 'decoraciones/nobel.js', ctx);
      if (animo) montarPieza(mio, 'decoraciones/icho.js', ctx);
      if (apagado) return;
      // La decoración estática se muestra también con movimiento reducido
      if (nombreEfecto && !reducido.matches) montarPieza(mio, `efectos/${nombreEfecto}.js`, ctx);
      (async () => { for (const d of decos) await montarPieza(mio, `decoraciones/${d}.js`, ctx); })();
    }

    // La música va aparte: no depende de «Quitar efectos» ni del movimiento reducido
    modulo('musica.js').then(m => m.montarMusica({ inicio, caja: controles, fecha })).catch(aviso);

    reducido.addEventListener('change', actualizar);
    new MutationObserver(actualizar).observe(inicio, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(actualizar).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    addEventListener('sitial:idioma', actualizar);
    actualizar();
  })().catch(aviso);
})();
