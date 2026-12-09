/* ══════════════════════════════════════════════════════════════
   buscar.js — buscador global del Sitial (Ctrl/⌘ + K, o "/")

   Busca a la vez en: secciones, competidores (con medalla → su tarjeta del
   Sitial), equipos (olimpiada + año), años con todos sus equipos y ediciones
   del Concurso Nacional. Sin pedir nada nuevo: usa los datos que ya cargó
   index.html (y Data/CNQ_files.json, 9 KB, la primera vez que se abre).
   Se usa en index.html. Expone window.SitialBuscar { abrir, cerrar, buscar }.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var es = function () { return (window._lang || 'es') !== 'en'; };
    var norm = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };
    var slug = function (n) { return norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); };
    var MAX_GRUPO = 6;
    var idx = null, cnqAños = null, sel = 0, items = [], el = {};

    var SECCIONES = [
        { id: 'inicio',  k: 'nav.home',     ic: '🏠', es: 'Inicio', en: 'Home' },
        { id: 'eventos', k: 'nav.eventos',  ic: '🔍', es: 'Historial por Eventos', en: 'Results by event' },
        { id: 'sitial',  k: 'nav.sitial',   ic: '🏅', es: 'Historial por Medallas', en: 'Results by medal' },
        { id: 'cnq',     k: 'nav.cnq',      ic: '🧪', es: 'Olimpiada Cubana de Química', en: 'Cuban Chemistry Olympiad' },
        { id: 'honor',   k: 'nav.honor',    ic: '🎓', es: 'Honor a quien Honor Merece', en: 'Honor Where Honor Is Due' },
        { id: 'contacto',k: 'nav.contacto', ic: '📌', es: 'Enlaces y Contacto', en: 'Links & Contact' },
        { href: 'Banco_Problemas.html', ic: '📝', es: 'Banco de Problemas', en: 'Problem Bank' },
        { href: 'noticias.html',        ic: '📰', es: 'Noticias y Entrevistas', en: 'News & Interviews' },
        { href: 'media.html',           ic: '📸', es: 'Media (fotos)', en: 'Media (photos)' }
    ];

    // ── Índice (se construye una vez, al abrir) ──
    function construir() {
        var E = window.SitialEquipos, filas = [], nombres = {}, equipos = [];
        var ol = {}, otras = [];
        try { ol = todasLasOlimpiadas; } catch (e) {}
        try { otras = datosOtras || []; } catch (e) {}
        var corto = function (k, r) { return k === 'otras' ? (r.Olimp || 'Otras') : (E && E.INFO[k] ? E.INFO[k].corto : k.toUpperCase()); };
        var MEDAL_ORDEN = { oro: 1, plata: 2, bronce: 3, mencion: 4, participante: 5 };
        var todas = [];
        Object.keys(ol).forEach(function (k) { (ol[k] || []).forEach(function (r) { todas.push([k, r]); }); });
        otras.forEach(function (r) { todas.push(['otras', r]); });

        todas.forEach(function (p) {
            var k = p[0], r = p[1], n = r.nombre;
            if (!n) return;
            var o = nombres[n] || (nombres[n] = { nombre: n, medallas: 0, mejor: 9, eventos: [] });
            if (r.medalla && r.medalla !== 'participante') o.medallas++;
            o.mejor = Math.min(o.mejor, MEDAL_ORDEN[r.medalla] || 9);
            o.eventos.push({ k: k, año: r.año, sub: r.Olimp, corto: corto(k, r) });
        });
        Object.keys(nombres).forEach(function (n) {
            var o = nombres[n], ult = o.eventos.slice().sort(function (a, b) { return b.año - a.año; })[0];
            var detalle = o.eventos.map(function (e) { return e.corto + ' ' + e.año; }).slice(0, 4).join(' · ');
            filas.push({ t: 'persona', txt: n, sub: detalle, ic: o.medallas ? '🏅' : '👤', n: norm(n), ref: o, ult: ult });
        });

        if (E) {
            E.años().forEach(function (a) {
                filas.push({ t: 'año', txt: (es() ? 'Equipos ' : 'Teams ') + a, sub: es() ? 'Todas las olimpiadas del año' : 'All olympiads of the year', ic: '🌐', n: norm('equipos teams ' + a + ' ' + a), href: E.hrefAño(a), año: a });
                E.grupos(a).forEach(function (g) {
                    equipos.push({ t: 'equipo', txt: g.corto + ' ' + a, sub: [g.sede, g.pais].filter(Boolean).join(' ') || E.titulo(g, es() ? 'es' : 'en'), ic: '👥',
                        n: norm(g.corto + ' ' + a + ' ' + g.sede + ' ' + (g.largo || '')), href: E.hrefEquipo(g), año: a });
                });
            });
        }
        return filas.concat(equipos);
    }
    function indice() { if (!idx) idx = construir(); return idx; }

    function cnqEdiciones() {
        return (cnqAños || []).map(function (a) {
            return { t: 'cnq', txt: (es() ? 'Concurso Nacional ' : 'National Contest ') + a, sub: es() ? 'Exámenes, soluciones y resultados' : 'Exams, solutions and results', ic: '🧪', n: norm('concurso nacional cnq national contest ' + a), año: a };
        });
    }
    function seccionesIdx() {
        return SECCIONES.map(function (s) {
            var tr = ''; try { if (s.k && typeof T === 'function') { tr = T(s.k); if (tr === s.k) tr = ''; } } catch (e) {}
            var txt = tr || (es() ? s.es : s.en);
            return { t: 'seccion', txt: txt, sub: '', ic: s.ic, n: norm(s.es + ' ' + s.en + ' ' + txt), id: s.id, href: s.href };
        });
    }

    // ── Búsqueda: todas las palabras deben aparecer; mejor puntúa lo que empieza por ellas ──
    function buscar(q) {
        var toks = norm(q).split(/\s+/).filter(Boolean);
        if (!toks.length) return seccionesIdx().slice(0, 9);
        var todos = seccionesIdx().concat(indice(), cnqEdiciones()), out = {};
        todos.forEach(function (it) {
            var puntos = 0;
            for (var i = 0; i < toks.length; i++) {
                // la palabra buscada debe ser el comienzo de alguna palabra ("nacional" no casa con "internacional")
                var p = (' ' + it.n).indexOf(' ' + toks[i]);
                if (p < 0) return;
                puntos += p === 0 ? 4 : 3;
            }
            if (it.t === 'persona' && it.ref.medallas) puntos += 0.5;
            (out[it.t] = out[it.t] || []).push({ it: it, puntos: puntos });
        });
        var res = [];
        ['seccion', 'persona', 'equipo', 'año', 'cnq'].forEach(function (t) {
            (out[t] || []).sort(function (a, b) { return b.puntos - a.puntos || (b.it.año || 0) - (a.it.año || 0) || a.it.txt.localeCompare(b.it.txt); })
                .slice(0, MAX_GRUPO).forEach(function (x) { res.push(x.it); });
        });
        return res;
    }

    // ── Acciones ──
    function ir(it) {
        cerrar();
        if (it.t === 'seccion') { if (it.href) location.href = it.href; else if (typeof cambiarSeccion === 'function') cambiarSeccion(it.id); return; }
        if (it.t === 'persona') {
            var tieneSitial = it.ref.medallas > 0;
            if (tieneSitial) { location.href = 'Historial_Medallas/cuadrito=' + encodeURIComponent(slug(it.txt)) + '#sitial'; return; }
            var u = it.ult;
            location.href = 'equipo.html?ol=' + u.k + '&anio=' + u.año + (u.k === 'otras' && u.sub ? '&sub=' + encodeURIComponent(u.sub) : ''); return;
        }
        if (it.t === 'cnq') {
            if (typeof cambiarSeccion === 'function') cambiarSeccion('cnq');
            Promise.resolve(typeof mostrarSubseccionCNQ === 'function' ? mostrarSubseccionCNQ('concurso') : 0).then(function () {
                setTimeout(function () { if (typeof _cnqIrAlAño === 'function') _cnqIrAlAño(it.año); }, 250);
            });
            return;
        }
        if (it.href) { try { window.SitialEquipos && window.SitialEquipos.recordarOrigen(); } catch (e) {} location.href = it.href; }
    }

    // ── Interfaz ──
    function crearUI() {
        if (el.caja) return;
        var st = document.createElement('style');
        st.textContent =
            '.sb-fondo{position:fixed;inset:0;z-index:99990;display:none;align-items:flex-start;justify-content:center;padding:12vh 14px 0;background:rgba(4,18,43,.55);backdrop-filter:blur(3px)}' +
            '.sb-fondo.on{display:flex}' +
            '.sb-caja{width:100%;max-width:560px;max-height:70vh;display:flex;flex-direction:column;overflow:hidden;background:var(--card-bg,#fff);color:var(--text,#1a1a2e);border:1px solid var(--border,#dde3f0);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.35);font-family:var(--font-primary,"DM Sans",system-ui,sans-serif)}' +
            '.sb-in{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border,#dde3f0)}' +
            '.sb-in input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:inherit;font:500 16px var(--font-primary,"DM Sans",system-ui,sans-serif)}' +
            '.sb-kbd{font:600 11px var(--font-primary,sans-serif);color:var(--text-muted,#667);border:1px solid var(--border,#dde3f0);border-radius:6px;padding:2px 6px}' +
            '.sb-lista{overflow-y:auto;padding:6px;margin:0;list-style:none}' +
            '.sb-it{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:10px;cursor:pointer}' +
            '.sb-it.on,.sb-it:hover{background:var(--bg,#f1f4fb)}' +
            '.sb-ic{flex:0 0 22px;text-align:center}.sb-tx{flex:1;min-width:0}' +
            '.sb-t{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            '.sb-s{font-size:12px;color:var(--text-muted,#667);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
            '.sb-tipo{font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--text-muted,#667)}' +
            '.sb-vacio{padding:22px;text-align:center;color:var(--text-muted,#667);font-size:14px}';
        document.head.appendChild(st);
        var f = document.createElement('div');
        f.className = 'sb-fondo'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true');
        f.innerHTML = '<div class="sb-caja"><div class="sb-in"><span aria-hidden="true">🔎</span><input type="text" autocomplete="off" spellcheck="false" aria-label="Buscar" aria-controls="sb-lista">' +
            '<span class="sb-kbd">Esc</span></div><ul class="sb-lista" id="sb-lista" role="listbox"></ul></div>';
        document.body.appendChild(f);
        el = { caja: f, input: f.querySelector('input'), lista: f.querySelector('ul') };
        f.addEventListener('mousedown', function (e) { if (e.target === f) cerrar(); });
        el.input.addEventListener('input', pintar);
        el.input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { mover(1); e.preventDefault(); }
            else if (e.key === 'ArrowUp') { mover(-1); e.preventDefault(); }
            else if (e.key === 'Enter') { if (items[sel]) ir(items[sel]); e.preventDefault(); }
            else if (e.key === 'Escape') { cerrar(); e.preventDefault(); }
        });
        el.lista.addEventListener('click', function (e) { var li = e.target.closest('.sb-it'); if (li) ir(items[+li.getAttribute('data-i')]); });
    }
    var ETIQ = { seccion: ['Sección', 'Section'], persona: ['Persona', 'Person'], equipo: ['Equipo', 'Team'], 'año': ['Año', 'Year'], cnq: ['Nacional', 'National'] };
    function pintar() {
        items = buscar(el.input.value); sel = 0;
        el.input.placeholder = es() ? 'Buscar personas, equipos, años, secciones…' : 'Search people, teams, years, sections…';
        if (!items.length) { el.lista.innerHTML = '<li class="sb-vacio">' + (es() ? 'Sin resultados' : 'No results') + '</li>'; return; }
        var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
        el.lista.innerHTML = items.map(function (it, i) {
            return '<li class="sb-it' + (i === 0 ? ' on' : '') + '" role="option" data-i="' + i + '"><span class="sb-ic">' + it.ic + '</span><span class="sb-tx"><div class="sb-t">' + esc(it.txt) +
                '</div>' + (it.sub ? '<div class="sb-s">' + esc(it.sub) + '</div>' : '') + '</span><span class="sb-tipo">' + ETIQ[it.t][es() ? 0 : 1] + '</span></li>';
        }).join('');
    }
    function mover(d) {
        if (!items.length) return;
        sel = (sel + d + items.length) % items.length;
        var lis = el.lista.querySelectorAll('.sb-it');
        Array.prototype.forEach.call(lis, function (li, i) { li.classList.toggle('on', i === sel); });
        if (lis[sel] && lis[sel].scrollIntoView) lis[sel].scrollIntoView({ block: 'nearest' });
    }
    function abrir() {
        crearUI(); idx = null;       // reconstruye: los datos pueden haberse cargado después
        if (!cnqAños) {
            cnqAños = [];
            fetch('Data/CNQ_files.json').then(function (r) { return r.json(); })
                .then(function (j) { cnqAños = Object.keys(j.years || {}).map(Number).sort(function (a, b) { return b - a; }); if (el.caja.classList.contains('on')) pintar(); })
                .catch(function () { cnqAños = []; });
        }
        el.caja.classList.add('on'); el.input.value = ''; pintar(); el.input.focus();
    }
    function cerrar() { if (el.caja) el.caja.classList.remove('on'); }

    document.addEventListener('keydown', function (e) {
        var tag = (e.target && e.target.tagName) || '';
        var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
        if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); el.caja && el.caja.classList.contains('on') ? cerrar() : abrir(); }
        else if (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey) { e.preventDefault(); abrir(); }
    });

    window.SitialBuscar = { abrir: abrir, cerrar: cerrar, buscar: buscar };
})();
