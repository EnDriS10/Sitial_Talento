
// El menú hamburguesa (abrir/cerrar) vive en Assets/js/comun/menu.js

// ════ TOOLTIP DE PROVINCIA ════
function _provShow(el) {
    const tt = document.getElementById('prov-tooltip');
    if (!tt) return;
    const txt = el.dataset.prov;
    if (!txt) return;
    tt.textContent = txt;
    // Limpiar estado previo completamente antes de medir
    tt.classList.remove('visible');
    tt.style.removeProperty('display');
    tt.style.removeProperty('left');
    tt.style.removeProperty('top');
    // Forzar display para poder medir dimensiones
    tt.style.display = 'block';
    const r   = el.getBoundingClientRect();
    const ttW = tt.offsetWidth;
    const ttH = tt.offsetHeight;
    let left = r.left + r.width / 2 - ttW / 2 + window.scrollX;
    let top  = r.top  - ttH - 9 + window.scrollY;
    left = Math.max(8, Math.min(left, window.innerWidth - ttW - 8));
    if (top < window.scrollY + 4) top = r.bottom + 8 + window.scrollY;
    tt.style.left = left + 'px';
    tt.style.top  = top  + 'px';
    void tt.offsetWidth;           // flush para re-disparar animación
    tt.classList.add('visible');
}
function _provHide() {
    const tt = document.getElementById('prov-tooltip');
    if (!tt) return;
    tt.classList.remove('visible');
    // ← LA CLAVE: limpiar el inline style display:block para que
    //   el CSS display:none del selector base vuelva a tener efecto
    tt.style.removeProperty('display');
}

(function() {
    // ── Desktop: mostrar al entrar al elemento, ocultar al salir ──
    document.addEventListener('mouseover', e => {
        const el = e.target.closest('[data-prov]');
        if (el && el.dataset.prov) _provShow(el);
    });
    document.addEventListener('mouseout', e => {
        const from = e.target.closest('[data-prov]');
        if (!from || !from.dataset.prov) return;
        const to = e.relatedTarget ? e.relatedTarget.closest('[data-prov]') : null;
        if (from !== to) _provHide();   // salimos del elemento → ocultar
    });

    // ── Click en fase de captura: funciona en desktop Y dentro del modal ──
    // Se dispara antes del stopPropagation del tarjeta-modal-card.
    document.addEventListener('click', e => {
        const el = e.target.closest('[data-prov]');
        if (el && el.dataset.prov) {
            _provShow(el);
        } else {
            _provHide();
        }
    }, true);

    // ── Móvil: touchstart para ocultar al tocar fuera ──
    // (el click en capture ya muestra; touchstart oculta inmediatamente al tocar otra zona)
    document.addEventListener('touchstart', e => {
        const el = e.target.closest('[data-prov]');
        if (!el || !el.dataset.prov) {
            _provHide();
        }
    }, { passive: true });

    // Ocultar al hacer scroll
    window.addEventListener('scroll', _provHide, { passive: true });
})();

// ════════════════════════════════════════════════════════════════════
// DARK MODE
// ════════════════════════════════════════════════════════════════════
(function() {
    try {
        const guardado = localStorage.getItem('theme');
        const oscuro = guardado ? (guardado === 'dark') : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        if (oscuro) document.documentElement.setAttribute('data-theme', 'dark');
    } catch(e) {}
})();

function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch(e) {}
    _actualizarBotonesUtilidad();
}
