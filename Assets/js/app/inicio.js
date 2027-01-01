
// ─── i18n refresh for CNQ ──────────────────────────
// ════════════════════════════════════════════════════
// PROBLEMA PREPARATORIO ANUAL (Inicio). Los datos (portada, páginas, edición, tamaño)
// salen de Data/cnq/home_docs.json, que genera scripts/build-home-preview.mjs a partir de
// Assets/docs/home.pdf. El PDF pesa ~10 MB: no se descarga hasta pulsar "Ver aquí".
// ════════════════════════════════════════════════════
// ── Inicio: accesos (navegación sin recargar, pero con enlaces reales) y equipos del último año ──
document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('#inicio [data-go]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    _inicioIr(a.getAttribute('data-go'));
});
function _inicioIr(go) {
    const [tipo, dest] = go.split(':');
    if (tipo === 'sec') irSeccionYLuego(dest, () => {});     // si hay una transición en curso, espera en vez de ignorar el toque
    else if (tipo === 'cnq') irSubseccionCNQ(dest);
    else if (go === 'dia') _problemaDelDia();
    else if (go === 'prep') { const b = document.getElementById('prep-home'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}
// El mismo problema para todos cada día; sin datos se abre el Banco
async function _problemaDelDia() {
    try {
        const r = await fetch('Problem_Data/problemas_data.html');
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const el = new DOMParser().parseFromString(await r.text(), 'text/html').getElementById('problemas-data');
        const lista = new Function(el.textContent + '\n;return datosProblemas;')().filter(p => p.id && p.enunciado);
        const p = lista[_indiceDelDia(new Date(), lista.length)];
        location.href = new URL('Problem_Data/visor.html?id=' + encodeURIComponent(p.id) + '&tab=enunciado', document.baseURI).href;
    } catch (e) { location.href = new URL('Banco_Problemas.html', document.baseURI).href; }
}
function _indiceDelDia(fecha, n) {
    const dia = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 864e5);
    return (dia * 31) % n;          // salta por el banco en vez de ir en orden
}
function _inicioEquipos() {
    const box = document.getElementById('hm-eq');
    if (!box || typeof SitialEquipos === 'undefined') return false;
    let años = []; try { años = SitialEquipos.años(); } catch (e) {}
    if (!años.length) return false;
    const E = SitialEquipos, a = años[0], gs = E.grupos(a), es = (window._lang || 'es') === 'es';
    document.getElementById('hm-eq-t').textContent = (es ? 'Equipos ' : 'Teams ') + a;
    const all = document.getElementById('hm-eq-all'); all.href = E.hrefAño(a); all.textContent = es ? 'Ver todos →' : 'See all →'; all.onclick = () => E.recordarOrigen();
    document.getElementById('hm-eq-l').innerHTML = gs.map(g =>
        `<a class="hm-eq-p" href="${E.hrefEquipo(g)}" onclick="SitialEquipos.recordarOrigen()"><b>${g.corto}</b><span>${g.est.length} ${es ? 'participantes' : 'participants'}${g.sede ? ' · ' + g.sede : ''}</span></a>`).join('');
    box.style.display = '';
    const chips = document.getElementById('hm-chips'), ic = gs.find(g => g.key === 'icho');
    if (chips) {
        chips.querySelectorAll('[data-dyn]').forEach(n => n.remove());
        chips.insertAdjacentHTML('afterbegin', (ic ? `<a class="hm-chip" data-dyn href="${E.hrefEquipo(ic)}" onclick="SitialEquipos.recordarOrigen()">👥 IChO ${a}</a>` : '') +
            `<a class="hm-chip" data-dyn href="${E.hrefAño(a)}" onclick="SitialEquipos.recordarOrigen()">🌐 ${es ? 'Equipos' : 'Teams'} ${a}</a>`);
    }
    return true;
}
(function _inicioIniciar() {
    const kbd = document.getElementById('hm-kbd');
    if (kbd) kbd.textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? '⌘ K' : 'Ctrl K';
    let n = 0; const esperar = () => { if (!_inicioEquipos() && n++ < 60) setTimeout(esperar, 250); };   // espera a que carguen los datos
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', esperar); else esperar();
})();

let _prepDoc = null;

async function _prepCargar() {
    const box = document.getElementById('prep-home');
    if (!box) return;
    try {
        const r = await fetch('Data/cnq/home_docs.json');
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const d = await r.json();
        if (!d || !d.pdf) throw new Error('sin pdf');
        _prepDoc = d;
    } catch (e) { box.style.display = 'none'; return; }     // sin datos: la tarjeta no aparece
    _prepRender();
}
// ?v=<bytes>: si el PDF cambia con el mismo nombre, se salta cualquier caché antigua
function _prepUrl(path) { return encodeURI(path) + '?v=' + ((_prepDoc && _prepDoc.bytes) || 1); }
function _prepTam(b) { return !b ? '' : b < 1048576 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(1).replace('.', _prepEs() ? ',' : '.') + ' MB'; }
function _prepEs() { return (window._lang || 'es') === 'es'; }

function _prepRender() {
    const box = document.getElementById('prep-home');
    if (!box || !_prepDoc) return;
    const d = _prepDoc, es = _prepEs();
    box.style.display = '';
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('prep-edicion', d.edicion ? ' · ' + d.edicion : '');
    set('prep-meta', [d.pages ? d.pages + (es ? ' páginas' : ' pages') : '', _prepTam(d.bytes)].filter(Boolean).join(' · '));
    const img = document.getElementById('prep-img');
    if (img) { if (d.poster) { if (!img.getAttribute('src')) img.src = _prepUrl(d.poster); } else img.style.display = 'none'; }
    const url = _prepUrl(d.pdf), dl = document.getElementById('prep-dl'), op = document.getElementById('prep-open');
    if (dl) { dl.href = url; dl.setAttribute('download', (d.titulo || 'Problemas_Preparatorios').replace(/\s+/g, '_') + '.pdf'); }
    if (op) { op.href = url; op.style.display = SitialPDF.necesitaVisor() ? 'none' : ''; }    // en el móvil «Abrir» solo descargaba
    const pst = document.getElementById('prep-poster');
    if (pst) pst.setAttribute('aria-label', es ? 'Previsualizar el PDF de ' + (d.titulo || '') : 'Preview the PDF of ' + (d.titulo || ''));
    const b = document.getElementById('prep-view-btn'), v = document.getElementById('prep-viewer');
    if (b && v && !v.hidden) b.textContent = '▲ ' + (es ? 'Ocultar' : 'Hide');
}

function prepToggle() {
    const v = document.getElementById('prep-viewer'), b = document.getElementById('prep-view-btn');
    if (!v || !_prepDoc) return;
    if (!v.hidden) { v.hidden = true; v.innerHTML = ''; if (b) b.textContent = T('home.prep.view'); return; }
    v.hidden = false;
    const url = _prepUrl(_prepDoc.pdf), reintentar = () => { prepToggle(); prepToggle(); };
    if (!navigator.onLine) SitialPDF.aviso(v, reintentar);
    // Móviles: visor propio (antes se abría en otra pestaña y el teléfono lo descargaba). Baja solo las páginas que se miran
    else if (SitialPDF.necesitaVisor()) SitialPDF.pintar(v, { url: url }).catch(() => SitialPDF.aviso(v, reintentar));
    else v.innerHTML = `<iframe src="${url}#view=FitH" title="${(_prepDoc.titulo || 'PDF').replace(/"/g, '')}"></iframe>`;
    if (b) b.textContent = '▲ ' + (_prepEs() ? 'Ocultar' : 'Hide');
    setTimeout(() => v.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _prepCargar); else _prepCargar();


//════════════════════════════
//════ Contador de IChO ══════
//════════════════════════════
// Todas las fechas de este contador se interpretan SIEMPRE en horario de
// Europa Central (CET/CEST, zona "Europe/Madrid"), sin importar la zona
// horaria del navegador de quien visita la página. Así, "2026-07-10T00:00:00"
// significa siempre medianoche en Madrid, la vea quien la vea desde donde sea.
function _madridOffsetMinutes(utcInstant) {
    // Offset (en minutos) de Europe/Madrid respecto a UTC en un instante dado
    // (calculado con Intl, así que gestiona el cambio CET↔CEST automáticamente).
    const dtf = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Europe/Madrid', hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const p = dtf.formatToParts(utcInstant).reduce((acc, x) => { acc[x.type] = x.value; return acc; }, {});
    const hora = p.hour === '24' ? 0 : Number(p.hour); // Intl a veces devuelve "24" para medianoche
    const comoUTC = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), hora, Number(p.minute), Number(p.second));
    return (comoUTC - utcInstant.getTime()) / 60000;
}

// Convierte "YYYY-MM-DDTHH:MM:SS" (hora de pared en Madrid) en el Date/instante
// UTC real correspondiente, teniendo en cuenta si aplica CET (+1) o CEST (+2).
function _parseHoraMadrid(str) {
    if (!str) return null;
    const [datePart, timePart = '00:00:00'] = String(str).trim().split('T');
    const [Y, M, D] = datePart.split('-').map(Number);
    const [h = 0, m = 0, s = 0] = timePart.split(':').map(Number);
    if (!Y || !M || !D) return null;

    // Primera estimación del offset usando la fecha "tal cual" como si fuese UTC
    let offset = _madridOffsetMinutes(new Date(Date.UTC(Y, M - 1, D, h, m, s)));
    let real   = new Date(Date.UTC(Y, M - 1, D, h, m, s) - offset * 60000);
    // Segunda pasada por si el offset estimado cambia justo en un cambio de horario
    const offset2 = _madridOffsetMinutes(real);
    if (offset2 !== offset) real = new Date(Date.UTC(Y, M - 1, D, h, m, s) - offset2 * 60000);
    return real;
}

// Valores por defecto (fallback si Data/olimpiadas/olympiad_date.html no se puede cargar):
let ICHO_FECHA         = _parseHoraMadrid('2026-07-10T00:00:00');
let ICHO_CIUDAD        = 'Tashkent';
let ICHO_AÑO           = 2026;
let ICHO_CLOSING_FECHA = null;   // fecha de la ceremonia de clausura (Date | null)
let ICHO_CLOSING_LINK  = null;   // link de YouTube de la clausura (string | null)

// Carga lugar / fecha / datos de clausura desde Data/olimpiadas/olympiad_date.html
async function _cargarDatosIChO() {
    try {
        const resp = await fetch('Data/olimpiadas/olympiad_date.html');
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const html = await resp.text();
        const doc  = new DOMParser().parseFromString(html, 'text/html');
        const el   = doc.getElementById('olympiad-date-data');
        if (!el) throw new Error('No se encontró #olympiad-date-data en olympiad_date.html');
        const data = JSON.parse(el.textContent);

        if (data.fecha) ICHO_FECHA  = _parseHoraMadrid(data.fecha) || ICHO_FECHA;
        if (data.lugar) ICHO_CIUDAD = data.lugar;
        if (data.anio)  ICHO_AÑO    = data.anio;

        const web = document.getElementById('icho-web'), url = String(data.web || '').trim();
        if (web) {
            if (/^https:\/\//.test(url)) web.href = url;
            else web.style.display = 'none';
        }
        const cal = document.getElementById('icho-cal'), desde = String(data.fecha || '').slice(0, 10);
        if (cal && window.SitialCalendario && new Date(desde) > new Date()) {
            cal.hidden = false;
            cal.onclick = () => SitialCalendario.descargar('IChO_' + ICHO_AÑO, [{ titulo: 'IChO ' + ICHO_AÑO, desde, hasta: String(data.closingCeremonyFecha || '').slice(0, 10) || desde, lugar: data.lugar }]);
        }
        ICHO_CLOSING_FECHA = (data.closingCeremonyFecha && String(data.closingCeremonyFecha).trim())
            ? _parseHoraMadrid(data.closingCeremonyFecha) : null;
        ICHO_CLOSING_LINK = (data.closingCeremonyLink && String(data.closingCeremonyLink).trim())
            ? String(data.closingCeremonyLink).trim() : null;
    } catch (err) {
        console.warn('No se pudo cargar Data/olimpiadas/olympiad_date.html, usando valores por defecto.', err);
    }
}

// Convierte un link de YouTube (watch?v=, youtu.be/, /live/, /embed/) en su URL de embed
function _youtubeEmbedUrl(url) {
    try {
        const u = new URL(url);
        let id = null;
        if (/youtu\.be$/.test(u.hostname)) {
            id = u.pathname.slice(1);
        } else if (u.pathname.startsWith('/live/')) {
            id = u.pathname.split('/live/')[1];
        } else if (u.pathname.startsWith('/embed/')) {
            id = u.pathname.split('/embed/')[1];
        } else {
            id = u.searchParams.get('v');
        }
        if (!id) return null;
        id = id.split('?')[0].split('&')[0].split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
    } catch (e) {
        return null;
    }
}

(function iniciarContador() {
    async function run() {
    const elTitle    = document.getElementById('icho-cd-title');
    const elLocation = document.getElementById('icho-cd-location');
    const elCards    = document.getElementById('icho-cd-cards');
    const elWrap     = document.getElementById('icho-countdown-wrap');
    if (!elWrap) return;

    await _cargarDatosIChO();

    const rotular = () => {
        const t = document.getElementById('icho-web-t');
        if (t) t.textContent = ((window._lang || 'es') === 'es' ? 'Página oficial de la IChO ' : 'Official IChO website ') + ICHO_AÑO;
    };
    rotular();
    window.addEventListener('sitial:idioma', rotular);
    if (elTitle)    elTitle.textContent = `IChO ${ICHO_AÑO}`;
    if (elLocation) elLocation.innerHTML = `International Chemistry Olympiad · <strong>${ICHO_CIUDAD}</strong>`;

    function pad(n) { return String(n).padStart(2, '0'); }

    let finishedRendered = false;

    // Construye una única vez el bloque "It's IChO Time!" + (opcional) contador
    // de resultados + (opcional) previsualización del directo de la clausura.
    // Todo va envuelto en su propio contenedor en columna (icho-cd-finished-wrap)
    // para que NO herede el layout en fila/wrap pensado para las 4 tarjetas
    // numéricas (días/horas/min/seg), que era lo que descuadraba el bloque.
    function renderFinishedBlock() {
        const lang = window._lang || 'es';
        let html = `<div class="icho-cd-finished-wrap">`;
        html += `<div class="icho-cd-finished">🏆 ${lang === 'es' ? 'It\'s IChO Time!' : 'It\'s IChO Time!'}</div>`;

        if (ICHO_CLOSING_FECHA) {
            html += `<div class="icho-cd-closing" id="icho-cd-closing-timer"></div>`;
        }
        if (ICHO_CLOSING_LINK) {
            const embed = _youtubeEmbedUrl(ICHO_CLOSING_LINK);
            if (embed) {
                const label = lang === 'es' ? '🎬 Ceremonia de Clausura' : '🎬 Closing Ceremony';
                html += `<div class="icho-cd-closing-preview-label">${label}</div>`;
                html += `<div class="icho-cd-closing-preview">
                    <iframe src="${embed}" title="Closing Ceremony" frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowfullscreen></iframe>
                </div>`;
            }
        }
        html += `</div>`;
        if (elCards) elCards.innerHTML = html;
        finishedRendered = true;
    }

    // Actualiza (cada segundo) solo el texto del contador de resultados,
    // sin volver a montar el iframe de la previsualización.
    function updateClosingTimer() {
        if (!ICHO_CLOSING_FECHA) return;
        const timerEl = document.getElementById('icho-cd-closing-timer');
        if (!timerEl) return;
        const lang  = window._lang || 'es';
        const diff  = ICHO_CLOSING_FECHA - new Date();
        if (diff <= 0) {
            // Ya pasó la fecha de clausura prevista: en vez de asumir que los
            // resultados ya se anunciaron, avisamos de que están al caer.
            timerEl.textContent = lang === 'es' ? '🔔 IChO Results — Próximamente' : '🔔 IChO Results — Coming Soon';
            return;
        }
        const dc = Math.floor(diff / 86400000);
        const hc = Math.floor((diff % 86400000) / 3600000);
        const mc = Math.floor((diff % 3600000)  / 60000);
        const sc = Math.floor((diff % 60000)    / 1000);
        const label = lang === 'es' ? 'Resultados en' : 'Results in';
        timerEl.textContent = `⏳ ${label}: ${pad(dc)}d ${pad(hc)}h ${pad(mc)}m ${pad(sc)}s`;
    }

    function tick() {
        const ahora   = new Date();
        const diff    = ICHO_FECHA - ahora;
        if (diff <= 0) {
            // Event has started / passed
            if (!finishedRendered) renderFinishedBlock();
            updateClosingTimer();
            return;
        }
        const dias    = Math.floor(diff / 86400000);
        const horas   = Math.floor((diff % 86400000) / 3600000);
        const minutos = Math.floor((diff % 3600000)  / 60000);
        const segs    = Math.floor((diff % 60000)    / 1000);

        const d = document.getElementById('cd-days');
        const h = document.getElementById('cd-hours');
        const m = document.getElementById('cd-mins');
        const s = document.getElementById('cd-secs');
        if (d) d.textContent = pad(dias);
        if (h) h.textContent = pad(horas);
        if (m) m.textContent = pad(minutos);
        if (s) s.textContent = pad(segs);
    }

    tick();
    setInterval(tick, 1000);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
    } else {
        run();
    }
})();
