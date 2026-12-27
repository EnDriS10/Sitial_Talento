// ════════════════════════════════════════════════════
// HONOR A QUIEN HONOR MERECE
// Los datos se cargan dinámicamente desde honor_merece.html
// ════════════════════════════════════════════════════
let articulos = {};   // se puebla en tiempo de ejecución por cargarHonorData()

// ── «Ver también»: el artículo del creador del Sitial ──
// Vive aparte (Data/honor/autor_ES|EN.html), NO en Honor: no sale en ninguna lista, ni en el buscador, ni en el
// sitemap. Solo aparece bajo el cuadrito de su dueño (campo "vinculo") con el aspecto de una tarjeta de profesor.
let _autorPromesa = null, _autorLang = null;
function _cargarAutor() {
    const lang = (window._lang || 'es') === 'en' ? 'en' : 'es';
    if (_autorPromesa && _autorLang === lang) return _autorPromesa;
    _autorLang = lang;
    _autorPromesa = fetch('Data/honor/autor_' + lang.toUpperCase() + '.html').then(r => r.ok ? r.text() : '')
        .then(t => { const m = /<script[^>]*id="autor-data"[^>]*>([\s\S]*?)<\/script>/.exec(t); return m ? JSON.parse(m[1]) : null; })
        .catch(() => null);
    return _autorPromesa;
}
async function _tarjetaVerTambien(nombre) {
    const box = document.getElementById('tarjeta-modal-vermas');
    if (!box) return;
    box.style.display = 'none'; box.innerHTML = '';
    const d = await _cargarAutor();
    if (!d || !window.SitialPersonas) return;
    const per = SitialPersonas.perfil(nombre);
    if (!per || per.slug !== d.vinculo) return;
    const abierto = document.getElementById('tarjeta-modal-nombre');
    if (abierto && abierto.textContent.trim() && abierto.textContent.trim() !== d.nombre && abierto.textContent.trim() !== nombre) return;   // se abrió otro cuadrito mientras cargaba
    articulos['autor-' + d.id] = {
        nombre: d.nombreArticulo,
        contenido: generarContenidoArticulo(Object.assign({}, d, { id: 'autor-' + d.id })),
        urlCompartir: location.origin + _rutaBaseSinIndex() + 'Historial_Medallas/cuadrito=' + encodeURIComponent(d.vinculo),
        tituloBarra: d.tituloBarra || null,
    };
    const es = (window._lang || 'es') !== 'en';
    box.innerHTML = `<p class="vt-titulo">${es ? 'Ver también' : 'See also'}</p>
        <button type="button" class="vt-link" onclick="abrirArticulo('autor-${d.id}')">
            <span>${d.etiqueta}</span><span class="vt-go">${es ? 'Leer' : 'Read'} →</span>
        </button>`;
    box.style.display = '';
}
window.articulosPorNombre = {};  // mapa nombre → id de artículo

// Busca en todasLosProfesores todas las apariciones de un nombre
// y devuelve { añoMin, añoMax, totalEventos, registros } o null si no hay registros.
// rawFechaInicio puede ser "fecha inicio" (con espacio) leído del JSON.
function calcularActividadProfesor(nombre, rawFechaInicio) {
    const profs = window.todasLosProfesores || {};
    const nombreNorm = nombre ? nombre.trim().toLowerCase() : '';
    // Aplanar adjuntando la clave padre como _olimpKey (p.ej: 'IChO', 'IMChO'...)
    // así siempre se sabe la olimpiada aunque r.Olimp esté vacío
    const registros = Object.entries(profs).flatMap(([olimpKey, recs]) =>
        (Array.isArray(recs) ? recs : []).filter(r => {
            const rn = (r.nombre || '').trim().toLowerCase();
            return rn === nombreNorm;
        }).map(r => ({ ...r, _olimpKey: olimpKey }))
    );
    const años = registros.map(r => Number(r.año)).filter(a => !isNaN(a) && a > 1900);

    // Acepta tanto "fechaInicio" como "fecha inicio" (con espacio en la clave JSON)
    const fiNum = rawFechaInicio ? Number(rawFechaInicio) : NaN;
    const tieneFI = !isNaN(fiNum) && fiNum > 1900;

    if (!años.length && !tieneFI) return null;

    const añoMinOlimp = años.length ? Math.min(...años) : Infinity;
    const añoMin = tieneFI ? Math.min(añoMinOlimp, fiNum) : añoMinOlimp;
    const añoMax = años.length ? Math.max(...años) : fiNum;

    // Ordenar registros: 1) año DESC, 2) orden olímpico IChO > IMChO > OIAQ > OCACQ
    const olimpOrder = { 'IChO': 1, 'IMChO': 2, 'OIAQ': 3, 'OCACQ': 4 };
    const registrosOrdenados = [...registros].sort((a, b) => {
        const añoDiff = Number(b.año) - Number(a.año);
        if (añoDiff !== 0) return añoDiff;
        const oA = olimpOrder[(a.Olimp || '').toUpperCase().replace('ICHO','IChO').trim()] || 99;
        const oB = olimpOrder[(b.Olimp || '').toUpperCase().replace('ICHO','IChO').trim()] || 99;
        // Normalize keys for lookup
        const keyA = Object.keys(olimpOrder).find(k => k.toLowerCase() === (a.Olimp || a._olimpKey || '').toLowerCase()) || null;
        const keyB = Object.keys(olimpOrder).find(k => k.toLowerCase() === (b.Olimp || b._olimpKey || '').toLowerCase()) || null;
        return (keyA ? olimpOrder[keyA] : 99) - (keyB ? olimpOrder[keyB] : 99);
    });

    return {
        añoMin,
        añoMax,
        totalEventos: registros.length,
        registros: registrosOrdenados
    };
}

// Busca en los datos de ESTUDIANTES (todasLasOlimpiadas + datosOtras) todas las
// apariciones de un nombre y devuelve { añoMin, añoMax, totalEventos, registros }
// (con la medalla de cada evento incluida) o null si nunca participó como
// estudiante. Se usa para detectar profesores que también fueron estudiantes.
function calcularActividadEstudiante(nombre) {
    const nombreNorm = nombre ? nombre.trim().toLowerCase() : '';
    if (!nombreNorm) return null;
    const registros = [];

    // todasLasOlimpiadas: { icho:[...], imcho:[...], oiaq:[...], ocacq:[...] } —
    // cada registro no trae el código de olimpiada, así que se toma de la clave.
    if (typeof todasLasOlimpiadas === 'object' && todasLasOlimpiadas) {
        Object.entries(todasLasOlimpiadas).forEach(([key, arr]) => {
            (Array.isArray(arr) ? arr : []).forEach(r => {
                if ((r.nombre || '').trim().toLowerCase() === nombreNorm) {
                    const olimpNombre = (typeof nombreOlimpiada !== 'undefined' && nombreOlimpiada[key]) || key.toUpperCase();
                    registros.push({ ...r, _olimpKey: olimpNombre });
                }
            });
        });
    }

    // datosOtras: cada registro ya trae su propio Olimp/Olimpiada.
    if (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) {
        datosOtras.forEach(r => {
            if ((r.nombre || '').trim().toLowerCase() === nombreNorm) {
                registros.push({ ...r, _olimpKey: r.Olimp || r.Olimpiada || 'Otras' });
            }
        });
    }

    const años = registros.map(r => Number(r.año)).filter(a => !isNaN(a) && a > 1900);
    if (!años.length) return null;

    const olimpOrder = { 'IChO': 1, 'IMChO': 2, 'OIAQ': 3, 'OCACQ': 4 };
    const registrosOrdenados = [...registros].sort((a, b) => {
        const añoDiff = Number(b.año) - Number(a.año);
        if (añoDiff !== 0) return añoDiff;
        const keyA = Object.keys(olimpOrder).find(k => k.toLowerCase() === (a.Olimp || a._olimpKey || '').toLowerCase()) || null;
        const keyB = Object.keys(olimpOrder).find(k => k.toLowerCase() === (b.Olimp || b._olimpKey || '').toLowerCase()) || null;
        return (keyA ? olimpOrder[keyA] : 99) - (keyB ? olimpOrder[keyB] : 99);
    });

    return {
        añoMin: Math.min(...años),
        añoMax: Math.max(...años),
        totalEventos: registros.length,
        registros: registrosOrdenados
    };
}

function generarContenidoArticulo(d) {
    const parrafos = d.paragrafos.map((p, i) =>
        `<p style="margin-bottom:${i < d.paragrafos.length - 1 ? '16px' : '0'};">${p}</p>`
    ).join('');

    // Colores de badge por olimpiada (compartido entre eventos de entrenador y de estudiante)
    const olimpColors = {
        'IChO':  { bg: 'rgba(26,111,181,.13)', color: '#1a4a9a' },
        'IMChO': { bg: 'rgba(140,60,200,.1)',  color: '#6b2fa0' },
        'OIAQ':  { bg: 'rgba(201,162,39,.13)', color: '#7a5500' },
        'OCACQ': { bg: 'rgba(22,160,100,.1)',  color: '#0e6640' },
    };
    function _badgeOlimp(olimp) {
        const key = Object.keys(olimpColors).find(k => k.toLowerCase() === (olimp || '').toLowerCase()) || null;
        const col = key ? olimpColors[key] : { bg: 'rgba(4,18,43,.07)', color: 'var(--text-muted)' };
        return { label: key || olimp, col };
    }

    // Leer "fecha inicio" (con espacio) O "fechaInicio" (camelCase)
    const fechaInicioVal = d['fecha inicio'] || d.fechaInicio || null;
    const act = calcularActividadProfesor(d.nombreArticulo, fechaInicioVal);
    // Un profesor puede haber sido estudiante antes: d.nombre suele ser el
    // nombre "de estudiante" y d.nombreArticulo el nombre "de profesor" — se
    // prueban ambos por si el artículo solo trae uno de los dos.
    const actEstudiante = calcularActividadEstudiante(d.nombre) || calcularActividadEstudiante(d.nombreArticulo);

    let actividadHTML = '';
    if (act || actEstudiante) {
        // ── Fila de eventos como entrenador ──
        const filaEventosEntrenador = act ? act.registros.map(r => {
            const olimp = r.Olimp || r.olimpiada || r._olimpKey || '';
            const año   = r.año   || '';
            const sede  = r.sede  || '';
            const pais  = r.pais  || '';
            const { label: badgeLabel, col } = _badgeOlimp(olimp);
            return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(4,18,43,.06);font-size:13px;">
                <span style="font-weight:700;color: var(--navy-text);min-width:36px;">${año}</span>
                ${badgeLabel ? `<span style="background:${col.bg};color:${col.color};padding:2px 9px;border-radius:10px;font-size:11px;font-weight:700;letter-spacing:.3px;">${badgeLabel}</span>` : ''}
                ${sede ? `<span style="color:var(--text-muted);font-size:12px;margin-left:auto;">${pais ? pais + ' · ' : ''}${sede}</span>` : (pais ? `<span style="color:var(--text-muted);font-size:12px;margin-left:auto;">${pais}</span>` : '')}
            </div>`;
        }).join('') : '';

        // ── Fila de eventos como estudiante (incluye medalla obtenida) ──
        const filaEventosEstudiante = actEstudiante ? actEstudiante.registros.map(r => {
            const olimp   = r.Olimp || r.Olimpiada || r._olimpKey || '';
            const año     = r.año   || '';
            const medalla = r.medalla || 'participante';
            const { label: badgeLabel, col } = _badgeOlimp(olimp);
            return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(4,18,43,.06);font-size:13px;">
                <span style="font-weight:700;color: var(--navy-text);min-width:36px;">${año}</span>
                ${badgeLabel ? `<span style="background:${col.bg};color:${col.color};padding:2px 9px;border-radius:10px;font-size:11px;font-weight:700;letter-spacing:.3px;">${badgeLabel}</span>` : ''}
                <span class="badge badge-${medalla}" style="margin-left:auto;"><span class="badge-dot dot-${medalla}"></span>${medallaLabel[medalla] || medalla}</span>
            </div>`;
        }).join('') : '';

        const listaId       = 'ev-lista-' + d.id;
        const arrowId       = 'ev-arrow-' + d.id;
        const listaEstId    = 'ev-lista-est-' + d.id;
        const arrowEstId    = 'ev-arrow-est-' + d.id;
        const tieneEventos  = !!(act && act.registros.length);
        const tieneEventosEst = !!(actEstudiante && actEstudiante.registros.length);

        // Años en activo: si hay actividad de entrenador se usa esa; si no,
        // se usan los años como estudiante (para no dejar el dato vacío).
        const añosRef = act || actEstudiante;

        actividadHTML = `
        <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--border);">
            <div style="display:flex;gap:28px;flex-wrap:wrap;margin-bottom:${(tieneEventos || tieneEventosEst) ? '14px' : '0'};">
                ${añosRef ? `
                <div style="display:flex;align-items:center;gap:10px;">
                    <span style="font-size:20px;">📅</span>
                    <div>
                        <p style="font-size:10px;text-transform:uppercase;letter-spacing:1.2px;color:var(--text-muted);font-weight:600;margin-bottom:2px;">${T('honor.years.active')}</p>
                        <p style="font-size:16px;font-weight:700;color: var(--navy-text);font-family: var(--font-display,'DM Sans',sans-serif);">${añosRef.añoMin === añosRef.añoMax ? añosRef.añoMin : añosRef.añoMin + ' – ' + añosRef.añoMax}</p>
                    </div>
                </div>` : ''}
                ${act ? `
                <div style="display:flex;align-items:center;gap:10px;">
                    <span style="font-size:20px;">🏅</span>
                    <div>
                        <p style="font-size:10px;text-transform:uppercase;letter-spacing:1.2px;color:var(--text-muted);font-weight:600;margin-bottom:2px;">${T('honor.events.as.coach')}</p>
                        ${tieneEventos
                          ? `<button onclick="toggleEventosEntrenador('${d.id}')" style="background:none;border:none;cursor:pointer;padding:0;display:flex;align-items:center;gap:6px;font-family: var(--font-display,'DM Sans',sans-serif);font-size:16px;font-weight:700;color: var(--navy-text);">
                                ${act.totalEventos}
                                <span id="${arrowId}" style="font-size:13px;transition:transform .25s;display:inline-block;">▼</span>
                             </button>`
                          : `<p style="font-size:16px;font-weight:700;color: var(--navy-text);font-family: var(--font-display,'DM Sans',sans-serif);">${act.totalEventos}</p>`
                        }
                    </div>
                </div>` : ''}
                ${actEstudiante ? `
                <div style="display:flex;align-items:center;gap:10px;">
                    <span style="font-size:20px;">🏅</span>
                    <div>
                        <p style="font-size:10px;text-transform:uppercase;letter-spacing:1.2px;color:var(--text-muted);font-weight:600;margin-bottom:2px;">${T('honor.events.as.student')}</p>
                        ${tieneEventosEst
                          ? `<button onclick="toggleEventosEstudiante('${d.id}')" style="background:none;border:none;cursor:pointer;padding:0;display:flex;align-items:center;gap:6px;font-family: var(--font-display,'DM Sans',sans-serif);font-size:16px;font-weight:700;color: var(--navy-text);">
                                ${actEstudiante.totalEventos}
                                <span id="${arrowEstId}" style="font-size:13px;transition:transform .25s;display:inline-block;">▼</span>
                             </button>`
                          : `<p style="font-size:16px;font-weight:700;color: var(--navy-text);font-family: var(--font-display,'DM Sans',sans-serif);">${actEstudiante.totalEventos}</p>`
                        }
                    </div>
                </div>` : ''}
            </div>
            ${tieneEventos ? `
            <div id="${listaId}" style="display:none;margin-top:4px;margin-bottom:${tieneEventosEst ? '10px' : '0'};border:1px solid var(--border);border-radius:10px;padding:8px 14px;background:#fafbff;">
                <p style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--text-muted);font-weight:700;margin:2px 0 4px;">${T('honor.events.as.coach')}</p>
                ${filaEventosEntrenador}
            </div>` : ''}
            ${tieneEventosEst ? `
            <div id="${listaEstId}" style="display:none;margin-top:4px;border:1px solid var(--border);border-radius:10px;padding:8px 14px;background:#fafbff;">
                <p style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--text-muted);font-weight:700;margin:2px 0 4px;">${T('honor.events.as.student')}</p>
                ${filaEventosEstudiante}
            </div>` : ''}
        </div>`;
    }

    return `
        <div style="background:var(--navy);padding:36px 40px 28px;color:#fff;flex-shrink:0;">
            <p style="font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:var(--gold-light);margin-bottom:8px;">${d.etiqueta || T('honor.honorlabel')}</p>
            <h2 style="font-family: var(--font-display,'DM Sans',sans-serif);font-size:clamp(22px,4vw,32px);font-weight: 700;line-height:1.15;margin-bottom:8px;">${d.nombreArticulo}</h2>
            <p style="font-size:13px;color:rgba(255,255,255,.6);font-weight: 400;">${d.subtituloArticulo}</p>
        </div>
        <div style="padding:36px 40px;font-family: var(--font-primary,'DM Sans',sans-serif);color:#1a1a2e;line-height:1.75;font-size:15px;overflow-y:auto;flex:1;">
            <div style="float:right;margin:0 0 20px 28px;text-align:center;">
                <img src="${d.foto}" alt="${d.nombreArticulo}"
                     style="width:140px;height:140px;object-fit:cover;border-radius:12px;border:3px solid var(--gold);display:block;">
            </div>
            ${parrafos}
            ${actividadHTML}
        </div>`;
}

function toggleEventosEntrenador(id) {
    const lista  = document.getElementById('ev-lista-' + id);
    const arrow  = document.getElementById('ev-arrow-' + id);
    if (!lista) return;
    const abierto = lista.style.display !== 'none';
    lista.style.display = abierto ? 'none' : 'block';
    if (arrow) arrow.style.transform = abierto ? '' : 'rotate(180deg)';
}

function toggleEventosEstudiante(id) {
    const lista  = document.getElementById('ev-lista-est-' + id);
    const arrow  = document.getElementById('ev-arrow-est-' + id);
    if (!lista) return;
    const abierto = lista.style.display !== 'none';
    lista.style.display = abierto ? 'none' : 'block';
    if (arrow) arrow.style.transform = abierto ? '' : 'rotate(180deg)';
}

function renderHonorGrid(data) {
    const grid = document.getElementById('honor-grid');
    if (!grid) return;

    // Separar profesores con y sin datos de actividad
    const conActividad = [];
    const sinActividad = [];
    data.forEach(d => {
        const fechaIni = d['fecha inicio'] || d.fechaInicio || null;
        const act = calcularActividadProfesor(d.nombreArticulo, fechaIni);
        if (act) conActividad.push({ d, act });
        else sinActividad.push({ d, act: null });
    });

    // Ordenar los que tienen actividad por último año de actividad (desc)
    conActividad.sort((a, b) => b.act.añoMax - a.act.añoMax);

    // Combinar: activos primero (ordenados), luego sin actividad (en orden de aparición original)
    const ordenados = [...conActividad, ...sinActividad];

    grid.innerHTML = ordenados.map(({ d, act }) => {
        const añosTag = act
            ? `<p class="honor-años">${act.añoMin === act.añoMax ? act.añoMin : act.añoMin + ' – ' + act.añoMax}</p>`
            : '';
        return `
        <div class="honor-card" onclick="abrirArticulo('${d.id}')">
            <div class="honor-avatar">
                <img src="${d.foto}"
                     onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
                     alt="${d.nombre}">
                <span class="honor-initials" style="display:none">${d.iniciales}</span>
            </div>
            <div class="honor-info">
                <p class="honor-role">${d.role}</p>
                <h3>${d.nombre}</h3>
                ${añosTag}
                <p class="honor-desc">${d.descripcionCorta} <span style="color:var(--accent);font-size:12px;">${T('honor.readmore')}</span></p>
            </div>
        </div>`;
    }).join('');
}

// Categoría activa
let _honorCategoriaActual = null;
let _honorDataGlobal = [];

function mostrarCategoriaHonor(categoria) {
    _honorCategoriaActual = categoria;
    window._articuloAbiertoId = null;
    const gateway   = document.getElementById('honor-gateway');
    const listView  = document.getElementById('honor-list-view');
    const titleEl   = document.getElementById('honor-list-title');
    const badgeEl   = document.getElementById('honor-cat-badge');

    if (gateway)  gateway.style.display  = 'none';
    if (listView) { listView.classList.add('visible'); }

    const esEntrenador = categoria === 'entrenadores';
    const filtered = _honorDataGlobal.filter(d => esEntrenador
        ? String(d.Entrenador) === '1'
        : String(d.Entrenador) === '0'
    );

    if (titleEl) titleEl.textContent = esEntrenador ? T('honor.coaches.title') : T('honor.scientists.title');
    if (badgeEl) {
        badgeEl.textContent = esEntrenador ? T('honor.coaches.badge') : T('honor.scientists.badge');
        badgeEl.className = 'honor-cat-badge ' + (esEntrenador ? 'coaches-badge' : 'scientists-badge');
    }
    renderHonorGrid(filtered);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    _sincronizarURL();
}

function volverAlGatewayHonor() {
    _honorCategoriaActual = null;
    window._articuloAbiertoId = null;
    const gateway  = document.getElementById('honor-gateway');
    const listView = document.getElementById('honor-list-view');
    if (gateway)  gateway.style.display = '';
    if (listView) listView.classList.remove('visible');
    _sincronizarURL();
}

async function cargarHonorData() {
    try {
        const lang = window._lang || 'es';
        const archivo = lang === 'en' ? 'Data/honor/honor_merece_EN.html' : 'Data/honor/honor_merece_ES.html';
        let resp = null;
        for (let i = 0; i < 3; i++) {
            try {
                resp = await window._fetchT(archivo, i ? { cache: 'reload' } : {}, 10000);
                if (resp.ok) break;
            } catch (e) { resp = null; }
            await new Promise(res => setTimeout(res, 400 * (i + 1)));
        }
        if (!resp || !resp.ok) throw new Error('HTTP ' + (resp ? resp.status : 'red'));
        const html = await resp.text();
        const doc  = new DOMParser().parseFromString(html, 'text/html');
        const el   = doc.getElementById('honor-data');
        if (!el) throw new Error('No se encontró #honor-data en ' + archivo);
        const data = JSON.parse(el.textContent);
        _honorDataGlobal = data;

        data.forEach(d => {
            articulos[d.id] = {
                nombre:    d.nombreArticulo,
                contenido: generarContenidoArticulo(d)
            };
            // Mapa nombre → id: indexar por nombreArticulo (para profesores en professor_data)
            // y también por nombre (para estudiantes en sitial)
            if (d.nombreArticulo) window.articulosPorNombre[d.nombreArticulo.trim()] = d.id;
            if (d.nombre && d.nombre.trim() !== (d.nombreArticulo || '').trim())
                window.articulosPorNombre[d.nombre.trim()] = d.id;
        });

        // Actualizar contadores del gateway
        const nEntrenadores = data.filter(d => String(d.Entrenador) === '1').length;
        const nCientificos  = data.filter(d => String(d.Entrenador) === '0').length;
        const ce = document.getElementById('gate-count-entrenadores');
        const cc = document.getElementById('gate-count-cientificos');
        window._honorCountEntrenadores = nEntrenadores;
        if (ce) ce.textContent = nEntrenadores + (nEntrenadores === 1 ? T('honor.profiles.one') : T('honor.profiles.many'));
        window._honorCountCientificos = nCientificos;
        if (cc) cc.textContent = nCientificos  + (nCientificos  === 1 ? T('honor.profiles.one') : T('honor.profiles.many'));

    } catch (err) {
        console.warn('honor_merece.html no encontrado o error al leer:', err);
    }
}

function abrirArticulo(id) {
    const art = articulos[id];
    if (!art) return;
    window._honorShareId = id;
    window._honorShareUrl = art.urlCompartir || null;      // p. ej. el artículo del creador comparte su cuadrito, no una ruta de Honor
    window._modalTitulo = art.tituloBarra || null;         // barra superior: por defecto «Honor a quien Honor Merece»
    const _tt = document.getElementById('modal-topbar-title'); if (_tt) _tt.textContent = window._modalTitulo || T('honor.modal.title');
    document.getElementById('modal-body').innerHTML = art.contenido;
    const overlay = document.getElementById('modal-overlay');
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    if (window._seccionActual === 'honor' && _honorCategoriaActual) {
        window._articuloAbiertoId = id;
        _sincronizarURL();
    }
}
// Compartir el perfil de honor abierto (entrenador / prócer). El enlace es la
// ruta bonita /Honor_Merece/<Categoría>/<id>: el middleware le pone título,
// descripción y la imagen dinámica (api/og?tipo=profesor) para las redes.
function _urlArticuloHonor() {
    const id = window._honorShareId;
    if (!id) return null;
    if (window._honorShareUrl) return window._honorShareUrl;
    const d = (_honorDataGlobal || []).find(x => x.id === id);
    const sub = d && String(d.Entrenador) !== '1' ? 'Proceres' : 'Entrenadores';
    return location.origin + _rutaBaseSinIndex() + 'Honor_Merece/' + sub + '/' + encodeURIComponent(id);
}
function compartirArticuloHonor() {
    const url = _urlArticuloHonor();
    if (!url) return;
    const esEn = window._lang === 'en';
    const nombre = ((document.querySelector('#modal-body h2') || {}).textContent || '').trim();
    const texto = esEn ? `Learn about ${nombre} on Sitial de Talentos` : `Conoce a ${nombre} en Sitial de Talentos`;
    if (navigator.share) {
        navigator.share({ title: nombre || 'Sitial de Talentos', text: texto, url }).catch(() => {});
        return;
    }
    const fin = (ok) => mostrarToastCompartir('honor-share-toast',
        ok ? (esEn ? 'Link copied!' : '¡Enlace copiado!') : (esEn ? 'Could not copy link' : 'No se pudo copiar el enlace'));
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => fin(true)).catch(() => fin(false));
    } else {
        try {
            const t = document.createElement('textarea');
            t.value = url; t.style.position = 'fixed'; t.style.opacity = '0';
            document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t);
            fin(true);
        } catch (e) { fin(false); }
    }
}
function cerrarArticulo() {
    document.getElementById('modal-overlay').style.display = 'none';
    window._modalTitulo = null;
    const _tm = document.getElementById('tarjeta-modal-overlay');
    document.body.style.overflow = _tm && _tm.classList.contains('abierto') ? 'hidden' : '';
    if (window._seccionActual === 'honor' && window._articuloAbiertoId) {
        window._articuloAbiertoId = null;
        _sincronizarURL();
    }
}
