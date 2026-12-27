/* ══════════════════════════════════════════════════════════════
   EQUIPOS — los equipos cubanos de TODAS las olimpiadas de un año
   Sitial de Talentos Cubanos

   Módulo compartido por index.html (Olimpiada Cubana → Equipos) y por
   equipo.html (vista de un año). Expone window.SitialEquipos:

     años()               [2026, 2025, …] con algún equipo
     grupos(año)          una entrada por olimpiada: IChO, IMChO, OIAQ,
                          OCACQ y cada una de "Otras" (con su nombre)
     resumen(año)         participantes y medallas del año
     titulo(g, lang)      "51 Olimpiada Internacional de Química (IChO)"
     htmlGrupo(g, opts)   bloque minimalista con el equipo (HTML)
     exportar(año, tipo)  'xlsx' | 'csv' | 'print' | 'word'
     hrefAño(año) · hrefEquipo(g) · compartir(año, btn)
     recordarOrigen() · origen() · limpiarOrigen()   (botón "Volver")

   Los datos se leen de lo que ya cargó la página (todasLasOlimpiadas,
   datosOtras, window.todasLosProfesores), sin pedir nada nuevo.

   Word (.docx) y PDF (imprimir) replican el formato del "Anexo" oficial:
   Times New Roman, título centrado en negrita, cada olimpiada en negrita
   y subrayada y debajo los nombres con su medalla a la derecha.
   El .docx se genera aquí mismo (zip sin compresión): sin librerías y
   sin conexión.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    // ── Constantes ─────────────────────────────────────────────
    var ORDEN = ['icho', 'imcho', 'oiaq', 'ocacq'];
    var INFO = {
        icho:  { corto: 'IChO',  es: 'Olimpiada Internacional de Química',                 en: 'International Chemistry Olympiad',               ruta: 'IChO' },
        imcho: { corto: 'IMChO', es: 'Olimpiada Internacional Mendeléiev de Química',       en: 'Mendeleev International Chemistry Olympiad',     ruta: 'IMChO' },
        oiaq:  { corto: 'OIAQ',  es: 'Olimpiada Iberoamericana de Química',                 en: 'Ibero-American Chemistry Olympiad',              ruta: 'OIAQ' },
        ocacq: { corto: 'OCACQ', es: 'Olimpiada Centroamericana y del Caribe de Química',   en: 'Central American and Caribbean Chemistry Olympiad', ruta: 'OCACQ' },
        otras: { corto: 'Otras', es: 'Otras olimpiadas de química',                         en: 'Other chemistry olympiads',                      ruta: 'Otros' }
    };
    var PROV = { AR: 'Artemisa', CA: 'Ciego de Ávila', CM: 'Camagüey', CF: 'Cienfuegos', GR: 'Granma', GU: 'Guantánamo',
                 LH: 'La Habana', HO: 'Holguín', LT: 'Las Tunas', MT: 'Matanzas', MA: 'Mayabeque', PR: 'Pinar del Río',
                 SC: 'Santiago de Cuba', SS: 'Sancti Spíritus', VC: 'Villa Clara', IJ: 'Isla de la Juventud' };
    var MED_ORDEN = { oro: 1, plata: 2, bronce: 3, mencion: 4, participante: 5 };
    var MED_ES = { oro: 'Medalla de Oro', plata: 'Medalla de Plata', bronce: 'Medalla de Bronce', mencion: 'Mención de Honor', participante: '' };
    var MED_EN = { oro: 'Gold Medal', plata: 'Silver Medal', bronce: 'Bronze Medal', mencion: 'Honorable Mention', participante: '' };
    var MED_CORTO_ES = { oro: 'Oro', plata: 'Plata', bronce: 'Bronce', mencion: 'Mención', participante: 'Participante' };
    var MED_CORTO_EN = { oro: 'Gold', plata: 'Silver', bronce: 'Bronze', mencion: 'Mention', participante: 'Participant' };

    function idioma() {
        try { return ((typeof window._lang === 'string' && window._lang) || localStorage.getItem('lang') || 'es') === 'en' ? 'en' : 'es'; }
        catch (e) { return 'es'; }
    }
    function esc(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function slug(n) {
        return String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    function romano(n) {
        n = +n; if (!n || n < 1 || n > 3999) return n ? String(n) : '';
        var m = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], r = '';
        m.forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
        return r;
    }
    function ordinal(n) {
        var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
        return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }

    // ── Datos (los que ya cargó la página) ─────────────────────
    function data() {
        var ol = {}, otras = [];
        try { if (typeof todasLasOlimpiadas !== 'undefined') ol = todasLasOlimpiadas; } catch (e) {}
        try { if (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) otras = datosOtras; } catch (e) {}
        return { ol: ol, otras: otras, pr: window.todasLosProfesores || {} };
    }

    function añosDe(arr, set) { (arr || []).forEach(function (r) { var a = Number(r.año); if (a) set[a] = 1; }); }
    function años() {
        var d = data(), set = {};
        ORDEN.forEach(function (k) { añosDe(d.ol[k], set); añosDe(d.pr[k], set); });
        añosDe(d.otras, set); añosDe(d.pr.otras, set);
        return Object.keys(set).map(Number).sort(function (a, b) { return b - a; });
    }

    function porMedalla(a, b) {
        return ((MED_ORDEN[a.medalla] || 9) - (MED_ORDEN[b.medalla] || 9)) ||
               ((a.rank == null ? 1e9 : a.rank) - (b.rank == null ? 1e9 : b.rank)) ||
               String(a.nombre || '').localeCompare(String(b.nombre || ''));
    }
    function porNombre(a, b) { return String(a.nombre || '').localeCompare(String(b.nombre || '')); }

    function armar(key, sub, año, est, prof, otraInfo) {
        var ref = est[0] || prof[0] || {};
        var g = {
            key: key, sub: sub, año: año,
            corto: INFO[key].corto, largo: INFO[key].es,
            ed: ref.ed || 0, sede: ref.sede || '', pais: ref.pais || '',
            est: est.slice().sort(porMedalla), prof: prof.slice().sort(porNombre)
        };
        if (key === 'otras') { g.corto = sub || 'Otras'; g.largo = (otraInfo && otraInfo.Olimpiada) || INFO.otras.es; }
        return g;
    }

    // Todas las olimpiadas de un año, en orden fijo; "Otras" se separa por nombre.
    function grupos(año) {
        año = Number(año);
        var d = data(), out = [];
        ORDEN.forEach(function (k) {
            var est = (d.ol[k] || []).filter(function (r) { return Number(r.año) === año; });
            var prof = (d.pr[k] || []).filter(function (r) { return Number(r.año) === año; });
            if (est.length || prof.length) out.push(armar(k, null, año, est, prof));
        });
        var otras = d.otras.filter(function (r) { return Number(r.año) === año; });
        var profO = (d.pr.otras || []).filter(function (r) { return Number(r.año) === año; });
        var nombres = [];
        otras.concat(profO).forEach(function (r) { if (r.Olimp && nombres.indexOf(r.Olimp) < 0) nombres.push(r.Olimp); });
        nombres.forEach(function (n) {
            var est = otras.filter(function (r) { return r.Olimp === n; });
            var prof = profO.filter(function (r) { return r.Olimp === n; });
            out.push(armar('otras', n, año, est, prof, est[0] || prof[0]));
        });
        return out;
    }

    function resumen(año) {
        var gs = grupos(año), r = { olimpiadas: gs.length, participantes: 0, oro: 0, plata: 0, bronce: 0, mencion: 0 };
        gs.forEach(function (g) {
            r.participantes += g.est.length;
            g.est.forEach(function (e) { if (r[e.medalla] !== undefined) r[e.medalla]++; });
        });
        return r;
    }

    // ── Títulos ("51 Olimpiada Internacional de Química (IChO)") ──
    function titulo(g, lang) {
        var es = (lang || idioma()) !== 'en', e = g.ed || 0;
        var num = function (n, rom) { return !n ? '' : (es ? (rom ? romano(n) : String(n)) : ordinal(n)); };
        var pre = function (n, rom) { var x = num(n, rom); return x ? x + ' ' : ''; };
        switch (g.key) {
            case 'icho':  return pre(e) + (es ? INFO.icho.es : INFO.icho.en) + ' (IChO)';
            case 'imcho': return pre(e) + (es ? INFO.imcho.es : INFO.imcho.en) + ' (IMChO)';
            case 'oiaq':  return pre(e, true) + (es ? INFO.oiaq.es : INFO.oiaq.en) + ' (OIAQ)';
            case 'ocacq': return pre(e, true) + (es ? INFO.ocacq.es : INFO.ocacq.en) + ' (OCACQ)';   // una sola olimpiada, con el número de su edición
            default:      return pre(e, true) + g.largo + (g.corto && g.corto !== 'Otras' ? ' (' + g.corto + ')' : '');
        }
    }
    function tituloAnexo(año, lang) {
        return (lang || idioma()) === 'en'
            ? 'Annex. Results obtained in the international chemistry olympiads of ' + año
            : 'Anexo. Resultados obtenidos en las olimpiadas internacionales de Química de ' + año;
    }
    function rolTxt(rol, lang) {
        var es = (lang || idioma()) !== 'en';
        if (!rol || /^mentor$/i.test(rol)) return es ? 'Profesor' : 'Teacher';
        return rol;
    }

    // Líneas del documento (comunes a Word y a la impresión)
    function lineas(año, lang) {
        lang = lang || idioma();
        var es = lang !== 'en', MED = es ? MED_ES : MED_EN;
        return {
            titulo: tituloAnexo(año, lang),
            grupos: grupos(año).map(function (g) {
                var filas = [];
                g.prof.forEach(function (p) { filas.push({ nombre: p.nombre + ' (' + rolTxt(p.rol, lang) + ')', medalla: '', detalle: '' }); });
                g.est.forEach(function (e) {
                    filas.push({ nombre: e.nombre + ' (' + (es ? 'Estudiante' : 'Student') + ')', medalla: MED[e.medalla] || '', detalle: PROV[e.prov] || e.prov || '' });
                });
                return { titulo: titulo(g, lang), filas: filas };
            })
        };
    }

    // ── Excel / CSV ─────────────────────────────────────────────
    function modelo(año, lang) {
        lang = lang || idioma();
        var es = lang !== 'en', MC = es ? MED_CORTO_ES : MED_CORTO_EN, rows = [];
        grupos(año).forEach(function (g) {
            g.prof.forEach(function (p) { rows.push([g.corto, g.ed || '', g.sede, rolTxt(p.rol, lang), p.nombre, '', '', '']); });
            g.est.forEach(function (e) {
                rows.push([g.corto, g.ed || '', g.sede, es ? 'Estudiante' : 'Student', e.nombre, PROV[e.prov] || e.prov || '', MC[e.medalla] || '', e.rank == null ? '' : e.rank]);
            });
        });
        return {
            title: (es ? 'Equipos cubanos en olimpiadas internacionales ' : 'Cuban teams at international olympiads ') + año,
            filters: '',
            headers: es ? ['Olimpiada', 'Edición', 'Sede', 'Rol', 'Nombre', 'Provincia', 'Medalla', 'Rank']
                        : ['Olympiad', 'Edition', 'Venue', 'Role', 'Name', 'Province', 'Medal', 'Rank'],
            rows: rows, groups: false, source: ''
        };
    }

    // ── Word (.docx) — zip sin compresión + XML mínimo ──────────
    var _crcTabla = null;
    function crc32(buf) {
        if (!_crcTabla) {
            _crcTabla = new Uint32Array(256);
            for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; _crcTabla[n] = c >>> 0; }
        }
        var crc = 0xFFFFFFFF;
        for (var i = 0; i < buf.length; i++) crc = _crcTabla[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }
    function zip(files) {
        var enc = new TextEncoder(), partes = [], central = [], offset = 0;
        files.forEach(function (f) {
            var nombre = enc.encode(f.name), datos = enc.encode(f.text), crc = crc32(datos);
            var lh = new DataView(new ArrayBuffer(30));
            lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
            lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);              // 1980-01-01 00:00
            lh.setUint32(14, crc, true); lh.setUint32(18, datos.length, true); lh.setUint32(22, datos.length, true);
            lh.setUint16(26, nombre.length, true); lh.setUint16(28, 0, true);
            partes.push(new Uint8Array(lh.buffer), nombre, datos);
            var ch = new DataView(new ArrayBuffer(46));
            ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
            ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true);
            ch.setUint32(16, crc, true); ch.setUint32(20, datos.length, true); ch.setUint32(24, datos.length, true);
            ch.setUint16(28, nombre.length, true); ch.setUint32(42, offset, true);
            central.push(new Uint8Array(ch.buffer), nombre);
            offset += 30 + nombre.length + datos.length;
        });
        var tamCentral = central.reduce(function (n, p) { return n + p.length; }, 0);
        var fin = new DataView(new ArrayBuffer(22));
        fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, files.length, true); fin.setUint16(10, files.length, true);
        fin.setUint32(12, tamCentral, true); fin.setUint32(16, offset, true);
        return new Blob(partes.concat(central, [new Uint8Array(fin.buffer)]),
            { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    }

    function docx(año, lang) {
        lang = lang || idioma();
        var doc = lineas(año, lang), W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
        var t = function (s) { return '<w:t xml:space="preserve">' + esc(s) + '</w:t>'; };
        var body = '<w:p><w:pPr><w:keepNext/><w:spacing w:before="0" w:after="240"/><w:jc w:val="center"/></w:pPr>' +
            '<w:r><w:rPr><w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>' + t(doc.titulo) + '</w:r></w:p>';
        doc.grupos.forEach(function (g) {
            body += '<w:p><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/></w:pPr>' +
                '<w:r><w:rPr><w:b/><w:bCs/><w:u w:val="single"/></w:rPr>' + t(g.titulo) + '</w:r></w:p>';
            g.filas.forEach(function (f) {
                body += '<w:p><w:pPr><w:keepLines/><w:tabs><w:tab w:val="left" w:pos="7200"/></w:tabs><w:spacing w:before="0" w:after="120"/></w:pPr>' +
                    '<w:r>' + t(f.nombre) + '</w:r>' +
                    (f.medalla ? '<w:r><w:tab/>' + t(f.medalla) + '</w:r>' : '') +
                    (f.detalle ? '<w:r><w:br/>' + t(f.detalle) + '</w:r>' : '') + '</w:p>';
            });
        });
        var documento = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + W + '><w:body>' + body +
            '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1417" w:bottom="1417" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>';
        var estilos = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr>' +
            '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>' +
            '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="' + (lang === 'en' ? 'en-GB' : 'es-ES') + '" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>' +
            '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
            '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';
        return zip([
            { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
                '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
                '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
                '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
            { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
            { name: 'word/_rels/document.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
                '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
            { name: 'word/document.xml', text: documento },
            { name: 'word/styles.xml', text: estilos }
        ]);
    }

    // ── Imprimir / PDF con el mismo estilo ──────────────────────
    function htmlAnexo(año, lang) {
        var doc = lineas(año, lang || idioma());
        var h = '<!DOCTYPE html><html lang="' + (lang || idioma()) + '"><head><meta charset="utf-8"><title>' + esc(doc.titulo) + '</title><style>' +
            '@page{size:A4;margin:25mm}*{box-sizing:border-box}' +
            'body{font:12pt/1.15 "Times New Roman",Times,"Liberation Serif",serif;color:#000;margin:0}' +
            'h1{font-size:16pt;font-weight:700;text-align:center;margin:0 0 12pt}' +
            'h2{font-size:12pt;font-weight:700;text-decoration:underline;margin:14pt 0 6pt;break-after:avoid;page-break-after:avoid}' +
            '.e{display:grid;grid-template-columns:12.7cm 1fr;margin:0 0 6pt;break-inside:avoid;page-break-inside:avoid}' +
            '.s{grid-column:1}' +
            '</style></head><body><h1>' + esc(doc.titulo) + '</h1>';
        doc.grupos.forEach(function (g) {
            h += '<h2>' + esc(g.titulo) + '</h2>';
            g.filas.forEach(function (f) {
                h += '<div class="e"><div>' + esc(f.nombre) + '</div><div>' + esc(f.medalla) + '</div>' + (f.detalle ? '<div class="s">' + esc(f.detalle) + '</div>' : '') + '</div>';
            });
        });
        return h + '</body></html>';
    }
    function imprimirHTML(html) {
        var f = document.createElement('iframe');
        f.setAttribute('aria-hidden', 'true');
        f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
        document.body.appendChild(f);
        var d = f.contentWindow.document;
        d.open(); d.write(html); d.close();
        var hecho = false;
        function lanzar() {
            if (hecho) return; hecho = true;
            try { f.contentWindow.focus(); f.contentWindow.print(); }
            catch (e) { var w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); } }
            setTimeout(function () { f.remove(); }, 60000);
        }
        f.onload = lanzar; setTimeout(lanzar, 400);
    }

    function descargar(blob, nombre) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = nombre;
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }
    function csvLocal(m) {
        var q = function (v) { v = String(v == null ? '' : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        var lines = [m.headers].concat(m.rows).map(function (r) { return r.map(q).join(','); });
        descargar(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'sitial_equipos_' + m.title.slice(-4) + '.csv');
    }

    function exportar(año, tipo) {
        año = Number(año);
        if (!grupos(año).length) { alert(idioma() === 'en' ? 'There is no data to export yet.' : 'No hay datos para exportar todavía.'); return Promise.resolve(); }
        try {
            if (tipo === 'word')  { descargar(docx(año), 'Anexo_olimpiadas_internacionales_' + año + '.docx'); return Promise.resolve(); }
            if (tipo === 'print') { imprimirHTML(htmlAnexo(año)); return Promise.resolve(); }
            var m = modelo(año), T = window.SitialTools;
            if (tipo === 'xlsx') return T && T.exportarXLSX ? T.exportarXLSX(m) : (csvLocal(m), Promise.resolve());
            if (tipo === 'csv')  { if (T && T.exportarCSV) T.exportarCSV(m); else csvLocal(m); return Promise.resolve(); }
        } catch (e) { console.error('[equipos]', e); alert(idioma() === 'en' ? 'The file could not be generated.' : 'No se pudo generar el archivo.'); }
        return Promise.resolve();
    }

    // ── Enlaces, origen ("Volver") y compartir ─────────────────
    function hrefAño(año) { return 'equipo.html?anio=' + Number(año); }
    function hrefEquipo(g) {
        return 'equipo.html?ol=' + g.key + '&anio=' + g.año + (g.sub && g.key === 'otras' ? '&sub=' + encodeURIComponent(g.sub) : '');
    }
    function urlAño(año) {
        try { return new URL('Equipo/' + año, document.baseURI).href; } catch (e) { return location.origin + '/Equipo/' + año; }
    }
    // Guarda desde dónde se entró, para que equipo.html pueda "volver al mismo lugar".
    function recordarOrigen() {
        try { sessionStorage.setItem('eqOrigen', location.pathname + location.search + location.hash); } catch (e) {}
    }
    function origen() {
        try { var o = sessionStorage.getItem('eqOrigen'); return o && o.charAt(0) === '/' && o.charAt(1) !== '/' ? o : null; } catch (e) { return null; }
    }
    function limpiarOrigen() { try { sessionStorage.removeItem('eqOrigen'); } catch (e) {} }

    function compartir(año, btn) {
        var es = idioma() !== 'en', url = urlAño(año);
        var texto = (es ? 'Mira los equipos cubanos en las olimpiadas internacionales de ' : 'Check out the Cuban teams at the international olympiads of ') + año;
        if (navigator.share) { navigator.share({ title: texto, text: texto, url: url }).catch(function () {}); return; }
        var fin = function (ok) {
            if (!btn) return;
            var prev = btn.getAttribute('data-l') || btn.textContent;
            btn.setAttribute('data-l', prev);
            btn.textContent = ok ? (es ? '✓ Enlace copiado' : '✓ Link copied') : (es ? 'No se pudo copiar' : 'Could not copy');
            setTimeout(function () { btn.textContent = prev; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { fin(true); }, function () { fin(false); });
        else fin(false);
    }

    // ── Bloque minimalista de un equipo (mismo aspecto en las dos páginas) ──
    var _css = false;
    function inyectarCSS() {
        if (_css) return; _css = true;
        var s = document.createElement('style');
        s.textContent =
            '.eqm-ol{scroll-margin-top:84px;padding:16px 0;border-top:1px solid var(--border,#dde3f0)}.eqm-ol:first-child{border-top:0}' +
            '.eqm-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:0 0 10px}' +
            '.eqm-t{font-weight:700;font-size:17px;letter-spacing:-.01em;color:var(--navy-text,#04122b);text-decoration:none}' +
            'a.eqm-t:hover{color:var(--accent,#1a6fb5)}' +
            '.eqm-m{font-size:12.5px;color:var(--text-muted,#667)}' +
            '.eqm-c{font-size:12px;color:var(--text-muted,#667);margin-left:auto;white-space:nowrap}' +
            '.eqm-go{font-size:12.5px;font-weight:600;color:var(--accent,#1a6fb5);text-decoration:none;white-space:nowrap}.eqm-go:hover{text-decoration:underline}' +
            '.eqm-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:2px 28px}' +
            '.eqm-list li{display:flex;align-items:baseline;gap:9px;padding:5px 0;font-size:14px;border-bottom:1px dotted var(--border,#dde3f0)}' +
            '.eqm-dot{flex:0 0 9px;height:9px;border-radius:50%;background:var(--border,#cbd2e0);align-self:center}' +
            'li[data-m=oro] .eqm-dot{background:#d4a82a}li[data-m=plata] .eqm-dot{background:#9aa6b8}li[data-m=bronce] .eqm-dot{background:#c87941}li[data-m=mencion] .eqm-dot{background:#4f86d6}' +
            '.eqm-n{flex:1;min-width:0;color:var(--text,#1a1a2e);font-weight:500;text-decoration:none}a.eqm-n:hover{color:var(--accent,#1a6fb5)}' +
            '.eqm-pv{font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--text-muted,#667)}' +
            '.eqm-med{font-size:12px;color:var(--text-muted,#667);min-width:54px;text-align:right}' +
            '.eqm-profs{margin:10px 0 0;padding:8px 12px 9px;border-left:3px solid #c9a227;border-radius:0 10px 10px 0;background:rgba(201,162,39,.09);display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 18px}' +
            '.eqm-profs-t{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted,#667)}' +
            '.eqm-profs ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:4px 20px}' +
            '.eqm-profs li{font-size:13.5px;color:var(--text,#1a1a2e)}.eqm-rol{font-size:11.5px;color:var(--text-muted,#667);margin-left:6px}';
        document.head.appendChild(s);
    }

    function conSitial() {
        var d = data(), set = {};
        ORDEN.forEach(function (k) { (d.ol[k] || []).forEach(function (r) { if (r.nombre && r.medalla && r.medalla !== 'participante') set[r.nombre] = 1; }); });
        d.otras.forEach(function (r) { if (r.nombre && r.medalla && r.medalla !== 'participante') set[r.nombre] = 1; });
        return set;
    }
    // opts: { origen: true → los enlaces recuerdan la página de origen, enlaces: true → enlaces a equipo/tarjetas }
    function htmlGrupo(g, opts) {
        inyectarCSS(); opts = opts || {};
        var es = idioma() !== 'en', MC = es ? MED_CORTO_ES : MED_CORTO_EN, sit = opts.sitial || conSitial();
        var on = opts.onclick ? ' onclick="' + opts.onclick + '"' : (opts.origen ? ' onclick="SitialEquipos.recordarOrigen()"' : '');
        var cnt = { oro: 0, plata: 0, bronce: 0, mencion: 0 };
        g.est.forEach(function (e) { if (cnt[e.medalla] !== undefined) cnt[e.medalla]++; });
        var chips = [cnt.oro ? '🥇' + cnt.oro : '', cnt.plata ? '🥈' + cnt.plata : '', cnt.bronce ? '🥉' + cnt.bronce : '', cnt.mencion ? '🎖' + cnt.mencion : ''].filter(Boolean).join(' ');
        var meta = [g.ed ? (es ? 'Edición ' : 'Edition ') + g.ed : '', [g.sede, g.pais].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
        var href = esc(hrefEquipo(g));
        var li = '';
        g.est.forEach(function (e) {
            var nombre = sit[e.nombre] ? '<a class="eqm-n" href="' + esc('Historial_Medallas/cuadrito=' + encodeURIComponent(slug(e.nombre)) + '#sitial') + '">' + esc(e.nombre) + '</a>'
                                      : '<span class="eqm-n">' + esc(e.nombre) + '</span>';
            li += '<li data-m="' + esc(e.medalla) + '"><i class="eqm-dot"></i>' + nombre + (e.prov ? '<span class="eqm-pv" title="' + esc(PROV[e.prov] || '') + '">' + esc(e.prov) + '</span>' : '') +
                  '<span class="eqm-med">' + esc(MC[e.medalla] || '') + '</span></li>';
        });
        // Profesores: aparte y después de los estudiantes, para distinguirlos de un vistazo
        var profs = g.prof.map(function (p) {
            return '<li><span>' + esc(p.nombre) + '</span><span class="eqm-rol">' + esc(rolTxt(p.rol)) + '</span></li>';
        }).join('');
        if (profs) profs = '<div class="eqm-profs"><span class="eqm-profs-t">👨‍🏫 ' + (es ? 'Profesores' : 'Teachers') + '</span><ul>' + profs + '</ul></div>';
        return '<section class="eqm-ol" id="eqm-' + esc(g.key + (g.key === 'otras' ? '-' + slug(g.sub) : '')) + '"><div class="eqm-h">' +
            '<a class="eqm-t" href="' + href + '"' + on + '>' + esc(g.corto) + ' ' + g.año + '</a>' +
            (meta ? '<span class="eqm-m">' + esc(meta) + '</span>' : '') +
            (chips ? '<span class="eqm-c">' + chips + '</span>' : '') +
            '<a class="eqm-go" href="' + href + '"' + on + '>' + (es ? 'Ver equipo →' : 'View team →') + '</a></div>' +
            '<ul class="eqm-list">' + li + '</ul>' + profs + '</section>';
    }

    window.SitialEquipos = {
        años: años, grupos: grupos, resumen: resumen, titulo: titulo, tituloAnexo: tituloAnexo, lineas: lineas,
        modelo: modelo, docx: docx, htmlAnexo: htmlAnexo, exportar: exportar,
        htmlGrupo: htmlGrupo, conSitial: conSitial, inyectarCSS: inyectarCSS,
        hrefAño: hrefAño, hrefEquipo: hrefEquipo, urlAño: urlAño, compartir: compartir,
        recordarOrigen: recordarOrigen, origen: origen, limpiarOrigen: limpiarOrigen,
        INFO: INFO, PROV: PROV
    };
})();
