// ════════════════════════════════════════════════════
// RENDIMIENTO: miniaturas, búsquedas rápidas, tablas por tandas
// ════════════════════════════════════════════════════

// imgur sirve el original (a veces varios MB) aunque el avatar mida 34px.
// Insertando una "t" antes de la extensión devuelve una miniatura de 160px.
function _thumb(u) {
    const m = /^(https:\/\/i\.imgur\.com\/)([A-Za-z0-9]{7})(\.(?:png|jpe?g))$/i.exec(u || '');
    return m ? m[1] + m[2] + 't' + m[3] : u;
}

// Búsqueda por nombre en O(1) (antes: Array.find por cada fila de cada tabla)
let _enSitialRef = null, _enSitialLen = -1, _enSitialMap = new Map();
function _enSitial(nombre) {
    const arr = window._estudiantesTodos || [];
    if (_enSitialRef !== arr || _enSitialLen !== arr.length) {
        _enSitialRef = arr; _enSitialLen = arr.length;
        _enSitialMap = new Map(arr.map(e => [e.nombre, e]));
    }
    return _enSitialMap.get(nombre) || null;
}

// Pinta las primeras filas al instante y el resto por tandas, sin bloquear
// la página. Se instala sobre el <tbody> así que no hay que tocar los
// renderizadores existentes (asignan tbody.innerHTML = ...).
function _instalarTablasPorTandas() {
    const desc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    const PRIMERAS = 40, TANDA = 80;
    ['cuerpo-tabla', 'cnq-tabla-body'].forEach(id => {
        const el = document.getElementById(id);
        if (!el || el._porTandas) return;
        el._porTandas = true;
        Object.defineProperty(el, 'innerHTML', {
            configurable: true,
            get() { return desc.get.call(this); },
            set(html) {
                const token = (this._tokenRender = (this._tokenRender || 0) + 1);
                const partes = String(html).split('</tr>');
                if (partes.length <= PRIMERAS + 1) { desc.set.call(this, html); return; }
                const filas = partes.slice(0, -1).map(p => p + '</tr>');
                desc.set.call(this, filas.slice(0, PRIMERAS).join(''));
                let i = PRIMERAS;
                const paso = () => {
                    if (this._tokenRender !== token || i >= filas.length) return;
                    this.insertAdjacentHTML('beforeend', filas.slice(i, i + TANDA).join(''));
                    i += TANDA;
                    setTimeout(paso, 16);
                };
                // setTimeout (no requestAnimationFrame): en webviews/pestañas en segundo
                // plano rAF puede no dispararse y la tabla se quedaba a medias.
                setTimeout(paso, 0);
            }
        });
        const col = id === 'cnq-tabla-body' ? 9 : 8;
        const esES = (window._lang || 'es') === 'es';
        desc.set.call(el, `<tr><td colspan="${col}" class="no-results">⏳ ${esES ? 'Cargando datos…' : 'Loading data…'}</td></tr>`);
    });
}

// Si una foto de imgur falla (miniatura inexistente o error/limitación
// momentánea), probar primero el original y reintentar una vez más antes de
// caer a las iniciales. Va en fase de captura para ejecutarse antes del
// onerror en línea de cada <img>.
document.addEventListener('error', function (e) {
    const img = e.target;
    if (!img || img.tagName !== 'IMG' || !/i\.imgur\.com\//.test(img.src)) return;
    const n = +(img.dataset.reintentos || 0);
    if (n >= 2) return;
    img.dataset.reintentos = n + 1;
    e.stopImmediatePropagation();
    const base = img.src.split('?')[0];
    const completa = base.replace(/\/([A-Za-z0-9]{7})t(\.\w+)$/, '/$1$2');
    setTimeout(() => { img.src = (n === 0 ? completa : base) + '?r=' + (n + 1); }, n === 0 ? 0 : 700);
}, true);
