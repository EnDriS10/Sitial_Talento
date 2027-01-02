/* ══════════════════════════════════════════════════════════════
   app.js — la web se comporta como una app
   · En el teléfono: barra de pestañas abajo (Inicio, Medallas,
     Nacional, Banco, Más), panel «Más» que sube desde abajo y sin
     cabecera grande fuera del Inicio.
   · Instalada (pantalla de inicio): además, sin pie de página y con
     botón «Atrás».
   · Transiciones suaves entre pantallas.
   En el ordenador, dentro del navegador, no cambia nada.
   Lo carga pwa.js.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    if (window.SitialApp) return;
    var raiz = window._pwaRaiz || '/';
    var html = document.documentElement;
    var menu = document.querySelector('script[data-pagina]');
    var pagina = (menu && menu.dataset.pagina) || '';
    var seccion = (menu && menu.dataset.seccion) || 'inicio';
    var aqui = pagina === 'app' ? seccion : pagina;

    function en() {
        // igual que menu.js: lo elegido y, si no hay nada, el idioma del teléfono
        try { var g = localStorage.getItem('lang'); if (g) return g === 'en'; } catch (e) {}
        return (navigator.language || 'es').toLowerCase().indexOf('en') === 0;
    }
    function instalada() {
        return window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    }

    function svg(d) {
        return '<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    }
    var ICO = {
        inicio:   svg('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-6h4v6"/>'),
        medallas: svg('<circle cx="12" cy="15" r="6"/><path d="M8.5 10 5 3h5l2 5 2-5h5l-3.500 7"/><path d="M12 12.500v5"/>'),
        nacional: svg('<path d="M9 3h6"/><path d="M10 3v6.500L4.800 18.500A1.700 1.700 0 0 0 6.300 21h11.400a1.700 1.700 0 0 0 1.500-2.500L14 9.500V3"/><path d="M7.500 15h9"/>'),
        banco:    svg('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>'),
        mas:      svg('<circle cx="5" cy="12" r="1.400"/><circle cx="12" cy="12" r="1.400"/><circle cx="19" cy="12" r="1.400"/>')
    };

    // Pestañas: «en» lista las pantallas que dejan marcada esa pestaña
    var TABS = [
        { id: 'inicio',   ruta: '',                    es: 'Inicio',   en: 'Home',     aqui: ['inicio'] },
        { id: 'medallas', ruta: 'Historial_Medallas',  es: 'Medallas', en: 'Medals',   aqui: ['sitial', 'persona'] },
        { id: 'nacional', ruta: 'Olimpiada_Cubana',    es: 'Nacional', en: 'National', aqui: ['cnq', 'equipo'] },
        { id: 'banco',    ruta: 'Banco_Problemas',     es: 'Banco',    en: 'Problems', aqui: ['banco'] }
    ];
    var MAS = [
        { ico: '🔍', es: 'Resultados',  en: 'Results',       ruta: 'Historial_Eventos', aqui: 'eventos' },
        { ico: '🎯', es: 'Preselección', en: 'Pre-selection', ruta: 'Preseleccion',     aqui: 'preseleccion' },
        { ico: '🎓', es: 'Honor',       en: 'Hall of Fame',  ruta: 'Honor_Merece',      aqui: 'honor' },
        { ico: '📰', es: 'Noticias',    en: 'News',          ruta: 'noticias',          aqui: 'noticias' },
        { ico: '📸', es: 'Media',       en: 'Media',         ruta: 'media',             aqui: 'media' },
        { ico: '📌', es: 'Contacto',    en: 'Contact',       ruta: 'Contacto',          aqui: 'contacto' }
    ];
    var enTab = TABS.filter(function (t) { return t.aqui.indexOf(aqui) >= 0; })[0];

    var css = document.createElement('style');
    css.id = 'sa-estilos';
    css.textContent =
        '#sa-tabs,#sa-hoja,#sa-velo,#sa-atras{display:none}' +
        '@media (max-width:760px){' +
          'html.sa-on{--sa-alto:calc(58px + env(safe-area-inset-bottom,0px))}' +
          'html.sa-on body{padding-bottom:var(--sa-alto)!important}' +
          'html.sa-on #sa-tabs{display:grid;grid-template-columns:repeat(5,1fr);position:fixed;left:0;right:0;top:auto;bottom:0;margin:0;z-index:190;height:var(--sa-alto);' +
            'padding:0 2px env(safe-area-inset-bottom,0px);background:#0b2150;border-top:1px solid rgba(255,255,255,.1);view-transition-name:sa-tabs}' +
          '[data-theme="dark"].sa-on #sa-tabs,[data-theme="dark"] .sa-on #sa-tabs{background:#10161e}' +
          'html.sa-on.sa-teclado #sa-tabs{display:none}' +
          'html.sa-on.sa-teclado body{padding-bottom:0!important}' +
          // lo que flota abajo sube por encima de las pestañas
          'html.sa-on .pwa-bar:not(.pwa-off):not(.pwa-note){bottom:calc(var(--sa-alto) + 10px)}' +
          'html.sa-on .sc-fab{bottom:calc(var(--sa-alto) + 12px)}' +
          'html.sa-on .temp-musica{bottom:calc(var(--sa-alto) + 12px)}' +
          'html.sa-on .sim-chip,html.sa-on .dg-toast{bottom:calc(var(--sa-alto) + 80px)}' +
          'html.sa-on .eq-toast,html.sa-on #pv-fab{bottom:calc(var(--sa-alto) + 14px)}' +
          // barra superior de app: el nombre de la pantalla, sin el botón «Inicio» (está abajo)
          'html.sa-on #topbar-home-btn,html.sa-on #topbar-sep{display:none}' +
          'html.sa-on #topbar-titulo-seccion{font-size:15px;font-weight:700;color:#fff}' +
          'html.sa-on #topbar-titulo-seccion:empty::before{content:"Sitial"}' +
          'html.sa-on #topbar-hamburger{view-transition-name:sa-barra}' +
          // fuera del Inicio la cabecera grande se guarda: arriba queda solo la barra de la pantalla
          'html.sa-on:not([data-sa="inicio"]) header.sitial-cab{display:none}' +
        '}' +
        '#sa-tabs a,#sa-tabs button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-width:0;height:58px;' +
          'background:none;border:0;padding:0;margin:0;cursor:pointer;text-decoration:none;color:rgba(255,255,255,.6);font:600 10.5px/1.2 "DM Sans",system-ui,sans-serif}' +
        '#sa-tabs .sa-i{display:flex;align-items:center;justify-content:center;width:52px;height:28px;border-radius:999px;transition:background .18s,transform .12s}' +
        '#sa-tabs [aria-current]{color:#f0c84a}' +
        '#sa-tabs [aria-current] .sa-i{background:rgba(240,200,74,.18)}' +
        '#sa-tabs :active .sa-i{transform:scale(.9)}' +

        '#sa-velo.sa-si{display:block;position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.5)}' +
        '#sa-hoja.sa-si{display:block;position:fixed;left:0;right:0;bottom:0;z-index:99991;max-height:85dvh;overflow-y:auto;overscroll-behavior:contain;' +
          'background:#0b2150;color:#fff;border-radius:22px 22px 0 0;padding:8px 14px calc(18px + env(safe-area-inset-bottom,0px));animation:sa-sube .24s cubic-bezier(.2,.8,.2,1)}' +
        '[data-theme="dark"] #sa-hoja{background:#151c26}' +
        '@keyframes sa-sube{from{transform:translateY(100%)}}' +
        '@media (prefers-reduced-motion:reduce){#sa-hoja.sa-si{animation:none}}' +
        '#sa-hoja .sa-asa{width:38px;height:4px;border-radius:4px;background:rgba(255,255,255,.28);margin:0 auto 14px}' +
        '#sa-hoja .sa-rej{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 10px}' +
        '#sa-hoja .sa-rej>*{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:13px 4px;border-radius:14px;border:1px solid transparent;' +
          'background:rgba(255,255,255,.07);color:#fff;text-decoration:none;cursor:pointer;font:600 12px/1.25 "DM Sans",system-ui,sans-serif;text-align:center}' +
        '#sa-hoja .sa-rej>*:active{background:rgba(255,255,255,.16)}' +
        '#sa-hoja .sa-rej>[aria-current]{border-color:#f0c84a;color:#f0c84a}' +
        '#sa-hoja .sa-rej i{font-style:normal;font-size:23px;line-height:1}' +
        '#sa-hoja h2{font:700 11px "DM Sans",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.45);margin:4px 4px 8px}' +
        '#sa-hoja .sa-ayuda{font:500 13px/1.5 "DM Sans",system-ui,sans-serif;background:rgba(240,200,74,.14);border-radius:12px;padding:12px 14px;margin:0 0 4px}' +

        // Instalada: aspecto de aplicación
        'html.sa-app{-webkit-tap-highlight-color:transparent}' +
        'html.sa-app #topbar-hamburger,html.sa-app #sa-tabs,html.sa-app #sa-hoja{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
        'html.sa-app footer.sitial-pie{display:none}' +
        'html.sa-app #sa-atras{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;margin:0 2px 0 -8px;flex-shrink:0;background:none;border:0;cursor:pointer;color:#f0c84a}' +

        '@media print{#sa-tabs,#sa-hoja,#sa-velo{display:none!important}html.sa-on body{padding-bottom:0!important}}';
    document.head.appendChild(css);

    html.setAttribute('data-sa', aqui);
    if (pagina !== 'visor') html.classList.add('sa-on');   // la vista de un problema va a pantalla completa
    if (instalada()) html.classList.add('sa-app');

    // ── Barra de pestañas ──
    var tabs = document.createElement('div');        // no <nav>: algunas páginas dan estilo a todos los nav
    tabs.setAttribute('role', 'navigation');
    tabs.id = 'sa-tabs';
    var velo = document.createElement('div');
    velo.id = 'sa-velo';
    var hoja = document.createElement('div');
    hoja.id = 'sa-hoja';
    hoja.setAttribute('role', 'dialog');
    hoja.setAttribute('aria-modal', 'true');
    hoja.tabIndex = -1;

    function pintaTabs() {
        var ingles = en();
        tabs.setAttribute('aria-label', ingles ? 'Main sections' : 'Secciones principales');
        tabs.innerHTML = TABS.map(function (t) {
            return '<a href="' + raiz + t.ruta + '" data-tab="' + t.id + '"' + (t === enTab ? ' aria-current="page"' : '') + '><span class="sa-i">' + ICO[t.id] + '</span><span>' + (ingles ? t.en : t.es) + '</span></a>';
        }).join('') +
        '<button type="button" data-tab="mas" aria-haspopup="dialog"' + (enTab ? '' : ' aria-current="page"') + '><span class="sa-i">' + ICO.mas + '</span><span>' + (ingles ? 'More' : 'Más') + '</span></button>';
    }

    function pintaHoja() {
        var ingles = en();
        function b(accion, ico, texto) { return '<button type="button" data-a="' + accion + '"><i>' + ico + '</i><span>' + texto + '</span></button>'; }
        hoja.setAttribute('aria-label', ingles ? 'More' : 'Más');
        hoja.innerHTML = '<div class="sa-asa"></div><h2>' + (ingles ? 'Sections' : 'Secciones') + '</h2><div class="sa-rej">' +
            MAS.map(function (x) {
                return '<a href="' + raiz + x.ruta + '"' + (x.aqui === aqui ? ' aria-current="page"' : '') + '><i>' + x.ico + '</i><span>' + (ingles ? x.en : x.es) + '</span></a>';
            }).join('') +
            '</div><h2>' + (ingles ? 'App' : 'Aplicación') + '</h2><div class="sa-rej">' +
            b('buscar', '🔎', ingles ? 'Search' : 'Buscar') +
            b('avisos', '🔔', ingles ? 'Alerts' : 'Avisos') +
            b('compartir', '📤', ingles ? 'Share' : 'Compartir') +
            b('tema', '🌓', ingles ? 'Theme' : 'Tema') +
            b('idioma', '🌐', ingles ? 'Español' : 'English') +
            (instalada() ? '' : b('instalar', '📲', ingles ? 'Install app' : 'Instalar app')) +
            '</div><p class="sa-ayuda" hidden></p>';
    }

    // El panel «Más» se cierra con el botón «Atrás» del teléfono, como en una app
    var abierta = false;
    function abrir() {
        if (abierta) return;
        if (window.cerrarMenu) window.cerrarMenu();
        pintaHoja();
        abierta = true;
        velo.classList.add('sa-si'); hoja.classList.add('sa-si');
        try { history.pushState({ saHoja: 1 }, ''); } catch (e) {}
        hoja.focus();
    }
    function ocultar() {
        abierta = false;
        velo.classList.remove('sa-si'); hoja.classList.remove('sa-si');
    }
    function cerrar(despues) {
        if (!abierta) return;
        ocultar();
        if (history.state && history.state.saHoja) {
            if (despues) addEventListener('popstate', function () { setTimeout(despues, 0); }, { once: true });
            history.back();
        } else if (despues) despues();
    }
    addEventListener('popstate', function () { if (abierta) ocultar(); });

    function pulsar(id) { var b = document.getElementById(id); if (b) b.click(); }
    function ayuda(texto) {
        var p = hoja.querySelector('.sa-ayuda');
        p.textContent = texto; p.hidden = false; p.scrollIntoView({ block: 'nearest' });
    }
    var ACCIONES = {
        buscar: function () { cerrar(function () { window.scrollTo(0, 0); pulsar('search-toggle'); }); },
        avisos: function () { cerrar(function () { if (window.SitialAvisos) window.SitialAvisos.abrir(); }); },
        tema: function () { pulsar('theme-toggle'); },
        idioma: function () { pulsar('lang-toggle'); pintaTabs(); pintaHoja(); },
        compartir: function () {
            var datos = { title: document.title, url: location.href };
            if (navigator.share) navigator.share(datos).catch(function () {});
            else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { ayuda(en() ? 'Link copied.' : 'Enlace copiado.'); });
            else ayuda(location.href);
        },
        instalar: function () {
            if (window._pwaInstall && window._pwaInstall()) { cerrar(); return; }
            var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
            ayuda(ios
                ? (en() ? 'In Safari tap Share ⬆️ and then “Add to Home Screen”.' : 'En Safari toca Compartir ⬆️ y después «Añadir a pantalla de inicio».')
                : (en() ? 'Open the browser menu ⋮ and choose “Install app” or “Add to Home screen”.' : 'Abre el menú ⋮ del navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio».'));
        }
    };
    hoja.addEventListener('click', function (e) {
        var b = e.target.closest('[data-a]');
        if (b) { ACCIONES[b.dataset.a](); return; }
        var a = e.target.closest('a');
        // reemplaza la entrada del panel: «Atrás» vuelve a la pantalla de antes, no al panel
        if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); ocultar(); location.replace(a.href); }
    });
    velo.addEventListener('click', function () { cerrar(); });
    // El menú de arriba cierra con cualquier toque de fuera; estas piezas no deben verse afectadas
    tabs.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tab]');
        if (!t) return;
        if (t.dataset.tab === 'mas') { abrir(); return; }
        // tocar la pestaña en la que ya estás sube al principio
        var destino = new URL(t.href, location.href).pathname;
        if (t.getAttribute('aria-current') && destino === location.pathname) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrar(); });

    // Al escribir, las pestañas no tapan el teclado
    function escribe(el) {
        return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|file|color)$/i.test(el.type)));
    }
    document.addEventListener('focusin', function (e) { if (escribe(e.target)) html.classList.add('sa-teclado'); });
    document.addEventListener('focusout', function () {
        setTimeout(function () { if (!escribe(document.activeElement)) html.classList.remove('sa-teclado'); }, 50);
    });

    // Instalada: botón «Atrás» (el iPhone no tiene uno propio)
    function ponerAtras() {
        var barra = document.getElementById('topbar-hamburger');
        if (!barra || !html.classList.contains('sa-app') || aqui === 'inicio' || pagina === 'visor' || history.length < 2) return;
        if (document.getElementById('sa-atras') || barra.querySelector('.topbar-volver:not([style*="none"])')) return;
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'sa-atras';
        b.setAttribute('aria-label', en() ? 'Back' : 'Atrás');
        b.innerHTML = svg('<path d="M15 5l-7 7 7 7"/>');
        b.addEventListener('click', function (e) { e.stopPropagation(); history.back(); });
        barra.insertBefore(b, barra.firstChild);
    }

    function montar() {
        pintaTabs();
        document.body.appendChild(tabs);
        document.body.appendChild(velo);
        document.body.appendChild(hoja);
        ponerAtras();
        window.dispatchEvent(new Event('resize'));   // recoloca el botón del chat
    }
    if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
    addEventListener('sitial:idioma', pintaTabs);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#lang-toggle')) setTimeout(pintaTabs, 0); });

    window.SitialApp = { abrirMas: abrir, cerrarMas: function () { cerrar(); } };
})();
