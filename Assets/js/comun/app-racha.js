/* ══════════════════════════════════════════════════════════════
   app-racha.js — la parte «de juego» del Banco de Problemas, solo
   en la app instalada: racha, monedas, tienda, pistas, repasar,
   premios, compartir y el aviso de «tu racha peligra».
   Lo carga app.js después de app-juego.js (las reglas).
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var A = window.SitialApp, R = window.SitialReglas;
    if (!A || !R || window.SitialRacha) return;
    var el = A.el;
    function t(es, eng) { return A.en() ? eng : es; }
    function hoy() { return R.hoyDe(new Date()); }

    var css = document.createElement('style');
    css.textContent =
        // en la app, la racha va arriba y sobra la presentación de la web
        'html.sa-app .bp-hero,html.sa-app .bp-transicion{display:none}' +
        '#sa-banco{margin:0 0 18px;font-family:"DM Sans",system-ui,sans-serif}' +
        '.sa-tarjeta{display:flex;width:100%;text-align:left;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;padding:13px 14px;border-radius:16px;cursor:pointer;color:inherit;font-family:inherit;background:rgba(240,200,74,.16);border:1px solid rgba(240,200,74,.45)}' +
        '.sa-tarjeta b{display:block;font-size:22px}.sa-tarjeta span{display:block;font-size:12px;opacity:.75}.sa-tarjeta small{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;margin-bottom:4px;background:#04122b;color:#f0c84a}' +
        '.sa-tarjeta .sa-lado{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;white-space:pre}.sa-tarjeta .sa-lado strong{font-size:14px}' +
        '.sa-puntos{display:flex;gap:4px}.sa-puntos i{width:9px;height:9px;border-radius:50%;background:rgba(128,140,170,.35)}.sa-puntos i.si{background:#e8912d}.sa-puntos i.salvo{background:#3b8ef0}' +
        '.sa-dia{display:block;width:100%;text-align:left;border:0;border-radius:16px;padding:14px 16px;margin:0 0 10px;cursor:pointer;background:linear-gradient(135deg,#0b2150,#04122b);color:#fff;font-family:inherit}.sa-dia b{display:block;font-size:15px;margin-bottom:3px}.sa-dia span{font-size:12.5px;color:#f0c84a}' +
        '.sa-botones{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sa-botones button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:10px 2px;border-radius:14px;cursor:pointer;color:inherit;font:600 11px "DM Sans",system-ui,sans-serif;background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25)}.sa-botones i{font-style:normal;font-size:21px}' +
        '.sa-boton{display:block;width:100%;margin:14px 0 0;padding:13px;border:0;border-radius:999px;background:#f0c84a;color:#04122b;font:700 14px "DM Sans",system-ui,sans-serif;cursor:pointer}.sa-boton.sa-sec{background:none;color:inherit;border:1px solid rgba(128,140,170,.4)}' +
        '.sa-hito{text-align:center;padding:26px 0 0}.sa-hito i{display:block;font-style:normal;font-size:96px;animation:sa-salta .6s cubic-bezier(.2,1.7,.4,1)}.sa-hito b{display:block;font-size:72px;line-height:1.05;color:#e8912d}.sa-hito p{font-size:18px;font-weight:700;margin:6px 0}.sa-hito span{display:block;font-size:14px;opacity:.75;margin-top:8px}' +
        '@media (prefers-reduced-motion:reduce){.sa-hito i{animation:none}}';
    document.head.appendChild(css);

    function leer() {
        var e;
        try { e = JSON.parse(localStorage.getItem('saJuego')); } catch (err) {}
        return R.normaliza(e);
    }
    // El service worker necesita saber si hoy ya está hecho (para el aviso de la tarde)
    function apuntarParaElAviso(e) {
        if (!window.caches) return;
        var h = hoy();
        caches.open('racha').then(function (c) {
            return c.put(A.raiz + '__racha', new Response(JSON.stringify({ hecho: e.dias[h] === 'hecho' ? h : '', n: R.racha(e, h) })));
        }).catch(function () {});
    }
    function guardar(e) { try { localStorage.setItem('saJuego', JSON.stringify(e)); } catch (err) {} apuntarParaElAviso(e); }
    // cada vez que se mira, se gastan los salvadores que toquen
    function estado() {
        var e = leer(), r = R.ponerAlDia(e, hoy());
        if (r.usados || r.perdida) guardar(e);
        if (r.usados) A.avisar(t('🛟 Un salvador cubrió ' + r.usados + (r.usados === 1 ? ' día' : ' días'), '🛟 A streak saver covered ' + r.usados + ' day(s)'));
        return e;
    }
    // Por la tarde, con racha y sin nada hecho hoy: devuelve «N días»
    function peligro() {
        var e = leer(), h = hoy(), n = R.racha(e, h);
        if (!n || e.dias[h] === 'hecho' || new Date().getHours() < 17) return '';
        return n + t(n === 1 ? ' día' : ' días', n === 1 ? ' day' : ' days');
    }

    var TEMAS = { 'c-cobre': '#5a2e12', 'c-esmeralda': '#0b4231', 'c-violeta': '#33205f' };
    function aplicarTema(e) {
        var raiz = document.documentElement;
        if (TEMAS[e.tema]) { raiz.style.setProperty('--sa-tema', TEMAS[e.tema]); raiz.classList.add('sa-tema'); }
        else raiz.classList.remove('sa-tema');
    }
    function tituloDe(e) {
        var c = R.TIENDA.filter(function (x) { return x.id === e.titulo; })[0];
        return c ? c.ico + ' ' + t(c.es, c.en).replace(/^[^«“]*[«“]|[»”].*$/g, '') : '';
    }

    // ── Pistas en un problema (las usa el visor) ──
    function dificultad(id) {
        return A.problemas().then(function (l) { var p = l.filter(function (x) { return String(x.id) === String(id); })[0]; return (p && p.dificultad) || 1; }, function () { return 1; });
    }
    window.SitialJuego = {
        pistas: function () { return leer().pistas; },
        coste: function (id) { return dificultad(id).then(function (d) { return R.costePista(d); }); },
        gastar: function (coste) {
            var e = leer();
            if (!R.usarPista(e, coste)) return false;
            guardar(e);
            A.avisar(t('💡 −' + coste + ' · te quedan ' + e.pistas, '💡 −' + coste + ' · ' + e.pistas + ' left'));
            return true;
        },
        tienda: function () { abrir('tienda'); }
    };

    // ── «Mi racha»: una pantalla por apartado ──
    var TITULOS = { calendario: ['Calendario', 'Calendar'], tienda: ['Tienda', 'Shop'], logros: ['Logros', 'Achievements'], historial: ['Historial', 'History'] };
    var ICONOS = { calendario: '📅', tienda: '🛒', logros: '🏅', historial: '📜' };
    function abrir(que) {
        que = TITULOS[que] ? que : 'calendario';
        var cuerpo = A.abrirPantalla(t(TITULOS[que][0], TITULOS[que][1]));
        if (cuerpo) PINTA[que](cuerpo);
    }
    function cifras(caja, e) {
        var h = hoy(), fila = el('div', 'sa-cifras');
        [['🔥 ' + R.racha(e, h), t('racha', 'streak')], ['🪙 ' + e.monedas, t('monedas', 'coins')], ['💡 ' + e.pistas, t('pistas', 'hints')], ['🛟 ' + e.salvadores, t('salvadores', 'savers')]].forEach(function (c) {
            var d = el('div'); d.appendChild(el('b', '', c[0])); d.appendChild(el('span', '', c[1])); fila.appendChild(d);
        });
        caja.appendChild(fila);
    }
    var PINTA = {
        calendario: function (caja) {
            var e = estado(), h = hoy();
            cifras(caja, e);
            // cinco semanas, de lunes a domingo
            caja.appendChild(el('h2', '', t('Mejor racha: ', 'Best streak: ') + e.mejor));
            var cal = el('div', 'sa-cal');
            t('LMXJVSD', 'MTWTFSS').split('').forEach(function (l) { cal.appendChild(el('em', '', l)); });
            var semana = (new Date(h + 'T12:00:00Z').getUTCDay() + 6) % 7;
            for (var i = -(28 + semana); i <= 6 - semana; i++) {
                var dia = R.mover(h, i), marca = e.dias[dia];
                cal.appendChild(el('i', (marca === 'hecho' ? 'si' : marca === 'salvado' ? 'salvo' : '') + (i === 0 ? ' hoy' : '') + (i > 0 ? ' futuro' : ''), marca === 'salvado' ? '🛟' : String(+dia.slice(8))));
            }
            caja.appendChild(cal);
            var b = el('button', 'sa-boton', t('📤 Compartir mi racha', '📤 Share my streak')); b.type = 'button';
            b.addEventListener('click', function () { compartir(R.racha(e, h)); });
            caja.appendChild(b);
            botonAviso(caja);
        },
        tienda: function pinta(caja) {
            var e = estado();
            caja.textContent = '';
            cifras(caja, e);
            caja.appendChild(el('h2', '', t('Comprar', 'Buy')));
            R.TIENDA.forEach(function (c) {
                var mio = e.compras.indexOf(c.id) >= 0, puesto = c.tipo && e[c.tipo] === c.id;
                var cuantos = c.id === 'salvador' ? e.salvadores : c.id === 'pista' ? e.pistas : null;
                var lleno = cuantos !== null && cuantos >= c.max;
                var f = el('div', 'sa-articulo');
                f.appendChild(el('i', '', c.ico));
                var txt = el('div'); txt.appendChild(el('b', '', t(c.es, c.en) + (cuantos !== null ? ' (' + cuantos + '/' + c.max + ')' : '')));
                if (c.des) txt.appendChild(el('span', '', t(c.des, c.den)));
                f.appendChild(txt);
                var b = el('button', puesto ? 'puesto' : '', puesto ? t('Quitar', 'Remove') : mio ? t('Usar', 'Use') : lleno ? t('Lleno', 'Full') : '🪙 ' + c.precio);
                b.type = 'button'; b.setAttribute('data-compra', c.id);
                b.disabled = lleno || (!mio && e.monedas < c.precio);
                b.addEventListener('click', function () {
                    var j = leer(), r = R.comprar(j, c.id, hoy());
                    guardar(j); aplicarTema(j);
                    if (r === 'ok') A.vibrar(25);
                    if (window.__tuPinta) window.__tuPinta();
                    pinta(caja);
                });
                f.appendChild(b);
                caja.appendChild(f);
            });
        },
        logros: function (caja) {
            var e = estado();
            caja.appendChild(el('h2', '', t('Premios de racha', 'Streak prizes')));
            var dias = Object.keys(R.REGLAS.hitos).map(Number);
            for (var n = 25; n <= Math.max(100, e.mejor + 25); n += 25) if (dias.indexOf(n) < 0) dias.push(n);
            dias.sort(function (a, b) { return a - b; }).forEach(function (n) {
                var fijo = R.REGLAS.hitos[n] || 0, extra = n % 25 === 0, c = R.REGLAS.cada25;
                var ganado = e.hitos.indexOf(n) >= 0;
                var f = el('div', 'sa-articulo');
                f.appendChild(el('i', '', ganado ? '✅' : '🔥'));
                var txt = el('div');
                txt.appendChild(el('b', '', n + t(' días', ' days')));
                txt.appendChild(el('span', '', '🪙 ' + (fijo + (extra ? c.monedas : 0)) + (extra ? ' · 💡 ' + c.pistas + ' · 🛟 ' + c.salvadores : '')));
                f.appendChild(txt);
                if (ganado) { var b = el('button', '', '📤'); b.type = 'button'; b.setAttribute('aria-label', t('Compartir', 'Share')); b.addEventListener('click', function () { compartir(n); }); f.appendChild(b); }
                caja.appendChild(f);
            });
            caja.appendChild(el('h2', '', t('Logros', 'Achievements')));
            var logros = el('div', 'sa-logros');
            R.logros(e).forEach(function (l) {
                var d = el('div', l.hecho ? 'si' : '');
                d.appendChild(el('i', '', l.ico)); d.appendChild(el('span', '', t(l.es, l.en)));
                logros.appendChild(d);
            });
            caja.appendChild(logros);
        },
        historial: function (caja) {
            var e = estado();
            if (!e.historial.length) caja.appendChild(el('p', '', t('Todavía no hay movimientos.', 'Nothing yet.')));
            e.historial.forEach(function (m) {
                var f = el('div', 'sa-mov');
                f.appendChild(el('span', '', m.f.slice(8) + '/' + m.f.slice(5, 7) + '  ' + m.i + ' ' + m.t));
                f.appendChild(el('b', m.n < 0 ? 'menos' : '', (m.n > 0 ? '+' : '') + m.n));
                caja.appendChild(f);
            });
        }
    };

    // ── Compartir la racha como imagen (Telegram, etc.) ──
    function imagen(n) {
        var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
        var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1350);
        g.addColorStop(0, '#0b2150'); g.addColorStop(1, '#04122b');
        x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
        x.textAlign = 'center';
        [['Si', '#002a8f', '#fff'], ['Ti', '#f2f2f2', '#002a8f'], ['Al', '#cc0001', '#fff']].forEach(function (f, i) {
            var px = 348 + i * 132;
            x.fillStyle = f[1]; x.fillRect(px, 100, 120, 134);
            x.fillStyle = f[2]; x.font = '700 62px "DM Sans",sans-serif'; x.fillText(f[0], px + 60, 192);
        });
        x.font = '260px sans-serif'; x.fillText('🔥', 540, 580);
        x.fillStyle = '#f0c84a'; x.font = '700 300px "DM Sans",sans-serif'; x.fillText(String(n), 540, 900);
        x.fillStyle = '#fff'; x.font = '700 70px "DM Sans",sans-serif'; x.fillText(t(n === 1 ? 'día de racha' : 'días de racha', 'day streak'), 540, 1010);
        x.font = '40px "DM Sans",sans-serif'; x.fillStyle = 'rgba(255,255,255,.7)';
        x.fillText(t('Resolviendo problemas de Química', 'Solving Chemistry problems'), 540, 1110);
        x.fillText('sitialtalento.vercel.app', 540, 1250);
        return c;
    }
    function compartir(n) {
        var texto = t('🔥 Llevo ' + n + ' días de racha resolviendo problemas de Química en el Sitial.', '🔥 ' + n + '-day streak solving Chemistry problems on Sitial.');
        var url = 'https://sitialtalento.vercel.app/Banco_Problemas';
        imagen(n).toBlob(function (blob) {
            var archivo = blob && window.File && new File([blob], 'racha-sitial.png', { type: 'image/png' });
            if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
                navigator.share({ files: [archivo], text: texto + ' ' + url }).catch(function () {});
            } else if (navigator.share) navigator.share({ text: texto, url: url }).catch(function () {});
            else if (navigator.clipboard) navigator.clipboard.writeText(texto + ' ' + url).then(function () { A.avisar(t('Copiado', 'Copied')); });
        }, 'image/png');
    }
    // Pantalla de celebración al llegar a una cifra
    function celebrar(p) {
        var caja = A.abrirPantalla(t('¡Premio de racha!', 'Streak prize!'));
        if (!caja) return;
        var h = el('div', 'sa-hito');
        h.appendChild(el('i', '', '🔥')); h.appendChild(el('b', '', String(p.dias)));
        h.appendChild(el('p', '', t('días seguidos', 'days in a row')));
        h.appendChild(el('span', '', '+' + p.monedas + ' 🪙' + (p.pistas ? '  +' + p.pistas + ' 💡' : '') + (p.salvadores ? '  +' + p.salvadores + ' 🛟' : '')));
        caja.appendChild(h);
        var b = el('button', 'sa-boton', t('📤 Compartir', '📤 Share')); b.type = 'button';
        b.addEventListener('click', function () { compartir(p.dias); });
        caja.appendChild(b);
    }

    // ── Aviso «tu racha peligra» (notificación de la tarde) ──
    function botonAviso(caja) {
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
        var activo = false;
        try { activo = localStorage.getItem('saAvisoRacha') === '1' && Notification.permission === 'granted'; } catch (e) {}
        var b = el('button', 'sa-boton sa-sec', activo ? t('🔕 Quitar el aviso de racha', '🔕 Turn off streak reminder') : t('🔔 Avisarme si mi racha peligra', '🔔 Warn me if my streak is at risk'));
        b.type = 'button';
        b.addEventListener('click', function () {
            b.disabled = true;
            avisoRacha(!activo).then(function () {
                try { localStorage.setItem('saAvisoRacha', activo ? '0' : '1'); } catch (e) {}
                var nuevo = el('p', '', activo ? t('Aviso quitado.', 'Reminder off.') : t('Listo: te avisaremos por la tarde.', 'Done: we will remind you in the evening.'));
                b.replaceWith(nuevo);
            }, function (e) {
                b.disabled = false;
                A.avisar(e && e.message === 'permiso' ? t('Permite las notificaciones', 'Allow notifications') : t('No se pudo activar', 'Could not turn it on'));
            });
        });
        caja.appendChild(b);
    }
    function avisoRacha(activar) {
        function pedir(cuerpo) {
            return fetch(A.raiz + 'api/avisos', cuerpo && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
                .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
        }
        var idioma = A.en() ? 'en' : 'es';
        var permiso = activar ? Notification.requestPermission().then(function (p) { if (p !== 'granted') throw new Error('permiso'); }) : Promise.resolve();
        return permiso.then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
            return reg.pushManager.getSubscription().then(function (s) {
                if (s || !activar) return s;
                return pedir().then(function (d) {
                    var txt = atob(d.clave.replace(/-/g, '+').replace(/_/g, '/'));
                    return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(txt, function (c) { return c.charCodeAt(0); }) });
                });
            });
        }).then(function (s) {
            if (!s) return;
            apuntarParaElAviso(leer());
            return pedir({ sub: s.toJSON(), idioma: idioma, racha: activar });
        });
    }

    // ── Cabecera del Banco de Problemas ──
    function pintaBanco() {
        var main = document.querySelector('.bp-main');
        if (!main) return;
        var caja = document.getElementById('sa-banco');
        if (!caja) { caja = el('section'); caja.id = 'sa-banco'; main.insertBefore(caja, main.firstChild); }
        caja.textContent = '';
        var e = estado(), h = hoy(), n = R.racha(e, h);

        var tarjeta = el('button', 'sa-tarjeta'); tarjeta.type = 'button';
        var txt = el('div');
        if (tituloDe(e)) txt.appendChild(el('small', '', tituloDe(e)));
        txt.appendChild(el('b', '', '🔥 ' + n + t(n === 1 ? ' día' : ' días', n === 1 ? ' day' : ' days')));
        txt.appendChild(el('span', '', e.dias[h] === 'hecho' ? t('Hoy ya cuenta', 'Done for today') : peligro() ? t('¡Tu racha peligra!', 'Your streak is at risk!') : t('Aprueba hoy un problema', 'Pass a problem today')));
        tarjeta.appendChild(txt);
        var lado = el('div', 'sa-lado'), puntos = el('div', 'sa-puntos');
        lado.appendChild(el('strong', '', '🪙 ' + e.monedas + '   💡 ' + e.pistas + '   🛟 ' + e.salvadores));
        puntos.setAttribute('aria-hidden', 'true');
        for (var i = 6; i >= 0; i--) { var m = e.dias[R.mover(h, -i)]; puntos.appendChild(el('i', m === 'hecho' ? 'si' : m ? 'salvo' : '')); }
        lado.appendChild(puntos); tarjeta.appendChild(lado);
        tarjeta.addEventListener('click', function () { abrir('calendario'); });
        caja.appendChild(tarjeta);

        var dia = el('button', 'sa-dia'); dia.type = 'button';
        dia.appendChild(el('b', '', t('🧠 Problema del día', '🧠 Problem of the day')));
        var sub = el('span', '', t('Paga ×1,5 monedas →', 'Pays ×1.5 coins →'));
        dia.appendChild(sub);
        A.problemas().then(function (lista) {
            var p = A.delDia(lista);
            sub.textContent = '★'.repeat(p.dificultad || 1) + ' · ' + sub.textContent;
            dia.addEventListener('click', function () { location.href = A.raiz + 'Problem_Data/visor.html?id=' + encodeURIComponent(p.id) + '&tab=enunciado'; });
        }).catch(function () {});
        caja.appendChild(dia);

        var botones = el('div', 'sa-botones');
        Object.keys(TITULOS).forEach(function (k) {
            var b = el('button'); b.type = 'button'; b.setAttribute('data-ver', k);
            b.appendChild(el('i', '', ICONOS[k])); b.appendChild(el('span', '', t(TITULOS[k][0], TITULOS[k][1])));
            b.addEventListener('click', function () { abrir(k); });
            botones.appendChild(b);
        });
        caja.appendChild(botones);

        var malos = R.suspendidos(e, h);
        if (malos.length) {
            var det = el('details');
            det.style.marginTop = '10px';
            det.appendChild(el('summary', '', t('🔁 Repasar suspendidos (', '🔁 Review failed (') + malos.length + ')'));
            malos.forEach(function (p) {
                var a = el('a', 'sa-mov'); a.href = A.raiz + 'Problem_Data/visor.html?id=' + encodeURIComponent(p.id) + '&tab=enunciado';
                a.style.color = 'inherit'; a.style.textDecoration = 'none';
                a.appendChild(el('span', '', p.titulo + ' · ' + Math.round(p.nota * 100) + ' %'));
                a.appendChild(el('b', p.faltan ? 'menos' : '', p.faltan ? t('en ' + p.faltan + ' d', 'in ' + p.faltan + ' d') : t('Reintentar →', 'Retry →')));
                det.appendChild(a);
            });
            caja.appendChild(det);
        }
    }

    // ── La IA acaba de calificar un problema (lo avisa el visor) ──
    addEventListener('sitial:calificado', function (ev) {
        var d = ev.detail || {};
        if (!(d.max > 0)) return;
        A.problemas().catch(function () { return []; }).then(function (lista) {
            var p = lista.filter(function (x) { return String(x.id) === String(d.id); })[0] || {};
            var e = leer(), vio = '';
            try { vio = localStorage.getItem('pvVio:' + d.id) || ''; } catch (err) {}
            var nota = Math.max(0, Math.min(1, d.final / d.max));
            var r = R.calificar(e, {
                id: d.id, titulo: A.titulo(), dificultad: p.dificultad, nota: nota, vioSolucion: vio,
                delDia: lista.length > 0 && String(A.delDia(lista).id) === String(d.id)
            }, hoy());
            guardar(e);
            if (r.ok) {
                A.vibrar([20, 40, 60]);
                try {
                    var hechos = JSON.parse(localStorage.getItem('bpResueltos')) || [];
                    if (hechos.map(String).indexOf(String(d.id)) < 0) { hechos.push(d.id); localStorage.setItem('bpResueltos', JSON.stringify(hechos)); }
                } catch (err) {}
            }
            if (window.__tuPinta) window.__tuPinta();
            tarjetaPremio(r, nota);
            if (r.premio) setTimeout(function () { celebrar(r.premio); }, 900);
        });
    });
    function tarjetaPremio(r, nota) {
        var salida = document.getElementById('tu-out');
        if (!salida) return;
        var c = el('button', 'sa-premio' + (r.ok ? '' : ' sa-no')); c.type = 'button';
        var min = Math.round(R.REGLAS.minimo * 100);
        if (r.ok) {
            c.appendChild(el('b', '', '+' + r.monedas + ' 🪙'));
            c.appendChild(el('span', '', (r.sumaDia ? t('¡Racha sumada! ', 'Streak up: ') : t('Racha: ', 'Streak: ')) + '🔥 ' + r.racha));
        } else {
            c.appendChild(el('b', '', t('Esta vez no suma', 'No coins this time')));
            c.appendChild(el('span', '', r.motivo === 'nota'
                ? t('Hace falta un ' + min + ' % (sacaste un ' + Math.round(nota * 100) + ' %).', 'You need ' + min + '% (you got ' + Math.round(nota * 100) + '%).')
                : r.motivo === 'solucion' ? t('Viste la solución oficial hace poco.', 'You saw the official solution recently.')
                : t('Ya calificado. Vuelve a contar en ' + r.faltan + ' días.', 'Already graded. It counts again in ' + r.faltan + ' days.')));
        }
        c.addEventListener('click', function () { abrir('calendario'); });
        salida.insertBefore(c, salida.firstChild);
        c.scrollIntoView({ block: 'center' });
    }

    function repintar() { if (A.pagina === 'banco') pintaBanco(); }
    window.SitialRacha = { abrir: abrir, peligro: peligro, compartir: compartir, celebrar: celebrar };
    var inicial = estado();
    aplicarTema(inicial);
    apuntarParaElAviso(inicial);
    repintar();
    if (window.__tuPinta) window.__tuPinta();
    window.dispatchEvent(new CustomEvent('sitial:racha'));
    addEventListener('sitial:racha', repintar);
    addEventListener('sitial:idioma', repintar);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#lang-toggle')) setTimeout(repintar, 0); });
    addEventListener('pageshow', function (e) { if (e.persisted) repintar(); });
    // atajo «Mi racha»
    if (new URLSearchParams(location.search).get('sa') === 'racha') {
        history.replaceState(history.state, '', location.pathname + location.hash);
        abrir('calendario');
    }
})();
