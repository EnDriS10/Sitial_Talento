/* ══════════════════════════════════════════════════════════════
   app.js — la app instalada (y solo ella)
   En el navegador, del ordenador o del teléfono, no hace nada.
   Instalada en el teléfono o la tableta:
   · barra de pestañas abajo y panel «Más»;
   · Inicio propio: buscar, novedades, accesos, problema del día
     y lo último que has visto;
   · sin cabecera grande ni pie, y con botón «Atrás»;
   · Taller (app-taller.js), racha diaria, Guardados (⭐) y
     tirar hacia abajo para actualizar en el iPhone.
   Lo carga pwa.js.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    if (window.SitialApp) return;
    // Solo la app instalada en un teléfono o tableta: la web se queda como está
    var instalada = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    var tactil = window.matchMedia && matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    if (!instalada || !tactil) return;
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
        '#sa-velo,#sa-hoja{display:none}' +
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
          'html.sa-on header.sitial-cab,html.sa-on footer.sitial-pie{display:none}' +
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
        'html.sa-app #sa-atras{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;margin:0 2px 0 -8px;flex-shrink:0;background:none;border:0;cursor:pointer;color:#f0c84a}' +

        // Inicio propio: sustituye a la portada y a las tarjetas de la web
        'html.sa-on #inicio .hm-hero,html.sa-on #inicio .hm-grupo,html.sa-on #inicio .hm-sep{display:none}' +
        'html.sa-on[data-sa="inicio"] #topbar-titulo-seccion{font-size:0!important}' +
        'html.sa-on[data-sa="inicio"] #topbar-titulo-seccion::after{content:"Sitial";font-size:18px}' +
        '#sa-inicio{max-width:640px;margin:0 auto;padding:16px 14px 6px;font-family:"DM Sans",system-ui,sans-serif;color:var(--text-main,#04122b)}' +
        '[data-theme="dark"] #sa-inicio{color:#e8ecf5}' +
        '#sa-inicio .sa-saludo{font-size:24px;font-weight:700;margin:0 0 12px}' +
        '#sa-inicio .sa-buscar{display:block;width:100%;text-align:left;font:500 15px "DM Sans",system-ui,sans-serif;color:inherit;opacity:.8;' +
          'background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.3);border-radius:14px;padding:14px;margin:0 0 14px;cursor:pointer}' +
        '#sa-inicio .sa-accesos{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 6px;margin:0 0 16px}' +
        '#sa-inicio .sa-accesos a{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-decoration:none;color:inherit;font-size:11.5px;font-weight:600;text-align:center}' +
        '#sa-inicio .sa-accesos i{display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:18px;font-style:normal;font-size:25px;background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25)}' +
        '#sa-inicio .sa-accesos span{max-width:100%;overflow:hidden;text-overflow:ellipsis}' +
        '#sa-inicio .sa-accesos a:active i{transform:scale(.92)}' +
        '#sa-inicio .sa-dia{display:block;width:100%;text-align:left;border:0;border-radius:18px;padding:16px 18px;cursor:pointer;background:linear-gradient(135deg,#0b2150,#04122b);color:#fff;font-family:inherit}' +
        '#sa-inicio .sa-dia b{display:block;font-size:16px;margin-bottom:3px}#sa-inicio .sa-dia span{font-size:13px;color:#f0c84a}' +
        '#sa-inicio h2{font:700 11px "DM Sans",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.55;margin:20px 4px 8px}' +
        '#sa-inicio .sa-fila{display:block;text-decoration:none;color:inherit;background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25);border-radius:14px;padding:11px 14px;margin:0 0 8px}' +
        '#sa-inicio .sa-fila b{display:block;font-size:14px}#sa-inicio .sa-fila span{display:block;font-size:12.5px;opacity:.7}' +
        '#sa-inicio .sa-tira{display:flex;gap:8px;overflow-x:auto;padding:0 0 6px;scrollbar-width:none}' +
        '#sa-inicio .sa-tira a{flex:0 0 auto;max-width:190px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none;color:inherit;font-size:13px;' +
          'background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.3);border-radius:999px;padding:9px 14px}' +
        // racha, taller, avance
        '#sa-inicio .sa-racha{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding:12px 14px;border-radius:16px;background:rgba(240,200,74,.16);border:1px solid rgba(240,200,74,.45)}' +
        '#sa-inicio .sa-racha b{display:block;font-size:17px}#sa-inicio .sa-racha span{font-size:12px;opacity:.75}' +
        '#sa-inicio .sa-puntos{display:flex;gap:4px;flex-shrink:0}#sa-inicio .sa-puntos i{width:9px;height:9px;border-radius:50%;background:rgba(128,140,170,.35)}#sa-inicio .sa-puntos i.si{background:#e8912d}' +
        '#sa-inicio .sa-taller{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}' +
        '#sa-inicio .sa-taller button{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;padding:13px 2px;border-radius:16px;cursor:pointer;color:inherit;' +
          'background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25);font:600 11.5px "DM Sans",system-ui,sans-serif}' +
        '#sa-inicio .sa-taller i{font-style:normal;font-size:24px}#sa-inicio .sa-taller button:active,#sa-inicio .sa-dia:active,#sa-inicio .sa-fila:active{transform:scale(.97)}' +
        '#sa-inicio .sa-taller button,#sa-inicio .sa-dia,#sa-inicio .sa-fila,#sa-inicio .sa-accesos i{transition:transform .12s}' +
        '#sa-inicio .sa-avance{margin-top:14px}#sa-inicio .sa-avance em{display:block;height:7px;border-radius:7px;background:rgba(128,140,170,.25);overflow:hidden;margin-top:8px}#sa-inicio .sa-avance em i{display:block;height:100%;background:#22a55b}' +
        '#sa-inicio>*{animation:sa-entra .32s ease-out backwards}#sa-inicio>:nth-child(3){animation-delay:.04s}#sa-inicio>:nth-child(4){animation-delay:.08s}#sa-inicio>:nth-child(5){animation-delay:.12s}#sa-inicio>:nth-child(n+6){animation-delay:.16s}' +
        '#sa-inicio.sa-quieto>*{animation:none}' +
        '@keyframes sa-entra{from{opacity:0;transform:translateY(12px)}}' +
        // pantalla del Taller
        '#sa-pantalla{position:fixed;inset:0;z-index:99980;display:flex;flex-direction:column;background:var(--bg,#f4f3ee);color:var(--text-main,#04122b);font-family:"DM Sans",system-ui,sans-serif;animation:sa-lado .22s ease-out}' +
        '[data-theme="dark"] #sa-pantalla{background:#0d1117;color:#e8ecf5}' +
        '@keyframes sa-lado{from{transform:translateX(30%);opacity:0}}' +
        '#sa-pantalla>header{display:flex;align-items:center;gap:6px;flex-shrink:0;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;background:#0b2150;color:#fff}' +
        '#sa-pantalla>header button{background:none;border:0;color:#f0c84a;width:38px;height:38px;display:flex;align-items:center;justify-content:center;cursor:pointer}#sa-pantalla>header b{font-size:17px}' +
        '#sa-pantalla .sa-cuerpo{flex:1;overflow-y:auto;overscroll-behavior:contain;width:100%;max-width:640px;margin:0 auto;box-sizing:border-box;padding:12px 14px calc(30px + env(safe-area-inset-bottom,0px))}' +
        'html.sa-con-pantalla{overflow:hidden}' +
        // estrella, nota y tirar para actualizar
        '#sa-estrella{background:rgba(255,255,255,.1);border:0;border-radius:8px;width:30px;height:30px;color:#f0c84a;font-size:19px;line-height:1;cursor:pointer;flex-shrink:0}' +
        '#sa-nota{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--sa-alto,0px) + 20px);z-index:99995;background:#04122b;color:#fff;border-radius:999px;padding:10px 18px;font:600 13px "DM Sans",system-ui,sans-serif;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.3)}' +
        '#sa-tirar{position:fixed;left:50%;top:10px;z-index:99995;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#fff;color:#0b2150;font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
        '#sa-tirar.sa-listo{background:#f0c84a}' +
        '@media (prefers-reduced-motion:reduce){#sa-inicio>*,#sa-pantalla{animation:none!important}}' +
        '@media print{#sa-tabs,#sa-hoja,#sa-velo{display:none!important}html.sa-on body{padding-bottom:0!important}}';
    document.head.appendChild(css);

    html.setAttribute('data-sa', aqui);
    html.classList.add('sa-app');
    if (pagina !== 'visor') html.classList.add('sa-on');   // la vista de un problema va a pantalla completa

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
            b('taller', '⚗️', ingles ? 'Workshop' : 'Taller') +
            b('buscar', '🔎', ingles ? 'Search' : 'Buscar') +
            b('avisos', '🔔', ingles ? 'Alerts' : 'Avisos') +
            b('compartir', '📤', ingles ? 'Share' : 'Compartir') +
            b('tema', '🌓', ingles ? 'Theme' : 'Tema') +
            b('idioma', '🌐', ingles ? 'Español' : 'English') +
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
        taller: function () { cerrar(function () { abrirTaller('masa'); }); },
        buscar: function () { cerrar(function () { window.scrollTo(0, 0); pulsar('search-toggle'); }); },
        avisos: function () { cerrar(function () { if (window.SitialAvisos) window.SitialAvisos.abrir(); }); },
        tema: function () { pulsar('theme-toggle'); },
        idioma: function () { pulsar('lang-toggle'); repinta(); pintaHoja(); },
        compartir: function () {
            var datos = { title: document.title, url: location.href };
            if (navigator.share) navigator.share(datos).catch(function () {});
            else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { ayuda(en() ? 'Link copied.' : 'Enlace copiado.'); });
            else ayuda(location.href);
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
        vibrar(8);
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
        if (!barra || aqui === 'inicio' || pagina === 'visor' || history.length < 2) return;
        if (document.getElementById('sa-atras') || barra.querySelector('.topbar-volver:not([style*="none"])')) return;
        var b = document.createElement('button');
        b.type = 'button'; b.id = 'sa-atras';
        b.setAttribute('aria-label', en() ? 'Back' : 'Atrás');
        b.innerHTML = svg('<path d="M15 5l-7 7 7 7"/>');
        b.addEventListener('click', function (e) { e.stopPropagation(); history.back(); });
        barra.insertBefore(b, barra.firstChild);
    }

    function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

    // ── Taller: pantalla completa que se cierra con «Atrás» ──
    var pantalla = null;
    function cargar(src, listo) {
        if (listo()) return Promise.resolve();
        return new Promise(function (ok, mal) {
            var s = document.createElement('script');
            s.src = raiz + src; s.onload = ok;
            s.onerror = function () { s.remove(); mal(); };
            document.head.appendChild(s);
        });
    }
    function cerrarPantalla() {
        if (!pantalla) return;
        pantalla.remove(); pantalla = null;
        html.classList.remove('sa-con-pantalla');
        pintaInicio();
    }
    function abrirTaller(cual) {
        if (pantalla) return;
        var ingles = en();
        pantalla = el('div'); pantalla.id = 'sa-pantalla';
        pantalla.setAttribute('role', 'dialog'); pantalla.setAttribute('aria-modal', 'true');
        var cab = el('header'), volver = el('button'), cuerpo = el('div', 'sa-cuerpo');
        volver.type = 'button'; volver.innerHTML = svg('<path d="M15 5l-7 7 7 7"/>');
        volver.setAttribute('aria-label', ingles ? 'Back' : 'Atrás');
        volver.addEventListener('click', function () { if (history.state && history.state.saPantalla) history.back(); else cerrarPantalla(); });
        cab.appendChild(volver); cab.appendChild(el('b', '', ingles ? 'Workshop' : 'Taller'));
        pantalla.appendChild(cab); pantalla.appendChild(cuerpo);
        document.body.appendChild(pantalla);
        html.classList.add('sa-con-pantalla');
        try { history.pushState({ saPantalla: 1 }, ''); } catch (e) {}
        window._soloElementos = !document.getElementById('pv-tabla-periodica');
        cargar('Assets/js/funciones/tabla-periodica.js', function () { return window.SitialElementos; })
            .then(function () { return cargar('Assets/js/comun/app-taller.js', function () { return window.SitialTaller; }); })
            .then(function () {
                if (pantalla) window.SitialTaller.montar(cuerpo, { ingles: ingles, cual: cual, elementos: window.SitialElementos, alTerminarReto: sumarDia });
            })
            .catch(function () { cuerpo.textContent = ingles ? 'Could not load. Try again with connection.' : 'No se pudo cargar. Prueba de nuevo con conexión.'; });
    }
    addEventListener('popstate', function () { if (pantalla && !(history.state && history.state.saPantalla)) cerrarPantalla(); });

    // ── Racha: un día cuenta al abrir el problema del día o terminar un reto ──
    function clave(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function haceDias(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return clave(d); }
    function racha() {
        var dias = guardado('saRacha'), hoy = dias.indexOf(haceDias(0)) >= 0, n = 0;
        while (dias.indexOf(haceDias(n + (hoy ? 0 : 1))) >= 0) n++;
        return { n: n, hoy: hoy, dias: dias };
    }
    function sumarDia() {
        var dias = guardado('saRacha'), hoy = haceDias(0);
        if (dias.indexOf(hoy) >= 0) return;
        dias.push(hoy);
        try { localStorage.setItem('saRacha', JSON.stringify(dias.slice(-400))); } catch (e) {}
    }

    // ── Guardados: estrella en fichas, equipos y problemas ──
    function direccion() { return location.pathname + location.search; }
    function tituloPantalla() {
        var t = document.getElementById('topbar-titulo-seccion');
        var s = ((t && t.textContent) || document.title.split(/[·|—]/)[0]).trim();
        return s.replace(/^📝\s*/, '').slice(0, 70);
    }
    function esFavorito() { return guardado('saFavs').some(function (v) { return v.u === direccion(); }); }
    function ponerEstrella() {
        var derecha = document.getElementById('topbar-right');
        if (['persona', 'equipo', 'visor'].indexOf(pagina) < 0 || !derecha || document.getElementById('sa-estrella')) return;
        var b = el('button'); b.type = 'button'; b.id = 'sa-estrella';
        function pintar() {
            var si = esFavorito();
            b.textContent = si ? '★' : '☆';
            b.setAttribute('aria-pressed', String(si));
            b.setAttribute('aria-label', en() ? 'Save' : 'Guardar');
        }
        b.addEventListener('click', function (e) {
            e.stopPropagation();
            var lista = guardado('saFavs'), u = direccion(), si = esFavorito();
            lista = lista.filter(function (v) { return v.u !== u; });
            if (!si) lista.unshift({ u: u, t: tituloPantalla() || u });
            try { localStorage.setItem('saFavs', JSON.stringify(lista.slice(0, 60))); } catch (err) {}
            vibrar(12); pintar();
            avisar(si ? (en() ? 'Removed' : 'Quitado de Guardados') : (en() ? 'Saved to your home screen' : 'Guardado en tu Inicio'));
        });
        pintar();
        derecha.insertBefore(b, derecha.firstChild);
    }
    function avisar(texto) {
        var previo = document.getElementById('sa-nota');
        if (previo) previo.remove();
        var n = el('div', '', texto); n.id = 'sa-nota'; n.setAttribute('role', 'status');
        document.body.appendChild(n);
        setTimeout(function () { n.remove(); }, 1900);
    }

    // ── Tirar hacia abajo para actualizar (el iPhone no lo trae en las apps instaladas) ──
    function tirarParaActualizar() {
        if (window.navigator.standalone !== true) return;
        var x0, y0, activo = false, bola = null, listo = false;
        function fin() { if (bola) bola.remove(); bola = null; activo = false; listo = false; }
        function arriba(n) {
            if (n.closest && n.closest('#menu-panel,#sa-hoja,#sa-pantalla,[role="dialog"],input,textarea,select,canvas')) return false;
            for (; n && n !== document.body; n = n.parentElement) if (n.scrollTop > 0) return false;
            return window.scrollY <= 0;
        }
        document.addEventListener('touchstart', function (e) {
            fin();
            if (e.touches.length !== 1 || !arriba(e.target)) return;
            x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; activo = true;
        }, { passive: true });
        document.addEventListener('touchmove', function (e) {
            if (!activo) return;
            var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
            if (dy < 12 || Math.abs(dx) > dy || window.scrollY > 0) { if (bola) { bola.remove(); bola = null; } listo = false; return; }
            if (!bola) { bola = el('div', '', '↻'); bola.id = 'sa-tirar'; document.body.appendChild(bola); }
            listo = dy > 110;
            bola.style.transform = 'translate(-50%,' + Math.min(dy * .5, 70) + 'px) rotate(' + dy * 2 + 'deg)';
            bola.classList.toggle('sa-listo', listo);
        }, { passive: true });
        document.addEventListener('touchend', function () { var si = listo; fin(); if (si) location.reload(); }, { passive: true });
        document.addEventListener('touchcancel', fin, { passive: true });
    }

    // ── Inicio de la app ──
    var ACCESOS = [
        { ico: '🔍', es: 'Resultados', en: 'Results', ruta: 'Historial_Eventos' },
        { ico: '👥', es: 'Equipos', en: 'Teams', ruta: 'Olimpiada_Cubana/Equipos' },
        { ico: '🏆', es: 'Ranking', en: 'Ranking', ruta: 'Olimpiada_Cubana/Ranking' },
        { ico: '📄', es: 'Exámenes', en: 'Exams', ruta: 'Olimpiada_Cubana/Concursos' },
        { ico: '🎯', es: 'Preselección', en: 'Pre-selection', ruta: 'Preseleccion' },
        { ico: '🎓', es: 'Honor', en: 'Hall of Fame', ruta: 'Honor_Merece' },
        { ico: '📰', es: 'Noticias', en: 'News', ruta: 'noticias' },
        { ico: '📸', es: 'Media', en: 'Media', ruta: 'media' }
    ];
    function guardado(clave) {
        try { var v = JSON.parse(localStorage.getItem(clave)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
    }
    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto) e.textContent = texto;
        return e;
    }
    function enlace(cls, url, titulo, texto) {
        var a = el('a', cls); a.href = url;
        a.appendChild(el('b', '', titulo));
        if (texto) a.appendChild(el('span', '', texto));
        return a;
    }
    function pintaInicio() {
        var caja = document.getElementById('sa-inicio');
        if (!caja) return;
        var ingles = en(), h = new Date().getHours();
        if (caja.firstChild && Date.now() - pintado > 600) caja.classList.add('sa-quieto');
        pintado = pintado || Date.now();
        caja.textContent = '';
        caja.appendChild(el('p', 'sa-saludo', h >= 6 && h < 12 ? (ingles ? 'Good morning' : 'Buenos días') : h >= 12 && h < 20 ? (ingles ? 'Good afternoon' : 'Buenas tardes') : (ingles ? 'Good evening' : 'Buenas noches')));

        var buscar = el('button', 'sa-buscar', '🔎  ' + (ingles ? 'Search people, teams, years…' : 'Buscar personas, equipos, años…'));
        buscar.type = 'button';
        buscar.addEventListener('click', function (e) { e.stopPropagation(); if (window.SitialBuscar) window.SitialBuscar.abrir(); else pulsar('search-toggle'); });
        caja.appendChild(buscar);

        // racha: los últimos siete días
        var r = racha(), tarjeta = el('div', 'sa-racha');
        var txt = el('div');
        txt.appendChild(el('b', '', '🔥 ' + r.n + (ingles ? (r.n === 1 ? ' day' : ' days') : (r.n === 1 ? ' día' : ' días'))));
        txt.appendChild(el('span', '', r.hoy ? (ingles ? 'Done for today' : 'Hoy ya cuenta')
            : (ingles ? 'Open the daily problem or finish a quiz' : 'Abre el problema del día o haz un reto')));
        tarjeta.appendChild(txt);
        var puntos = el('div', 'sa-puntos');
        puntos.setAttribute('aria-hidden', 'true');
        for (var i = 6; i >= 0; i--) puntos.appendChild(el('i', r.dias.indexOf(haceDias(i)) >= 0 ? 'si' : ''));
        tarjeta.appendChild(puntos);
        caja.appendChild(tarjeta);

        var rej = el('div', 'sa-accesos');
        ACCESOS.forEach(function (x) {
            var a = el('a'); a.href = raiz + x.ruta;
            a.appendChild(el('i', '', x.ico)); a.appendChild(el('span', '', ingles ? x.en : x.es));
            rej.appendChild(a);
        });
        caja.appendChild(rej);

        var dia = el('button', 'sa-dia');
        dia.type = 'button';
        dia.appendChild(el('b', '', ingles ? '🧠 Problem of the day' : '🧠 Problema del día'));
        dia.appendChild(el('span', '', ingles ? 'A new one every day →' : 'Uno nuevo cada día →'));
        dia.addEventListener('click', function () { sumarDia(); if (window._inicioIr) window._inicioIr('dia'); });
        caja.appendChild(dia);

        // Taller: solo en la app y sin conexión
        caja.appendChild(el('h2', '', ingles ? 'Workshop · works offline' : 'Taller · sin conexión'));
        var taller = el('div', 'sa-taller');
        [['masa', '⚖️', 'Masa molar', 'Molar mass'], ['elementos', '⚛️', 'Elementos', 'Elements'], ['reto', '🎮', 'Reto', 'Quiz'], ['datos', '📐', 'Constantes', 'Constants']].forEach(function (x) {
            var b = el('button'); b.type = 'button'; b.setAttribute('data-taller', x[0]);
            b.appendChild(el('i', '', x[1])); b.appendChild(el('span', '', ingles ? x[3] : x[2]));
            b.addEventListener('click', function () { abrirTaller(x[0]); });
            taller.appendChild(b);
        });
        caja.appendChild(taller);

        // Banco: cuánto llevas
        if (totalProblemas) {
            var hechos = Math.min(guardado('bpResueltos').length, totalProblemas);
            var av = enlace('sa-fila sa-avance', raiz + 'Banco_Problemas', ingles ? 'Your progress in the Problem Bank' : 'Tu avance en el Banco',
                hechos + (ingles ? ' of ' : ' de ') + totalProblemas + (ingles ? ' solved' : ' resueltos'));
            var linea = el('em'), lleno = el('i'); lleno.style.width = (100 * hechos / totalProblemas) + '%';
            linea.appendChild(lleno); av.appendChild(linea);
            caja.appendChild(av);
        }

        var favs = guardado('saFavs');
        if (favs.length) {
            caja.appendChild(el('h2', '', ingles ? '★ Saved' : '★ Guardados'));
            favs.slice(0, 12).forEach(function (v) { caja.appendChild(enlace('sa-fila', v.u, v.t)); });
        }

        var nuevas = guardado('saNovedades');
        if (nuevas.length) {
            caja.appendChild(el('h2', '', ingles ? 'Latest' : 'Novedades'));
            nuevas.forEach(function (a) {
                var t = a[ingles ? 'en' : 'es'];
                // en el propio Inicio, «#algo» baja a ese apartado
                caja.appendChild(enlace('sa-fila', a.url.charAt(0) === '#' ? location.pathname + a.url : raiz + a.url, t.titulo, t.texto));
            });
        }
        var vistas = guardado('saVistos');
        if (vistas.length) {
            caja.appendChild(el('h2', '', ingles ? 'Recently viewed' : 'Visto hace poco'));
            var tira = el('div', 'sa-tira');
            vistas.forEach(function (v) { tira.appendChild(enlace('', v.u, v.t)); });
            caja.appendChild(tira);
        }
    }
    var totalProblemas = 0, pintado = 0;
    function contarProblemas() {
        fetch(raiz + 'Problem_Data/problemas_data.html').then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (texto) {
            var datos = new DOMParser().parseFromString(texto, 'text/html').getElementById('problemas-data');
            totalProblemas = new Function(datos.textContent + '\n;return datosProblemas;')().filter(function (p) { return p.id && p.enunciado; }).length;
            pintaInicio();
        }).catch(function () {});
    }
    // Atajos del icono de la app (manifest): ?sa=dia y ?sa=taller
    function atajo() {
        var que = new URLSearchParams(location.search).get('sa');
        if (!que) return;
        history.replaceState(history.state, '', location.pathname + location.hash);
        if (que === 'taller') abrirTaller('masa');
        else if (que === 'dia' && window._inicioIr) { sumarDia(); window._inicioIr('dia'); }
    }
    function montarInicio() {
        var inicio = document.getElementById('inicio');
        if (aqui !== 'inicio' || !inicio) return;
        var caja = el('section'); caja.id = 'sa-inicio';
        inicio.insertBefore(caja, inicio.firstChild);
        pintaInicio();
        contarProblemas();
        atajo();
        fetch(raiz + 'api/avisos').then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (d) {
            var lista = (d.avisos || []).slice(0, 3);
            try { localStorage.setItem('saNovedades', JSON.stringify(lista)); } catch (e) {}
            pintaInicio();
        }).catch(function () {});           // sin conexión quedan las últimas guardadas
    }

    // Fichas, equipos y problemas que se abren: para «Visto hace poco»
    function recordar() {
        if (['persona', 'equipo', 'visor'].indexOf(pagina) < 0) return;
        var h1 = document.getElementById('topbar-titulo-seccion');
        var titulo = ((h1 && h1.textContent) || document.title.split(/[·|—]/)[0]).trim();
        if (!titulo) return;
        var u = location.pathname + location.search;
        var lista = guardado('saVistos').filter(function (v) { return v.u !== u && v.t !== titulo; });
        lista.unshift({ u: u, t: titulo.slice(0, 60) });
        try { localStorage.setItem('saVistos', JSON.stringify(lista.slice(0, 6))); } catch (e) {}
    }
    addEventListener('pagehide', recordar);
    // al volver atrás la pantalla sale de memoria: se repinta «Visto hace poco»
    addEventListener('pageshow', function (e) { if (e.persisted) pintaInicio(); });

    function montar() {
        montarInicio();
        pintaTabs();
        document.body.appendChild(tabs);
        document.body.appendChild(velo);
        document.body.appendChild(hoja);
        ponerAtras();
        ponerEstrella();
        tirarParaActualizar();
        window.dispatchEvent(new Event('resize'));   // recoloca el botón del chat
    }
    if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
    function repinta() { pintaTabs(); pintaInicio(); }
    addEventListener('sitial:idioma', repinta);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#lang-toggle')) setTimeout(repinta, 0); });

    window.SitialApp = { taller: abrirTaller, abrirMas: abrir, cerrarMas: function () { cerrar(); } };
})();
