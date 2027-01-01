
// ════ NAVEGACIÓN CON TRANSICIÓN ════
const _tituloSeccion = {
    inicio:   'topbar.title',
    sitial:   'nav.sitial',
    eventos:  'nav.eventos',
    honor:    'nav.honor',
    noticias: 'nav.noticias',
    media:    'nav.media',
    contacto: 'nav.contacto'
};
function actualizarStatsBar(seccion) {
    const bar             = document.querySelector('.stats-bar');
    const periodicTitle   = document.querySelector('.periodic-title');
    const periodicSub     = document.querySelector('.periodic-subtitle');
    const eyebrow         = document.querySelector('.periodic-eyebrow');
    if (!bar) return;
    if (['inicio','sitial','eventos'].includes(seccion)) {
        bar.style.display           = 'flex';
        bar.style.marginTop         = '36px';
        if (periodicTitle) periodicTitle.style.display = '';
        if (periodicSub)   periodicSub.style.display   = '';
        if (eyebrow)       eyebrow.style.display       = '';
    } else {
        bar.style.display           = 'none';
        if (periodicTitle) periodicTitle.style.display = 'none';
        if (periodicSub)   periodicSub.style.display   = 'none';
        if (eyebrow)       eyebrow.style.display       = '';   // keep label visible
    }
}

// ════════════════════════════════════════════════════
// URL "bonita" por sección y subsección (sin index.html;
// segmentos de ruta, p.ej. /Historial_Eventos/IChO)
// ════════════════════════════════════════════════════
const _seccionPathMap = {
    eventos: 'Historial_Eventos',
    sitial:  'Historial_Medallas',
    cnq:     'Olimpiada_Cubana',
    honor:   'Honor_Merece',
    contacto:'Contacto',
};
const _pathToSeccion = Object.fromEntries(
    Object.entries(_seccionPathMap).map(([sec, p]) => [p, sec])
);
// Alias de compatibilidad con el esquema anterior (?Historial_Eventos, etc.)
const _seccionQueryMap = _seccionPathMap;
const _queryToSeccion  = _pathToSeccion;

// Subsecciones con su propio segmento de ruta, por sección padre.
const _eventosOlPath   = { icho:'IChO', imcho:'IMChO', oiaq:'OIAQ', ocacq:'OCACQ', otras:'Otros' };
const _pathToEventosOl = Object.fromEntries(Object.entries(_eventosOlPath).map(([k,v]) => [v, k]));

const _cnqSubPath   = { ranking:'Ranking', concurso:'Concursos', estadisticas:'Estadisticas', equipos:'Equipos' };
const _pathToCnqSub = Object.fromEntries(Object.entries(_cnqSubPath).map(([k,v]) => [v, k]));

const _honorSubPath   = { entrenadores:'Entrenadores', cientificos:'Proceres' };
const _pathToHonorSub = Object.fromEntries(Object.entries(_honorSubPath).map(([k,v]) => [v, k]));

// Carpeta real del sitio, p.ej. "/Sitial_Talento/" — se lee del <base> fijado
// una sola vez al cargar la página (ver <head>), NUNCA de location.pathname
// directamente: la URL visible cambia de profundidad con cada navegación
// (/Historial_Eventos/IChO, /Honor_Merece/Entrenadores/<id>, …), así que
// recalcularla desde ahí en cada llamada iría acumulando segmentos sobre
// segmentos en vez de partir siempre de la raíz real del sitio.
function _rutaBaseSinIndex() {
    try {
        const baseEl = document.getElementById('app-base-href');
        if (baseEl && baseEl.href) return new URL(baseEl.href).pathname;
    } catch(e) {}
    // Respaldo por si el <base> no está disponible por alguna razón.
    let path = location.pathname.replace(/index\.html$/, '');
    if (!path.endsWith('/')) path += '/';
    return path;
}

// Lee la ruta actual buscando, en cualquier posición de location.pathname,
// el primer segmento que coincida con una de las palabras clave de sección
// (Historial_Eventos, Historial_Medallas, Olimpiada_Cubana, Honor_Merece).
// Así funciona sin necesidad de conocer de antemano bajo qué subruta está
// publicado el sitio (GitHub Pages, dominio propio, etc.): todo lo que va
// ANTES de esa palabra clave es la "base" del sitio, y todo lo que va
// DESPUÉS son los segmentos de subsección/id.
function _parseRutaActual() {
    try {
        const segs = location.pathname.split('/').filter(Boolean).map(s => decodeURIComponent(s));
        const idx = segs.findIndex(s => _pathToSeccion[s]);
        if (idx === -1) return null;
        return { seccion: _pathToSeccion[segs[idx]], resto: segs.slice(idx + 1) };
    } catch(e) { return null; }
}

// Actualiza la URL visible (sin recargar ni añadir entradas al historial)
// para reflejar el estado de navegación actual: sección activa y, si
// corresponde, su subsección (pestaña de Olimpiada dentro de Historial por
// Eventos, subvista de Olimpiada Cubana, categoría/artículo de Honor a
// quien Honor Merece, o tarjeta abierta en Historial por Medallas).
function _sincronizarURL() {
    try {
        const p = window._seccionActual || 'inicio';
        let subPath = '';
        let hash    = '';

        if (p === 'eventos') {
            const sel = document.getElementById('selector-olimpiada');
            const ol  = sel ? sel.value : null;
            if (ol && _eventosOlPath[ol]) subPath = _eventosOlPath[ol];
        } else if (p === 'cnq') {
            const sub = window._cnqSubActual;
            if (sub && _cnqSubPath[sub]) subPath = _cnqSubPath[sub];
            if (sub === 'equipos' && window._eqxUltimo) subPath += '/' + window._eqxUltimo;
            if (sub === 'ranking' && window._cnqAnioRank) subPath += '/' + window._cnqAnioRank;
            if (sub === 'estadisticas') subPath += window._statsModo === 'intl' ? '/Internacional' : '/Nacional';
        } else if (p === 'honor') {
            if (_honorCategoriaActual && _honorSubPath[_honorCategoriaActual]) {
                subPath = _honorSubPath[_honorCategoriaActual];
                if (window._articuloAbiertoId) subPath += '/' + encodeURIComponent(window._articuloAbiertoId);
            }
        } else if (p === 'sitial') {
            if (_tarjetaModalActual && _tarjetaModalActual.nombre) {
                subPath = 'cuadrito=' + encodeURIComponent(_slugTarjeta(_tarjetaModalActual.nombre));
                hash = 'sitial';
            }
        }

        const base = _rutaBaseSinIndex();
        let path = base + (_seccionPathMap[p] || '');
        if (subPath) path += '/' + subPath;
        const h = hash ? ('#' + hash) : '';
        if (location.pathname + location.hash !== path + h) {
            history.replaceState(null, '', path + h);
        }
        _actualizarSEO(p, path);
    } catch(e) {}
}

// ════════════════════════════════════════════════════════════════════
// SEO por sección: cada sección/subsección tiene su propia URL "bonita"
// gracias a _sincronizarURL(); aprovechamos eso para dar a cada una su
// propio <title>, meta description, canonical y Open Graph — en vez de
// que TODAS compartan el título genérico de inicio. Los textos incluyen
// a propósito los términos por los que la gente busca este contenido
// (IChO Cuba, medallistas cubanos de química, Concurso Nacional de
// Química, etc.), sin inventar datos que no están ya en la página.
const _seoPorSeccion = {
    es: {
        inicio:  { t: 'Sitial de Talentos Cubanos — Olimpiada Internacional de Química Cuba',
                   d: 'Historial de medallas, medallistas cubanos y resultados de Cuba en la Olimpiada Internacional de Química (IChO), el Concurso Nacional de Química y otras olimpiadas de química.' },
        eventos: { t: 'Historial de Olimpiadas de Química — Resultados de Cuba',
                   d: 'Resultados y medallistas cubanos en la Olimpiada Internacional de Química (IChO), Mendeleev (IMChO), Iberoamericana (OIAQ) y Centroamericana y del Caribe (OCACQ) de Química.',
                   sub: {
                       IChO:  { t: 'IChO Cuba — Medallistas Cubanos en la Olimpiada Internacional de Química', d: 'Historial completo de la participación y las medallas de Cuba en la Olimpiada Internacional de Química (IChO), año por año.' },
                       IMChO: { t: 'IMChO Cuba — Olimpiada Internacional Mendeleev de Química', d: 'Resultados y medallistas cubanos en la Olimpiada Internacional Mendeleev de Química (IMChO).' },
                       OIAQ:  { t: 'OIAQ Cuba — Olimpiada Iberoamericana de Química', d: 'Resultados y medallistas cubanos en la Olimpiada Iberoamericana de Química (OIAQ).' },
                       OCACQ: { t: 'OCACQ Cuba — Olimpiada Centroamericana y del Caribe de Química', d: 'Resultados y medallistas cubanos en la Olimpiada Centroamericana y del Caribe de Química (OCACQ).' },
                       Otros: { t: 'Otras Olimpiadas de Química — Cuba', d: 'Resultados de Cuba en otras olimpiadas y concursos internacionales de química.' },
                   } },
        sitial:  { t: 'Medallistas Cubanos de Química — Historial de Medallas',
                   d: 'Historial de medallas por competidor: estudiantes cubanos premiados en olimpiadas internacionales, iberoamericanas y nacionales de química.' },
        cnq:     { t: 'Concurso Nacional de Química Cuba (CNQ)',
                   d: 'Resultados, ranking y estadísticas por provincia del Concurso Nacional de Química (CNQ) de Cuba, cantera de la Olimpiada Internacional de Química.',
                   sub: {
                       Ranking:       { t: 'Ranking del Concurso Nacional de Química — Cuba', d: 'Ranking histórico de resultados del Concurso Nacional de Química (CNQ) de Cuba.' },
                       Concursos:     { t: 'Ediciones del Concurso Nacional de Química — Cuba', d: 'Ediciones y resultados del Concurso Nacional de Química (CNQ) de Cuba.' },
                       Equipos:       { t: 'Equipos Cubanos en las Olimpiadas Internacionales de Química — por año', d: 'Los equipos de Cuba de cada año en la IChO, IMChO, OIAQ, OCACQ y otras olimpiadas de química: participantes, medallas y profesores.' },
                       Estadisticas:  { t: 'Estadísticas del Concurso Nacional de Química por provincia — Cuba', d: 'Estadísticas por provincia de los resultados del Concurso Nacional de Química (CNQ) de Cuba.' },
                   } },
        honor:   { t: 'Honor a Quien Honor Merece — Entrenadores y Científicos Cubanos de Química',
                   d: 'Perfiles de entrenadores y próceres de la química cubana que han formado a los medallistas de las olimpiadas de química.',
                   sub: {
                       Entrenadores: { t: 'Entrenadores Cubanos de Química — Honor a Quien Honor Merece', d: 'Perfiles de los entrenadores cubanos detrás de los resultados de Cuba en las olimpiadas de química.' },
                       Proceres:     { t: 'Próceres de la Química Cubana — Honor a Quien Honor Merece', d: 'Perfiles de científicos y próceres de la química en Cuba.' },
                   } },
        contacto:{ t: 'Enlaces y Contacto — Sitial de Talentos Cubanos',
                   d: 'Recursos de interés y vías de contacto de la Olimpiada de Química de Cuba.' },
        noticias:{ t: 'Noticias y Entrevistas — Olimpiada de Química Cuba',
                   d: 'Noticias, crónicas y entrevistas sobre la Olimpiada de Química en Cuba y sus protagonistas.' },
    },
    en: {
        inicio:  { t: 'Sitial de Talentos Cubanos — Cuba at the International Chemistry Olympiad',
                   d: 'Medal history, Cuban medalists and results at the International Chemistry Olympiad (IChO), the Cuban National Chemistry Contest and other chemistry olympiads.' },
        eventos: { t: 'Chemistry Olympiad History — Cuba\'s Results',
                   d: 'Cuban results and medalists at the International Chemistry Olympiad (IChO), Mendeleev Olympiad (IMChO), Ibero-American Olympiad (OIAQ) and Central American & Caribbean Olympiad (OCACQ).',
                   sub: {
                       IChO:  { t: 'IChO Cuba — Cuban Medalists at the International Chemistry Olympiad', d: 'Full history of Cuba\'s participation and medals at the International Chemistry Olympiad (IChO), year by year.' },
                       IMChO: { t: 'IMChO Cuba — Mendeleev International Chemistry Olympiad', d: 'Cuban results and medalists at the Mendeleev International Chemistry Olympiad (IMChO).' },
                       OIAQ:  { t: 'OIAQ Cuba — Ibero-American Chemistry Olympiad', d: 'Cuban results and medalists at the Ibero-American Chemistry Olympiad (OIAQ).' },
                       OCACQ: { t: 'OCACQ Cuba — Central American & Caribbean Chemistry Olympiad', d: 'Cuban results and medalists at the Central American & Caribbean Chemistry Olympiad (OCACQ).' },
                       Otros: { t: 'Other Chemistry Olympiads — Cuba', d: 'Cuba\'s results at other international chemistry olympiads and contests.' },
                   } },
        sitial:  { t: 'Cuban Chemistry Medalists — Medal History',
                   d: 'Medal history by competitor: Cuban students awarded at international, Ibero-American and national chemistry olympiads.' },
        cnq:     { t: 'Cuban National Chemistry Contest (CNQ)',
                   d: 'Results, ranking and province-level statistics of the Cuban National Chemistry Contest (CNQ), the feeder competition for the International Chemistry Olympiad.',
                   sub: {
                       Ranking:       { t: 'Cuban National Chemistry Contest Ranking', d: 'Historical ranking of results from the Cuban National Chemistry Contest (CNQ).' },
                       Concursos:     { t: 'Cuban National Chemistry Contest — Editions', d: 'Editions and results of the Cuban National Chemistry Contest (CNQ).' },
                       Equipos:       { t: 'Cuban Teams at the International Chemistry Olympiads — by year', d: 'Cuba\'s teams each year at the IChO, IMChO, OIAQ, OCACQ and other chemistry olympiads: participants, medals and teachers.' },
                       Estadisticas:  { t: 'Cuban National Chemistry Contest — Statistics by Province', d: 'Province-level statistics of the Cuban National Chemistry Contest (CNQ).' },
                   } },
        honor:   { t: 'Honor a Quien Honor Merece — Cuban Chemistry Trainers & Scientists',
                   d: 'Profiles of the trainers and pioneers of Cuban chemistry behind Cuba\'s chemistry olympiad medalists.',
                   sub: {
                       Entrenadores: { t: 'Cuban Chemistry Trainers — Honor a Quien Honor Merece', d: 'Profiles of the Cuban trainers behind Cuba\'s chemistry olympiad results.' },
                       Proceres:     { t: 'Pioneers of Cuban Chemistry — Honor a Quien Honor Merece', d: 'Profiles of scientists and pioneers of chemistry in Cuba.' },
                   } },
        contacto:{ t: 'Links & Contact — Sitial de Talentos Cubanos',
                   d: 'Useful resources and ways to reach the Cuban Chemistry Olympiad.' },
        noticias:{ t: 'News & Interviews — Chemistry Olympiad Cuba',
                   d: 'News, features and exclusive interviews about the Chemistry Olympiad in Cuba and its protagonists.' },
    },
};

function _actualizarSEO(p, path) {
    try {
        const dict = _seoPorSeccion[window._lang] || _seoPorSeccion.es;
        let entry = dict[p] || dict.inicio;
        // Si hay subsección activa (p.ej. eventos → IChO, cnq → Ranking,
        // honor → Entrenadores), usamos su título/descr. más específicos.
        const ultimoSegmento = path.split('/').filter(Boolean).reverse().find(s => entry.sub && entry.sub[s]);
        if (entry.sub && ultimoSegmento && entry.sub[ultimoSegmento]) entry = entry.sub[ultimoSegmento];

        const anio = /\/Ranking\/((?:19|20)\d\d)$/.exec(path);
        if (p === 'cnq' && anio) entry = window._lang === 'en'
            ? { t: `Cuban National Chemistry Contest ${anio[1]} — Results`, d: `Medals, scores and ranking of the ${anio[1]} Cuban National Chemistry Contest, by grade.` }
            : { t: `Resultados del Concurso Nacional de Química ${anio[1]} — Cuba`, d: `Medallas, notas y ranking del Concurso Nacional de Química de Cuba ${anio[1]}, por grado.` };
        document.title = entry.t;
        const setMeta = (sel, val) => { const el = document.querySelector(sel); if (el) el.setAttribute('content', val); };
        setMeta('meta[name="description"]', entry.d);
        setMeta('meta[property="og:title"]', entry.t);
        setMeta('meta[property="og:description"]', entry.d);
        setMeta('meta[name="twitter:title"]', entry.t);
        setMeta('meta[name="twitter:description"]', entry.d);

        const url = location.origin + path;
        setMeta('meta[property="og:url"]', url);
        let canon = document.querySelector('link[rel="canonical"]');
        if (!canon) {
            canon = document.createElement('link');
            canon.setAttribute('rel', 'canonical');
            document.head.appendChild(canon);
        }
        canon.setAttribute('href', url);
    } catch(e) {}
}

// Alias de compatibilidad: código existente que solo necesita fijar la
// sección (sin tocar subsección) puede seguir llamando a esta función.
function _actualizarURLSeccion(p) {
    window._seccionActual = p;
    _sincronizarURL();
}

// ── Cada sección es una página (Pages/…): si no está en esta, se navega a su dirección de siempre ──
function _urlSeccion(p) {
    const base = _rutaBaseSinIndex();
    if (p === 'noticias' || p === 'media') return base + p;
    return base + (_seccionPathMap[p] || '');
}

function cambiarSeccion(p, alTerminar) {
    cerrarMenu();
    if (document.getElementById(p)) { if (typeof alTerminar === 'function') alTerminar(); return; }
    location.href = _urlSeccion(p);
}

// Ir a una sección y DESPUÉS hacer algo. En la propia página se hace ya; desde otra, lo que haya que abrir
// va escrito en la dirección (ver irSubseccionCNQ y arranque.js).
function irSeccionYLuego(p, fn) {
    if (document.getElementById(p)) { cerrarMenu(); fn(); return; }
    cambiarSeccion(p);
}
function irSubseccionCNQ(sub, año) {
    if (!document.getElementById('cnq')) {
        location.href = _urlSeccion('cnq') + '/' + _cnqSubPath[sub] + (año ? '/' + año : '');
        return;
    }
    irSeccionYLuego('cnq', async () => {
        await mostrarSubseccionCNQ(sub);
        if (año && typeof _cnqIrAlAño === 'function') setTimeout(() => _cnqIrAlAño(año), 250);
    });
}

// Legacy alias (footer links etc.)
function cambiarPestana(p) { cambiarSeccion(p); }

// ════ MODAL TARJETA ════
let _tarjetaModalActual = null;

function abrirTarjetaModal(nombre) {
    const est = _enSitial(nombre);
    if (!est) return;
    _tarjetaModalActual = est;
    const foto = fotosPorNombre[nombre];
    const avEl = document.getElementById('tarjeta-modal-avatar-wrap');
    if (foto) {
        avEl.innerHTML = `<img src="${foto}" alt="${nombre}" onerror="var c=this.parentElement;if(c){c.classList.remove('tiene-foto');c.innerHTML='<span class=\\'modal-avatar-initials-big\\'>${getIniciales(nombre)}</span>';}">`;
        avEl.classList.add('tiene-foto');
        avEl.title = 'Ampliar foto';
    } else {
        avEl.innerHTML = `<span class="modal-avatar-initials-big">${getIniciales(nombre)}</span>`;
        avEl.classList.remove('tiene-foto');
        avEl.title = '';
    }
    document.getElementById('tarjeta-modal-nombre').textContent = nombre;
    const añoRange = est.años.length > 1 ? `${Math.min(...est.años)} – ${Math.max(...est.años)}` : `${est.años[0]}`;
    const sinP = est.medallas.filter(m => m.tipo !== 'participante');
    const olimpiadasUnicas = [...new Set(sinP.map(m => m.olimpiada))].join(', ');
    document.getElementById('tarjeta-modal-subtitulo').textContent = `${añoRange}  ·  ${olimpiadasUnicas}`;
    const todasFilas = Object.values(todasLasOlimpiadas).flat();
    // Mostrar provincia en esquina superior izquierda
    const filaConProv = todasFilas.find(r => r.nombre === nombre && r.prov);
    const provEl = document.getElementById('tarjeta-modal-prov');
    if (filaConProv && filaConProv.prov) {
        provEl.textContent = filaConProv.prov;
        provEl.setAttribute('data-prov', PROVINCIAS[filaConProv.prov] || '');
        provEl.style.display = 'inline-block';
    } else {
        provEl.style.display = 'none';
    }
    document.getElementById('tarjeta-modal-chips').innerHTML = sinP.map((m, i) => {
        // sede/país ya vienen correctamente atribuidos en el propio objeto de
        // la medalla desde construirSitial() (se guardan al recorrer CADA
        // olimpiada por separado, así que no se mezclan entre sí).
        // Antes aquí se volvía a buscar una "fila" recorriendo TODAS las
        // olimpiadas juntas con una condición de olimpiada rota (una
        // tautología que siempre daba true), así que si un estudiante tenía
        // la misma medalla el mismo año en dos olimpiadas distintas (p.ej.
        // IChO e IMChO), se le asignaba por error la sede/país de la primera
        // olimpiada del objeto en vez de la correcta. Usar m.sede/m.pais
        // directamente elimina ese problema de raíz.
        const sede = m.sede || '—';
        const pais = m.pais || '';
        // Nombre completo de la olimpiada para el tooltip (datosOtras incluye olimpiadaFull)
        const tituloPopup = m.olimpiadaFull ? `${m.olimpiadaFull} ${m.año}` : `${m.olimpiada} ${m.año}`;
        const popupId = `chip-popup-${i}`;
        return `<span class="chip-tooltip-wrap" id="wrap-${popupId}" onclick="toggleChipPopup('wrap-${popupId}', event)">
            <span class="medalla-chip chip-${m.tipo}" tabindex="0">${medallaEmoji[m.tipo]} ${m.olimpiada} ${m.año}</span>
            <span class="chip-popup" id="${popupId}" onclick="event.stopPropagation()">
                <strong>${tituloPopup}</strong><br>
                ${pais} ${sede}<br>
                <a class="chip-popup-link" href="${_hrefEquipo(m.olimpiada, m.año)}" onclick="try{SitialEquipos.recordarOrigen()}catch(e){}">${T('equipo.ver')}</a>
            </span>
        </span>`;
    }).join('');
    // Quien además fue (o es) profesor tiene una página conjunta: biografía + trayectoria + este cuadrito
    const _pf = document.getElementById('tarjeta-modal-perfil'), _per = window.SitialPersonas && SitialPersonas.perfil(nombre);
    if (_pf && _per && SitialPersonas.esDoble(_per)) {
        _pf.innerHTML = `<a href="${SitialPersonas.hrefPersona(_per)}" onclick="try{SitialEquipos.recordarOrigen()}catch(e){}">🎓 ${(window._lang || 'es') === 'es' ? 'También es profesor · Ver perfil completo' : 'Also a teacher · See full profile'} →</a>`;
        _pf.style.display = '';
    } else if (_pf) { _pf.style.display = 'none'; _pf.innerHTML = ''; }
    _tarjetaVerTambien(nombre);
    document.getElementById('tarjeta-modal-overlay').classList.add('abierto');
    document.body.style.overflow = 'hidden';
    if (window._seccionActual === 'sitial') _sincronizarURL();
}

function toggleChipPopup(wrapId, e) {
    e.stopPropagation();
    const wrap = document.getElementById(wrapId);
    const yaActivo = wrap.classList.contains('activo');
    document.querySelectorAll('.chip-tooltip-wrap.activo').forEach(w => w.classList.remove('activo'));
    if (!yaActivo) wrap.classList.add('activo');
}
document.addEventListener('click', () => {
    document.querySelectorAll('.chip-tooltip-wrap.activo').forEach(w => w.classList.remove('activo'));
});

function cerrarTarjetaModal(e, forzar) {
    if (!forzar && e && e.target !== document.getElementById('tarjeta-modal-overlay')) return;
    document.getElementById('tarjeta-modal-overlay').classList.remove('abierto');
    cerrarPanelCompartir('tarjeta-share-panel');
    document.body.style.overflow = '';
    _tarjetaModalActual = null;
    // Si llegamos aquí desde un enlace .../Historial_Medallas/cuadrito=slug
    // (o el antiguo ?tarjeta=slug), limpiar la URL al cerrar para no
    // reabrir la tarjeta en una futura recarga.
    if (window._seccionActual === 'sitial') _sincronizarURL();
    else if (_queryParam('tarjeta')) {
        try { history.replaceState(null, '', location.pathname + location.hash); } catch(err) {}
    }
}

// ════ Página del equipo (olimpiada + año) ════
function _hrefEquipo(olim, año, sub) {
    const k = String(olim || '').toLowerCase();
    const principal = ['icho','imcho','oiaq','ocacq'].includes(k);
    const ol = principal ? k : 'otras';
    if (!principal && !sub && olim && k !== 'otras') sub = olim;
    return 'equipo.html?ol=' + ol + '&anio=' + encodeURIComponent(año) + (sub ? '&sub=' + encodeURIComponent(sub) : '');
}
// Al tocar el año (o la cabecera de delegación) en Historial por Eventos
(function () {
    const tb = document.getElementById('cuerpo-tabla');
    if (!tb) return;
    tb.addEventListener('click', e => {
        const td = e.target.closest('td'); if (!td) return;
        const ol = document.getElementById('selector-olimpiada').value;
        let año = null, sub = null;
        if (td.hasAttribute('colspan')) {
            const m = td.textContent.trim().match(/(\S+)\s+(\d{4})\b/);
            if (!m) return;
            año = m[2];
            if (ol === 'otras' && /^[A-Za-z0-9._-]+$/.test(m[1])) sub = m[1];
        } else {
            const st = e.target.closest('strong');
            if (!st || td !== td.parentElement.firstElementChild || !/^\d{4}$/.test(st.textContent.trim())) return;
            año = st.textContent.trim();
            if (ol === 'otras') {
                const c = td.parentElement.querySelector('td[style*="font-size:12px"]');
                const s = c && c.childNodes[0] ? c.childNodes[0].textContent.trim() : '';
                if (s) sub = s;
            }
        }
        try { SitialEquipos.recordarOrigen(); } catch (e) {}
        location.href = _hrefEquipo(ol, año, sub);
    });
})();

// Lee un parámetro de la query string actual (?tarjeta=slug, etc.)
function _queryParam(param) {
    try { return new URLSearchParams(location.search).get(param); } catch(e) { return null; }
}

// ════════════════════════════════════════════════════════════════════
// BREADCRUMB
// ════════════════════════════════════════════════════════════════════
window._seccionActual = PAGINA;

const _bcKeys = {
    inicio:   null,
    eventos:  'nav.eventos',
    sitial:   'nav.sitial',
    cnq:      'nav.cnq',
    honor:    'nav.honor',
    noticias: 'nav.noticias',
    media:    'nav.media',
    contacto: 'nav.contacto',
};

function actualizarBreadcrumb(seccion) {
    window._seccionActual = seccion;
    const sep      = document.getElementById('topbar-sep');
    const titleEl  = document.getElementById('topbar-titulo-seccion');
    const homeBtn  = document.getElementById('topbar-home-btn');

    // Update home button text (for language switch)
    if (homeBtn) {
        const span = homeBtn.querySelector('[data-i18n="nav.home"]');
        if (span) span.textContent = T('nav.home');
    }

    if (!seccion || seccion === 'inicio') {
        if (sep) sep.classList.remove('visible');
        if (titleEl) titleEl.textContent = '';
    } else {
        if (sep) sep.classList.add('visible');
        if (titleEl) titleEl.textContent = T(_bcKeys[seccion] || 'nav.' + seccion);
    }
}

// Init on load
document.addEventListener('DOMContentLoaded', function() {
    applyI18n(window._lang);
});
