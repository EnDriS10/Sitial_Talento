/* ══════════════════════════════════════════════════════════════
   a11y.js — accesibilidad mínima para todo el sitio

   · Los elementos que no son botones/enlaces pero tienen onclick (tarjetas,
     chips, filas…) pasan a ser operables con teclado y lectores de pantalla:
     role="button"/"link", tabindex="0" y Enter / Espacio.
     Se aplica solo y también al contenido que se pinta después (MutationObserver),
     sin tocar el marcado de cada página.
   · "Saltar al contenido" para quien navega con teclado, y landmark role="main".
   Los estilos de foco (:focus-visible) y movimiento reducido ya están en
   modern-ui.css.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    // No tocar: enlaces/controles reales, ya con rol/tabindex, y fondos de modal que
    // solo cierran al hacer clic fuera (no deben ser una parada de tabulador).
    var SEL = '[onclick]:not(a):not(button):not(input):not(select):not(textarea):not(summary):not(label):not([role]):not([tabindex]):not([data-a11y])';
    var OMITIR_CLASE = /overlay|backdrop|modal-fondo|lightbox|fondo|scrim/i;
    var OMITIR_CODIGO = /stopPropagation|^\s*event\.target\s*===/;

    function mejorar(raiz) {
        if (!raiz || !raiz.querySelectorAll) return;
        var lista = Array.prototype.slice.call(raiz.querySelectorAll(SEL));
        if (raiz.matches && raiz.matches(SEL)) lista.push(raiz);
        lista.forEach(function (el) {
            var oc = el.getAttribute('onclick') || '';
            if (OMITIR_CLASE.test(el.className || '') || OMITIR_CODIGO.test(oc)) return;
            el.setAttribute('role', /location\.href|window\.open|\.html/.test(oc) ? 'link' : 'button');
            el.setAttribute('tabindex', '0');
            el.setAttribute('data-a11y', '1');
        });
    }

    document.addEventListener('keydown', function (e) {
        var el = e.target;
        if (!el || !el.getAttribute || el.getAttribute('data-a11y') !== '1') return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); el.click(); }
    });

    function saltarAlContenido() {
        var main = document.querySelector('main, [role="main"]') ||
            document.querySelector('.contenedor, #eq-root, .eq-main, .mp-main, .np-main, .banco-main, .container');
        if (!main || document.querySelector('.skip-link')) return;
        if (main.tagName !== 'MAIN' && !main.hasAttribute('role')) main.setAttribute('role', 'main');
        if (!main.id) main.id = 'contenido-principal';
        main.setAttribute('tabindex', '-1');
        var en = /^en/i.test(document.documentElement.lang || '');
        var st = document.createElement('style');
        st.textContent = '.skip-link{position:fixed;left:12px;top:-64px;z-index:100000;padding:10px 16px;border:2px solid #f0c84a;border-radius:8px;' +
            'background:#04122b;color:#fff;font:600 14px var(--font-primary,"DM Sans",system-ui,sans-serif);cursor:pointer;transition:top .15s}' +
            '.skip-link:focus{top:12px}#' + main.id + ':focus{outline:none}';
        document.head.appendChild(st);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'skip-link';
        b.textContent = en ? 'Skip to content' : 'Saltar al contenido';
        b.addEventListener('click', function () { main.focus({ preventScroll: true }); main.scrollIntoView({ block: 'start' }); });
        document.body.insertBefore(b, document.body.firstChild);
    }

    function iniciar() {
        mejorar(document.body);
        saltarAlContenido();
        var pend = false, nuevos = [];
        new MutationObserver(function (muts) {
            muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) nuevos.push(n); }); });
            if (pend || !nuevos.length) return;
            pend = true;
            setTimeout(function () { var l = nuevos; nuevos = []; pend = false; l.forEach(mejorar); }, 60);
        }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
