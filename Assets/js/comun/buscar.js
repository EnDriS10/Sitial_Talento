/* ══════════════════════════════════════════════════════════════
   buscar.js — buscador global del Sitial, dentro del menú hamburguesa
   (Ctrl/⌘ + K, «/» o la barra del Inicio abren el menú con el cursor aquí)

   Qué busca: secciones, personas (estudiantes, profesores, o ambos → su
   perfil conjunto), biografías de «Honor», equipos (olimpiada + año),
   años, ediciones del Concurso Nacional y problemas del banco.

   Cómo «piensa» (todo en el navegador, sin pedir nada por cada tecla):
     · Autocompletado tipo Google: texto fantasma dentro del campo
       (Tab o → lo acepta) y sugerencias con lo sugerido en negrita.
     · Entiende sinónimos: «ibero» → OIAQ, «caribe» → OCACQ, «mendeleev» →
       IMChO, «nacional» → Concurso Nacional, «entrenador» → profesor…
     · Tolera erratas: «mendeleiv», «gerado ojeda» → «¿Quisiste decir…?».
     · Ordena por relevancia (palabras al inicio, medallas, años recientes).
     · Si la consulta parece una pregunta (o no hay resultados) ofrece
       «Preguntar al asistente» (el chatbot con IA del Sitial).
   Expone window.SitialBuscar { abrir, cerrar, buscar, sugerir }.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var es = function () { var l = window._lang; if (typeof l !== 'string') { try { l = localStorage.getItem('lang') || (navigator.language || 'es').slice(0, 2); } catch (e) { l = 'es'; } } return l !== 'en'; };
    // Desde otras páginas las rutas parten de la raíz del sitio (la pone menu.js); en el inicio queda vacío
    var raiz = function () { return window.SITIAL_RAIZ || ''; };
    var absoluta = function (u) { return /^(https?:|\/)/.test(u) ? u : raiz() + u; };
    var norm = function (s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

    var ALIAS = {
        ibero: ['oiaq'], iberoamericana: ['oiaq'], iberoamericano: ['oiaq'], oibq: ['oiaq'],
        centroamericana: ['ocacq'], centroamericano: ['ocacq'], caribe: ['ocacq'], caribbean: ['ocacq'], central: ['ocacq'], centro: ['ocacq'],
        mendeleev: ['imcho'], mendeleiev: ['imcho'], mendeleyev: ['imcho'], rusia: ['imcho'], russia: ['imcho'],
        mundial: ['icho'], world: ['icho'], ichem: ['icho'],
        nacional: ['cnq'], national: ['cnq'], cubana: ['cnq'],
        preparatorio: ['preparatorio'], preparatorios: ['preparatorio'], preparatory: ['preparatorio'],
        ejercicio: ['problema'], ejercicios: ['problema'], exercise: ['problema'], exercises: ['problema'], problems: ['problema'],
        entrenador: ['profesor'], entrenadores: ['profesor'], mentor: ['profesor'], mentores: ['profesor'], coach: ['profesor'], teacher: ['profesor'], teachers: ['profesor'], profesora: ['profesor'],
        alumno: ['estudiante'], alumnos: ['estudiante'], student: ['estudiante'], students: ['estudiante'],
        gold: ['oro'], silver: ['plata'], bronze: ['bronce'], medal: ['medalla', 'oro', 'plata', 'bronce'], medals: ['medalla', 'oro', 'plata', 'bronce'], medalla: ['oro', 'plata', 'bronce'], medallas: ['medalla', 'oro', 'plata', 'bronce'], medallista: ['medalla'],
        noticias: ['noticia'], prensa: ['noticia'], articulo: ['noticia'], articulos: ['noticia'], reportaje: ['noticia'], reportajes: ['noticia'], news: ['noticia'], article: ['noticia']
    };
    var PREGUNTA = /^(que|quien|quienes|cuando|donde|como|cual|cuales|cuanto|cuantos|cuantas|por que|who|what|when|where|how|which|why)\b/;
    var MAX = 9, MAX_TIPO = 4;
    var ETIQ = {
        seccion: ['Sección', 'Section'], persona: ['Persona', 'Person'], profesor: ['Profesor', 'Teacher'], honor: ['Honor', 'Honor'],
        equipo: ['Equipo', 'Team'], 'año': ['Año', 'Year'], cnq: ['Nacional', 'National'], problema: ['Problema', 'Problem'], noticia: ['Noticia', 'News'], ia: ['IA', 'AI']
    };
    var PRIORIDAD = { seccion: 0, persona: 1, profesor: 1, honor: 1, equipo: 2, 'año': 2, cnq: 2, problema: 3, noticia: 3 };

    var SECCIONES = [
        { id: 'inicio',  k: 'nav.home',     ic: '🏠', es: 'Inicio', en: 'Home' },
        { id: 'eventos', k: 'nav.eventos',  ic: '🔍', es: 'Historial por Eventos', en: 'Results by event' },
        { id: 'sitial',  k: 'nav.sitial',   ic: '🏅', es: 'Historial por Medallas', en: 'Results by medal' },
        { id: 'cnq',     k: 'nav.cnq',      ic: '🧪', es: 'Olimpiada Cubana de Química', en: 'Cuban Chemistry Olympiad' },
        { id: 'cnq:ranking',      ic: '🏆', es: 'Ranking del Concurso Nacional', en: 'National Contest ranking' },
        { id: 'cnq:concurso',     ic: '📄', es: 'Concurso Nacional: exámenes y soluciones', en: 'National Contest: exams and solutions' },
        { id: 'cnq:estadisticas', ic: '📊', es: 'Estadísticas por provincia', en: 'Statistics by province' },
        { id: 'cnq:equipos',      ic: '🌐', es: 'Equipos Internacionales', en: 'International Teams' },
        { id: 'honor',   k: 'nav.honor',    ic: '🎓', es: 'Honor a quien Honor Merece', en: 'Honor Where Honor Is Due' },
        { id: 'contacto',k: 'nav.contacto', ic: '📌', es: 'Enlaces y Contacto', en: 'Links & Contact' },
        { href: 'Banco_Problemas.html', ic: '📝', es: 'Banco de Problemas', en: 'Problem Bank' },
        { href: 'noticias.html',        ic: '📰', es: 'Noticias y Entrevistas', en: 'News & Interviews' },
        { href: 'media.html',           ic: '📸', es: 'Media (fotos)', en: 'Media (photos)' },
        { id: 'prep',    ic: '📘', es: 'Problemas Preparatorios (PDF del Inicio)', en: 'Preparatory Problems (PDF on Home)', extra: 'preparatorio pdf concurso nacional' }
    ];

    var idx = null, firma = '', cnqAños = null, honorLista = [], problemas = [], noticias = [], vocab = null, sel = -1, items = [], ghost = '', ghostFull = '', el = {};

    // ── Datos auxiliares: se cargan una sola vez, al primer uso ──
    function cargarAuxiliares() {
        if (cargarAuxiliares.hecho) return cargarAuxiliares.p;
        cargarAuxiliares.hecho = true;
        var ps = [];
        try {
            ps.push(fetch(raiz() + 'Data/cnq/CNQ_files.json').then(function (r) { return r.json(); })
                .then(function (j) { cnqAños = Object.keys(j.years || {}).map(Number).sort(function (a, b) { return b - a; }); invalidar(); })
                .catch(function () { cnqAños = []; }));
            if (window.SitialPersonas) ps.push(window.SitialPersonas.cargarHonor(es() ? 'es' : 'en').then(function (l) { honorLista = l || []; invalidar(); }));
            ps.push(fetch(raiz() + 'Data/prensa/newspapers.html').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { noticias = parseNoticias(t); invalidar(); }).catch(function () {}));
            ps.push(fetch(raiz() + 'Problem_Data/problemas_data.html').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
                var m = /<script[^>]*id="problemas-data"[^>]*>([\s\S]*?)<\/script>/.exec(t);
                if (!m) return;
                try { problemas = new Function(m[1] + '\nreturn typeof datosProblemas !== "undefined" ? datosProblemas : [];')() || []; } catch (e) { problemas = []; }
                invalidar();
            }).catch(function () {}));
        } catch (e) {}
        cargarAuxiliares.p = Promise.all(ps.map(function (x) { return x.catch(function () {}); }));
        return cargarAuxiliares.p;
    }
    // Noticias de prensa (no vídeos) con su resumen y palabras clave opcionales: Data/prensa/newspapers.html
    function parseNoticias(t) {
        var out = [], re = /<tr>\s*((?:<td>[\s\S]*?<\/td>\s*)+)<\/tr>/gi, m;
        var un = function (s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim(); };
        while ((m = re.exec(t))) {
            var c = (m[1].match(/<td>[\s\S]*?<\/td>/gi) || []).map(function (x) { return un(x.replace(/^<td>|<\/td>$/gi, '')); });
            if (!/^https?:\/\//i.test(c[0] || '') || /youtube\.com|youtu\.be|facebook\.com/i.test(c[0])) continue;
            out.push({ link: c[0], titulo: c[1] || '', fecha: c[2] || '', resumen: c[4] || '', claves: c[5] || '' });
        }
        return out;
    }
    function invalidar() { idx = null; if (el.input && document.activeElement === el.input) pintar(); }

    // ── Índice ──
    function construir() {
        var S = window.SitialPersonas, E = window.SitialEquipos, out = [], palabras = {};
        var lang = es() ? 'es' : 'en';
        var T_ = function (k) { try { if (typeof T === 'function') { var r = T(k); return r === k ? '' : r; } } catch (e) {} return ''; };

        SECCIONES.forEach(function (s) {
            var txt = (s.k && T_(s.k)) || (es() ? s.es : s.en);
            out.push({ t: 'seccion', txt: txt, sub: '', ic: s.ic, n: norm(s.es + ' ' + s.en + ' ' + txt), n2: norm(s.extra || ''), id: s.id, href: s.href, peso: 0 });
        });

        if (S) S.todas().forEach(function (p) {
            var dual = S.esDoble(p), medallas = p.est.filter(function (e) { return e.medalla !== 'participante'; });
            var partes = [];
            if (p.est.length) partes.push((es() ? 'Estudiante ' : 'Student ') + S.rangos(p.est.map(function (e) { return e.año; })));
            if (p.prof.length) partes.push((es() ? 'Profesor ' : 'Teacher ') + S.rangos(p.prof.map(function (e) { return e.año; })));
            var meds = medallas.slice(0, 3).map(function (e) { return ({ oro: '🥇', plata: '🥈', bronce: '🥉', mencion: '🎖' })[e.medalla] + ' ' + e.corto + ' ' + e.año; }).join(' · ');
            var palMed = medallas.map(function (e) { return e.medalla + ' ' + ({ oro: 'gold', plata: 'silver', bronce: 'bronze', mencion: 'mention' })[e.medalla]; }).join(' ');
            var eventos = p.est.concat(p.prof).map(function (e) { return e.corto + ' ' + e.año; }).join(' ');
            out.push({
                t: p.est.length ? 'persona' : 'profesor', txt: p.nombre, sub: dual ? partes.join(' · ') : (meds || partes.join(' · ')),
                ic: dual ? '🎓' : (medallas.length ? '🏅' : (p.prof.length ? '👨‍🏫' : '👤')),
                n: norm(p.nombre), n2: norm((p.est.length ? 'estudiante medalla ' : '') + (p.prof.length ? 'profesor mentor entrenador ' : '') + (dual ? 'perfil biografia ' : '') + palMed + ' ' + (S.PROV[p.prov] || '') + ' ' + eventos),
                peso: medallas.length * 2 + (dual ? 4 : 0) + (p.prof.length ? 1 : 0), persona: p
            });
        });
        if (S) {
            var yaEnDatos = {}; S.todas().forEach(function (p) { yaEnDatos[p.clave] = 1; });
            honorLista.forEach(function (h) {
                if (yaEnDatos[S.clave(h.nombreArticulo || h.nombre)]) return;
                out.push({ t: 'honor', txt: h.nombreArticulo || h.nombre, sub: h.role || '', ic: '🎓', n: norm(h.nombreArticulo || h.nombre), n2: norm((h.role || '') + ' biografia honor ' + (h.subtituloArticulo || '')), peso: 2, honor: h });
            });
        }
        if (E) E.años().forEach(function (a) {
            out.push({ t: 'año', txt: (es() ? 'Equipos ' : 'Teams ') + a, sub: es() ? 'Todas las olimpiadas del año' : 'All olympiads of the year', ic: '🌐', n: norm('equipos teams ' + a), n2: '', href: E.hrefAño(a), año: a, peso: 0 });
            E.grupos(a).forEach(function (g) {
                out.push({ t: 'equipo', txt: g.corto + ' ' + a, sub: [g.sede, g.pais].filter(Boolean).join(' ') || E.titulo(g, lang), ic: '👥', n: norm(g.corto + ' ' + a + ' ' + g.sede), n2: norm((g.largo || '') + ' equipo delegacion'), href: E.hrefEquipo(g), año: a, peso: 0 });
            });
        });
        (cnqAños || []).forEach(function (a) {
            out.push({ t: 'cnq', txt: (es() ? 'Concurso Nacional ' : 'National Contest ') + a, sub: es() ? 'Exámenes, soluciones y resultados' : 'Exams, solutions and results', ic: '🧪', n: norm('concurso nacional cnq national contest ' + a), n2: norm('examen soluciones resultados'), año: a, peso: 0 });
        });
        noticias.forEach(function (n) {
            var host = ''; try { host = new URL(n.link).hostname.replace(/^www\./, ''); } catch (e) {}
            out.push({ t: 'noticia', txt: n.titulo, sub: [host, n.fecha].filter(Boolean).join(' · '), ic: '📰', n: norm(n.titulo + ' ' + n.claves),
                n2: norm(n.resumen + ' noticia prensa articulo reportaje ' + host), href: n.link, año: Number(String(n.fecha).slice(0, 4)) || 0, peso: 0 });
        });
        problemas.forEach(function (p) {
            out.push({
                t: 'problema', txt: (p.numero ? p.numero + ' · ' : '') + p.titulo, sub: [p.fuente, '★'.repeat(p.dificultad || 1)].filter(Boolean).join(' · '), ic: '📝',
                n: norm(p.titulo + ' ' + (p.numero || '')), n2: norm((p.fuente || '') + ' ' + (p.temaEspecifico || '') + ' ' + (p.temas || []).join(' ') + ' ' + (p.descripcion || '') + ' ' + (p.contenido || '')),
                href: 'Problem_Data/visor.html?id=' + encodeURIComponent(p.id), peso: 0
            });
        });

        out.forEach(function (it) { it.nt = norm(it.txt); it.n.split(' ').forEach(function (w) { if (w.length > 2) palabras[w] = (palabras[w] || 0) + 1 + (it.peso || 0) * 0.1; }); });
        // vocabulario con la forma original (con tildes) para completar y corregir
        vocab = { frec: palabras, orig: {} };
        out.forEach(function (it) { String(it.txt).split(/\s+/).forEach(function (w) { var k = norm(w); if (k.length > 2 && !vocab.orig[k]) vocab.orig[k] = w.replace(/[(),.;:«»“”"]/g, ''); }); });
        return out;
    }
    function indice() {
        var S = window.SitialPersonas, E = window.SitialEquipos;
        var f = (S ? S.todas().length : 0) + '|' + (E ? E.años().length : 0) + '|' + honorLista.length + '|' + problemas.length + '|' + noticias.length + '|' + (cnqAños || []).length + '|' + (es() ? 'es' : 'en');
        if (!idx || f !== firma) { idx = construir(); firma = f; }
        return idx;
    }

    // ── Búsqueda: cada palabra escrita debe ser el comienzo de alguna palabra ──
    var pos = function (h, a) { return (' ' + h).indexOf(' ' + a); };
    function puntuar(it, toks) {
        var total = 0;
        for (var i = 0; i < toks.length; i++) {
            var alts = [toks[i]].concat(ALIAS[toks[i]] || []), mejor = 0;
            if (toks[i].length > 4 && /s$/.test(toks[i])) alts.push(toks[i].replace(/(es|s)$/, ''));          // plural → singular
            for (var j = 0; j < alts.length; j++) {
                var p = pos(it.n, alts[j]);
                if (p === 0) mejor = Math.max(mejor, 5); else if (p > 0) mejor = Math.max(mejor, 4);
                else if (it.n2 && pos(it.n2, alts[j]) >= 0) mejor = Math.max(mejor, 1.5);
            }
            if (!mejor) return 0;
            total += mejor;
        }
        if (it.nt.indexOf(toks.join(' ')) === 0) total += 3;           // lo escrito es el comienzo del título
        return total + (it.peso || 0) * 0.15 + (it.año ? (it.año - 1980) / 400 : 0);
    }
    function ejecutar(toks) {
        var res = [];
        indice().forEach(function (it) { var p = puntuar(it, toks); if (p > 0) res.push({ it: it, p: p }); });
        res.sort(function (a, b) { return b.p - a.p || (PRIORIDAD[a.it.t] - PRIORIDAD[b.it.t]) || a.it.txt.localeCompare(b.it.txt); });
        var cuenta = {}, out = [];
        res.forEach(function (x) { if (out.length >= MAX) return; cuenta[x.it.t] = (cuenta[x.it.t] || 0) + 1; if (cuenta[x.it.t] <= MAX_TIPO) out.push(x.it); });
        return out;
    }

    // Distancia de edición (Damerau–Levenshtein) acotada
    function dist(a, b, max) {
        if (Math.abs(a.length - b.length) > max) return max + 1;
        var d = [], i, j;
        for (i = 0; i <= a.length; i++) d[i] = [i];
        for (j = 1; j <= b.length; j++) d[0][j] = j;
        for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
            var c = a[i - 1] === b[j - 1] ? 0 : 1;
            d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
        return d[a.length][b.length];
    }
    function corregir(toks) {
        var palabras = Object.keys(vocab.frec), cambiado = false;
        var nuevo = toks.map(function (t) {
            if (t.length < 4 || /^\d+$/.test(t) || ALIAS[t] || vocab.frec[t]) return t;
            if (palabras.some(function (w) { return w.indexOf(t) === 0; })) return t;      // aún está escribiendo
            var lim = t.length <= 5 ? 1 : 2, mejor = null, mf = -1;
            palabras.forEach(function (w) { if (dist(t, w, lim) <= lim && vocab.frec[w] > mf) { mejor = w; mf = vocab.frec[w]; } });
            if (mejor) { cambiado = true; return mejor; }
            return t;
        });
        return cambiado ? nuevo : null;
    }

    // Autocompletado: lo que falta para completar lo escrito (texto fantasma)
    var ultimoCompleto = '';
    function fantasma(q, toks, res) {
        ultimoCompleto = '';
        if (!q.trim() || !vocab) return '';
        var raw = q.replace(/^\s+/, ''), n = norm(raw);
        for (var i = 0; i < res.length; i++) {                                         // 1) completar la frase entera
            var tx = res[i].txt;
            if (res[i].t !== 'ia' && tx.length > raw.length && norm(tx.slice(0, raw.length)) === n) { ultimoCompleto = tx; return tx.slice(raw.length); }
        }
        var ult = toks[toks.length - 1], rawUlt = raw.split(/\s+/).pop();             // 2) completar la última palabra
        if (!ult || ult.length < 2) return '';
        var mejor = null, mf = -1;
        Object.keys(vocab.frec).forEach(function (w) { if (w.length > ult.length && w.indexOf(ult) === 0 && vocab.frec[w] > mf) { mejor = w; mf = vocab.frec[w]; } });
        if (!mejor) return '';
        var o = vocab.orig[mejor] || mejor;
        return norm(o.slice(0, rawUlt.length)) === ult ? o.slice(rawUlt.length) : '';
    }

    function sugerir(q) {
        indice();
        var toks = norm(q).split(' ').filter(Boolean), cor = '', lista;
        if (!toks.length) return { items: [], ghost: '', corregido: '' };
        lista = ejecutar(toks);
        if (!lista.length) { var c = corregir(toks); if (c) { cor = c.map(function (t) { return vocab.orig[t] || t; }).join(' '); lista = ejecutar(c); } }
        var consulta = q.trim(), pregunta = PREGUNTA.test(norm(q)) || /\?/.test(q);
        var ia = { t: 'ia', txt: (es() ? 'Preguntar al asistente: «' : 'Ask the assistant: “') + consulta + (es() ? '»' : '”'), sub: es() ? 'Respuesta con IA sobre el Sitial' : 'AI answer about the Sitial', ic: '💬', consulta: consulta };
        if (pregunta || !lista.length) lista.unshift(ia); else lista.push(ia);
        var g = fantasma(q, toks, lista);
        return { items: lista, ghost: g, completo: ultimoCompleto, corregido: cor };
    }
    function buscar(q) { return sugerir(q).items; }

    // ── Acciones ──
    function recordar(txt) {
        try { var r = JSON.parse(localStorage.getItem('sitial-recientes') || '[]').filter(function (x) { return x !== txt; }); r.unshift(txt); localStorage.setItem('sitial-recientes', JSON.stringify(r.slice(0, 6))); } catch (e) {}
    }
    function recientes() { try { return JSON.parse(localStorage.getItem('sitial-recientes') || '[]'); } catch (e) { return []; } }
    function irCNQ(sub, año) {
        if (typeof irSubseccionCNQ === 'function') return irSubseccionCNQ(sub, año);
        if (typeof cambiarSeccion === 'function') return cambiarSeccion('cnq');
        location.href = raiz() + 'Olimpiada_Cubana' + ({ ranking: '/Ranking', concurso: '/Concursos', estadisticas: '/Estadisticas', equipos: '/Equipos' }[sub] || '');
    }
    // Honor: dentro de la propia página se abre el artículo sin recargar (esperando a que lleguen sus datos);
    // desde otra página se navega a /Honor_Merece/<categoría>/<id>, que ahora también espera a los datos.
    function irHonor(h, salir) {
        var cat = String(h.Entrenador) !== '1' ? 'cientificos' : 'entrenadores';
        if (window._honorListo && typeof abrirArticulo === 'function' && typeof mostrarCategoriaHonor === 'function') {
            Promise.resolve(window._honorListo).then(function () {
                var abrirArt = function () { mostrarCategoriaHonor(cat); abrirArticulo(h.id); };
                if (typeof irSeccionYLuego === 'function') irSeccionYLuego('honor', abrirArt); else abrirArt();
            });
            return;
        }
        salir(window.SitialPersonas.hrefHonor(h));
    }
    function ir(it) {
        if (!it) return;
        if (it.t !== 'ia') recordar(it.txt);
        cerrar();
        var S = window.SitialPersonas, E = window.SitialEquipos;
        var salir = function (u) { try { if (E) E.recordarOrigen(); } catch (e) {} location.href = absoluta(u); };
        if (it.t === 'ia') { if (window.SitialChat && window.SitialChat.ask) window.SitialChat.ask(it.consulta); return; }
        if (it.t === 'seccion') {
            if (it.href) { location.href = absoluta(it.href); return; }
            if (it.id === 'prep') { if (typeof cambiarSeccion === 'function') cambiarSeccion('inicio'); var b = document.getElementById('prep-home'); if (b) setTimeout(function () { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150); return; }
            if (it.id.indexOf('cnq:') === 0) return irCNQ(it.id.slice(4));
            if (typeof cambiarSeccion === 'function') cambiarSeccion(it.id);
            else location.href = raiz() + ({ eventos: 'Historial_Eventos', sitial: 'Historial_Medallas', cnq: 'Olimpiada_Cubana', honor: 'Honor_Merece', contacto: 'Contacto' }[it.id] || '');
            return;
        }
        if (it.t === 'noticia') { window.open(it.href, '_blank', 'noopener'); return; }
        if (it.t === 'cnq') return irCNQ('concurso', it.año);
        if (it.t === 'honor') return irHonor(it.honor, salir);
        if (it.t === 'persona' || it.t === 'profesor') {
            var p = it.persona, h = S.honorDe(p, honorLista);
            if (S.esDoble(p)) return salir(S.hrefPersona(p));                              // estudiante + profesor: página conjunta
            if (p.est.some(function (e) { return e.medalla !== 'participante'; })) return salir(S.hrefCuadrito(p));
            if (h) return irHonor(h, salir);
            if (p.prof.length) return salir(S.hrefPersona(p));
            return salir(S.hrefEvento(p.est[p.est.length - 1]));
        }
        if (it.href) salir(it.href);
    }

    // ── Interfaz (vive dentro del menú hamburguesa de index.html) ──
    // Como Google: lo escrito en normal, lo que se sugiere en negrita.
    function resaltar(txt, q) {
        var raw = String(txt), k = q.replace(/^\s+/, '').length;
        if (norm(q) && raw.length > k && norm(raw.slice(0, k)) === norm(q)) return esc(raw.slice(0, k)) + '<b>' + esc(raw.slice(k)) + '</b>';
        var toks = norm(q).split(' ').filter(Boolean);
        if (!toks.length) return esc(raw);
        return esc(raw).replace(new RegExp('(' + toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig'), '<mark>$1</mark>');
    }
    function enlazar() {
        el = { panel: document.getElementById('menu-panel'), input: document.getElementById('mn-input'), ghost: document.getElementById('mn-ghost'), res: document.getElementById('mn-res'),
               nav: document.getElementById('mn-nav'), clear: document.getElementById('mn-clear'), rec: document.getElementById('mn-rec'), kbd: document.getElementById('mn-kbd') };
        if (!el.panel || !el.input) return false;
        el.input.addEventListener('input', function () { sel = -1; pintar(); });
        el.input.addEventListener('focus', cargarAuxiliares);
        el.input.addEventListener('keydown', teclas);
        el.clear.addEventListener('click', function () { el.input.value = ''; sel = -1; pintar(); el.input.focus(); });
        el.res.addEventListener('click', function (e) { var li = e.target.closest('.mn-it'); if (li) ir(items[+li.getAttribute('data-i')]); });
        el.res.addEventListener('mousemove', function (e) { var li = e.target.closest('.mn-it'); if (li && +li.getAttribute('data-i') !== sel) marcar(+li.getAttribute('data-i'), true); });
        if (el.kbd) el.kbd.textContent = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '') ? '⌘ K' : 'Ctrl K';
        return true;
    }
    function teclas(e) {
        var v = el.input.value;
        if (e.key === 'ArrowDown') { marcar(sel + 1); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { marcar(sel - 1); e.preventDefault(); }
        else if ((e.key === 'Tab' || e.key === 'ArrowRight') && ghost && el.input.selectionStart === v.length) { el.input.value = ghostFull || (v + ghost); sel = -1; pintar(); e.preventDefault(); }
        else if (e.key === 'Enter') { var it = items[sel >= 0 ? sel : 0]; if (it) ir(it); e.preventDefault(); }
        else if (e.key === 'Escape') { if (v) { el.input.value = ''; pintar(); e.stopPropagation(); } else cerrar(); e.preventDefault(); }
    }
    function marcar(i, sinScroll) {
        if (!items.length) return;
        sel = (i + items.length) % items.length;
        var lis = el.res.querySelectorAll('.mn-it');
        Array.prototype.forEach.call(lis, function (li, k) { li.classList.toggle('on', k === sel); li.setAttribute('aria-selected', k === sel); });
        if (lis[sel]) { el.input.setAttribute('aria-activedescendant', lis[sel].id); if (!sinScroll && lis[sel].scrollIntoView) lis[sel].scrollIntoView({ block: 'nearest' }); }
    }
    function pintar() {
        if (!el.input) return;
        var q = el.input.value, buscando = q.trim().length > 0;
        el.panel.classList.toggle('buscando', buscando);
        el.clear.hidden = !buscando; if (el.kbd) el.kbd.hidden = buscando;
        el.input.setAttribute('aria-expanded', String(buscando));
        el.res.hidden = !buscando; el.nav.hidden = buscando;
        el.input.placeholder = es() ? 'Buscar personas, equipos, años, problemas…' : 'Search people, teams, years, problems…';
        var rec = recientes();
        el.rec.hidden = buscando || !rec.length;
        el.rec.innerHTML = rec.map(function (r) { return '<button type="button" class="mn-rc" data-q="' + esc(r) + '">🕘 ' + esc(r) + '</button>'; }).join('');
        if (!buscando) { ghost = ''; el.ghost.innerHTML = ''; items = []; return; }
        var s = sugerir(q); items = s.items; ghost = s.ghost; ghostFull = s.completo;
        el.ghost.innerHTML = '<span style="visibility:hidden">' + esc(q) + '</span>' + esc(ghost);
        var html = s.corregido ? '<div class="mn-dym">' + (es() ? '¿Quisiste decir ' : 'Did you mean ') + '<button type="button" class="mn-dymb" data-q="' + esc(s.corregido) + '">' + esc(s.corregido) + '</button>?</div>' : '';
        html += items.map(function (it, i) {
            return '<div class="mn-it' + (it.t === 'ia' ? ' ia' : '') + '" role="option" id="mn-o' + i + '" data-i="' + i + '" aria-selected="false"><span class="mn-ic">' + it.ic + '</span><span class="mn-tx"><span class="mn-t">' +
                (it.t === 'ia' ? esc(it.txt) : resaltar(it.txt, q)) + '</span>' + (it.sub ? '<span class="mn-s">' + esc(it.sub) + '</span>' : '') + '</span><span class="mn-tipo">' + ETIQ[it.t][es() ? 0 : 1] + '</span></div>';
        }).join('');
        el.res.innerHTML = html;
        sel = -1; el.input.removeAttribute('aria-activedescendant');
    }
    function abrir(q) {
        if (!el.input && !enlazar()) return;
        cargarAuxiliares();
        if (typeof abrirMenu === 'function' && !el.panel.classList.contains('abierto')) abrirMenu();
        if (typeof q === 'string') el.input.value = q;
        pintar();
        try { el.input.focus({ preventScroll: true }); el.input.setSelectionRange(el.input.value.length, el.input.value.length); } catch (e) {}
    }
    function cerrar() { if (typeof cerrarMenu === 'function') cerrarMenu(); }

    // clics en «recientes» y «¿Quisiste decir…?»
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.mn-rc, .mn-dymb');
        if (b && el.input) { el.input.value = b.getAttribute('data-q'); pintar(); el.input.focus(); }
    });
    document.addEventListener('keydown', function (e) {
        var tag = (e.target && e.target.tagName) || '';
        var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
        if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); abrir(); }
        else if (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); abrir(); }
    });
    // Viene de otra página (menú de Media, Noticias…): ?buscar=texto
    function desdeURL() {
        try {
            var q = new URLSearchParams(location.search).get('buscar');
            if (q !== null) { var u = new URL(location.href); u.searchParams.delete('buscar'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); setTimeout(function () { abrir(q); }, 400); }
        } catch (e) {}
    }
    function iniciar() { enlazar(); desdeURL(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();

    window.SitialBuscar = { abrir: abrir, cerrar: cerrar, buscar: buscar, sugerir: sugerir, listo: cargarAuxiliares };
})();
