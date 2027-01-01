/* ══════════════════════════════════════════════════════════════
   CORTES DE MEDALLA del Concurso Nacional y «¿Qué medalla sacarías?»
   El corte es la nota más baja que obtuvo cada medalla ese año y grado.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var estado = { grado: 'décimo', nota: '', abierto: false };

    // [{año, oro, plata, bronce, psn}] de un grado, del año más reciente al más antiguo
    function tabla(datos, grado) {
        var porAño = {};
        datos.forEach(function (r) {
            if (r.grado !== grado || typeof r.pts !== 'number' || isNaN(r.pts)) return;
            var f = porAño[r.año] || (porAño[r.año] = { año: r.año, oro: null, plata: null, bronce: null, psn: null });
            var claves = [];
            if (r.medalla === 'oro' || r.medalla === 'plata' || r.medalla === 'bronce') claves.push(r.medalla);
            if (r.psn) claves.push('psn');
            claves.forEach(function (k) { if (f[k] === null || r.pts < f[k]) f[k] = r.pts; });
        });
        return Object.keys(porAño).map(function (a) { return porAño[a]; })
            .filter(function (f) { return f.oro !== null || f.plata !== null || f.bronce !== null; })
            .sort(function (a, b) { return b.año - a.año; });
    }
    function medalla(fila, nota) {
        if (fila.oro !== null && nota >= fila.oro) return 'oro';
        if (fila.plata !== null && nota >= fila.plata) return 'plata';
        if (fila.bronce !== null && nota >= fila.bronce) return 'bronce';
        return '';
    }

    function pinta(caja, datos, es) {
        var GRADOS = [['noveno', es ? '9no' : '9th'], ['décimo', es ? '10mo' : '10th'], ['onceno', es ? '11no' : '11th'], ['duodécimo', es ? '12mo' : '12th']]
            .filter(function (g) { return tabla(datos, g[0]).length; });
        if (!GRADOS.length) return;
        var det = document.createElement('details');
        det.className = 'cnq-cortes'; det.open = estado.abierto;
        det.innerHTML = '<summary>🎯 ' + (es ? '¿Qué medalla sacarías?' : 'Which medal would you get?') + '</summary>' +
            '<div class="cnq-cortes-campos"><label>' + (es ? 'Grado' : 'Grade') + ' <select class="custom-select">' +
            GRADOS.map(function (g) { return '<option value="' + g[0] + '"' + (g[0] === estado.grado ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') +
            '</select></label><label>' + (es ? 'Tu nota' : 'Your score') + ' <input type="number" min="0" max="100" step="0.5" inputmode="decimal" class="custom-select"></label></div>' +
            '<div class="tabla-wrapper"></div><p class="cnq-nota">' +
            (es ? 'Nota más baja que obtuvo cada medalla (y la preselección) en cada año. 🎯 = preselección. Cada examen es distinto: úsalo como orientación.'
                : 'Lowest score that earned each medal (and the pre-selection) every year. 🎯 = pre-selection. Each exam is different: use it as a guide only.') + '</p>';
        var select = det.querySelector('select'), input = det.querySelector('input'), zona = det.querySelector('.tabla-wrapper');
        input.value = estado.nota;
        function num(n) { return n === null ? '—' : n.toLocaleString(es ? 'es' : 'en', { maximumFractionDigits: 2 }); }
        function refresca() {
            estado.grado = select.value; estado.nota = input.value;
            var nota = input.value === '' ? null : Number(input.value);
            var nombres = { oro: '🥇', plata: '🥈', bronce: '🥉', '': '—' };
            var cab = [es ? 'Año' : 'Year', '🥇', '🥈', '🥉', es ? 'Presel.' : 'Pre-sel.'];
            if (nota !== null) cab.splice(1, 0, es ? 'Tú' : 'You');
            zona.innerHTML = '<table><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
                tabla(datos, select.value).map(function (f) {
                    var tu = nota === null ? '' : '<td><b>' + nombres[medalla(f, nota)] + (f.psn !== null && nota >= f.psn ? ' 🎯' : '') + '</b></td>';
                    return '<tr><td><b>' + f.año + '</b></td>' + tu + '<td>' + num(f.oro) + '</td><td>' + num(f.plata) + '</td><td>' + num(f.bronce) + '</td><td>' + num(f.psn) + '</td></tr>';
                }).join('') + '</tbody></table>';
        }
        if (!GRADOS.some(function (g) { return g[0] === estado.grado; })) { select.value = GRADOS[0][0]; }
        select.addEventListener('change', refresca);
        input.addEventListener('input', refresca);
        det.addEventListener('toggle', function () { estado.abierto = det.open; });
        refresca();
        caja.appendChild(det);
    }

    (typeof window !== 'undefined' ? window : globalThis).SitialCortes = { tabla: tabla, medalla: medalla, pinta: pinta };
})();
