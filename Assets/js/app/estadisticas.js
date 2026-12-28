/* Tarjetas de visitas del Inicio: «Cinética de visitas», «Reacción sin fronteras»
   y «Reto en ebullición». Los datos vienen de /api/stats (que ya aplica los umbrales);
   se piden solo cuando la persona se acerca a esa parte de la página (ahorra datos).
   Sin conexión, sin configurar o sin visitas suficientes: no aparece nada. */
(function () {
    'use strict';
    var caja = document.getElementById('viz'), zona = document.getElementById('hm-stats');
    if (!caja || !zona) return;
    var datos = null, problema = null;

    function es() { return (window._lang || 'es') === 'es'; }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function nombrePais(c) {
        try { return new Intl.DisplayNames([es() ? 'es' : 'en'], { type: 'region' }).of(c) || c; } catch (e) { return c; }
    }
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

    // Pastel en el que cada porción es la bandera del país
    function tarta(paises) {
        var total = paises.reduce(function (s, p) { return s + p.v; }, 0);
        var partes = paises.slice(0, 5);
        var resto = total - partes.reduce(function (s, p) { return s + p.v; }, 0);
        if (resto > 0) partes.push({ c: null, v: resto });
        var a = 0, defs = '', trozos = '', lista = '';
        partes.forEach(function (p, i) {
            var f = p.v / total, b = a + f;
            var punto = function (t) { return [100 + 98 * Math.sin(2 * Math.PI * t), 100 - 98 * Math.cos(2 * Math.PI * t)]; };
            var d;
            if (f > 0.999) d = 'M100 2A98 98 0 1 1 99.99 2Z';
            else {
                var p0 = punto(a), p1 = punto(b);
                d = 'M100 100L' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + 'A98 98 0 ' + (f > 0.5 ? 1 : 0) + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + 'Z';
            }
            var pct = f * 100 < 1 ? '<1 %' : Math.round(f * 100) + ' %';
            var nombre = p.c ? nombrePais(p.c) : (es() ? 'Otros países' : 'Other countries');
            var relleno = 'class="viz-otros"';
            if (p.c) {
                // La bandera cubre el rectángulo de SU porción, para que se reconozca
                var xs = [100], ys = [100], n;
                if (f > 0.999) { xs = [2, 198]; ys = [2, 198]; }
                else for (n = 0; n <= 24; n++) { var q = punto(a + f * n / 24); xs.push(q[0]); ys.push(q[1]); }
                var x = Math.min.apply(null, xs), y = Math.min.apply(null, ys);
                var w = Math.max.apply(null, xs) - x, h = Math.max.apply(null, ys) - y;
                defs += '<pattern id="viz-b' + i + '" patternUnits="userSpaceOnUse" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '">' +
                    '<image href="Assets/flags/' + p.c + '.svg" width="' + w + '" height="' + h + '" preserveAspectRatio="xMidYMid slice"/></pattern>';
                relleno = 'fill="url(#viz-b' + i + ')"';
            }
            trozos += '<path d="' + d + '" ' + relleno + '><title>' + esc(nombre) + ': ' + pct + '</title></path>';
            lista += '<li>' + (p.c ? '<img src="Assets/flags/' + p.c + '.svg" alt="" onerror="this.style.visibility=\'hidden\'">' : '<i></i>') +
                '<span>' + esc(nombre) + '</span><em>' + pct + '</em></li>';
            a = b;
        });
        return '<div class="viz-tarta"><svg viewBox="0 0 200 200" role="img" aria-label="' + (es() ? 'Visitantes por país' : 'Visitors by country') + '"><defs>' + defs + '</defs>' + trozos + '<circle class="viz-borde" cx="100" cy="100" r="98.5"/></svg>' +
            '<ul class="viz-lista">' + lista + '</ul></div>';
    }

    function pintar() {
        if (!datos) return;
        var m = datos.mes, p = datos.paises;
        tarjeta('viz-pulso', m && '<h3>📈 ' + (es() ? 'Cinética de visitas' : 'Visit kinetics') + '</h3>' +
            '<div class="viz-num"><div><b>' + m.visitantes.toLocaleString(es() ? 'es' : 'en') + '</b><span>' + (es() ? 'visitantes en los últimos 30 días' : 'visitors in the last 30 days') + '</span></div>' + linea(m.dias) + '</div>');
        tarjeta('viz-reto', problema && '<h3>🔥 ' + (es() ? 'Reto en ebullición' : 'Boiling-point challenge') + '</h3>' +
            '<p class="viz-reto-t">' + esc(problema.titulo) + '</p>' +
            '<p class="viz-reto-s">' + (es() ? 'El problema del banco más visitado estos días' : 'The most visited problem in the bank lately') + '</p>' +
            '<a class="viz-btn" href="Banco_Problemas/' + encodeURIComponent(problema.id) + '/enunciado">' + (es() ? 'Resolverlo →' : 'Solve it →') + '</a>');
        tarjeta('viz-paises', p && '<h3>🌍 ' + (es() ? 'Reacción sin fronteras' : 'Reaction without borders') + '</h3>' + tarta(p));
        var cortas = [].filter.call(caja.querySelectorAll('.viz-card:not(.viz-ancha)'), function (c) { return !c.hidden; });
        cortas.forEach(function (c) { c.classList.toggle('sola', cortas.length === 1); });
        caja.hidden = !(m || p || problema);
    }

    // El título del problema sale del propio banco; si ya no existe, no se enseña
    function buscarProblema(id) {
        return fetch('Problem_Data/problemas_data.html').then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (t) {
            var n = new DOMParser().parseFromString(t, 'text/html').getElementById('problemas-data');
            var s = document.createElement('script'); s.textContent = n.textContent; document.head.appendChild(s);
            return (window.datosProblemas || []).filter(function (x) { return x.id === id; })[0] || null;
        }).catch(function () { return null; });
    }

    function cargar() {
        fetch('api/stats').then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (d) {
            datos = d;
            pintar();
            if (d.reto) return buscarProblema(d.reto.id).then(function (x) { problema = x; pintar(); });
        }).catch(function () {});
    }

    window.addEventListener('sitial:idioma', pintar);
    if (!('IntersectionObserver' in window)) return cargar();
    var ojo = new IntersectionObserver(function (e) {
        if (e.some(function (x) { return x.isIntersecting; })) { ojo.disconnect(); cargar(); }
    }, { rootMargin: '300px' });
    ojo.observe(zona);
})();
