/* ══════════════════════════════════════════════════════════════
   AVISOS — publicaciones importantes del Sitial
   · Franja «Nuevo: …» al entrar si hay algo que no has visto.
   · Panel «🔔 Avisos» (en el menú) con las últimas publicaciones.
   · Notificaciones como las de una app, si las activas.
   Lo carga pwa.js en todas las páginas.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var root = window._pwaRaiz || '/';
    var datos = null;

    function lang() {
        try { return (window._lang || localStorage.getItem('lang') || 'es') === 'en' ? 'en' : 'es'; }
        catch (e) { return 'es'; }
    }
    var TXT = {
        es: { titulo: 'Avisos', nuevo: 'Nuevo', ver: 'Ver', cerrar: 'Cerrar', vacio: 'Todavía no hay publicaciones recientes.',
              activar: '🔔 Activar notificaciones', desactivar: 'Desactivar notificaciones', activadas: '✓ Notificaciones activadas en este dispositivo.',
              explica: 'Solo lo importante: Problemas Preparatorios, Concurso Nacional y resultados.',
              bloqueadas: 'El navegador tiene bloqueadas las notificaciones de este sitio. Permítelas en los ajustes del navegador.',
              ios: 'En iPhone primero instala el Sitial: botón Compartir → «Añadir a pantalla de inicio», y ábrelo desde ese icono.',
              no: 'Este navegador no admite notificaciones.', error: 'No se pudo activar. Inténtalo más tarde.', espera: 'Un momento…' },
        en: { titulo: 'Updates', nuevo: 'New', ver: 'View', cerrar: 'Close', vacio: 'No recent publications yet.',
              activar: '🔔 Turn on notifications', desactivar: 'Turn off notifications', activadas: '✓ Notifications are on for this device.',
              explica: 'Only what matters: Preparatory Problems, National Contest and results.',
              bloqueadas: 'Notifications are blocked for this site. Allow them in your browser settings.',
              ios: 'On iPhone first install Sitial: Share button → “Add to Home Screen”, then open it from that icon.',
              no: 'This browser does not support notifications.', error: 'Could not turn them on. Try again later.', espera: 'One moment…' }
    };
    function t(k) { return TXT[lang()][k]; }

    function vistos() {
        try { var v = JSON.parse(localStorage.getItem('avisosVistos')); return Array.isArray(v) ? v : null; } catch (e) { return null; }
    }
    function marcar(ids) {
        var v = vistos() || [];
        ids.forEach(function (i) { if (v.indexOf(i) < 0) v.push(i); });
        try { localStorage.setItem('avisosVistos', JSON.stringify(v.slice(-100))); } catch (e) {}
        pintaPunto();
    }
    function pendientes() {
        var v = vistos();
        return datos && v ? datos.avisos.filter(function (a) { return v.indexOf(a.id) < 0; }) : [];
    }
    function destino(a) { return root + a.url; }

    var css = document.createElement('style');
    css.textContent =
        '.av-franja{width:min(460px,calc(100vw - 24px));border-radius:16px}.av-franja span{flex:1}' +
        '.av-punto #hamburger-btn{position:relative}' +
        '.av-punto #hamburger-btn::after{content:"";position:absolute;top:5px;right:4px;width:9px;height:9px;border-radius:50%;background:#e5484d}' +
        '.av-fondo{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}' +
        '@media(min-width:640px){.av-fondo{align-items:center}}' +
        '.av-caja{background:var(--card-bg,#fff);color:var(--text-main,#1a1a2e);width:min(480px,100%);max-height:85vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 18px 22px;font:14px/1.45 "DM Sans",system-ui,sans-serif}' +
        '@media(min-width:640px){.av-caja{border-radius:18px}}' +
        '[data-theme="dark"] .av-caja{background:#101c33;color:#e8ecf5}' +
        '.av-cab{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}.av-cab h2{margin:0;font-size:18px}' +
        '.av-x{background:none;border:0;color:inherit;font-size:24px;cursor:pointer;line-height:1;padding:4px 8px}' +
        '.av-item{display:block;text-decoration:none;color:inherit;border:1px solid rgba(128,140,170,.3);border-radius:12px;padding:10px 12px;margin-bottom:8px}' +
        '.av-item b{display:block}.av-item span{opacity:.75;font-size:13px}' +
        '.av-item.av-nuevo{border-color:#f0c84a;box-shadow:inset 3px 0 0 #f0c84a}' +
        '.av-btn{width:100%;border:0;border-radius:10px;padding:11px;font:700 14px "DM Sans",system-ui,sans-serif;cursor:pointer;background:#f0c84a;color:#04122b;margin-top:6px}' +
        '.av-btn.av-sec{background:transparent;color:inherit;border:1px solid rgba(128,140,170,.4)}' +
        '.av-nota{font-size:12.5px;opacity:.75;margin:8px 0 0}';
    document.head.appendChild(css);

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto) e.textContent = texto;
        return e;
    }

    function pintaPunto() {
        var b = document.getElementById('topbar-hamburger');
        if (b) b.classList.toggle('av-punto', pendientes().length > 0);
        var m = document.querySelector('#menu-avisos span');
        if (m) m.textContent = t('titulo') + (pendientes().length ? ' (' + pendientes().length + ')' : '');
    }

    // ── Notificaciones ──
    function admite() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
    function suscripcion() {
        return navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); });
    }
    function enviar(cuerpo) {
        return fetch(root + 'api/avisos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) })
            .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); });
    }
    function bytes(b64) {
        var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/'));
        return Uint8Array.from(s, function (c) { return c.charCodeAt(0); });
    }
    function activar() {
        return Notification.requestPermission().then(function (p) {
            if (p !== 'granted') throw new Error('permiso');
            return navigator.serviceWorker.ready;
        }).then(function (reg) {
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(datos.clave) });
        }).then(function (s) {
            return enviar({ sub: s.toJSON(), idioma: lang() }).catch(function (e) { s.unsubscribe(); throw e; });
        });
    }
    function desactivar() {
        return suscripcion().then(function (s) {
            if (!s) return;
            return enviar({ baja: s.endpoint }).catch(function () {}).then(function () { return s.unsubscribe(); });
        });
    }

    function pintaNotificaciones(zona) {
        zona.textContent = '';
        function nota(k) { zona.appendChild(el('p', 'av-nota', t(k))); }
        var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
        if (ios && !navigator.standalone) return nota('ios');
        if (!admite()) return nota('no');
        if (!datos || !datos.clave) return;
        if (Notification.permission === 'denied') return nota('bloqueadas');
        function boton(texto, cls, accion) {
            var b = el('button', 'av-btn ' + cls, t(texto));
            b.onclick = function () {
                b.disabled = true; b.textContent = t('espera');
                accion().then(function () { pintaNotificaciones(zona); }, function (e) {
                    pintaNotificaciones(zona);
                    if (e.message !== 'permiso') zona.appendChild(el('p', 'av-nota', t('error')));
                });
            };
            zona.appendChild(b);
        }
        // El service worker puede no estar listo (modo privado, primera visita)
        suscripcion().then(function (s) {
            if (s && Notification.permission === 'granted') {
                nota('activadas');
                boton('desactivar', 'av-sec', desactivar);
                enviar({ sub: s.toJSON(), idioma: lang() }).catch(function () {});   // por si cambió el idioma
            } else {
                boton('activar', '', activar);
                nota('explica');
            }
        }).catch(function () { nota('no'); });
    }

    var abierto = null;
    function cerrar() { if (abierto) { abierto.remove(); abierto = null; document.removeEventListener('keydown', tecla); } }
    function tecla(e) { if (e.key === 'Escape') cerrar(); }

    function abrir() {
        cargar().then(function () {
            cerrar();
            var nuevos = pendientes().map(function (a) { return a.id; });
            var fondo = el('div', 'av-fondo'), caja = el('div', 'av-caja');
            caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-label', t('titulo'));
            var cab = el('div', 'av-cab'), x = el('button', 'av-x', '×');
            x.setAttribute('aria-label', t('cerrar')); x.onclick = cerrar;
            cab.appendChild(el('h2', '', '🔔 ' + t('titulo'))); cab.appendChild(x); caja.appendChild(cab);
            var lista = (datos && datos.avisos) || [];
            if (!lista.length) caja.appendChild(el('p', 'av-nota', t('vacio')));
            lista.slice(0, 8).forEach(function (a) {
                var item = el('a', 'av-item' + (nuevos.indexOf(a.id) >= 0 ? ' av-nuevo' : ''));
                item.href = destino(a);
                item.appendChild(el('b', '', a[lang()].titulo));
                item.appendChild(el('span', '', a[lang()].texto));
                item.addEventListener('click', function () { setTimeout(cerrar, 0); });
                caja.appendChild(item);
            });
            var zona = el('div'); caja.appendChild(zona); pintaNotificaciones(zona);
            fondo.appendChild(caja);
            fondo.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === fondo) cerrar(); });
            document.body.appendChild(fondo); abierto = fondo;
            document.addEventListener('keydown', tecla);
            x.focus({ preventScroll: true });
            marcar(lista.map(function (a) { return a.id; }));
            var franja = document.querySelector('.av-franja'); if (franja) franja.remove();
            if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
        });
    }

    function franja() {
        var p = pendientes();
        if (!p.length || document.querySelector('.av-franja')) return;
        var caja = el('div', 'pwa-bar pwa-note av-franja');
        caja.appendChild(el('span', '', '🔔 ' + (p.length === 1 ? p[0][lang()].titulo : t('nuevo') + ': ' + p[0][lang()].titulo + ' (+' + (p.length - 1) + ')')));
        var ver = el('button', '', t('ver')); ver.onclick = abrir; caja.appendChild(ver);
        var x = el('button', 'pwa-x', '×'); x.title = t('cerrar');
        x.onclick = function () { marcar(p.map(function (a) { return a.id; })); caja.remove(); };
        caja.appendChild(x);
        document.body.appendChild(caja);
    }

    var pidiendo = null;
    function cargar() {
        if (pidiendo) return pidiendo;
        pidiendo = fetch(root + 'api/avisos').then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (d) {
            if (!d || !Array.isArray(d.avisos)) return;
            datos = d;
            // Primera visita: nada es «nuevo»
            if (!vistos()) marcar(d.avisos.map(function (a) { return a.id; }));
            pintaPunto();
        }).catch(function () { pidiendo = null; });        // sin red o sin servidor: no pasa nada
        return pidiendo;
    }

    // Aviso de «Problemas Preparatorios»: la tarjeta tarda en aparecer, así que se espera para bajar hasta ella
    function irAPreparatorios() {
        // La app limpia la dirección al arrancar: pwa.js guarda antes el ancla con la que se entró
        if (location.hash !== '#prep-home' && window._pwaHash !== '#prep-home') return;
        window._pwaHash = '';
        var n = 0;
        (function esperar() {
            var b = document.getElementById('prep-home');
            if (b && b.offsetParent) b.scrollIntoView({ block: 'center' });
            else if (n++ < 40) setTimeout(esperar, 250);
        })();
    }

    window.SitialAvisos = { abrir: abrir };
    window.addEventListener('sitial:idioma', function () { setTimeout(pintaPunto, 0); });
    window.addEventListener('hashchange', irAPreparatorios);
    function iniciar() { irAPreparatorios(); cargar().then(franja); pintaPunto(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
