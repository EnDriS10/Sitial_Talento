// ════════════════════════════════════════════════════
// OLIMPIADA CUBANA DE QUÍMICA (CNQ)
// ════════════════════════════════════════════════════

// ── Datos CNQ (cargados desde Data/cnq/CNQ_data.html) ──
window.datosCNQ          = [];
window.añosCNQ           = [];
window.nombreProvincia   = {};
window.fotosCNQPorNombre = {};

// Elimina comentarios // solo fuera de strings (para que https:// no sea afectado)
function _removeJSLineComments(src) {
    let out = '', inStr = false, strChar = '', escape = false, i = 0;
    while (i < src.length) {
        const c = src[i];
        if (escape)                          { out += c; escape = false; i++; continue; }
        if (c === '\\' && inStr)             { out += c; escape = true;  i++; continue; }
        if (!inStr && (c === '"' || c === "'")) { inStr = true; strChar = c; out += c; i++; continue; }
        if (inStr && c === strChar)          { inStr = false; out += c;  i++; continue; }
        // Solo strip // cuando estamos fuera de string
        if (!inStr && c === '/' && src[i + 1] === '/') {
            while (i < src.length && src[i] !== '\n') i++;
            continue;
        }
        out += c; i++;
    }
    return out;
}

// Convierte un bloque JS (array u objeto literal) a JSON válido
function _jsLiteralToJSON(src) {
    return _removeJSLineComments(src)
        .replace(/,(\s*[\]\}])/g, '$1')   // trailing commas
        // Pone comillas en claves sin comillas (identificadores JS, incluyendo ñ/tildes)
        .replace(/(^|[{,])\s*([^\s"'0-9{},\[\]:][^\s:,\]{}]*)\s*:/gm, (m, pre, key) => {
            if (key.startsWith('"') || key.startsWith("'")) return m;
            return `${pre} "${key.trim()}":`;
        });
}

async function cargarCNQData() {
    if (typeof _cnqPrecalentar === 'function') _cnqPrecalentar();   // listado de ediciones + contador de la tarjeta
    setTimeout(() => { try { _eqxActualizarContadorPuerta(); } catch (e) {} }, 0);
    try {
        const html = await _fetchDataHtml('cnq', 'Data/cnq/CNQ_data.html');
        const doc    = new DOMParser().parseFromString(html, 'text/html');
        const script = doc.getElementById('cnq-data');
        if (!script) throw new Error('No se encontró #cnq-data en CNQ_data.html');
        // Igual que con olympiad_data.html: CNQ_data.html define datosCNQDecimo/
        // Onceno/Duodecimo/Noveno, todasLasCNQ, datosCNQ, fotosCNQPorNombre,
        // añosCNQ y nombreProvincia como JS (no JSON), así que ejecutamos el
        // script en el contexto de la página principal. El propio script se
        // encarga de exponer todo en window (window.datosCNQ, etc.).
        const s = document.createElement('script');
        s.textContent = script.textContent;
        document.head.appendChild(s);

        window._cnqLoadError = !(window.datosCNQ || []).length;
        console.log(`CNQ: ${(window.datosCNQ||[]).length} registros, años: ${(window.añosCNQ||[]).join(', ')}`);
    } catch(err) {
        window._cnqLoadError = true;
        console.error('Error cargando CNQ_data.html:', err.message, err.stack);
    }
}

// ─── Gate navigation ───────────────────────────────
async function mostrarSubseccionCNQ(sub) {
    document.getElementById('cnq-gateway').style.display        = 'none';
    document.getElementById('cnq-ranking-view').style.display    = 'none';
    document.getElementById('cnq-concurso-view').style.display   = 'none';
    const estEl = document.getElementById('cnq-estadisticas-view');
    if (estEl) estEl.style.display = 'none';
    const eqEl = document.getElementById('cnq-equipos-view');
    if (eqEl) eqEl.style.display = 'none';

    window._cnqSubActual = sub;

    // Igual que en cambiarSeccion: si se entra a esta subsección antes de
    // que window.datosCNQ termine de cargar, esperar aquí para no renderizar
    // con el array todavía vacío (eso dejaba la tabla en blanco hasta que el
    // usuario tocaba un filtro, que es lo único que volvía a llamar a
    // renderCNQRanking() una vez los datos ya habían llegado).
    if (window._datosSitialListos) { try { await window._datosSitialListos; } catch(e) {} }

    if (sub === 'ranking') {
        window._cnqAnioRank = null;
        document.getElementById('cnq-ranking-view').style.display = 'block';
        _inicializarSelectorAñosCNQ();
        renderCNQRanking();
    } else if (sub === 'concurso') {
        document.getElementById('cnq-concurso-view').style.display = 'block';
        await _inicializarBotonesAñosConcurso();
    } else if (sub === 'estadisticas') {
        if (estEl) estEl.style.display = 'block';
        _statsCambiarModo(window._statsModo || 'cnq');
    } else if (sub === 'equipos') {
        if (eqEl) eqEl.style.display = 'block';
        _renderEquiposCNQ();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    _sincronizarURL();
}

function volverAlGatewayCNQ() {
    if (typeof _cnqPrecalentar === 'function') _cnqPrecalentar();
    document.getElementById('cnq-gateway').style.display       = '';
    document.getElementById('cnq-ranking-view').style.display  = 'none';
    document.getElementById('cnq-concurso-view').style.display = 'none';
    const estEl = document.getElementById('cnq-estadisticas-view');
    if (estEl) estEl.style.display = 'none';
    const eqEl = document.getElementById('cnq-equipos-view');
    if (eqEl) eqEl.style.display = 'none';
    window._cnqSubActual = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    _sincronizarURL();
}

// ════════════════════════════════════════════════════
// EQUIPOS INTERNACIONALES — todos los equipos de todas las olimpiadas, por año
// (lista de años; cada año se despliega con IChO, IMChO, OIAQ, OCACQ y otras).
// El año abierto va en la URL (/Olimpiada_Cubana/Equipos/2019): así, al volver
// desde la página de un equipo (botón "Volver" de equipo.html), se regresa al
// mismo año, ya desplegado.
// ════════════════════════════════════════════════════
window._eqxAbiertos = window._eqxAbiertos || new Set();
window._eqxUltimo   = window._eqxUltimo || null;

function _eqxEs() { return (window._lang || 'es') === 'es'; }

function _renderEquiposCNQ() {
    const cont = document.getElementById('eqx-lista');
    if (!cont) return;
    if (typeof SitialEquipos === 'undefined') { setTimeout(_renderEquiposCNQ, 150); return; }   // el módulo es defer
    const E = SitialEquipos, es = _eqxEs();
    const años = E.años();
    let nEq = 0, nPart = 0;
    años.forEach(a => { const R = E.resumen(a); nEq += R.olimpiadas; nPart += R.participantes; });
    const res = document.getElementById('eqx-resumen');
    if (res) res.innerHTML = `🌐 <strong>${años.length}</strong> ${es ? 'años' : 'years'} · <strong>${nEq}</strong> ${es ? 'equipos' : 'teams'} · <strong>${nPart}</strong> ${es ? 'participantes' : 'participants'}`;
    const inp = document.getElementById('eqx-buscar-input');
    if (inp) inp.placeholder = es ? 'Buscar año…' : 'Search year…';

    cont.innerHTML = años.map(a => {
        const R = E.resumen(a), gs = E.grupos(a), abierto = window._eqxAbiertos.has(a);
        const medallas = [R.oro ? '🥇' + R.oro : '', R.plata ? '🥈' + R.plata : '', R.bronce ? '🥉' + R.bronce : '', R.mencion ? '🎖' + R.mencion : ''].filter(Boolean).join(' ');
        return `<div class="eqx-año${abierto ? ' abierto' : ''}" id="eqx-${a}" data-año="${a}">
            <button class="eqx-cab" onclick="_eqxToggle(${a})" aria-expanded="${abierto}">
                <span class="eqx-y">${a}</span>
                <span class="eqx-pills">${gs.map(g => `<span class="eqx-pill">${g.corto}</span>`).join('')}</span>
                <span class="eqx-n">${R.participantes} ${es ? 'participantes' : 'participants'}${medallas ? ' · ' + medallas : ''}</span>
                <span class="eqx-chev">▾</span>
            </button>
            <div class="eqx-cuerpo">${abierto ? _eqxCuerpo(a) : ''}</div>
        </div>`;
    }).join('');
    _eqxFiltrar(inp ? inp.value : '');
}

// Contenido de un año: acciones + todos los equipos (se pinta al abrirlo)
function _eqxCuerpo(a) {
    const E = SitialEquipos, es = _eqxEs();
    const ir = `window._eqxUltimo=${a};_sincronizarURL();SitialEquipos.recordarOrigen()`;
    const tools = `<div class="eqx-tools">
        <a class="eqx-btn eqx-btn-main" href="${E.hrefAño(a)}" onclick="${ir}">${es ? 'Abrir página del año' : 'Open year page'} →</a>
        <button class="eqx-btn" onclick="SitialEquipos.compartir(${a}, this)">${es ? 'Compartir' : 'Share'}</button>
        <button class="eqx-btn" onclick="SitialEquipos.exportar(${a},'xlsx')">⬇ Excel</button>
        <button class="eqx-btn" onclick="SitialEquipos.exportar(${a},'csv')">⬇ CSV</button>
        <button class="eqx-btn" onclick="SitialEquipos.exportar(${a},'print')">🖨 ${es ? 'Imprimir' : 'Print'}</button>
        <button class="eqx-btn" onclick="SitialEquipos.exportar(${a},'word')">📄 Word</button>
    </div>`;
    const sit = E.conSitial();
    return tools + E.grupos(a).map(g => E.htmlGrupo(g, { sitial: sit, onclick: ir })).join('');
}

function _eqxToggle(a) {
    const el = document.getElementById('eqx-' + a);
    if (!el) return;
    const set = window._eqxAbiertos, abrir = !set.has(a);
    if (abrir) set.add(a); else set.delete(a);
    el.classList.toggle('abierto', abrir);
    el.querySelector('.eqx-cab').setAttribute('aria-expanded', abrir);
    const cuerpo = el.querySelector('.eqx-cuerpo');
    if (abrir && !cuerpo.innerHTML) cuerpo.innerHTML = _eqxCuerpo(a);
    window._eqxUltimo = abrir ? a : ([...set].pop() || null);
    _sincronizarURL();
}

// Abrir un año concreto (desde la URL) y llevarlo a la vista
function _eqxAbrir(a) {
    a = Number(a);
    if (!a) return;
    if (!document.getElementById('eqx-' + a)) return;
    if (!window._eqxAbiertos.has(a)) _eqxToggle(a); else { window._eqxUltimo = a; _sincronizarURL(); }
    const el = document.getElementById('eqx-' + a);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
}

function _eqxFiltrar(q) {
    q = String(q || '').trim();
    document.querySelectorAll('#eqx-lista .eqx-año').forEach(el => {
        el.style.display = !q || el.getAttribute('data-año').indexOf(q) === 0 ? '' : 'none';
    });
}

// Contador en la tarjeta de entrada
function _eqxActualizarContadorPuerta() {
    const el = document.getElementById('cnq-gate-count-eq');
    if (!el || typeof SitialEquipos === 'undefined') return;
    const años = SitialEquipos.años();
    if (!años.length) { el.textContent = ''; return; }
    el.textContent = `${años.length} ${_eqxEs() ? 'años' : 'years'} · ${años[años.length - 1]}–${años[0]}`;
}

// ════════════════════════════════════════════════════
// ESTADÍSTICAS POR PROVINCIAS
// ════════════════════════════════════════════════════
window._statsModo  = window._statsModo  || 'cnq';   // 'cnq' | 'intl'
window._statsVista = window._statsVista || 'chart';  // 'chart' | 'tabla'

// Oro = 3, Plata = 2, Bronce = 1, Mención = 0.5, resto no puntúa.
function _pesoMedalla(m) {
    return { oro: 3, plata: 2, bronce: 1, mencion: 0.5 }[m] || 0;
}

// ── Ponderación por TIPO de olimpiada (solo para el modo Internacional +
// filtro "General") ──────────────────────────────────────────────────
// Cada olimpiada tiene un nivel de exigencia distinto, así que una medalla
// no "vale" lo mismo en todas: una de Centroamericana no es comparable a
// una de la IChO. Esta tabla asigna el peso correspondiente según de dónde
// viene la medalla, para poder sumar puntos de forma justa entre provincias
// que participan en distintas olimpiadas.
const PESO_POR_OLIMPIADA = {
    ocacq: { mencion: 0.5, bronce: 1, plata: 2, oro: 3 }, // Centroamericana
    otras: { mencion: 0.5, bronce: 1, plata: 2, oro: 3 }, // Otras Olimpiadas
    oiaq:  { mencion: 2.5, bronce: 3, plata: 4, oro: 5 }, // Iberoamericana
    imcho: { mencion: 4.5, bronce: 5, plata: 6, oro: 7 }, // IMChO
    icho:  { mencion: 4.5, bronce: 5, plata: 6, oro: 7 }, // IChO
};
// Nombres legibles de cada categoría (para el eje/leyenda del histograma).
const NOMBRE_PESO_OLIMPIADA = {
    ocacq: 'Centroamericana', otras: 'Otras Olimpiadas',
    oiaq: 'Iberoamericana',   imcho: 'IMChO',   icho: 'IChO',
};
function _pesoMedallaPonderado(key, medalla) {
    const tabla = PESO_POR_OLIMPIADA[key];
    return tabla ? (tabla[medalla] || 0) : 0;
}

// Suma de puntos ponderados por provincia, aplicando la ponderación
// distinta por tipo de olimpiada (ver PESO_POR_OLIMPIADA) y el filtro de
// periodo activo. Solo tiene sentido cuando se muestran TODAS las
// olimpiadas a la vez (filtro "General"), ya que es ahí donde hace falta
// comparar medallas de distinto "peso" entre sí.
function _statsCalcularPonderadoPorTipo() {
    const desdeSel = document.getElementById('stats-selector-año-desde');
    const hastaSel = document.getElementById('stats-selector-año-hasta');
    const desde = (desdeSel && desdeSel.value) ? parseInt(desdeSel.value, 10) : null;
    const hasta = (hastaSel && hastaSel.value) ? parseInt(hastaSel.value, 10) : null;

    const otras = (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) ? datosOtras : [];
    const fuentes = {
        icho:  todasLasOlimpiadas.icho  || [],
        imcho: todasLasOlimpiadas.imcho || [],
        oiaq:  todasLasOlimpiadas.oiaq  || [],
        ocacq: todasLasOlimpiadas.ocacq || [],
        otras: otras,
    };

    const out = {};
    Object.entries(fuentes).forEach(([key, arr]) => {
        arr.forEach(r => {
            if (!r.prov || !r.medalla || r.medalla === 'participante') return;
            if (desde != null && r.año < desde) return;
            if (hasta != null && r.año > hasta) return;
            const peso = _pesoMedallaPonderado(key, r.medalla);
            if (!peso) return;
            if (!out[r.prov]) out[r.prov] = 0;
            out[r.prov] += peso;
        });
    });
    return out;
}

// Universo de registros para el modo/filtro actual, SIN filtrar aún por año.
function _statsRecordsBase(modo) {
    if (modo === 'cnq') return (window.datosCNQ || []).slice();
    const otras = (typeof datosOtras !== 'undefined') ? datosOtras : [];
    const sel = document.getElementById('stats-selector-olimpiada');
    const ol  = sel ? sel.value : 'general';
    if (ol === 'general') return Object.values(todasLasOlimpiadas).flat().concat(otras);
    if (ol === 'otras')   return otras.slice();
    return (todasLasOlimpiadas[ol] || []).slice();
}

// Rango de años disponible para un modo (independiente del filtro de año
// activo, para poder poblar los selectores de "Periodo").
function _statsAñosDatos(modo) {
    const otras = (typeof datosOtras !== 'undefined') ? datosOtras : [];
    const recs = modo === 'cnq'
        ? (window.datosCNQ || [])
        : Object.values(todasLasOlimpiadas).flat().concat(otras);
    const años = recs.map(r => r.año).filter(a => typeof a === 'number' && !isNaN(a));
    if (!años.length) return { min: null, max: null };
    return { min: Math.min(...años), max: Math.max(...años) };
}

// Universo de provincias a mostrar (con su nombre completo), según el modo:
// CNQ usa su propio diccionario (incluye GT/MY/IJ/UH); las internacionales
// usan PROVINCIAS.
function _statsProvinciasUniverso(modo) {
    const dict = modo === 'cnq' ? (window.nombreProvincia || {}) : PROVINCIAS;
    return Object.keys(dict).map(code => ({ code, label: dict[code] }));
}

// Agrega resultados/medallas/puntos por provincia, aplicando el filtro de
// periodo (año desde/hasta) actualmente seleccionado.
function _statsCalcular(modo) {
    let recs = _statsRecordsBase(modo);
    const desdeSel = document.getElementById('stats-selector-año-desde');
    const hastaSel = document.getElementById('stats-selector-año-hasta');
    const desde = (desdeSel && desdeSel.value) ? parseInt(desdeSel.value, 10) : null;
    const hasta = (hastaSel && hastaSel.value) ? parseInt(hastaSel.value, 10) : null;
    if (desde != null) recs = recs.filter(r => r.año >= desde);
    if (hasta != null) recs = recs.filter(r => r.año <= hasta);

    const out = {};
    recs.forEach(r => {
        if (!r.prov) return;
        if (!out[r.prov]) out[r.prov] = { total: 0, oro: 0, plata: 0, bronce: 0, mencion: 0, medallas: 0, puntos: 0, psn: 0 };
        out[r.prov].total++;
        if (r.psn) out[r.prov].psn++;
        if (r.medalla && r.medalla !== 'participante') {
            out[r.prov][r.medalla] = (out[r.prov][r.medalla] || 0) + 1;
            out[r.prov].medallas++;
            out[r.prov].puntos += _pesoMedalla(r.medalla);
        }
    });
    return out;
}

// Rellena los selectores de "Periodo" con el rango de años disponible para
// el modo activo (todo el periodo por defecto; el usuario puede acotarlo).
function _statsPoblarAños() {
    const { min, max } = _statsAñosDatos(window._statsModo);
    const desdeSel = document.getElementById('stats-selector-año-desde');
    const hastaSel = document.getElementById('stats-selector-año-hasta');
    if (!desdeSel || !hastaSel || min == null) return;
    let opts = '';
    for (let a = min; a <= max; a++) opts += `<option value="${a}">${a}</option>`;
    desdeSel.innerHTML = opts;
    hastaSel.innerHTML = opts;
    desdeSel.value = String(min);
    hastaSel.value = String(max);
}

function _statsCambiarModo(modo) {
    window._statsModo = modo;
    document.querySelectorAll('.stats-modo-btn').forEach(b => b.classList.toggle('activo', b.dataset.modo === modo));
    const olGrupo = document.getElementById('stats-filtro-olimpiada');
    if (olGrupo) olGrupo.style.display = modo === 'intl' ? '' : 'none';
    _statsPoblarAños();
    renderEstadisticasProvincias();
    _sincronizarURL();
}

function _statsToggleVista() {
    window._statsVista = window._statsVista === 'chart' ? 'tabla' : 'chart';
    renderEstadisticasProvincias();
}

// Redondea un máximo de eje Y a un valor "bonito" (1/2/5 × 10^n).
function _statsNiceMax(v) {
    if (v <= 0) return 1;
    const mag  = Math.pow(10, Math.floor(Math.log10(v)));
    const norm = v / mag;
    const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return nice * mag;
}
function _statsFmtNum(v) {
    const r = Math.round(v * 10) / 10;
    return (r % 1 === 0) ? String(r) : r.toFixed(1);
}

// Alterna la visibilidad de una etiqueta SVG (valor sobre una barra, o
// nombre completo de una provincia) al tocarla — mismo espíritu que
// toggleChipPopup() en las tarjetas del sitial, adaptado a SVG.
function _statsToggleLabel(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const visible = el.style.display !== 'none' && el.getAttribute('data-oculto') !== '1';
    el.style.display = visible ? 'none' : '';
    el.setAttribute('data-oculto', visible ? '1' : '0');
}

// Histograma de barras agrupadas en SVG (colores tomados de las variables
// CSS del sitio, así respeta claro/oscuro automáticamente). Las provincias
// llegan ya ordenadas de mayor a menor por quien las llama (ver
// _statsOrdenarCategorias). Tocar una barra muestra su valor exacto encima;
// tocar el diminutivo de una provincia muestra su nombre completo debajo,
// igual que los chips de medallas en las tarjetas del sitial.
function _svgGroupedBarChart(opts) {
    const W = opts.width || 720, H = opts.height || 340;
    const padL = 42, padR = 16, padT = 26, padB = 70;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const cats  = opts.categories;
    const n     = Math.max(cats.length, 1);
    const groupW = plotW / n;
    const seriesN = opts.series.length;
    const barGap = 3;
    const barW = Math.max(3, (groupW - 14) / seriesN - barGap);
    const chartId = opts.chartId || 'c';

    let maxVal = 0;
    opts.series.forEach(s => cats.forEach(c => { maxVal = Math.max(maxVal, s.values[c.code] || 0); }));
    const niceMax = _statsNiceMax(maxVal || 1);
    const yTicks = 5;

    let gridLines = '', yLabels = '';
    for (let i = 0; i <= yTicks; i++) {
        const val = niceMax * i / yTicks;
        const y = padT + plotH - (val / niceMax) * plotH;
        gridLines += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1"/>`;
        yLabels   += `<text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--text-muted)">${_statsFmtNum(val)}</text>`;
    }

    let bars = '', xLabels = '', valueTags = '', nameTags = '';
    cats.forEach((c, ci) => {
        const groupX = padL + ci * groupW;
        const totalW = seriesN * barW + (seriesN - 1) * barGap;
        const startX = groupX + (groupW - totalW) / 2;
        opts.series.forEach((s, si) => {
            const val = s.values[c.code] || 0;
            const h = niceMax > 0 ? (val / niceMax) * plotH : 0;
            const x = startX + si * (barW + barGap);
            const y = padT + plotH - h;
            const valId = `${chartId}-bv-${ci}-${si}`;
            bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(h,0).toFixed(1)}" rx="3" fill="${s.color}" style="cursor:pointer;" onclick="_statsToggleLabel('${valId}')"><title>${c.label} — ${s.name}: ${_statsFmtNum(val)} (toca para ver el valor)</title></rect>`;
            valueTags += `<text id="${valId}" x="${(x + barW/2).toFixed(1)}" y="${Math.max(y - 6, padT + 10).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${s.color}" style="display:none;pointer-events:none;" data-oculto="1">${_statsFmtNum(val)}</text>`;
        });
        const labelX = groupX + groupW / 2;
        const nameId = `${chartId}-bn-${ci}`;
        xLabels  += `<text x="${labelX.toFixed(1)}" y="${(padT + plotH + 18).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)" style="cursor:pointer;" onclick="_statsToggleLabel('${nameId}')">${c.code}<title>${c.label} (toca para ver el nombre)</title></text>`;
        nameTags += `<text id="${nameId}" x="${labelX.toFixed(1)}" y="${(padT + plotH + 33).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--text-muted)" style="display:none;pointer-events:none;" data-oculto="1">${c.label}</text>`;
    });

    const yAxisTitle = opts.yLabel
        ? `<text x="12" y="${(padT + plotH/2).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)" transform="rotate(-90 12 ${(padT + plotH/2).toFixed(1)})">${opts.yLabel}</text>`
        : '';
    const xAxisTitle = opts.xLabel
        ? `<text x="${(padL + plotW/2).toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-muted)">${opts.xLabel}</text>`
        : '';

    return `<svg viewBox="0 0 ${W} ${H}" class="stats-svg-chart" role="img" aria-label="${opts.yLabel || ''}">
        ${gridLines}
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1.5"/>
        <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="var(--border)" stroke-width="1.5"/>
        ${yLabels}${bars}${xLabels}${nameTags}${valueTags}${yAxisTitle}${xAxisTitle}
    </svg>`;
}

function _svgLegendHTML(series) {
    return `<div class="stats-legend">` + series.map(s =>
        `<span class="stats-legend-item"><span class="stats-legend-swatch" style="background:${s.color}"></span>${s.name}</span>`
    ).join('') + `</div>`;
}

function renderEstadisticasProvincias() {
    const modo  = window._statsModo  || 'cnq';
    const vista = window._statsVista || 'chart';

    const chartWrap = document.getElementById('stats-vista-chart');
    const tablaWrap = document.getElementById('stats-vista-tabla');
    const toggleBtn = document.getElementById('stats-toggle-vista-btn');
    if (chartWrap) chartWrap.style.display = vista === 'chart' ? '' : 'none';
    if (tablaWrap) tablaWrap.style.display = vista === 'tabla' ? '' : 'none';
    if (toggleBtn) {
        toggleBtn.classList.toggle('en-tabla', vista === 'tabla');
        toggleBtn.title = vista === 'chart' ? T('stats.toggle.tabla') : T('stats.toggle.chart');
    }

    const desdeSel = document.getElementById('stats-selector-año-desde');
    if (desdeSel && !desdeSel.options.length) _statsPoblarAños();

    const categoriesBase = _statsProvinciasUniverso(modo);
    const stats = _statsCalcular(modo);
    const valorDe = (code, campo) => (stats[code] || {})[campo] || 0;

    if (vista === 'chart') {
        // Cada histograma se ordena de mayor a menor según SU PROPIA
        // métrica principal: el de resultados por "Resultados totales", el
        // de medallas por "Medallas totales", el de puntos por "Puntos
        // ponderados".
        const campoOrdenConteo = modo === 'intl' ? 'total' : 'medallas';
        const catsConteo   = categoriesBase.slice().sort((a, b) => valorDe(b.code, campoOrdenConteo) - valorDe(a.code, campoOrdenConteo));
        const catsMedallas = categoriesBase.slice().sort((a, b) => valorDe(b.code, 'medallas') - valorDe(a.code, 'medallas'));
        const catsPuntos   = categoriesBase.slice().sort((a, b) => valorDe(b.code, 'puntos') - valorDe(a.code, 'puntos'));

        // En modo CNQ solo se muestran las medallas totales (no hay dato
        // fiable de "participaciones totales" separado de las medallas para
        // el Concurso Nacional); en modo Internacional se muestran ambas.
        const serieConteo = modo === 'intl'
            ? [
                { name: T('stats.serie.total'), color: 'var(--accent)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'total')])) },
                { name: T('stats.serie.medallas'), color: 'var(--gold)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'medallas')])) },
              ]
            : [
                { name: T('stats.serie.medallas'), color: 'var(--gold)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'medallas')])) },
              ];
        const serieMedallas = [
            { name: T('stats.serie.oro'),     color: 'var(--gold)',   values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'oro')])) },
            { name: T('stats.serie.plata'),   color: 'var(--silver)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'plata')])) },
            { name: T('stats.serie.bronce'),  color: 'var(--bronze)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'bronce')])) },
            { name: T('stats.serie.mencion'), color: 'var(--accent)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'mencion')])) },
        ];
        const seriePuntos = [
            { name: T('stats.serie.puntos'), color: 'var(--cu-red)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorDe(c.code, 'puntos')])) },
        ];
        const c1 = document.getElementById('stats-chart-conteo');
        const c2 = document.getElementById('stats-chart-medallas');
        const c3 = document.getElementById('stats-chart-puntos');
        if (c1) c1.innerHTML = _svgGroupedBarChart({ chartId: 'conteo',   categories: catsConteo,   series: serieConteo,   yLabel: T('stats.axis.cantidad'), xLabel: T('stats.axis.provincia') }) + _svgLegendHTML(serieConteo);
        if (c2) c2.innerHTML = _svgGroupedBarChart({ chartId: 'medallas', categories: catsMedallas, series: serieMedallas, yLabel: T('stats.axis.cantidad'), xLabel: T('stats.axis.provincia') }) + _svgLegendHTML(serieMedallas);
        if (c3) c3.innerHTML = _svgGroupedBarChart({ chartId: 'puntos',   categories: catsPuntos,   series: seriePuntos,   yLabel: T('stats.axis.puntos'),   xLabel: T('stats.axis.provincia') }) + _svgLegendHTML(seriePuntos);

        // Subtítulo del primer histograma: cambia según el modo, ya que en
        // CNQ solo se muestran medallas (ver comentario más arriba).
        const sub1 = document.getElementById('stats-chart1-sub');
        if (sub1) sub1.textContent = modo === 'intl' ? T('stats.chart1.sub') : T('stats.chart1.sub.cnq');

        // ── 4ª gráfica: Puntuación por Tipo de Olimpiada ──
        // Solo tiene sentido con Internacional + filtro "General" (todas las
        // olimpiadas a la vez); en cualquier otro caso se oculta la tarjeta.
        const olSel = document.getElementById('stats-selector-olimpiada');
        const olValor = olSel ? olSel.value : 'general';
        const mostrarPonderado = modo === 'intl' && olValor === 'general';
        const cardPonderado = document.getElementById('stats-chart-card-ponderado-intl');
        if (cardPonderado) cardPonderado.style.display = mostrarPonderado ? '' : 'none';
        if (mostrarPonderado) {
            const puntosPonderados = _statsCalcularPonderadoPorTipo();
            const valorPond = code => puntosPonderados[code] || 0;
            const catsPonderado = categoriesBase.slice().sort((a, b) => valorPond(b.code) - valorPond(a.code));
            const seriePonderado = [
                { name: T('stats.serie.ponderado'), color: 'var(--cu-red)', values: Object.fromEntries(categoriesBase.map(c => [c.code, valorPond(c.code)])) },
            ];
            const c4 = document.getElementById('stats-chart-ponderado-intl');
            if (c4) c4.innerHTML = _svgGroupedBarChart({ chartId: 'ponderado', categories: catsPonderado, series: seriePonderado, yLabel: T('stats.axis.puntos'), xLabel: T('stats.axis.provincia') }) + _svgLegendHTML(seriePonderado);

            // Leyenda "gentil" con la escala de pesos, de menor a mayor
            // exigencia, para que quede claro por qué una medalla no vale
            // lo mismo en todas las olimpiadas.
            const escalaEl = document.getElementById('stats-chart3-escala');
            if (escalaEl) {
                const orden = ['ocacq', 'otras', 'oiaq', 'imcho', 'icho'];
                escalaEl.innerHTML = orden.map(key => {
                    const p = PESO_POR_OLIMPIADA[key];
                    const nombre = T('stats.ponderado.nombre.' + key) || NOMBRE_PESO_OLIMPIADA[key];
                    return `<strong>${nombre}:</strong> ${T('stats.serie.mencion')} ${_statsFmtNum(p.mencion)} · `
                         + `${T('stats.serie.bronce')} ${_statsFmtNum(p.bronce)} · `
                         + `${T('stats.serie.plata')} ${_statsFmtNum(p.plata)} · `
                         + `${T('stats.serie.oro')} ${_statsFmtNum(p.oro)}`;
                }).join('<br>');
            }
        }
    } else {
        const tbody = document.getElementById('stats-tabla-body');
        if (tbody) {
            let sort = window._statsTablaSort || { campo: 'total', dir: 'desc' };
            if (modo !== 'cnq' && sort.campo === 'psn') sort = { campo: 'total', dir: 'desc' };
            const filas = categoriesBase
                .map(c => ({ c, s: stats[c.code] || { total:0, oro:0, plata:0, bronce:0, mencion:0, medallas:0, puntos:0 } }))
                .sort((a, b) => {
                    const va = sort.campo === 'prov' ? a.c.label : a.s[sort.campo] || 0;
                    const vb = sort.campo === 'prov' ? b.c.label : b.s[sort.campo] || 0;
                    const cmp = sort.campo === 'prov' ? va.localeCompare(vb) : va - vb;
                    return sort.dir === 'desc' ? -cmp : cmp;
                });
            tbody.innerHTML = filas.map(({ c, s }) => `
                <tr>
                    <td style="font-weight:600;">${c.label}</td>
                    <td style="text-align:center;">${s.total}</td>
                    <td style="text-align:center;font-weight:700;">${s.medallas}</td>
                    <td style="text-align:center;">${s.oro || 0}</td>
                    <td style="text-align:center;">${s.plata || 0}</td>
                    <td style="text-align:center;">${s.bronce || 0}</td>
                    <td style="text-align:center;">${s.mencion || 0}</td>
                    <td style="text-align:center;font-weight:700;">${_statsFmtNum(s.puntos)}</td>
                    ${modo === 'cnq' ? `<td style="text-align:center;">${s.psn || 0}</td>` : ''}
                </tr>`).join('');
            const thPsn = document.querySelector('#stats-tabla th[data-campo="psn"]');
            if (thPsn) thPsn.hidden = modo !== 'cnq';
            _statsActualizarIconosOrden();
        }
    }

    // Nota de años disponibles (el año inicial se consulta directamente a
    // los datos del CNQ, así que si algún día se añaden ediciones
    // anteriores a 2017 el texto se actualiza solo).
    const nota = document.getElementById('stats-nota-años');
    if (nota) {
        if (modo === 'cnq' && window.añosCNQ && window.añosCNQ.length) {
            const minA = Math.min(...window.añosCNQ);
            nota.style.display = '';
            nota.textContent = `¹ ${T('stats.nota.desde')} ${minA}.`;
        } else {
            nota.style.display = 'none';
        }
    }
}

window._statsTablaSort = { campo: 'total', dir: 'desc' };

// Ordena la tabla de estadísticas al tocar un encabezado: si es la misma
// columna invierte el sentido, si es una nueva columna empieza en
// descendente (excepto "Provincia", que empieza alfabético ascendente).
function _statsOrdenarTabla(campo) {
    const actual = window._statsTablaSort || { campo: null, dir: 'desc' };
    if (actual.campo === campo) {
        window._statsTablaSort = { campo, dir: actual.dir === 'desc' ? 'asc' : 'desc' };
    } else {
        window._statsTablaSort = { campo, dir: campo === 'prov' ? 'asc' : 'desc' };
    }
    renderEstadisticasProvincias();
}

function _statsActualizarIconosOrden() {
    const sort = window._statsTablaSort || {};
    document.querySelectorAll('#stats-tabla th[data-campo]').forEach(th => {
        const icon = th.querySelector('.sort-arrow');
        if (!icon) return;
        if (th.getAttribute('data-campo') === sort.campo) {
            icon.textContent = sort.dir === 'desc' ? '↓' : '↑';
            th.classList.add('stats-th-activo');
        } else {
            icon.textContent = '↕';
            th.classList.remove('stats-th-activo');
        }
    });
}

// ════════════════════════════════════════════════════
// ZOOM DE GRÁFICAS (modal a pantalla completa, pellizco/rueda/arrastre)
// Reutilizable para cualquier tarjeta de histograma de Estadísticas —
// pensado sobre todo para que las gráficas se vean bien en el teléfono.
// ════════════════════════════════════════════════════
let _czScale = 1, _czX = 0, _czY = 0;
const _CZ_MIN = 1, _CZ_MAX = 5;
let _czPointers = new Map();
let _czPinchStartDist = 0, _czPinchStartScale = 1;
let _czDragStart = null, _czDragMoved = false;
let _czLastTap = 0;

function abrirZoomGrafica(sourceId, titulo) {
    const src = document.getElementById(sourceId);
    const inner = document.getElementById('chart-zoom-inner');
    const overlay = document.getElementById('chart-zoom-overlay');
    const titleEl = document.getElementById('chart-zoom-title');
    if (!src || !inner || !overlay) return;
    inner.innerHTML = src.innerHTML;
    if (titleEl) titleEl.textContent = titulo || '';
    _chartZoomReset(false);
    overlay.classList.add('visible');
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('mostrando')));
    document.addEventListener('keydown', _czTeclado);
}

function cerrarZoomGrafica() {
    const overlay = document.getElementById('chart-zoom-overlay');
    if (!overlay) return;
    overlay.classList.remove('mostrando');
    setTimeout(() => overlay.classList.remove('visible'), 220);
    document.removeEventListener('keydown', _czTeclado);
}

function _czTeclado(e) {
    if (e.key === 'Escape') cerrarZoomGrafica();
}

function _chartZoomApply(animate) {
    const inner = document.getElementById('chart-zoom-inner');
    if (!inner) return;
    inner.style.transition = animate ? 'transform .25s ease' : 'none';
    inner.style.transform = `translate(${_czX}px, ${_czY}px) scale(${_czScale})`;
}

function _chartZoomReset(animate) {
    _czScale = 1; _czX = 0; _czY = 0;
    _chartZoomApply(animate);
}

function _chartZoomSet(newScale, animate) {
    _czScale = Math.max(_CZ_MIN, Math.min(_CZ_MAX, newScale));
    if (_czScale <= 1) { _czScale = 1; _czX = 0; _czY = 0; }
    _chartZoomApply(animate);
}

function _chartZoomStep(delta) { _chartZoomSet(_czScale + delta, true); }

function _czPointerDown(e) {
    const stage = e.currentTarget;
    stage.setPointerCapture(e.pointerId);
    _czPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (_czPointers.size === 2) {
        const pts = [..._czPointers.values()];
        _czPinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        _czPinchStartScale = _czScale;
    } else if (_czPointers.size === 1) {
        _czDragStart = { x: e.clientX - _czX, y: e.clientY - _czY };
        _czDragMoved = false;
        stage.classList.add('arrastrando');
    }
}
function _czPointerMove(e) {
    if (!_czPointers.has(e.pointerId)) return;
    _czPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (_czPointers.size === 2) {
        const pts = [..._czPointers.values()];
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (_czPinchStartDist > 0) _chartZoomSet(_czPinchStartScale * (dist / _czPinchStartDist), false);
    } else if (_czPointers.size === 1 && _czDragStart && _czScale > 1) {
        _czDragMoved = true;
        _czX = e.clientX - _czDragStart.x;
        _czY = e.clientY - _czDragStart.y;
        _chartZoomApply(false);
    }
}
function _czPointerUp(e) {
    const stage = e.currentTarget;
    _czPointers.delete(e.pointerId);
    if (_czPointers.size < 2) _czPinchStartDist = 0;
    if (_czPointers.size === 0) {
        stage.classList.remove('arrastrando');
        if (_czScale <= 1) { _czX = 0; _czY = 0; _chartZoomApply(true); }
        if (!_czDragMoved) {
            // Toque simple (sin arrastre) — detectar doble toque para alternar zoom.
            const now = Date.now();
            if (now - _czLastTap < 320) {
                _chartZoomSet(_czScale > 1 ? 1 : 2.2, true);
            }
            _czLastTap = now;
        }
        _czDragStart = null;
    }
}
function _czWheel(e) {
    e.preventDefault();
    _chartZoomSet(_czScale + (e.deltaY < 0 ? 0.3 : -0.3), false);
}

document.addEventListener('DOMContentLoaded', () => {
    const stage = document.getElementById('chart-zoom-stage');
    if (!stage) return;
    stage.addEventListener('pointerdown', _czPointerDown);
    stage.addEventListener('pointermove', _czPointerMove);
    stage.addEventListener('pointerup', _czPointerUp);
    stage.addEventListener('pointercancel', _czPointerUp);
    stage.addEventListener('wheel', _czWheel, { passive: false });
});

// ─── Ranking ───────────────────────────────────────
// 'auto' = ordenación semántica automática según filtros activos
let _cnqSortCampo = 'auto';
let _cnqSortDir   = 1;

function cnqOrdenar(campo, btn) {
    if (_cnqSortCampo === campo) {
        _cnqSortDir = -_cnqSortDir;
    } else {
        _cnqSortCampo = campo;
        _cnqSortDir = (campo === 'pts') ? -1 : 1; // pts: mayor primero por defecto
    }
    document.querySelectorAll('[id^="cnq-sort-"]').forEach(b => b.classList.remove('activo'));
    if (btn) btn.classList.add('activo');
    renderCNQRanking();
}

// Al cambiar selector de filtro, volver a orden automático
function _cnqFiltroChanged() {
    _cnqSortCampo = 'auto';
    _cnqSortDir   = 1;
    document.querySelectorAll('[id^="cnq-sort-"]').forEach(b => b.classList.remove('activo'));
    renderCNQRanking();
}

function _inicializarSelectorAñosCNQ() {
    const sel = document.getElementById('cnq-selector-año');
    if (!sel) return;
    const años = window.añosCNQ && window.añosCNQ.length
        ? window.añosCNQ
        : [...new Set((window.datosCNQ || []).map(r => r.año))].sort((a,b)=>b-a);
    // Clear old options keeping first "Todos"
    while (sel.options.length > 1) sel.remove(1);
    años.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a;
        opt.textContent = a;
        sel.appendChild(opt);
    });
}

let _cnqRetryPendiente = false;

// Reintento manual (botón) si la descarga de CNQ_data.html falló
async function _reintentarCNQ() {
    try {
        const r = await fetch('Data/cnq/CNQ_data.html', { cache: 'reload' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
        const el  = doc.getElementById('cnq-data');
        if (!el) throw new Error('No se encontró #cnq-data');
        const sc = document.createElement('script');
        sc.textContent = el.textContent;
        document.head.appendChild(sc);
    } catch (e) { console.error('Reintento CNQ falló:', e); }
    window._cnqLoadError = !(window.datosCNQ || []).length;
    _inicializarSelectorAñosCNQ();
    renderCNQRanking();
}

function renderCNQRanking() {
    const datos  = window.datosCNQ || [];
    if (!datos.length) {
        const tb = document.getElementById('cnq-tabla-body');
        const esES = (window._lang || 'es') === 'es';
        if (tb) {
            const fallo = window._cnqLoadError && !_cnqRetryPendiente;
            tb.innerHTML = fallo
                ? `<tr><td colspan="9" class="no-results">⚠️ ${esES ? 'No se pudieron cargar los datos del Concurso Nacional.' : 'Could not load the National Contest data.'} <button class="filtro-btn" onclick="_reintentarCNQ()">${esES ? 'Reintentar' : 'Retry'}</button></td></tr>`
                : `<tr><td colspan="9" class="no-results">⏳ ${esES ? 'Cargando datos…' : 'Loading data…'}</td></tr>`;
        }
        // Si los datos aún están en camino, repintar solos en cuanto lleguen
        if (!_cnqRetryPendiente && window._datosSitialListos && !window._cnqLoadError) {
            _cnqRetryPendiente = true;
            window._datosSitialListos.then(() => {
                _cnqRetryPendiente = false;
                _inicializarSelectorAñosCNQ();
                renderCNQRanking();
            });
        }
        return;
    }

    if (!_cnqRankVista(datos)) return;
    const grado  = document.getElementById('cnq-selector-grado')?.value || 'todos';
    const año    = String(window._cnqAnioRank);

    let filtrados = datos.filter(r => {
        const okG = (grado === 'todos') || (r.grado === grado);
        const okA = (año === 'todos')   || (String(r.año) === String(año));
        return okG && okA;
    });

    // ── Ordenación automática según filtros activos ──────────────────
    // Si el usuario pulsó un botón de ordenar, respetar su elección.
    // Si no (_cnqSortCampo === 'auto'), aplicar regla semántica:
    //   • todos/todos   → año DESC, luego pts DESC (nota)
    //   • grado/todos   → año DESC, luego pts DESC dentro del año
    //   • todos/AÑO     → pts DESC (nota)
    //   • grado/AÑO     → pts DESC (nota)
    const autoSort = (_cnqSortCampo === 'auto');

    filtrados = [...filtrados].sort((a, b) => {
        if (!autoSort) {
            // Ordenación manual
            if (_cnqSortCampo === 'rank') {
                return ((a.rank - b.rank) || (b.año - a.año)) * _cnqSortDir;
            }
            if (_cnqSortCampo === 'pts') {
                return ((b.pts - a.pts) || (a.rank - b.rank)) * _cnqSortDir;
            }
            if (_cnqSortCampo === 'nombre') {
                return (a.nombre || '').localeCompare(b.nombre || '') * _cnqSortDir;
            }
            return 0;
        }
        // Ordenación automática
        const añoFijo = (año !== 'todos');
        if (!añoFijo) {
            // Año libre → año DESC primero, luego pts DESC
            if (b.año !== a.año) return b.año - a.año;
            return b.pts - a.pts;
        } else {
            // Año fijo → sólo por pts DESC
            return b.pts - a.pts;
        }
    });

    const prov = window.nombreProvincia || {};
    const lang = window._lang || 'es';

    // Aviso grande mientras se vea alguna edición con resultados provisionales
    const aviso = document.getElementById('cnq-provisional');
    if (aviso) {
        const años = [...new Set(filtrados.filter(r => r.provisional).map(r => r.año))];
        aviso.hidden = !años.length;
        aviso.textContent = (lang === 'en' ? 'Provisional results ' : 'Resultados provisionales ') + años.join(', ');
    }
    const gradoLabel = {
        'décimo':    lang==='en' ? '10th' : 'Décimo',
        'onceno':    lang==='en' ? '11th' : 'Onceno',
        'duodécimo': lang==='en' ? '12th' : 'Duodécimo',
        'noveno':    lang==='en' ? '9th'  : 'Noveno',
    };

    const tbody = document.getElementById('cnq-tabla-body');
    if (!tbody) return;

    // Update table headers
    const thStudent = document.getElementById('cnq-th-student');
    if (thStudent) thStudent.textContent = T('th.student');
    const thGrade = document.getElementById('cnq-th-grade');
    if (thGrade) thGrade.textContent = T('cnq.th.grade');
    const thProv = document.getElementById('cnq-th-province');
    if (thProv) thProv.textContent = T('th.province');
    const thSchool = document.getElementById('cnq-th-school');
    if (thSchool) thSchool.textContent = T('cnq.th.school');
    const thPts = document.getElementById('cnq-th-pts');
    if (thPts) thPts.textContent = T('cnq.th.pts');
    const thMedal = document.getElementById('cnq-th-medal');
    if (thMedal) thMedal.textContent = T('th.medal');
    const thPSN = document.getElementById('cnq-th-psn');
    if (thPSN) thPSN.textContent = T('cnq.th.psn');

    // Alternating row color by year+grade group
    let prevKey = null, grupoIdx = 0;

    tbody.innerHTML = filtrados.map((r) => {
        const key = r.año + '|' + r.grado;
        if (key !== prevKey) { grupoIdx++; prevKey = key; }
        const clsPar = grupoIdx % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';

        const provNombre = prov[r.prov] || r.prov || '';
        // Primero se busca la foto propia del Concurso Nacional; si no existe
        // (la mayoría de las fichas de la CNQ no traen foto propia), se
        // reutiliza —por nombre— la foto ya disponible en el sitial
        // internacional (medallistas de IChO/OIAQ, etc.), sin mostrar por
        // ello sus resultados internacionales en esta tabla nacional.
        const foto       = (window.fotosCNQPorNombre || {})[r.nombre]
                         || (fotosPorNombre           || {})[r.nombre];
        const nombreEsc  = r.nombre.replace(/'/g, "\\'");

        // Avatar: si tiene medallas internacionales → abrir tarjeta sitial
        //         si tiene foto sin internacionales  → zoom foto
        //         si no tiene foto                   → initials sin click
        const tieneInternacional = !!_enSitial(r.nombre);
        let avatarHTML;
        if (tieneInternacional) {
            // Abre tarjeta del sitial de honor internacional
            if (foto) {
                avatarHTML = `<span class="tabla-avatar" style="cursor:pointer;" title="${r.nombre}" onclick="abrirTarjetaModal('${nombreEsc}')"><img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${r.nombre}" onerror="this.parentElement.innerHTML='<span class=\\'tabla-avatar-initials\\'>${getIniciales(r.nombre)}</span>';"></span>`;
            } else {
                avatarHTML = `<span class="tabla-avatar" style="cursor:pointer;" title="${r.nombre}" onclick="abrirTarjetaModal('${nombreEsc}')"><span class="tabla-avatar-initials">${getIniciales(r.nombre)}</span></span>`;
            }
        } else if (foto) {
            // Solo zoom de foto
            avatarHTML = `<span class="tabla-avatar" style="cursor:zoom-in;" onclick="abrirFotoDirecta('${foto.replace(/'/g,"\\'")}','${nombreEsc}')"><img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${r.nombre}" onerror="this.parentElement.style.cursor='default';this.parentElement.onclick=null;this.parentElement.innerHTML='<span class=\\'tabla-avatar-initials\\'>${getIniciales(r.nombre)}</span>';"></span>`;
        } else {
            avatarHTML = `<span class="tabla-avatar"><span class="tabla-avatar-initials">${getIniciales(r.nombre)}</span></span>`;
        }

        const medallaClass = {oro:'badge-oro', plata:'badge-plata', bronce:'badge-bronce', mencion:'badge-mencion'}[r.medalla] || 'badge-participante';
        const medallaText  = medallaLabel[r.medalla] || r.medalla;
        const dotClass     = {oro:'dot-oro',plata:'dot-plata',bronce:'dot-bronce',mencion:'dot-mencion'}[r.medalla] || 'dot-participante';

        const gradoStr = gradoLabel[r.grado] || r.grado;

        const psnHTML = r.psn
            ? `<span class="cnq-psn-badge">✓ PSN</span>`
            : `<span style="color:var(--text-muted);font-size:12px;">—</span>`;

        return `<tr class="${clsPar}">
            <td style="font-weight:600;white-space:nowrap;">${r.año}</td>
            <td style="text-align:center;font-size:12px;color:var(--text-muted);">${r.rank}</td>
            <td><div class="estudiante-cell">${avatarHTML}<span>${r.nombre}</span></div></td>
            <td><span class="cnq-grado-badge">${gradoStr}</span></td>
            <td><span class="prov-badge" data-prov="${provNombre}" title="${provNombre}">${r.prov}</span></td>
            <td style="font-size:12px;color:var(--text-muted);">${r.escuela || '—'}</td>
            <td><span class="badge ${medallaClass}"><span class="badge-dot ${dotClass}"></span>${medallaText}</span></td>
            <td style="font-weight:700;text-align:center;">${r.pts}</td>
            <td style="text-align:center;">${psnHTML}</td>
        </tr>`;
    }).join('');

    const count = document.getElementById('cnq-tabla-count');
    if (count) count.textContent = filtrados.length + (filtrados.length === 1 ? T('tabla.results.one') : T('tabla.results.many'));
    _cnqExtraAnio(datos.filter(r => r.año === window._cnqAnioRank));
}

// ─── Concurso Nacional ──────────────────────────────
// Ediciones y archivos salen de Data/cnq/CNQ_files.json (lo genera
// scripts/build-cnq-manifest.mjs a partir de Assets/docs/CNQ/<año>/). Cada archivo
// se clasifica por su nombre (ver _cnqClasificar), así que añadir una edición
// nueva es solo subir los archivos: no hay que tocar este código ni sondear
// rutas con peticiones HEAD.
let _cnqYearsReal       = [];
let _cnqSelectedYear    = null;
let _cnqSelectedCat     = 'preparatorio';
let _cnqManifest        = null;
let _cnqManifestPromise = null;

try { localStorage.removeItem('cnqExists_v2'); } catch (e) {}   // caché antigua del sondeo HEAD

function _getLang() {
    return (window._lang || 'es') === 'es' ? 'ES' : 'EN';
}
function _cnqBaseUrl(año) { return `Assets/docs/CNQ/${año}/`; }

function _cnqCargarManifiesto() {
    if (_cnqManifest) return Promise.resolve(_cnqManifest);
    if (!_cnqManifestPromise) {
        const get = window._fetchT || ((u, o) => fetch(u, o));
        _cnqManifestPromise = get('Data/cnq/CNQ_files.json')
            .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
            .then(j => { _cnqManifest = (j && j.years) || {}; return _cnqManifest; })
            .catch(e => { _cnqManifestPromise = null; throw e; });
    }
    return _cnqManifestPromise;
}

// Clasifica un archivo por su nombre. Reconoce (ES/EN, con o sin "(with_Sol)"):
//   Day1_common_exam_ES.pdf · Day1_10grade_ES.pdf · Day2_11grade_EN.docx
//   Day2_ES.doc · Day2_exam_ES.doc · Day2_ES.pdf.doc · Day1_and_Day2_ES.doc
//   Day1_common_exam_ES(with_Sol).doc · Day2_10grade_ES(with_Sol).doc
//   Solutions_ES.rar / .zip / .doc / .pdf · Results_ES.pdf
//   Preparatory_Problems_ES.pdf · Preparatory_Solutions_ES.pdf
// Devuelve null si el nombre no encaja (se avisa por consola y se omite).
function _cnqClasificar(nombre, bytes) {
    const m = /^(.+)\.([A-Za-z0-9]+)$/.exec(nombre);
    if (!m) return null;
    const ext  = m[2].toLowerCase();
    const tipo = ext === 'pdf' ? 'pdf'
               : (ext === 'doc' || ext === 'docx') ? 'word'
               : (ext === 'rar' || ext === 'zip' || ext === '7z') ? 'archive' : null;
    if (!tipo) return null;

    let stem = m[1].replace(/\.(pdf|docx?|rar|zip)$/i, '');      // "Day2_ES.pdf.doc" → "Day2_ES"
    const conSol = /\(with_Sol\)/i.test(stem);
    stem = stem.replace(/\(with_Sol\)/ig, '').trim();
    let idioma = null;
    const lm = /_(ES|EN)$/i.exec(stem);
    if (lm) { idioma = lm[1].toUpperCase(); stem = stem.slice(0, -3); }

    let rol = null, grado = null, g;
    if      ((g = /^Day1_(10|11|12)grade$/i.exec(stem)))                       { rol = 'd1';  grado = +g[1]; }
    else if ((g = /^Day2_(10|11|12)grade$/i.exec(stem)))                       { rol = 'd2';  grado = +g[1]; }
    else if ((g = /^Day1_and_Day2(?:_(10|11|12)grade)?$/i.exec(stem)))         { rol = 'd12'; grado = g[1] ? +g[1] : null; }
    else if (/^Day1(_common)?(_exam)?$/i.test(stem))                           rol = 'd1';
    else if (/^Day2(_exam)?$/i.test(stem))                                     rol = 'd2';
    else if (/^Solutions$/i.test(stem))                                        rol = 'sol';
    else if (/^Results$/i.test(stem))                                          rol = 'res';
    else if (/^Preparatory_Problems$/i.test(stem))                             rol = 'prep_prob';
    else if (/^Preparatory_Solutions$/i.test(stem))                            rol = 'prep_sol';
    if (!rol) return null;
    return { nombre, ext, tipo, bytes: bytes || 0, idioma, conSol, rol, grado };
}

function _cnqArchivosDelAño(año) {
    const y = _cnqManifest && _cnqManifest[año];
    if (!y) return [];
    const base = _cnqBaseUrl(año), out = [];
    Object.keys(y.files).forEach(n => {
        const f = _cnqClasificar(n, y.files[n]);
        if (f) { f.path = base + n; out.push(f); }
        else console.warn('CNQ: archivo no reconocido (se omite):', base + n);
    });
    return out;
}

// De varios archivos del mismo "hueco" (p. ej. Día 2 de 10°) elige los del
// idioma activo; si no hay, usa el otro (las ediciones antiguas solo existen
// en español). Si hay varios formatos (pdf + word) devuelve todos, pdf primero.
const _CNQ_ORDEN_TIPO = { pdf: 0, word: 1, archive: 2 };
function _cnqElegir(lista, L) {
    if (!lista.length) return [];
    let sel = lista.filter(f => f.idioma === L || !f.idioma);
    if (!sel.length) {
        const otro = lista.some(f => f.idioma === 'ES') ? 'ES' : lista[0].idioma;
        sel = lista.filter(f => f.idioma === otro);
    }
    return sel.slice().sort((a, b) =>
        (_CNQ_ORDEN_TIPO[a.tipo] - _CNQ_ORDEN_TIPO[b.tipo]) || (a.nombre < b.nombre ? -1 : 1));
}

// Archivos que se muestran en cada categoría del año ya clasificado.
function _cnqItemsPorCategoria(files, cat, L) {
    // grado concreto; si no hay, el común/unificado (grado null)
    const hueco = (rol, g) => {
        let s = files.filter(f => f.rol === rol && f.grado === g);
        if (!s.length && g !== null) s = files.filter(f => f.rol === rol && f.grado === null);
        return _cnqElegir(s, L);
    };
    if (cat === 'preparatorio') return [...hueco('prep_prob', null), ...hueco('prep_sol', null)];
    if (cat === '10' || cat === '11' || cat === '12') {
        const g = +cat;
        return [...hueco('d1', g), ...hueco('d2', g), ...hueco('d12', g)];
    }
    if (cat === 'soluciones') {
        const items = [...hueco('sol', null), ...hueco('res', null)];
        // Exámenes con las soluciones integradas "(with_Sol)": también aquí, para
        // que se encuentren desde "Soluciones y Resultados".
        const conSol = files.filter(f => f.conSol && (f.rol === 'd1' || f.rol === 'd2' || f.rol === 'd12'));
        [...new Set(conSol.map(f => f.rol + '|' + f.grado))].forEach(k => {
            const [rol, g] = k.split('|');
            items.push(..._cnqElegir(conSol.filter(f => f.rol === rol && String(f.grado) === g), L));
        });
        return items;
    }
    return [];
}

// ── Selector de ediciones: contador + buscador de año + rango + décadas ──
// Al abrir solo se muestra la última década (no las 34 ediciones de golpe);
// "Todos", las décadas o Desde/Hasta amplían o recortan lo que se ve.
let _cnqRango      = { desde: null, hasta: null };   // null = sin límite
let _cnqRangoListo = false;

function _cnqEs() { return (window._lang || 'es') === 'es'; }

function _cnqAñosVisibles() {
    const { desde, hasta } = _cnqRango;
    return _cnqYearsReal.filter(a => (desde === null || a >= desde) && (hasta === null || a <= hasta));
}
function _cnqRangoDecada(d) {
    const max = _cnqYearsReal[_cnqYearsReal.length - 1];
    return { desde: d, hasta: Math.min(d + 9, max) };
}
function _cnqDecadas() {
    return [...new Set(_cnqYearsReal.map(a => Math.floor(a / 10) * 10))];
}
function _cnqTotalDocumentos() {
    return _cnqYearsReal.reduce((n, a) => n + _cnqArchivosDelAño(a).length, 0);
}

function _cnqRenderContador(vis) {
    const el = document.getElementById('cnq-contador');
    if (!el) return;
    const n = _cnqYearsReal.length;
    if (!n) { el.innerHTML = ''; return; }
    const es = _cnqEs();
    let html = `📚 <strong>${n}</strong> ${es ? 'concursos nacionales' : 'national contests'} · `
             + `<strong>${_cnqTotalDocumentos()}</strong> ${es ? 'documentos' : 'documents'} · `
             + `${_cnqYearsReal[0]}–${_cnqYearsReal[n - 1]}`;
    if (vis.length !== n) {
        html += ` <span class="cnq-contador-vis">— ${es ? 'mostrando' : 'showing'} <strong>${vis.length}</strong>`
              + (vis.length ? ` (${vis[0]}–${vis[vis.length - 1]})` : '') + `</span>`;
    }
    el.innerHTML = html;
}

// Contador en la tarjeta de entrada "Concurso Nacional"
function _cnqActualizarContadorPuerta() {
    const el = document.getElementById('cnq-gate-count');
    if (!el || !_cnqManifest) return;
    const años = Object.keys(_cnqManifest).map(Number).filter(a => _cnqArchivosDelAño(a).length).sort((a, b) => a - b);
    if (!años.length) { el.textContent = ''; return; }
    el.textContent = `${años.length} ${_cnqEs() ? 'ediciones' : 'editions'} · ${años[0]}–${años[años.length - 1]}`;
}

// Panel del buscador (se construye una vez; luego solo se sincroniza)
function _cnqRenderFiltro() {
    const box = document.getElementById('cnq-filtro-años');
    if (!box) return;
    if (!_cnqYearsReal.length) { box.innerHTML = ''; return; }
    const es = _cnqEs();
    const a0 = _cnqYearsReal[0], a1 = _cnqYearsReal[_cnqYearsReal.length - 1];
    const digitos = `oninput="this.value=this.value.replace(/[^0-9]/g,'')"`;
    box.innerHTML = `
        <div class="cnq-filtro-fila">
            <span class="cnq-filtro-label">${es ? 'Año' : 'Year'}:</span>
            <div class="cnq-year-navigator">
                <button class="cnq-year-nav-btn" onclick="cnqNavegarAño(1)" title="${es ? 'Edición siguiente' : 'Next edition'}">▲</button>
                <input type="text" id="cnq-año-input" inputmode="numeric" maxlength="4" placeholder="${es ? 'Año' : 'Year'}" ${digitos}
                    onkeydown="if(event.key==='Enter'){cnqAplicarAñoInput();event.preventDefault();}"
                    onblur="if(this.value.length===4)cnqAplicarAñoInput()">
                <button class="cnq-year-nav-btn" onclick="cnqNavegarAño(-1)" title="${es ? 'Edición anterior' : 'Previous edition'}">▼</button>
            </div>
            <span class="cnq-filtro-sep"></span>
            <span class="cnq-filtro-label">${es ? 'Desde' : 'From'}</span>
            <input type="text" id="cnq-desde" class="cnq-rango-input" inputmode="numeric" maxlength="4" placeholder="${a0}" ${digitos}
                onkeydown="if(event.key==='Enter'){cnqAplicarRango();event.preventDefault();}" onblur="cnqAplicarRango()">
            <span class="cnq-filtro-label">${es ? 'Hasta' : 'To'}</span>
            <input type="text" id="cnq-hasta" class="cnq-rango-input" inputmode="numeric" maxlength="4" placeholder="${a1}" ${digitos}
                onkeydown="if(event.key==='Enter'){cnqAplicarRango();event.preventDefault();}" onblur="cnqAplicarRango()">
        </div>
        <div class="cnq-chips" id="cnq-chips"></div>`;
    _cnqSyncFiltro();
}

// Estado visual del panel: chips activos y valores de los campos (sin tocar el que se está editando)
function _cnqSyncFiltro() {
    const es = _cnqEs();
    const chips = document.getElementById('cnq-chips');
    if (chips) {
        const todos = _cnqRango.desde === null && _cnqRango.hasta === null;
        chips.innerHTML = `<button class="cnq-chip${todos ? ' activo' : ''}" onclick="cnqRangoTodos()">${es ? 'Todos' : 'All'}</button>`
            + _cnqDecadas().map(d => {
                const r = _cnqRangoDecada(d);
                const act = _cnqRango.desde === r.desde && _cnqRango.hasta === r.hasta;
                return `<button class="cnq-chip${act ? ' activo' : ''}" onclick="cnqSetDecada(${d})">${d}s</button>`;
            }).join('');
    }
    const set = (id, v) => { const e = document.getElementById(id); if (e && document.activeElement !== e) e.value = v === null ? '' : v; };
    set('cnq-desde', _cnqRango.desde);
    set('cnq-hasta', _cnqRango.hasta);
    set('cnq-año-input', _cnqSelectedYear);
}

function _cnqRenderBotonesAños(vis) {
    const container = document.getElementById('cnq-concurso-años-btns');
    if (!container) return;
    container.innerHTML = vis.map(a =>
        `<button class="filtro-btn${a === _cnqSelectedYear ? ' activo' : ''}" onclick="cnqSeleccionarAño(${a}, this)">${a}</button>`
    ).join('');
    const act = container.querySelector('.activo');
    if (act) container.scrollLeft = act.offsetLeft - (container.clientWidth - act.offsetWidth) / 2;
}

// Aplica el rango actual: contador, chips, botones y el contenido de la edición elegida
function _cnqAplicarVisibilidad() {
    const vis = _cnqAñosVisibles();
    const es = _cnqEs();
    _cnqRenderContador(vis);
    _cnqSyncFiltro();

    const area = document.getElementById('cnq-pdf-area');
    if (!vis.length) {
        _cnqRenderBotonesAños(vis);
        document.querySelectorAll('.cnq-cat-btn').forEach(b => { b.style.display = 'none'; });
        const src = document.getElementById('cnq-source-link');
        if (src) src.style.display = 'none';
        if (area) area.innerHTML = `<div class="cnq-not-available">📅 ${es ? 'No hay ediciones en ese rango de años.' : 'No editions in that year range.'}</div>`;
        return;
    }
    if (!vis.includes(_cnqSelectedYear)) {
        _cnqSelectedYear = vis[vis.length - 1];
        _cargarFuenteEnlace(_cnqSelectedYear);
        _cnqSyncFiltro();
    }
    _cnqRenderBotonesAños(vis);
    _renderCNQConcurso();
}

function cnqAplicarRango() {
    const d = document.getElementById('cnq-desde'), h = document.getElementById('cnq-hasta');
    const pv = v => /^\d{4}$/.test((v || '').trim()) ? +v : null;
    let desde = pv(d && d.value), hasta = pv(h && h.value);
    if (desde !== null && hasta !== null && desde > hasta) [desde, hasta] = [hasta, desde];
    if (desde === _cnqRango.desde && hasta === _cnqRango.hasta) { _cnqSyncFiltro(); return; }
    _cnqRango = { desde, hasta };
    _cnqAplicarVisibilidad();
}
function cnqRangoTodos()  { _cnqRango = { desde: null, hasta: null }; _cnqAplicarVisibilidad(); }
function cnqSetDecada(d)  { _cnqRango = _cnqRangoDecada(d);           _cnqAplicarVisibilidad(); }

// Ir a una edición concreta; si queda fuera del rango, el rango pasa a su década
function _cnqIrAlAño(año) {
    if (!_cnqAñosVisibles().includes(año)) _cnqRango = _cnqRangoDecada(Math.floor(año / 10) * 10);
    _cnqSelectedYear = año;
    _cargarFuenteEnlace(año);
    _cnqAplicarVisibilidad();
}
function cnqNavegarAño(delta) {
    if (!_cnqYearsReal.length) return;
    const i = _cnqYearsReal.indexOf(_cnqSelectedYear);
    const j = Math.max(0, Math.min(_cnqYearsReal.length - 1, i < 0 ? _cnqYearsReal.length - 1 : i + delta));
    _cnqIrAlAño(_cnqYearsReal[j]);
}
function cnqAplicarAñoInput() {
    const inp = document.getElementById('cnq-año-input');
    const v = (inp ? inp.value : '').trim();
    if (!/^\d{4}$/.test(v) || +v === _cnqSelectedYear) return;
    if (!_cnqYearsReal.includes(+v)) {
        const es = _cnqEs();
        inp.classList.add('cnq-input-error');
        inp.title = es ? `No hay edición de ${v}` : `No edition for ${v}`;
        setTimeout(() => { inp.classList.remove('cnq-input-error'); inp.title = ''; inp.value = _cnqSelectedYear || ''; }, 1400);
        return;
    }
    _cnqIrAlAño(+v);
}

async function _inicializarBotonesAñosConcurso() {
    const container = document.getElementById('cnq-concurso-años-btns');
    if (!container) return;
    const es = _cnqEs();
    container.innerHTML = `<span style="color:var(--text-muted);font-size:13px;">⏳ ${es?'Detectando ediciones…':'Detecting editions…'}</span>`;

    try { await _cnqCargarManifiesto(); }
    catch (e) {
        container.innerHTML = `<span style="color:var(--text-muted);font-size:13px;">⚠ ${T('cnq.pdf.listerr')} `
            + `<a href="#" style="color:var(--accent);font-weight:600;" onclick="_inicializarBotonesAñosConcurso();return false;">${T('cnq.pdf.retry')}</a></span>`;
        return;
    }

    _cnqYearsReal = Object.keys(_cnqManifest).map(Number).sort((a, b) => a - b)
        .filter(a => _cnqArchivosDelAño(a).length);

    if (!_cnqYearsReal.length) {
        container.innerHTML = `<span style="color:var(--text-muted);font-size:13px;">— ${es?'Sin ediciones disponibles':'No editions available'}</span>`;
        _cnqRenderContador([]); _cnqRenderFiltro();
        return;
    }

    const max = _cnqYearsReal[_cnqYearsReal.length - 1];
    if (!_cnqRangoListo) {                       // primera vez: solo la última década
        _cnqRango = _cnqRangoDecada(Math.floor(max / 10) * 10);
        _cnqRangoListo = true;
    }
    if (!_cnqSelectedYear || !_cnqYearsReal.includes(_cnqSelectedYear)) _cnqSelectedYear = max;

    _cnqRenderFiltro();
    _cargarFuenteEnlace(_cnqSelectedYear);
    _cnqAplicarVisibilidad();
    _cnqActualizarContadorPuerta();
}

// Precalienta el listado al entrar a la sección CNQ (abre al instante) y
// rellena el contador de la tarjeta "Concurso Nacional".
let _cnqCalentado = false;
function _cnqPrecalentar() {
    if (_cnqCalentado) return;
    _cnqCalentado = true;
    _cnqCargarManifiesto().then(_cnqActualizarContadorPuerta).catch(() => {});
}

function cnqSeleccionarAño(año, btn) {
    _cnqSelectedYear = año;
    document.querySelectorAll('#cnq-concurso-años-btns .filtro-btn').forEach(b => b.classList.remove('activo'));
    if (btn) btn.classList.add('activo');
    _cnqSyncFiltro();
    _cargarFuenteEnlace(año);
    _renderCNQConcurso();
}

async function _cargarFuenteEnlace(año) {
    const el = document.getElementById('cnq-source-link');
    if (!el) return;
    const y = _cnqManifest && _cnqManifest[año];
    if (!y || !y.enlace) { el.href = '#'; el.style.display = 'none'; return; }   // sin enlace.txt: ni se pide
    try {
        const r = await fetch(_cnqBaseUrl(año) + 'enlace.txt');
        if (!r.ok) throw new Error();
        const url = (await r.text()).trim();
        el.href = url;
        el.style.display = 'flex';
    } catch(e) {
        el.href = '#';
        el.style.display = 'none';
    }
}

function cnqSeleccionarCat(cat, btn) {
    if (btn && btn.disabled) return; // categoría sin contenido para el año actual
    _cnqSelectedCat = cat;
    document.querySelectorAll('.cnq-cat-btn').forEach(b => b.classList.remove('activo'));
    if (btn) btn.classList.add('activo');
    _renderCNQConcurso();
}

// Oculta/deshabilita los botones de categoría sin archivos en el año elegido.
// `porCat` = { categoría: [archivos] }.
function _cnqActualizarBotonesCategoria(porCat) {
    const cats = ['preparatorio', '10', '11', '12', 'soluciones'];
    const disponibles = {};
    cats.forEach(c => disponibles[c] = (porCat[c] || []).length > 0);

    document.querySelectorAll('.cnq-cat-btn').forEach(btn => {
        const ok = disponibles[btn.getAttribute('data-cat')];
        btn.style.display = ok ? '' : 'none';
        btn.disabled = !ok;
    });

    // Si la categoría activa no tiene contenido en este año, saltar a la primera que sí.
    if (!disponibles[_cnqSelectedCat]) {
        const primera = cats.find(c => disponibles[c]);
        if (primera) {
            _cnqSelectedCat = primera;
            document.querySelectorAll('.cnq-cat-btn').forEach(b => {
                b.classList.toggle('activo', b.getAttribute('data-cat') === primera);
            });
        }
    }
}

function _renderCNQConcurso() {
    const area = document.getElementById('cnq-pdf-area');
    if (!area || !_cnqSelectedYear) return;
    const es = (window._lang || 'es') === 'es';
    const L  = _getLang();

    const files = _cnqArchivosDelAño(_cnqSelectedYear);
    const porCat = {};
    ['preparatorio', '10', '11', '12', 'soluciones'].forEach(c => porCat[c] = _cnqItemsPorCategoria(files, c, L));
    _cnqActualizarBotonesCategoria(porCat);

    const items = porCat[_cnqSelectedCat] || [];
    if (!items.length) {
        area.innerHTML = `<div class="cnq-not-available">📄 ${T('cnq.pdf.nofile')}</div>`;
        return;
    }
    area.innerHTML = items.map(f => _cnqBloque(f, es, L)).join('');
}

function _cnqTituloDe(f, es) {
    const g = f.grado;
    switch (f.rol) {
        case 'd1':  return g === null ? (es ? 'Examen Día 1 — Común' : 'Day 1 Exam — Common')
                                      : (es ? `Examen Día 1 — ${g}°` : `Day 1 Exam — ${g}th`);
        case 'd2':  return g === null ? (es ? 'Examen Día 2 — Todos los grados' : 'Day 2 Exam — All grades')
                                      : (es ? `Examen Día 2 — ${g}°` : `Day 2 Exam — ${g}th`);
        case 'd12': return g === null ? T('cnq.pdf.both.all')
                                      : (es ? `Exámenes Días 1 y 2 — ${g}°` : `Day 1 & 2 Exams — ${g}th`);
        case 'sol':       return T('cnq.pdf.solutions');
        case 'res':       return T('cnq.pdf.results');
        case 'prep_prob': return T('cnq.pdf.prep.prob');
        case 'prep_sol':  return T('cnq.pdf.prep.sol');
    }
    return f.nombre;
}

function _cnqInsigniaDe(f, es) {
    return ({ d1: es ? 'Día 1' : 'Day 1', d2: es ? 'Día 2' : 'Day 2', d12: es ? 'Días 1–2' : 'Days 1–2',
              sol: es ? 'Soluciones' : 'Solutions', res: es ? 'Resultados' : 'Results' })[f.rol]
           || f.idioma || '';
}

function _cnqEsc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function _cnqTamaño(b) {
    if (!b) return '';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
}
// Ruta relativa segura para href/iframe (los nombres llevan paréntesis: "(with_Sol)")
function _cnqUrlRelativa(path) {
    return encodeURI(path).replace(/\(/g, '%28').replace(/\)/g, '%29');
}

function _cnqBloque(f, es, L) {
    const href   = _cnqUrlRelativa(f.path);
    const icono  = f.tipo === 'word' ? '📝' : f.tipo === 'archive' ? '🗜️' : '📄';
    const fmt    = f.tipo === 'pdf' ? 'PDF' : f.tipo === 'word' ? 'Word' : f.ext.toUpperCase();
    const meta   = [f.ext.toUpperCase(), _cnqTamaño(f.bytes)].filter(Boolean).join(' · ');

    const badges = [`<span class="cnq-pdf-header-badge">${_cnqEsc(_cnqInsigniaDe(f, es))}</span>`];
    if (f.conSol) badges.push(`<span class="cnq-pdf-header-badge sol">✅ ${T('cnq.pdf.withsol')}</span>`);
    // Idioma distinto al de la interfaz (p. ej. edición antigua solo en español)
    if (f.idioma && f.idioma !== L && !/^prep/.test(f.rol)) badges.push(`<span class="cnq-pdf-header-badge">${f.idioma}</span>`);

    // Word y PDF se previsualizan; los comprimidos (.rar/.zip) solo se descargan
    const previsualizable = f.tipo !== 'archive';
    const previewBtn = previsualizable
        ? `<button class="cnq-pdf-btn" onclick="_cnqTogglePreview(this)">${T('cnq.pdf.preview')}</button>` : '';
    const hint = f.tipo === 'archive'
        ? `<div class="cnq-pdf-hint">🗜️ ${T('cnq.pdf.archive.hint')}</div>` : '';

    return `<div class="cnq-pdf-block" data-href="${_cnqEsc(href)}" data-tipo="${f.tipo}" data-bytes="${f.bytes || 0}">
        <div class="cnq-pdf-header">
            <span class="cnq-pdf-header-icon">${icono}</span>
            <span class="cnq-pdf-header-title">${_cnqEsc(_cnqTituloDe(f, es))} — ${_cnqSelectedYear}</span>
            ${badges.join('')}
        </div>
        <div class="cnq-pdf-actions">
            <a class="cnq-pdf-btn primary" href="${_cnqEsc(href)}" download target="_blank" rel="noopener">${T('cnq.pdf.download')} ${fmt}</a>
            ${previewBtn}
            <span class="cnq-pdf-meta">${meta}</span>
        </div>
        ${hint}
        <div class="cnq-pdf-preview-area" style="display:none;"></div>
    </div>`;
}

function _cnqEnLocal() {
    return location.protocol === 'file:' || /^(localhost|127\.|10\.|192\.168\.|\[?::1\]?$)/.test(location.hostname);
}

function _cnqTogglePreview(btn) {
    const block = btn.closest('.cnq-pdf-block');
    const area  = block && block.querySelector('.cnq-pdf-preview-area');
    if (!area) return;
    if (area.style.display !== 'none') {
        area.style.display = 'none';
        area.innerHTML = '';
        btn.textContent = T('cnq.pdf.preview');
        return;
    }
    area.style.display = 'block';
    btn.textContent = '▲ ' + ((window._lang || 'es') === 'es' ? 'Ocultar' : 'Hide');

    const href = block.dataset.href;
    if (!navigator.onLine) {
        SitialPDF.aviso(area, () => { _cnqTogglePreview(btn); _cnqTogglePreview(btn); });
    } else if (block.dataset.tipo === 'word') {
        // Los Word no se pueden embeber nativamente: visor online (necesita URL pública)
        _cnqMostrarWord(area, href, 'office');
    } else if (SitialPDF.necesitaVisor()) {
        // Móviles: no muestran PDF dentro de la página. Visor propio y, si fallara, el de Google
        SitialPDF.pintar(area, { url: href }).catch(function () {
            if (!navigator.onLine) SitialPDF.aviso(area, () => { _cnqTogglePreview(btn); _cnqTogglePreview(btn); });
            else _cnqMostrarWord(area, href, 'google');
        });
    } else {
        area.innerHTML = `<div class="cnq-pdf-embed-wrap"><iframe src="${_cnqEsc(href)}" title="PDF"></iframe></div>`;
    }
}

// visor: 'office' (Office Online) o 'google' (Google Docs Viewer)
function _cnqMostrarWord(area, href, visor) {
    if (_cnqEnLocal()) {
        area.innerHTML = `<div class="cnq-pdf-fallback">${T('cnq.pdf.local.note')}</div>`;
        return;
    }
    const abs = new URL(href, document.baseURI).href;
    const src = visor === 'office'
        ? 'https://view.officeapps.live.com/op/embed.aspx?src=' + encodeURIComponent(abs)
        : 'https://docs.google.com/viewerng/viewer?embedded=true&url=' + encodeURIComponent(abs);
    const otro = visor === 'office' ? 'google' : 'office';
    area.innerHTML = `<div class="cnq-pdf-embed-wrap"><iframe src="${_cnqEsc(src)}" title="Preview"></iframe></div>
        <div class="cnq-pdf-hint"><a href="#" onclick="_cnqCambiarVisor(this,'${otro}');return false;">${T('cnq.pdf.altviewer')}</a></div>`;
}

function _cnqCambiarVisor(a, visor) {
    const block = a.closest('.cnq-pdf-block');
    if (block) _cnqMostrarWord(block.querySelector('.cnq-pdf-preview-area'), block.dataset.href, visor);
}

function _refreshCNQ() {
    const gradeSel = document.getElementById('cnq-selector-grado');
    if (gradeSel) {
        const map = { todos: T('cnq.grade.all'), noveno: T('cnq.grade.9'), 'décimo': T('cnq.grade.10'), 'onceno': T('cnq.grade.11'), 'duodécimo': T('cnq.grade.12') };
        Array.from(gradeSel.options).forEach(opt => { if (map[opt.value]) opt.textContent = map[opt.value]; });
    }
    const yearSel = document.getElementById('cnq-selector-año');
    if (yearSel) {
        const firstOpt = yearSel.querySelector('option[value="todos"]');
        if (firstOpt) firstOpt.textContent = T('cnq.year.all');
    }
    document.querySelectorAll('.cnq-cat-btn').forEach(btn => {
        const span = btn.querySelector('[data-i18n]');
        if (span) span.textContent = T(span.getAttribute('data-i18n'));
    });
    const cv = document.getElementById('cnq-concurso-view');
    if (cv && cv.style.display !== 'none') {
        // El idioma cambia qué archivo se elige (ES/EN) y los títulos
        _inicializarBotonesAñosConcurso();
    }
    if (typeof _cnqActualizarContadorPuerta === 'function') _cnqActualizarContadorPuerta();
    const _eqv = document.getElementById('cnq-equipos-view');
    if (_eqv && _eqv.style.display !== 'none') _renderEquiposCNQ();
    if (typeof _eqxActualizarContadorPuerta === 'function') _eqxActualizarContadorPuerta();
    const rv = document.getElementById('cnq-ranking-view');
    if (rv && rv.style.display !== 'none') renderCNQRanking();
    const ev = document.getElementById('cnq-estadisticas-view');
    if (ev && ev.style.display !== 'none') renderEstadisticasProvincias();
}


// ─── Ranking: tarjetas por año, resumen y estadísticas ──────────
function cnqAbrirAnio(año) {
    window._cnqAnioRank = año;
    const g = document.getElementById('cnq-selector-grado');
    if (g) g.value = 'todos';
    _cnqFiltroChanged();
    _sincronizarURL();
    window.scrollTo({ top: 0 });
}

function cnqBuscarAnio(input) {
    input.value = input.value.replace(/\D/g, '');
    let n = 0;
    document.querySelectorAll('#cnq-anios .cnq-anio-card').forEach(c => {
        c.hidden = !c.dataset.anio.includes(input.value);
        if (!c.hidden) n++;
    });
    document.getElementById('cnq-anios-vacio').hidden = n > 0;
}

// Pinta la lista de años (devuelve false) o prepara el detalle (true)
function _cnqRankVista(datos) {
    const lista = document.getElementById('cnq-anios'), det = document.getElementById('cnq-anio-detalle');
    if (!lista || !det) return true;
    const año = window._cnqAnioRank, es = _cnqEs();
    lista.hidden = !!año;
    det.hidden = !año;
    if (año) {
        document.getElementById('cnq-volver-anios').textContent = es ? '← Todos los años' : '← All years';
        document.getElementById('cnq-anio-titulo').textContent = 'CNQ ' + año;
        return true;
    }
    const años = [...new Set(datos.map(r => r.año))].sort((a, b) => b - a);
    lista.innerHTML = `<div><input type="search" class="anio-buscar" inputmode="numeric" maxlength="4" oninput="cnqBuscarAnio(this)"
            placeholder="🔎 ${es ? 'Buscar año…' : 'Search year…'}" aria-label="${es ? 'Buscar año' : 'Search year'}">
        <div class="cnq-anios-grid">${años.map(a => {
            const m = t => datos.filter(r => r.año === a && r.medalla === t).length;
            return `<button type="button" class="cnq-anio-card" data-anio="${a}" onclick="cnqAbrirAnio(${a})">
                <b>${a}</b><span>🥇 ${m('oro')}  🥈 ${m('plata')}  🥉 ${m('bronce')}</span><em>${es ? 'Ver resultados' : 'View results'} →</em></button>`;
        }).join('')}</div>
        <p id="cnq-anios-vacio" class="no-results" hidden>${es ? 'No hay ningún año así.' : 'No matching year.'}</p></div>`;
    if (window.SitialCortes) SitialCortes.pinta(lista, datos, es);
    return false;
}

function _cnqExtraAnio(recs) {
    const caja = document.getElementById('cnq-anio-extra');
    if (!caja) return;
    const abierto = !!caja.querySelector('details[open]') && caja.dataset.anio === String(window._cnqAnioRank);
    caja.dataset.anio = window._cnqAnioRank;
    const es = _cnqEs();
    // En ediciones antiguas solo constan los premiados
    const completo = recs.some(r => r.medalla === 'participante');
    const grados = [['noveno', es ? '9no' : '9th', 'var(--cu-red)'], ['décimo', es ? '10mo' : '10th', 'var(--accent)'],
        ['onceno', es ? '11no' : '11th', 'var(--gold)'], ['duodécimo', es ? '12mo' : '12th', '#2e9e6b']]
        .map(([id, nombre, color]) => ({ nombre, color, r: recs.filter(x => x.grado === id) }))
        .filter(g => g.r.length);
    const fila = (nombre, r) => `<tr><td><b>${nombre}</b></td><td>${completo ? r.length : '—'}</td>${['oro', 'plata', 'bronce']
        .map(m => `<td>${r.filter(x => x.medalla === m).length}</td>`).join('')}<td><b>${r.filter(x => x.psn).length}</b></td></tr>`;
    const cab = es ? ['Grado', 'Participantes', 'Oro', 'Plata', 'Bronce', 'Preselección'] : ['Grade', 'Participants', 'Gold', 'Silver', 'Bronze', 'Pre-selection'];
    caja.innerHTML = `<div class="tabla-wrapper cnq-resumen"><table><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>${grados.map(g => fila(g.nombre, g.r)).join('')}${fila('Total', recs)}</tbody></table></div>
        <details class="cnq-stats"${abierto ? ' open' : ''}><summary>📊 ${es ? 'Estadísticas del año' : 'Year statistics'}</summary>
        ${completo ? '' : `<p class="cnq-nota">${es ? 'De esta edición solo constan los premiados: las cifras se calculan con ellos.' : 'Only awarded students are recorded for this edition.'}</p>`}
        <div class="cnq-stats-grid">${grados.map(g => _cnqHistograma(g, es)).join('')}</div></details>`;
}

// Media, desviación típica (poblacional) e histograma de notas de un grado
function _cnqHistograma(g, es) {
    const v = g.r.map(x => x.pts).filter(x => typeof x === 'number' && !isNaN(x));
    if (!v.length) return '';
    const media = v.reduce((a, b) => a + b, 0) / v.length;
    const sd = Math.sqrt(v.reduce((a, b) => a + (b - media) ** 2, 0) / v.length);
    const max = Math.max(...v);
    const ancho = [1, 2, 5, 10, 20].find(w => max / w < 12) || 50;
    const bins = Array(Math.floor(max / ancho) + 1).fill(0);
    v.forEach(n => bins[Math.floor(n / ancho)]++);
    const tope = Math.max(...bins), W = 320, paso = W / bins.length;
    const barras = bins.map((f, i) => {
        const h = f / tope * 140, x = 30 + i * paso;
        return `<rect x="${x + 1}" y="${170 - h}" width="${paso - 2}" height="${h}" rx="3" fill="${g.color}"><title>${i * ancho}–${(i + 1) * ancho}: ${f}</title></rect>
            ${f ? `<text x="${x + paso / 2}" y="${165 - h}">${f}</text>` : ''}<text x="${x + paso / 2}" y="185">${i * ancho}</text>`;
    }).join('');
    const xm = 30 + media / ancho * paso;
    const dec = n => n.toLocaleString(es ? 'es' : 'en', { maximumFractionDigits: 1 });
    return `<div class="cnq-stat" style="border-top-color:${g.color}"><h4>${g.nombre}</h4>
        <div class="cnq-stat-cifras"><span><b>${dec(media)}</b>${es ? 'nota media' : 'mean score'}</span><span><b>${dec(sd)}</b>${es ? 'desviación típica' : 'std. deviation'}</span><span><b>${v.length}</b>${es ? 'notas' : 'scores'}</span></div>
        <svg viewBox="0 0 360 205" role="img" aria-label="${es ? 'Distribución de notas' : 'Score distribution'} ${g.nombre}">
        <line x1="30" y1="170" x2="350" y2="170" stroke="currentColor" opacity=".3"/>${barras}
        <line x1="${xm}" y1="18" x2="${xm}" y2="170" stroke="currentColor" stroke-dasharray="4 3"/>
        <text x="12" y="95" transform="rotate(-90 12 95)">${es ? 'Frecuencia' : 'Frequency'}</text>
        <text x="190" y="202">${es ? `Nota (tramos de ${ancho})` : `Score (bins of ${ancho})`}</text></svg></div>`;
}
