// ════════════════════════════════════════════════════
// CARGA ASÍNCRONA DE BASE DE DATOS DESDE olympiad_data.html
// ════════════════════════════════════════════════════
// Los datos viven en olympiad_data.html en la misma carpeta del repositorio.
// Si el fetch falla (p.ej. en local sin servidor), la página muestra un aviso.
// Descarga un dataset reutilizando el prefetch temprano. Si falló por un
// problema de red o un error 5xx (típico de móvil / servidor ocupado), reintenta
// hasta 3 veces (la 2ª y 3ª contra la raíz del sitio).
async function _fetchDataHtml(key, url) {
    const pre = window._prefetchData && window._prefetchData[key];
    let lastErr = null;
    // Si el prefetch temprano falla (incluso con un 404 causado por una ruta
    // relativa mal resuelta) NO se da por perdido el dataset: se reintenta
    // abajo, también contra la raíz del sitio cuando no es GitHub Pages.
    if (pre) {
        try { return await pre; } catch (e) { lastErr = e; }
    }
    const urls = [url];
    if (!/\.github\.io$/.test(location.hostname)) urls.push('/' + url);
    for (let i = 0; i < 4; i++) {
        if (i > 0) await new Promise(res => setTimeout(res, 300 * i));
        const u = urls[Math.min(i, urls.length - 1)];
        try {
            const r = await window._fetchT(u, { cache: i === 0 ? 'default' : 'reload' }, 10000);
            if (!r.ok) { lastErr = new Error('HTTP ' + r.status); continue; }
            return await r.text();
        } catch (e) {
            lastErr = e;
        }
    }
    throw lastErr;
}

async function cargarDatosOlimpiadas() {
    try {
        const html = await _fetchDataHtml('olimpiadas', 'Data/olimpiadas/olympiad_data.html');
        const parser  = new DOMParser();
        const doc     = parser.parseFromString(html, 'text/html');
        const script  = doc.getElementById('olympiad-data');
        if (!script) throw new Error('No se encontró #olympiad-data en olympiad_data.html');
        // Ejecutar el script en el contexto de la página principal
        const s = document.createElement('script');
        s.textContent = script.textContent;
        document.head.appendChild(s);
    } catch (err) {
        console.error('Error cargando olympiad_data.html:', err);
        document.body.innerHTML = `
            <div style="padding:60px;text-align:center;font-family:sans-serif;color:#c0392b;">
                <h2>⚠️ Error al cargar los datos</h2>
                <p>No se pudo cargar <strong>olympiad_data.html</strong>.<br>
                Asegúrate de que el archivo esté en la misma carpeta y estés usando un servidor web (no file://).</p>
                <code style="font-size:12px;color:#666;">${err.message}</code>
            </div>`;
        throw err;
    }
}

// ════════════════════════════════════════════════════
// CARGA ASÍNCRONA DE PROFESORES DESDE professor_data.html
// ════════════════════════════════════════════════════
window.todasLosProfesores = {};

async function cargarProfesoresData() {
    try {
        const html = await _fetchDataHtml('profesores', 'Data/olimpiadas/professor_data.html');
        const doc  = new DOMParser().parseFromString(html, 'text/html');
        const el   = doc.getElementById('professor-data');
        if (!el) throw new Error('No se encontró #professor-data en professor_data.html');
        // Igual que con olympiad_data.html: professor_data.html ahora define
        // datosProfesoresXxx/todasLosProfesores/fotosPorNombreProfesor como
        // JS (no JSON), así que ejecutamos el script en el contexto de la
        // página principal. El propio script se encarga de exponer
        // window.todasLosProfesores y window.fotosPorNombreProfesor.
        const s = document.createElement('script');
        s.textContent = el.textContent;
        document.head.appendChild(s);
    } catch (err) {
        // El archivo es opcional; si no existe, simplemente no hay datos de profesores
        console.warn('professor_data.html no encontrado o sin datos:', err.message);
        window.todasLosProfesores = {};
    }
}

// Sección que muestra esta página: inicio, eventos, sitial, cnq, honor o contacto
const PAGINA = (document.body && document.body.dataset.seccion) || 'inicio';
window._appReady = false;

// Enlaces antiguos (?tarjeta=, ?Historial_Eventos, #contacto…): llevan a la página que ahora tiene esa sección
function _redirigirEnlaceAntiguo() {
    try {
        const q = new URLSearchParams(location.search);
        if (q.get('media')) { location.replace('media.html?foto=' + encodeURIComponent(q.get('media'))); return true; }
        if (PAGINA === 'inicio' && q.get('tarjeta')) { location.replace(_urlSeccion('sitial') + '/cuadrito=' + encodeURIComponent(q.get('tarjeta')) + '#sitial'); return true; }
        let destino = null;
        for (const key of q.keys()) if (_queryToSeccion[key]) destino = _queryToSeccion[key];
        const h = (location.hash || '').slice(1);
        if (!destino && ['inicio','sitial','eventos','cnq','honor','noticias','media','contacto'].includes(h)) destino = h;
        if (destino && destino !== PAGINA && !_parseRutaActual()) { location.replace(_urlSeccion(destino)); return true; }
    } catch (e) {}
    return false;
}

const _origInit = () => {
    construirSitial();
    cargarTabla();
    if (PAGINA === 'eventos') statsParaEvento(); else statsParaSitial();
    calcularEnNumeros();
    actualizarStatsBar(PAGINA);

    // Subsección pedida en la dirección: /Historial_Eventos/IChO, /Olimpiada_Cubana/Ranking,
    // /Honor_Merece/Entrenadores/<id>, /Historial_Medallas/cuadrito=<slug>
    const ruta  = _parseRutaActual();
    const resto = (ruta && ruta.seccion === PAGINA) ? ruta.resto : [];
    if (PAGINA === 'eventos' && resto[0] && _pathToEventosOl[resto[0]]) {
        const sel = document.getElementById('selector-olimpiada');
        if (sel) { sel.value = _pathToEventosOl[resto[0]]; cargarTabla(); statsParaEvento(); }
    } else if (PAGINA === 'cnq' && resto[0] && _pathToCnqSub[resto[0]]) {
        const sub = _pathToCnqSub[resto[0]], año = /^\d{4}$/.test(resto[1] || '') ? resto[1] : null;
        if (sub === 'estadisticas') window._statsModo = resto[1] === 'Internacional' ? 'intl' : 'cnq';
        Promise.resolve(window._datosSitialListos).then(() => mostrarSubseccionCNQ(sub)).then(() => {
            if (!año) return;
            if (sub === 'equipos') _eqxAbrir(año);
            else if (sub === 'ranking') { if ((window.añosCNQ || []).includes(Number(año))) cnqAbrirAnio(Number(año)); }
            else if (sub === 'concurso') setTimeout(() => _cnqIrAlAño(Number(año)), 250);
        });
    } else if (PAGINA === 'honor' && resto[0] && _pathToHonorSub[resto[0]]) {
        // Los datos de Honor llegan después de la 1ª pantalla: hay que esperarlos o el artículo no se abre
        const _hSub = _pathToHonorSub[resto[0]], _hId = resto[1] ? decodeURIComponent(resto[1]) : null;
        Promise.resolve(window._honorListo).then(() => { mostrarCategoriaHonor(_hSub); if (_hId) abrirArticulo(_hId); });
    } else if (PAGINA === 'sitial' && resto[0] && resto[0].startsWith('cuadrito=')) {
        const est = _estudiantePorSlug(resto[0].slice('cuadrito='.length));
        if (est) abrirTarjetaModal(est.nombre);
    }
    _sincronizarURL();

    const tarjetaParam = _queryParam('tarjeta');
    if (tarjetaParam && PAGINA === 'sitial') {
        const est = _estudiantePorSlug(tarjetaParam);
        if (est) abrirTarjetaModal(est.nombre);
    }
    if (location.hash === '#prep') setTimeout(() => _inicioIr('prep'), 300);

    window._appReady = true;
};

document.addEventListener('DOMContentLoaded', async () => {
    if (_redirigirEnlaceAntiguo()) return;

    // Promesa única que se resuelve cuando TODOS los datasets (olimpiadas,
    // profesores, honor, CNQ) terminan de cargar. Se expone en window para
    // que cualquier navegación del usuario que ocurra antes de que termine
    // (p. ej. un clic rápido en "Ranking" o en "Historial de Eventos" nada
    // más entrar al sitio) pueda esperarla antes de renderizar, en vez de
    // renderizar con arrays vacíos y quedarse así hasta que se toque un
    // filtro manualmente.
    //
    // Los 4 datasets son independientes entre sí (cada uno define sus
    // propias variables/objetos y ninguno lee datos de los otros durante su
    // propia carga), así que se piden en PARALELO con Promise.all en vez de
    // uno detrás de otro con await secuencial. Antes, cada fetch esperaba a
    // que el anterior terminara del todo, así que el tiempo total era la
    // SUMA de las 4 peticiones; ahora es solo la del más lento de los 4.
    // Placeholder inmediato en las tablas grandes (en vez de verlas vacías) y
    // render por tandas para que se pinten rápido aunque tengan muchas filas.
    _instalarTablasPorTandas();

    // allSettled (no all): si UN dataset falla, los demás se pintan igual. Con
    // Promise.all, un solo fallo rechazaba la promesa, _origInit() no llegaba a
    // ejecutarse y la página se quedaba sin tablas hasta tocar un filtro.
    const _pOl  = cargarDatosOlimpiadas();
    const _pPr  = cargarProfesoresData();
    const _pHo  = typeof cargarHonorData === 'function' ? cargarHonorData() : Promise.resolve();
    window._honorListo = _pHo;    // Honor no bloquea la 1ª pantalla: quien lo necesite (ruta de artículo, buscador) espera esto
    const _pCnq = typeof cargarCNQData === 'function' ? cargarCNQData() : Promise.resolve();
    // Navegar a cualquier sección espera a TODOS los datasets…
    window._datosSitialListos = Promise.allSettled([_pOl, _pPr, _pHo, _pCnq]);
    // …pero la primera pantalla (sitial, tablas de eventos, estadísticas) solo
    // necesita los datasets principales: CNQ es el más pesado y solo se usa
    // dentro de su propia sección, que ya espera por sí misma.
    // Honor (artículos) NO bloquea la primera pantalla: solo añade enlaces a
    // artículos, así que cuando llega se refresca lo que los usa.
    await Promise.allSettled([_pOl, _pPr]);
    try { _origInit(); } catch (e) { console.error('Error en la inicialización:', e); }
    _pHo.then(() => {
        try { if (window._estudiantesTodos && window._estudiantesTodos.length) aplicarFiltros(); } catch (e) {}
    });
    // Red de seguridad: si la tabla de eventos sigue con el placeholder
    // "Cargando…" aunque los datos ya estén, repintarla (antes había que tocar
    // un filtro para que apareciera).
    let _wd = 0;
    const _vigia = document.getElementById('cuerpo-tabla') && setInterval(() => {
        _wd++;
        const tb = document.getElementById('cuerpo-tabla');
        const colgada = tb && (tb.querySelector('.no-results') && /Cargando|Loading/.test(tb.textContent));
        if (window._appReady && colgada && typeof todasLasOlimpiadas !== 'undefined') {
            try { cargarTabla(); } catch (e) {}
        }
        if (_wd > 20 || (window._appReady && !colgada && _wd > 3)) clearInterval(_vigia);
    }, 1000);
});



