/* ══════════════════════════════════════════════════════════════
   personas.js — una persona, todas sus facetas

   Une, por nombre, lo que el Sitial sabe de cada persona:
     · como ESTUDIANTE (olimpiadas, medallas, provincia)  → su «cuadrito»
     · como PROFESOR (olimpiadas en las que acompañó al equipo)
     · su BIOGRAFÍA, si existe en «Honor a quien Honor Merece»
   Cuando alguien fue estudiante y ahora es profesor (o tiene biografía),
   tiene una página conjunta: /Persona/<slug>  (persona.html).

   Lo usan persona.html y el buscador. Lee los datos que la página ya
   cargó (todasLasOlimpiadas, datosOtras, window.todasLosProfesores,
   fotosPorNombre…), sin pedir nada nuevo salvo el JSON de Honor.
   Expone window.SitialPersonas.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var ORDEN = ['icho', 'imcho', 'oiaq', 'ocacq'];
    var CORTO = { icho: 'IChO', imcho: 'IMChO', oiaq: 'OIAQ', ocacq: 'OCACQ' };
    var PROV = { AR: 'Artemisa', CA: 'Ciego de Ávila', CM: 'Camagüey', CF: 'Cienfuegos', GR: 'Granma', GU: 'Guantánamo',
                 LH: 'La Habana', HO: 'Holguín', LT: 'Las Tunas', MT: 'Matanzas', MA: 'Mayabeque', PR: 'Pinar del Río',
                 SC: 'Santiago de Cuba', SS: 'Sancti Spíritus', VC: 'Villa Clara', IJ: 'Isla de la Juventud' };
    var MED_ORDEN = { oro: 1, plata: 2, bronce: 3, mencion: 4, participante: 5 };
    var MED = {
        es: { oro: 'medalla de oro', plata: 'medalla de plata', bronce: 'medalla de bronce', mencion: 'mención honorífica', participante: 'participante' },
        en: { oro: 'gold medal', plata: 'silver medal', bronce: 'bronze medal', mencion: 'honourable mention', participante: 'participant' }
    };
    var HONORIFICOS = { msc: 1, dr: 1, dra: 1, drc: 1, lic: 1, licda: 1, ing: 1, prof: 1, profa: 1 };

    function norm(s) {
        return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    }
    // Clave de comparación: sin tildes, sin títulos (MSc., Dr.…), en minúsculas
    function clave(nombre) {
        var t = norm(nombre).split(' ');
        while (t.length > 1 && HONORIFICOS[t[0]]) t.shift();
        return t.join(' ');
    }
    function slug(nombre) { return clave(nombre).replace(/ /g, '-'); }

    function idioma() { try { return ((typeof window._lang === 'string' && window._lang) || localStorage.getItem('lang') || 'es') === 'en' ? 'en' : 'es'; } catch (e) { return 'es'; } }

    function datos() {
        var ol = {}, otras = [], fE = {};
        try { if (typeof todasLasOlimpiadas !== 'undefined') ol = todasLasOlimpiadas; } catch (e) {}
        try { if (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) otras = datosOtras; } catch (e) {}
        try { if (typeof fotosPorNombre !== 'undefined') fE = fotosPorNombre; } catch (e) {}
        return { ol: ol, otras: otras, pr: window.todasLosProfesores || {}, fE: fE, fP: window.fotosPorNombreProfesor || {} };
    }

    // ── Índice de personas (se reconstruye si cambian los datos) ──
    var _idx = null, _firma = '';
    function indice() {
        var d = datos(), firma = Object.keys(d.ol).map(function (k) { return (d.ol[k] || []).length; }).join(',') + '|' + d.otras.length + '|' +
            Object.keys(d.pr).map(function (k) { return (d.pr[k] || []).length; }).join(',');
        if (_idx && firma === _firma) return _idx;
        var mapa = {}, lista = [];
        var obtener = function (nombre) {
            var c = clave(nombre); if (!c) return null;
            var p = mapa[c];
            if (!p) { p = mapa[c] = { clave: c, slug: c.replace(/ /g, '-'), nombre: String(nombre).replace(/^\s*(msc|dr|dra|lic|ing|prof)\.?\s+/i, '').trim(), est: [], prof: [] }; lista.push(p); }
            else if (String(nombre).length > p.nombre.length && !/^(msc|dr|dra|lic|ing|prof)\b/i.test(nombre)) p.nombre = String(nombre).trim();
            return p;
        };
        var cortoDe = function (k, r) { return k === 'otras' ? (r.Olimp || 'Otras') : CORTO[k]; };
        ORDEN.concat(['otras']).forEach(function (k) {
            var filas = k === 'otras' ? d.otras : (d.ol[k] || []);
            filas.forEach(function (r) {
                var p = obtener(r.nombre); if (!p) return;
                p.est.push({ k: k, corto: cortoDe(k, r), año: Number(r.año), ed: r.ed || 0, sede: r.sede || '', pais: r.pais || '', medalla: r.medalla || 'participante', prov: r.prov || '', rank: r.rank == null ? null : r.rank, sub: r.Olimp || '' });
            });
            (d.pr[k] || []).forEach(function (r) {
                var p = obtener(r.nombre); if (!p) return;
                p.prof.push({ k: k, corto: cortoDe(k, r), año: Number(r.año), ed: r.ed || 0, sede: r.sede || '', pais: r.pais || '', rol: r.rol || 'Mentor', sub: r.Olimp || '' });
            });
        });
        lista.forEach(function (p) {
            p.est.sort(function (a, b) { return a.año - b.año; });
            p.prof.sort(function (a, b) { return a.año - b.año; });
            p.prov = (p.est.filter(function (e) { return e.prov; }).slice(-1)[0] || {}).prov || '';
            p.foto = d.fE[p.nombre] || d.fP[p.nombre] || '';
        });
        _idx = { lista: lista, mapa: mapa }; _firma = firma;
        return _idx;
    }
    function todas() { return indice().lista; }
    function perfil(x) {
        var m = indice().mapa, c = clave(String(x || '').replace(/-/g, ' '));
        return m[c] || null;
    }
    // ¿Es estudiante y profesor a la vez? (la razón de la página conjunta)
    function esDoble(p) { return !!(p && p.est.length && p.prof.length); }
    function dobles() { return todas().filter(esDoble); }

    // ── Honor a quien Honor Merece (biografías) ──
    var _honor = {};
    function cargarHonor(lang) {
        lang = lang || idioma();
        if (_honor[lang]) return _honor[lang];
        _honor[lang] = fetch((window.SITIAL_RAIZ || '') + 'Data/honor/honor_merece_' + (lang === 'en' ? 'EN' : 'ES') + '.html')
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
            .then(function (t) { var m = /<script[^>]*id="honor-data"[^>]*>([\s\S]*?)<\/script>/.exec(t); return m ? JSON.parse(m[1]) : []; })
            .catch(function () { delete _honor[lang]; return []; });
        return _honor[lang];
    }
    function honorDe(p, lista) {
        if (!p) return null;
        var found = null;
        (lista || []).forEach(function (h) { if (!found && (clave(h.nombreArticulo) === p.clave || clave(h.nombre) === p.clave)) found = h; });
        return found;
    }
    function hrefHonor(h) {
        return 'Honor_Merece/' + (String(h.Entrenador) !== '1' ? 'Proceres' : 'Entrenadores') + '/' + encodeURIComponent(h.id);
    }

    // ── Enlaces ──
    function hrefPersona(p) { return 'persona.html?n=' + encodeURIComponent(p.slug); }
    function hrefCuadrito(p) { return 'Historial_Medallas/cuadrito=' + encodeURIComponent(p.slug) + '#sitial'; }
    function hrefEvento(e) { return 'equipo.html?ol=' + e.k + '&anio=' + e.año + (e.k === 'otras' && e.sub ? '&sub=' + encodeURIComponent(e.sub) : ''); }

    // ── Reseña automática (cuando no hay biografía escrita) ──
    function rangos(años) {
        var a = Array.from(new Set(años)).sort(function (x, y) { return x - y; }), out = [], i = 0;
        while (i < a.length) { var j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j > i ? a[i] + '–' + a[j] : String(a[i])); i = j + 1; }
        return out.join(', ');
    }
    function unir(l, es) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (es ? ' y ' : ' and ') + l[l.length - 1]; }
    function textoAuto(p, lang) {
        lang = lang || idioma();
        var es = lang !== 'en', M = MED[lang], partes = [];
        if (p.est.length) {
            var porOl = {};
            p.est.forEach(function (e) { (porOl[e.corto] = porOl[e.corto] || []).push(e); });
            var ev = Object.keys(porOl).map(function (c) {
                return c + ' ' + porOl[c].map(function (e) { return e.año + (e.medalla && e.medalla !== 'participante' ? ' (' + M[e.medalla] + ')' : ''); }).join(', ');
            });
            partes.push((es ? p.nombre + ' representó a Cuba como estudiante en ' : p.nombre + ' represented Cuba as a student at ') + unir(ev, es) + '.');
            if (p.prov) partes.push((es ? 'Procede de ' : 'Comes from ') + PROV[p.prov] + '.');
        }
        if (p.prof.length) {
            var po = {};
            p.prof.forEach(function (e) { (po[e.corto] = po[e.corto] || []).push(e.año); });
            var pl = Object.keys(po).map(function (c) { return c + ' ' + rangos(po[c]); });
            partes.push((es ? (p.est.length ? 'Después ' : p.nombre + ' ') + 'ha acompañado a la delegación cubana como profesor en ' : (p.est.length ? 'Since then, they have accompanied' : p.nombre + ' has accompanied') + ' the Cuban delegation as a teacher at ') + unir(pl, es) + '.');
        }
        return partes.join(' ');
    }
    function resumenCorto(p, lang) {
        var es = (lang || idioma()) !== 'en', r = [];
        if (p.est.length) r.push(es ? 'Estudiante' : 'Student');
        if (p.prof.length) r.push(es ? 'Profesor' : 'Teacher');
        return r.join(' · ');
    }

    window.SitialPersonas = {
        norm: norm, clave: clave, slug: slug, todas: todas, perfil: perfil, esDoble: esDoble, dobles: dobles,
        cargarHonor: cargarHonor, honorDe: honorDe, hrefHonor: hrefHonor,
        hrefPersona: hrefPersona, hrefCuadrito: hrefCuadrito, hrefEvento: hrefEvento,
        textoAuto: textoAuto, resumenCorto: resumenCorto, rangos: rangos, PROV: PROV, MED: MED, MED_ORDEN: MED_ORDEN
    };
})();
