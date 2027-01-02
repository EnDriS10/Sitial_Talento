/* ══════════════════════════════════════════════════════════════
   app.js — la app instalada (y solo ella)
   En el navegador, del ordenador o del teléfono, no hace nada.
   Instalada en el teléfono o la tableta:
   · barra de pestañas abajo y panel «Más»;
   · Inicio propio: buscar, novedades, accesos, problema del día
     y lo último que has visto;
   · sin cabecera grande ni pie, y con botón «Atrás»;
   · racha y monedas (app-juego.js), Guardados (⭐) y tirar
     hacia abajo para actualizar en el iPhone.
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
        // racha, tienda, avance
        '#sa-inicio .sa-racha{display:flex;width:100%;text-align:left;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding:13px 14px;border-radius:16px;cursor:pointer;color:inherit;font-family:inherit;background:rgba(240,200,74,.16);border:1px solid rgba(240,200,74,.45)}' +
        '#sa-inicio .sa-racha b{display:block;font-size:22px}#sa-inicio .sa-racha span{display:block;font-size:12px;opacity:.75}#sa-inicio .sa-racha small{display:block;font-size:11px;font-weight:700;opacity:.8}' +
        '#sa-inicio .sa-lado{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;white-space:pre}#sa-inicio .sa-lado strong{font-size:14px}' +
        '#sa-inicio .sa-puntos{display:flex;gap:4px}#sa-inicio .sa-puntos i{width:9px;height:9px;border-radius:50%;background:rgba(128,140,170,.35)}#sa-inicio .sa-puntos i.si{background:#e8912d}#sa-inicio .sa-puntos i.salvo{background:#3b8ef0}' +
        '#sa-inicio .sa-dia:active,#sa-inicio .sa-fila:active,#sa-inicio .sa-racha:active{transform:scale(.97)}' +
        '#sa-inicio .sa-racha,#sa-inicio .sa-dia,#sa-inicio .sa-fila,#sa-inicio .sa-accesos i{transition:transform .12s}' +
        '.sa-cifras{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sa-cifras div{text-align:center;padding:12px 2px;border-radius:14px;background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25);min-width:0}.sa-cifras b{display:block;font-size:16px;white-space:nowrap}.sa-cifras span{font-size:10.5px;opacity:.65}' +
        '#sa-pantalla h2{font:700 11px "DM Sans",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.55;margin:22px 4px 10px}' +
        '.sa-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;text-align:center}.sa-cal em{font-style:normal;font-size:11px;opacity:.5}' +
        '.sa-cal i{font-style:normal;font-size:12px;aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:10px;background:rgba(128,140,170,.14)}' +
        '.sa-cal i.si{background:#e8912d;color:#fff;font-weight:700}.sa-cal i.salvo{background:#3b8ef0}.sa-cal i.hoy{outline:2px solid #f0c84a;outline-offset:1px}.sa-cal i.futuro{opacity:.35}' +
        '.sa-articulo{display:flex;align-items:center;gap:12px;padding:12px;margin:0 0 8px;border-radius:14px;background:var(--card-bg,#fff);border:1px solid rgba(128,140,170,.25)}' +
        '.sa-articulo>i{font-style:normal;font-size:24px}.sa-articulo>div{flex:1;min-width:0}.sa-articulo b{display:block;font-size:14px}.sa-articulo span{display:block;font-size:12px;opacity:.65}' +
        '.sa-articulo button{border:0;border-radius:999px;padding:9px 14px;background:#f0c84a;color:#04122b;font:700 13px "DM Sans",system-ui,sans-serif;cursor:pointer;white-space:nowrap}.sa-articulo button:disabled{opacity:.4;cursor:default}.sa-articulo button.puesto{background:#22a55b;color:#fff}' +
        '.sa-logros{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.sa-logros div{display:flex;align-items:center;gap:8px;padding:10px;border-radius:12px;border:1px solid rgba(128,140,170,.25);opacity:.38;filter:grayscale(1);font-size:12px;font-weight:600}.sa-logros div.si{opacity:1;filter:none;border-color:#f0c84a;background:rgba(240,200,74,.14)}.sa-logros i{font-style:normal;font-size:21px}' +
        '.sa-mov{display:flex;justify-content:space-between;gap:10px;padding:9px 4px;border-bottom:1px solid rgba(128,140,170,.2);font-size:13px}.sa-mov span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sa-mov b{color:#22a55b}.sa-mov b.menos{color:#d9434a}' +
        '.sa-reglas{padding-left:18px;font-size:13px;line-height:1.55;opacity:.85}' +
        '.sa-premio{display:block;width:100%;margin:12px 0 0;padding:16px;border-radius:16px;border:2px solid #f0c84a;background:rgba(240,200,74,.18);color:inherit;text-align:center;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;animation:sa-salta .45s cubic-bezier(.2,1.6,.4,1)}' +
        '.sa-premio b{display:block;font-size:24px}.sa-premio span{display:block;font-size:13.5px;margin-top:3px}.sa-premio.sa-no{border-color:rgba(128,140,170,.45);background:rgba(128,140,170,.12)}.sa-premio.sa-no b{font-size:17px}' +
        '@keyframes sa-salta{from{transform:scale(.7);opacity:0}}' +
        // color comprado en la tienda
        'html.sa-tema #topbar-hamburger,html.sa-tema #sa-tabs,html.sa-tema #sa-hoja,html.sa-tema #sa-pantalla>header{background:var(--sa-tema)!important}' +
        'html.sa-tema #sa-inicio .sa-dia{background:var(--sa-tema)}' +
        '#sa-inicio .sa-avance{margin-top:14px}#sa-inicio .sa-avance em{display:block;height:7px;border-radius:7px;background:rgba(128,140,170,.25);overflow:hidden;margin-top:8px}#sa-inicio .sa-avance em i{display:block;height:100%;background:#22a55b}' +
        '#sa-inicio>*{animation:sa-entra .32s ease-out backwards}#sa-inicio>:nth-child(3){animation-delay:.04s}#sa-inicio>:nth-child(4){animation-delay:.08s}#sa-inicio>:nth-child(5){animation-delay:.12s}#sa-inicio>:nth-child(n+6){animation-delay:.16s}' +
        '#sa-inicio.sa-quieto>*{animation:none}' +
        '@keyframes sa-entra{from{opacity:0;transform:translateY(12px)}}' +
        // pantalla completa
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
        '@media (prefers-reduced-motion:reduce){#sa-inicio>*,#sa-pantalla,.sa-premio{animation:none!important}}' +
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
            b('racha', '🔥', ingles ? 'My streak' : 'Mi racha') +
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
        racha: function () { cerrar(abrirRacha); },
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

    // ── Pantalla completa que se cierra con «Atrás» ──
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
    function abrirPantalla(titulo) {
        if (pantalla) return null;
        pantalla = el('div'); pantalla.id = 'sa-pantalla';
        pantalla.setAttribute('role', 'dialog'); pantalla.setAttribute('aria-modal', 'true');
        var cab = el('header'), volver = el('button'), cuerpo = el('div', 'sa-cuerpo');
        volver.type = 'button'; volver.innerHTML = svg('<path d="M15 5l-7 7 7 7"/>');
        volver.setAttribute('aria-label', en() ? 'Back' : 'Atrás');
        volver.addEventListener('click', function () { if (history.state && history.state.saPantalla) history.back(); else cerrarPantalla(); });
        cab.appendChild(volver); cab.appendChild(el('b', '', titulo));
        pantalla.appendChild(cab); pantalla.appendChild(cuerpo);
        document.body.appendChild(pantalla);
        html.classList.add('sa-con-pantalla');
        try { history.pushState({ saPantalla: 1 }, ''); } catch (e) {}
        return cuerpo;
    }
    addEventListener('popstate', function () { if (pantalla && !(history.state && history.state.saPantalla)) cerrarPantalla(); });

    // ── Racha y monedas (reglas en app-juego.js) ──
    var reglas = null;
    function hoy() { return reglas.hoyDe(new Date()); }
    function leerJuego() {
        var e;
        try { e = JSON.parse(localStorage.getItem('saJuego')); } catch (err) {}
        return reglas.normaliza(e);
    }
    function guardarJuego(e) { try { localStorage.setItem('saJuego', JSON.stringify(e)); } catch (err) {} }
    // cada vez que se mira, se gastan los salvadores que toquen
    function estado() {
        var e = leerJuego(), r = reglas.ponerAlDia(e, hoy());
        if (r.usados || r.perdida) guardarJuego(e);
        if (r.usados) avisar(en() ? '🛟 A streak saver covered ' + r.usados + ' day(s)' : '🛟 Un salvador cubrió ' + r.usados + (r.usados === 1 ? ' día' : ' días'));
        return e;
    }
    var TEMAS = { 'c-cobre': '#5a2e12', 'c-esmeralda': '#0b4231', 'c-violeta': '#33205f' };
    function aplicarTema(e) {
        if (TEMAS[e.tema]) { html.style.setProperty('--sa-tema', TEMAS[e.tema]); html.classList.add('sa-tema'); }
        else html.classList.remove('sa-tema');
    }
    // para el tutor del visor
    window.SitialJuego = {
        usarPista: function () {
            if (!reglas) return false;
            var e = leerJuego();
            if (!reglas.usarPista(e)) return false;
            guardarJuego(e);
            avisar(en() ? '💡 Free hint used' : '💡 Usaste una pista sin descuento');
            return true;
        }
    };

    var listaProblemas = null;
    function problemas() {
        if (!listaProblemas) {
            listaProblemas = fetch(raiz + 'Problem_Data/problemas_data.html').then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (texto) {
                var datos = new DOMParser().parseFromString(texto, 'text/html').getElementById('problemas-data');
                return new Function(datos.textContent + '\n;return datosProblemas;')().filter(function (p) { return p.id && p.enunciado; });
            });
            listaProblemas.catch(function () { listaProblemas = null; });
        }
        return listaProblemas;
    }
    // el mismo que elige el botón del Inicio (inicio.js)
    function delDia(lista) {
        var f = new Date(), dia = Math.floor(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5);
        return lista[(dia * 31) % lista.length];
    }

    // La IA acaba de calificar un problema (lo avisa el visor)
    addEventListener('sitial:calificado', function (ev) {
        var d = ev.detail || {};
        if (!reglas || !(d.max > 0)) return;
        problemas().catch(function () { return []; }).then(function (lista) {
            var p = lista.filter(function (x) { return String(x.id) === String(d.id); })[0] || {};
            var e = leerJuego(), vio = '';
            try { vio = localStorage.getItem('pvVio:' + d.id) || ''; } catch (err) {}
            var nota = Math.max(0, Math.min(1, d.final / d.max));
            var r = reglas.calificar(e, {
                id: d.id, titulo: tituloPantalla(), dificultad: p.dificultad, nota: nota, vioSolucion: vio,
                delDia: lista.length > 0 && String(delDia(lista).id) === String(d.id)
            }, hoy());
            guardarJuego(e);
            if (r.ok) {
                vibrar([20, 40, 60]);
                try {
                    var hechos = guardado('bpResueltos');
                    if (hechos.map(String).indexOf(String(d.id)) < 0) { hechos.push(d.id); localStorage.setItem('bpResueltos', JSON.stringify(hechos)); }
                } catch (err) {}
            }
            premio(r, nota);
        });
    });
    function premio(r, nota) {
        var salida = document.getElementById('tu-out'), ingles = en();
        if (!salida) return;
        var t = el('button', 'sa-premio' + (r.ok ? '' : ' sa-no')); t.type = 'button';
        var min = Math.round(reglas.REGLAS.minimo * 100);
        if (r.ok) {
            t.appendChild(el('b', '', '+' + r.monedas + ' 🪙' + (r.premio ? '  🎁 +' + r.premio : '')));
            t.appendChild(el('span', '', (r.sumaDia ? (ingles ? 'Streak up: ' : '¡Racha sumada! ') : (ingles ? 'Streak: ' : 'Racha: ')) + '🔥 ' + r.racha));
        } else {
            t.appendChild(el('b', '', ingles ? 'No coins this time' : 'Esta vez no suma'));
            t.appendChild(el('span', '', r.motivo === 'nota'
                ? (ingles ? 'You need ' + min + '% (you got ' + Math.round(nota * 100) + '%).' : 'Hace falta un ' + min + ' % (sacaste un ' + Math.round(nota * 100) + ' %).')
                : r.motivo === 'solucion' ? (ingles ? 'You saw the official solution recently.' : 'Viste la solución oficial hace poco.')
                : (ingles ? 'Already graded. It counts again in ' + r.faltan + ' days.' : 'Ya lo calificaste. Vuelve a contar en ' + r.faltan + ' días.')));
        }
        t.addEventListener('click', abrirRacha);
        salida.insertBefore(t, salida.firstChild);
        t.scrollIntoView({ block: 'center' });
    }

    // ── «Mi racha»: calendario, tienda, logros y reglas ──
    function abrirRacha() {
        if (!reglas) return;
        var cuerpo = abrirPantalla(en() ? 'My streak' : 'Mi racha');
        if (cuerpo) pintaRacha(cuerpo);
    }
    function pintaRacha(caja) {
        var ingles = en(), e = estado(), h = hoy();
        function t(es, eng) { return ingles ? eng : es; }
        caja.textContent = '';
        var cifras = el('div', 'sa-cifras');
        [['🔥 ' + reglas.racha(e, h), t('racha', 'streak')], ['🪙 ' + e.monedas, t('monedas', 'coins')], ['🛟 ' + e.salvadores, t('salvadores', 'savers')], ['🏅 ' + e.mejor, t('mejor racha', 'best')]].forEach(function (c) {
            var d = el('div'); d.appendChild(el('b', '', c[0])); d.appendChild(el('span', '', c[1])); cifras.appendChild(d);
        });
        caja.appendChild(cifras);

        // cinco semanas, de lunes a domingo
        caja.appendChild(el('h2', '', t('Calendario', 'Calendar')));
        var cal = el('div', 'sa-cal');
        (ingles ? 'MTWTFSS' : 'LMXJVSD').split('').forEach(function (l) { cal.appendChild(el('em', '', l)); });
        var semana = (new Date(h + 'T12:00:00Z').getUTCDay() + 6) % 7;
        for (var i = -(28 + semana); i <= 6 - semana; i++) {
            var dia = reglas.mover(h, i), marca = e.dias[dia];
            var c = el('i', (marca === 'hecho' ? 'si' : marca === 'salvado' ? 'salvo' : '') + (i === 0 ? ' hoy' : '') + (i > 0 ? ' futuro' : ''), marca === 'salvado' ? '🛟' : String(+dia.slice(8)));
            cal.appendChild(c);
        }
        caja.appendChild(cal);

        caja.appendChild(el('h2', '', t('Tienda', 'Shop')));
        reglas.TIENDA.forEach(function (c) {
            var mio = e.compras.indexOf(c.id) >= 0, puesto = c.tipo && e[c.tipo] === c.id;
            var cuantos = c.id === 'salvador' ? e.salvadores : c.id === 'pista' ? e.pistas : null;
            var lleno = cuantos !== null && cuantos >= c.max;
            var f = el('div', 'sa-articulo');
            f.appendChild(el('i', '', c.ico));
            var txt = el('div'); txt.appendChild(el('b', '', (ingles ? c.en : c.es) + (cuantos !== null ? ' (' + cuantos + '/' + c.max + ')' : '')));
            if (c.des) txt.appendChild(el('span', '', ingles ? c.den : c.des));
            f.appendChild(txt);
            var b = el('button', puesto ? 'puesto' : '', puesto ? t('Quitar', 'Remove') : mio ? t('Usar', 'Use') : lleno ? t('Lleno', 'Full') : '🪙 ' + c.precio);
            b.type = 'button'; b.setAttribute('data-compra', c.id);
            b.disabled = lleno || (!mio && e.monedas < c.precio);
            b.addEventListener('click', function () {
                var j = leerJuego(), r = reglas.comprar(j, c.id, hoy());
                guardarJuego(j); aplicarTema(j);
                if (r === 'ok') vibrar(25);
                pintaRacha(caja);
            });
            f.appendChild(b);
            caja.appendChild(f);
        });

        caja.appendChild(el('h2', '', t('Logros', 'Achievements')));
        var logros = el('div', 'sa-logros');
        reglas.logros(e).forEach(function (l) {
            var d = el('div', l.hecho ? 'si' : '');
            d.appendChild(el('i', '', l.ico)); d.appendChild(el('span', '', ingles ? l.en : l.es));
            logros.appendChild(d);
        });
        caja.appendChild(logros);

        if (e.historial.length) {
            caja.appendChild(el('h2', '', t('Últimos movimientos', 'Recent activity')));
            e.historial.slice(0, 10).forEach(function (m) {
                var f = el('div', 'sa-mov');
                f.appendChild(el('span', '', m.i + ' ' + m.t));
                f.appendChild(el('b', m.n < 0 ? 'menos' : '', (m.n > 0 ? '+' : '') + m.n));
                caja.appendChild(f);
            });
        }

        var R = reglas.REGLAS;
        caja.appendChild(el('h2', '', t('Cómo funciona', 'How it works')));
        var ul = el('ul', 'sa-reglas');
        [
            t('Resuelve un problema del Banco, mándalo en «Tu respuesta» y saca al menos un ' + R.minimo * 100 + ' %.', 'Solve a Bank problem, send it in “Your answer” and score at least ' + R.minimo * 100 + '%.'),
            t('Monedas con un 100 %: ★ ' + R.base[1] + ', ★★ ' + R.base[2] + ', ★★★ ' + R.base[3] + '. Se ajustan a tu nota, con un ' + R.extra * 100 + ' % más desde el ' + R.excelente * 100 + ' %.', 'Coins at 100%: ★ ' + R.base[1] + ', ★★ ' + R.base[2] + ', ★★★ ' + R.base[3] + '. Scaled to your score, ' + R.extra * 100 + '% extra from ' + R.excelente * 100 + '%.'),
            t('El problema del día paga doble.', 'The problem of the day pays double.'),
            t('Cada problema cuenta con su primera calificación. A los ' + R.repetir + ' días vuelve a contar, a mitad de monedas si ya lo aprobaste.', 'Each problem counts on its first grading. It counts again after ' + R.repetir + ' days, half coins if already passed.'),
            t('Si viste la solución oficial en los últimos ' + R.repetir + ' días, no cuenta.', 'If you saw the official solution in the last ' + R.repetir + ' days, it does not count.'),
            t('Premios de racha: ', 'Streak prizes: ') + Object.keys(R.hitos).map(function (k) { return k + t(' días ', ' days ') + '+' + R.hitos[k]; }).join(' · ')
        ].forEach(function (x) { ul.appendChild(el('li', '', x)); });
        caja.appendChild(ul);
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

        // racha y monedas: al tocar se abre «Mi racha»
        if (reglas) {
            var j = estado(), h0 = hoy(), tarjeta = el('button', 'sa-racha');
            tarjeta.type = 'button';
            var n = reglas.racha(j, h0), txt = el('div');
            var titulo = reglas.TIENDA.filter(function (c) { return c.id === j.titulo; })[0];
            if (titulo) txt.appendChild(el('small', '', titulo.ico + ' ' + (ingles ? titulo.en : titulo.es).replace(/^[^«“]*[«“]|[»”].*$/g, '')));
            txt.appendChild(el('b', '', '🔥 ' + n + (ingles ? (n === 1 ? ' day' : ' days') : (n === 1 ? ' día' : ' días'))));
            txt.appendChild(el('span', '', j.dias[h0] === 'hecho' ? (ingles ? 'Done for today' : 'Hoy ya cuenta')
                : (ingles ? 'Pass a problem today (60% or more)' : 'Aprueba hoy un problema (60 % o más)')));
            tarjeta.appendChild(txt);
            var lado = el('div', 'sa-lado'), puntos = el('div', 'sa-puntos');
            lado.appendChild(el('strong', '', '🪙 ' + j.monedas + '   🛟 ' + j.salvadores));
            puntos.setAttribute('aria-hidden', 'true');
            for (var i = 6; i >= 0; i--) { var m = j.dias[reglas.mover(h0, -i)]; puntos.appendChild(el('i', m === 'hecho' ? 'si' : m ? 'salvo' : '')); }
            lado.appendChild(puntos); tarjeta.appendChild(lado);
            tarjeta.addEventListener('click', abrirRacha);
            caja.appendChild(tarjeta);
        }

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
        dia.appendChild(el('span', '', (hoyProblema ? '★'.repeat(hoyProblema.dificultad || 1) + ' · ' : '') + (ingles ? 'Pays double coins →' : 'Paga monedas dobles →')));
        dia.addEventListener('click', function () { if (window._inicioIr) window._inicioIr('dia'); });
        caja.appendChild(dia);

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
    var totalProblemas = 0, hoyProblema = null, pintado = 0;
    function contarProblemas() {
        problemas().then(function (lista) {
            totalProblemas = lista.length; hoyProblema = delDia(lista);
            pintaInicio();
        }).catch(function () {});
    }
    // Atajos del icono de la app (manifest): ?sa=dia y ?sa=racha
    function atajo() {
        var que = new URLSearchParams(location.search).get('sa');
        if (!que) return;
        history.replaceState(history.state, '', location.pathname + location.hash);
        if (que === 'racha') preparado.then(abrirRacha);
        else if (que === 'dia' && window._inicioIr) window._inicioIr('dia');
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

    // las reglas llegan aparte; al tenerlas se repinta el Inicio
    var preparado = cargar('Assets/js/comun/app-juego.js', function () { return window.SitialReglas; }).then(function () {
        reglas = window.SitialReglas;
        aplicarTema(estado());
        pintaInicio();
    });
    preparado.catch(function () {});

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

    window.SitialApp = { racha: abrirRacha, abrirMas: abrir, cerrarMas: function () { cerrar(); } };
})();
