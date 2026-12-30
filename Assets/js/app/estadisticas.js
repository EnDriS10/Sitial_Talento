/* Tarjetas de visitas del Inicio: «Cinética de visitas», «Países que visitan el Sitial»
   y «Reto en ebullición». Los datos vienen de /api/stats (que ya aplica los umbrales);
   se piden a la vez que la página (index.html las adelanta) y se guarda la última
   copia para pintarlas al instante en la siguiente visita.
   Sin configurar o sin ningún dato: no aparece nada.
   Para ocultarlas a mano: Data/estadisticas.json (vienen activadas). */
(function () {
    'use strict';
    var caja = document.getElementById('viz'), zona = document.getElementById('hm-stats');
    if (!caja || !zona) return;
    var datos = null, problema = null, ajustes = {}, abierto = false;

    function es() { return (window._lang || 'es') === 'es'; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function nombrePais(c) {
        try { return new Intl.DisplayNames([es() ? 'es' : 'en'], { type: 'region' }).of(c) || c; } catch (e) { return c; }
    }
    function explica(t) { return '<p class="viz-explica">' + t + '</p>'; }
    function tarjeta(id, html) {
        var t = document.getElementById(id);
        t.hidden = !html;
        t.innerHTML = html || '';
    }

    // Línea sin ejes: visitantes por día
    function linea(v) {
        if (v.length < 2) return '';
        var max = Math.max.apply(null, v) || 1;
        var pts = v.map(function (n, i) { return (i * 200 / (v.length - 1)).toFixed(1) + ',' + (40 - n * 36 / max).toFixed(1); });
        var fin = pts[pts.length - 1].split(',');
        return '<svg viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">' +
            '<polyline points="' + pts.join(' ') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
            '<circle cx="' + fin[0] + '" cy="' + fin[1] + '" r="3" fill="currentColor"/></svg>';
    }

    function porcentaje(f) { return f * 100 < 1 ? '<1 %' : Math.round(f * 100) + ' %'; }

    function fila(color, nombre, f) {
        return '<li><i class="' + color + '"></i><span>' + esc(nombre) + '</span><em>' + porcentaje(f) + '</em></li>';
    }

    // Anillo: los 5 primeros países con su color y el resto junto, en gris.
    // Debajo, los demás países se despliegan si se quiere verlos.
    function tarta(paises) {
        var total = paises.reduce(function (s, p) { return s + p.v; }, 0);
        var top = paises.slice(0, 5), otros = paises.slice(5);
        var porciones = top.map(function (p, i) { return { color: 'viz-c' + (i + 1), nombre: nombrePais(p.c), v: p.v }; });
        if (otros.length) porciones.push({ color: 'viz-cx', nombre: es() ? 'Otros países' : 'Other countries', v: otros.reduce(function (s, p) { return s + p.v; }, 0) });
        var a = 0, trozos = '';
        var punto = function (t, r) { return (100 + r * Math.sin(2 * Math.PI * t)).toFixed(2) + ' ' + (100 - r * Math.cos(2 * Math.PI * t)).toFixed(2); };
        porciones.forEach(function (p) {
            var f = p.v / total, b = a + Math.min(f, 0.9999), largo = f > 0.5 ? 1 : 0;
            trozos += '<path class="' + p.color + '" d="M' + punto(a, 98) + 'A98 98 0 ' + largo + ' 1 ' + punto(b, 98) +
                'L' + punto(b, 58) + 'A58 58 0 ' + largo + ' 0 ' + punto(a, 58) + 'Z"><title>' + esc(p.nombre) + ': ' + porcentaje(f) + '</title></path>';
            a += f;
        });
        var lista = porciones.map(function (p) { return fila(p.color, p.nombre, p.v / total); }).join('');
        var resto = !otros.length ? '' : '<details class="viz-mas"' + (abierto ? ' open' : '') + '><summary>' +
            (es() ? 'Ver los otros países (' : 'See the other countries (') + otros.length + ')</summary><ul class="viz-lista">' +
            otros.map(function (p) { return fila('viz-cx', nombrePais(p.c), p.v / total); }).join('') + '</ul></details>';
        return '<div class="viz-tarta"><svg viewBox="0 0 200 200" role="img" aria-label="' + (es() ? 'Visitantes por país' : 'Visitors by country') + '">' + trozos +
            '<text x="100" y="101" class="viz-centro">' + paises.length + '</text><text x="100" y="120" class="viz-centro-s">' +
            (paises.length === 1 ? (es() ? 'país' : 'country') : (es() ? 'países' : 'countries')) + '</text></svg>' +
            '<ul class="viz-lista">' + lista + '</ul></div>' + resto;
    }

    function pintar() {
        if (!datos) return;
        var m = ajustes.cinetica === false ? null : datos.mes, p = ajustes.paises === false ? null : datos.paises;
        var reto = ajustes.reto === false ? null : problema;
        tarjeta('viz-pulso', m && '<h3>📈 ' + (es() ? 'Cinética de visitas' : 'Visit kinetics') + '</h3>' +
            explica(es() ? 'Cuánta gente ha entrado al Sitial en los últimos 30 días.'
                : 'How many people visited the Sitial in the last 30 days.') +
            '<div class="viz-num"><div><b>' + m.visitantes.toLocaleString(es() ? 'es' : 'en') + '</b><span>' + (es() ? 'visitantes en los últimos 30 días' : 'visitors in the last 30 days') + '</span></div>' + linea(m.dias) + '</div>');
        tarjeta('viz-reto', reto && '<h3>🔥 ' + (es() ? 'Reto en ebullición' : 'Boiling-point challenge') + '</h3>' +
            '<p class="viz-reto-t">' + esc(reto.titulo) + '</p>' +
            '<p class="viz-reto-s">' + (es() ? 'Es el problema del Banco de Problemas que más visitantes han abierto en los últimos 30 días.' : 'The Problem Bank problem that most visitors opened in the last 30 days.') + '</p>' +
            '<a class="viz-btn" href="Banco_Problemas/' + encodeURIComponent(reto.id) + '/enunciado">' + (es() ? 'Resolverlo →' : 'Solve it →') + '</a>');
        tarjeta('viz-paises', p && '<h3>🌍 ' + (es() ? 'Países que visitan el Sitial' : 'Countries visiting the Sitial') + '</h3>' +
            explica(es() ? 'Desde dónde entran nuestros visitantes (últimos 30 días).'
                : 'Where our visitors connect from (last 30 days).') +
            tarta(p));
        var cortas = [].filter.call(caja.querySelectorAll('.viz-card:not(.viz-ancha)'), function (c) { return !c.hidden; });
        cortas.forEach(function (c) { c.classList.toggle('sola', cortas.length === 1); });
        caja.hidden = !(m || p || reto);
        var mas = caja.querySelector('.viz-mas');
        if (mas) mas.addEventListener('toggle', function () { abierto = mas.open; });
    }

    // El título del problema sale del propio banco; si ya no existe, no se enseña
    function buscarProblema(id) {
        return fetch('Problem_Data/problemas_data.html').then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (t) {
            var n = new DOMParser().parseFromString(t, 'text/html').getElementById('problemas-data');
            var s = document.createElement('script'); s.textContent = n.textContent; document.head.appendChild(s);
            return (window.datosProblemas || []).filter(function (x) { return x.id === id; })[0] || null;
        }).catch(function () { return null; });
    }

    var COPIA = 'sitial-visitas';
    function guardar() {
        try { localStorage.setItem(COPIA, JSON.stringify({ d: datos, p: problema, a: ajustes })); } catch (e) {}
    }
    function json(promesa) { return promesa.then(function (r) { if (!r.ok) throw new Error(); return r.json(); }); }

    function cargar() {
        var interruptor = json(fetch('Data/estadisticas.json')).catch(function () { return {}; });
        var visitas = window._visitas || json(fetch('api/stats')).catch(function () { return null; });
        Promise.all([interruptor, visitas]).then(function (r) {
            ajustes = r[0] || {};
            if (ajustes.mostrar === false) { caja.hidden = true; datos = null; try { localStorage.removeItem(COPIA); } catch (e) {} return; }
            var d = r[1];
            if (!d || String(d.estado).indexOf('error') === 0 || d.estado === 'sin-configurar') return;   // se queda la copia
            datos = d;
            if (!d.reto || (problema && problema.id !== d.reto.id)) problema = null;
            pintar(); guardar();
            if (d.reto && !problema) buscarProblema(d.reto.id).then(function (x) { problema = x && { id: x.id, titulo: x.titulo }; pintar(); guardar(); });
        });
    }

    // Lo último que se vio, al instante
    try {
        var copia = JSON.parse(localStorage.getItem(COPIA));
        if (copia && copia.d) { datos = copia.d; problema = copia.p; ajustes = copia.a || {}; pintar(); }
    } catch (e) {}

    window.addEventListener('sitial:idioma', pintar);
    cargar();
})();
