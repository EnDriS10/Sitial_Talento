/* ══════════════════════════════════════════════════════════════
   menu.js — barra superior + menú hamburguesa, COMÚN a todas las páginas
   (inicio, Media, Noticias, Banco de Problemas, equipos, persona y visor).

   Se carga SIN «defer», justo donde debe aparecer la barra:
     <script src="Assets/js/comun/menu.js" data-pagina="media" …></script>

   Atributos (todos opcionales salvo data-pagina):
     data-pagina      app | banco | media | noticias | equipo | persona | visor
     data-seccion     en las páginas «app»: inicio | eventos | sitial | cnq | honor | contacto
     data-tema        nombre de la función de la página que cambia el tema
     data-idioma      nombre de la función de la página que cambia el idioma
     data-titulo      texto inicial de la sección
     data-titulo-id   id del texto de la sección (la página lo traduce)
     data-icono       emoji delante de la sección
     data-volver      función del botón «Volver» (si la página lo tiene)
     data-volver-id / data-volver-texto-id / data-volver-texto

   El inicio usa su propio i18n y buscador; en las demás páginas el
   buscador se descarga solo cuando se va a usar (ahorra datos).
   Expone window.SitialMenu { abrir, cerrar, alternar } y las
   funciones abrirMenu / cerrarMenu / toggleMenu.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var yo = document.currentScript;
    if (!yo || document.getElementById('topbar-hamburger')) return;
    var cfg = yo.dataset, pagina = cfg.pagina || 'app', enInicio = pagina === 'app';   // «app»: inicio y secciones, con su propio idioma y buscador
    var seccion = cfg.seccion || 'inicio';
    var ROOT = new URL(yo.getAttribute('src'), document.baseURI).pathname.replace(/Assets\/js\/comun\/menu\.js$/, '');

    function lang() {
        try { var g = localStorage.getItem('lang'); if (g) return g === 'en' ? 'en' : 'es'; } catch (e) {}
        return (navigator.language || 'es').toLowerCase().indexOf('en') === 0 ? 'en' : 'es';
    }

    // Las secciones, en el mismo orden en todas las páginas. «ruta» es lo que se abre desde fuera del inicio.
    var ITEMS = [
        { id: 'inicio',   ico: '🏠', es: 'Inicio',                      en: 'Home',                     ruta: '' },
        { id: 'eventos',  ico: '🔍', es: 'Historial por Eventos',       en: 'Results by Event',         ruta: 'Historial_Eventos' },
        { id: 'sitial',   ico: '🏅', es: 'Historial por Medallas',      en: 'Hall of Medals',           ruta: 'Historial_Medallas' },
        { id: 'cnq',      ico: '🧪', es: 'Olimpiada Cubana de Química', en: 'Cuban Chemistry Olympiad', ruta: 'Olimpiada_Cubana' },
        { id: 'preseleccion', ico: '🎯', es: 'Preselección Nacional', en: 'National Pre-selection', ruta: 'Preseleccion', pagina: 'Preseleccion' },
        { id: 'banco',    ico: '📝', es: 'Banco de Problemas',          en: 'Problem Bank',             ruta: 'Banco_Problemas', pagina: 'Banco_Problemas.html' },
        { id: 'honor',    ico: '🎓', es: 'Honor a quien Honor Merece',  en: 'Hall of Fame',             ruta: 'Honor_Merece' },
        { id: 'noticias', ico: '📰', es: 'Noticias y Entrevistas',      en: 'News & Interviews',        ruta: 'noticias', pagina: 'noticias.html' },
        { id: 'media',    ico: '📸', es: 'Media',                       en: 'Media',                    ruta: 'media', pagina: 'media.html' },
        { id: 'contacto', ico: '📌', es: 'Enlaces y Contacto',          en: 'Links & Contact',          ruta: 'Contacto' }
    ];
    var ACTUAL = enInicio ? seccion : (pagina === 'banco' || pagina === 'media' || pagina === 'noticias' || pagina === 'preseleccion') ? pagina : '';

    var CSS = `
#topbar-hamburger, #menu-panel { --navy:#04122b; --navy-mid:#0b2150; --gold-light:#f0c84a; }
[data-theme="dark"] #topbar-hamburger, [data-theme="dark"] #menu-panel { --gold-light:#f5d060; }
#topbar-hamburger, #topbar-hamburger *, #menu-panel, #menu-panel * { box-sizing:border-box; margin:0; }
#topbar-hamburger { flex-shrink:0; }
.topbar-volver { background:none; border:0; cursor:pointer; color:var(--gold-light); font:700 13px var(--font-primary,'DM Sans',sans-serif); padding:6px 8px 6px 0; white-space:nowrap; flex-shrink:0; }

#topbar-hamburger {
background: var(--navy-mid);
position: sticky;
top: 0;
z-index: 200;
display: flex;
align-items: center;
padding: 0 12px 0 16px;
height: 52px;
border-bottom: 1px solid rgba(255,255,255,.07);
cursor: pointer;
gap: 0;
user-select: none;
}

#topbar-home-btn {
display: inline-flex;
align-items: center;
gap: 5px;
background: none;
border: none;
cursor: pointer;
color: var(--gold-light);
font-family: var(--font-primary,'DM Sans',sans-serif);
font-size: 13px;
font-weight: 700;
padding: 6px 8px 6px 4px;
border-radius: 8px;
transition: background .18s, color .18s;
white-space: nowrap;
flex-shrink: 0;
line-height: 1;
}
#topbar-home-btn:hover { background: rgba(255,255,255,.1); }
#topbar-home-btn:active { background: rgba(255,255,255,.18); }

#topbar-sep {
color: rgba(255,255,255,.28);
font-size: 13px;
margin: 0 2px;
flex-shrink: 0;
display: none;
}
#topbar-sep.visible { display: block; }

#topbar-titulo-seccion {
font-size: 13px;
font-weight: 500;
color: rgba(255,255,255,.65);
font-family: var(--font-primary,'DM Sans',sans-serif);
letter-spacing: .1px;
flex: 1;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
padding: 0 4px;
}

#topbar-right {
display: flex;
align-items: center;
gap: 4px;
flex-shrink: 0;
margin-left: auto;
}

.topbar-util-btn {
display: inline-flex;
align-items: center;
justify-content: center;
width: 34px;
height: 34px;
padding: 0;
border-radius: 8px;
border: none;
background: rgba(255,255,255,.12);
font-family: var(--font-primary,'DM Sans',sans-serif);
font-size: 13px;
font-weight: 600;
color: #fff;
cursor: pointer;
transition: background .18s;
}
.topbar-util-btn:hover  { background: rgba(255,255,255,.22); }
.topbar-util-btn:active { background: rgba(255,255,255,.3); }
#theme-toggle { font-size: 15px; }
#theme-toggle .icon-sun  { display: inline; }
#theme-toggle .icon-moon { display: none; }
[data-theme="dark"] #theme-toggle .icon-sun  { display: none; }
[data-theme="dark"] #theme-toggle .icon-moon { display: inline; }
#hamburger-btn {
background: none;
border: none;
cursor: pointer;
padding: 9px 8px;
display: flex;
flex-direction: column;
gap: 5px;
border-radius: 8px;
transition: background .2s;
margin-left: 2px;
}
#hamburger-btn:hover { background: rgba(255,255,255,.1); }
#hamburger-btn span {
display: block;
width: 20px;
height: 2px;
background: rgba(255,255,255,.85);
border-radius: 2px;
transition: transform .22s, opacity .18s;
}

#topbar-hamburger.menu-abierto #hamburger-btn span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
#topbar-hamburger.menu-abierto #hamburger-btn span:nth-child(2) { opacity: 0; }
#topbar-hamburger.menu-abierto #hamburger-btn span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

#menu-panel {
position: relative;
z-index: 150;                 
flex-shrink: 0;
width: 100%;
display: flex; flex-direction: column;
background: var(--navy);
height: 0; overflow: hidden;
opacity: 0; visibility: hidden;
transition: height .34s cubic-bezier(.4,0,.2,1), opacity .22s ease, visibility 0s linear .34s;
}
#menu-panel.abierto {
opacity: 1; visibility: visible;
transition: height .34s cubic-bezier(.4,0,.2,1), opacity .28s ease .05s, visibility 0s;
}
#menu-panel .mn-wrap { margin: 0 auto; }
body #menu-panel { box-shadow: inset 0 -1px 0 rgba(255,255,255,.08); }
@media (prefers-reduced-motion: reduce) { #menu-panel, #menu-panel.abierto { transition: none; } }
.menu-header { padding: 18px 24px 14px; border-bottom: 1px solid rgba(255,255,255,.1); }
.menu-logo { font-family: var(--font-display,'DM Sans',sans-serif); font-size: 13px; font-weight: 700; color: var(--gold-light); line-height: 1.35; }
.menu-logo-sub { font-size: 10px; color: rgba(255,255,255,.35); margin-top: 2px; }
.menu-item {
background: none; border: none; cursor: pointer;
color: rgba(255,255,255,.68);
padding: 14px 24px;
font-family: var(--font-primary,'DM Sans',sans-serif); font-size: 14px; font-weight: 500;
text-align: left; width: 100%;
display: flex; align-items: center; gap: 13px;
transition: background .18s, color .18s;
border-left: 3px solid transparent;
}
.menu-item:hover { background: rgba(255,255,255,.07); color: #fff; }

.menu-item.activo { display: none; }

.mn-wrap { width: 100%; max-width: 760px; margin: 0 auto; padding: 0 16px; }
.mn-search { padding: 16px 0 8px; }
.mn-box { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 12px; cursor: text;
background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.16); border-radius: 14px; transition: background .18s, border-color .18s, box-shadow .18s; }
.mn-box:focus-within { background: rgba(255,255,255,.14); border-color: var(--gold-light); box-shadow: 0 0 0 3px rgba(240,200,74,.18); }
.mn-lupa { font-size: 15px; opacity: .8; }
.mn-field { position: relative; flex: 1; min-width: 0; height: 100%; }
.mn-field input, .mn-ghost { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; font: 500 15px/46px var(--font-primary,'DM Sans',sans-serif); letter-spacing: 0; }
.mn-field input { z-index: 2; background: transparent; border: 0; outline: 0; color: #fff; }
.mn-field input::placeholder { color: rgba(255,255,255,.45); }
.mn-ghost { z-index: 1; color: rgba(255,255,255,.4); white-space: pre; overflow: hidden; pointer-events: none; }
.mn-kbd { font: 600 11px var(--font-primary,'DM Sans',sans-serif); color: rgba(255,255,255,.55); border: 1px solid rgba(255,255,255,.22); border-radius: 6px; padding: 2px 7px; }
.mn-clear { background: rgba(255,255,255,.14); color: #fff; border: 0; width: 24px; height: 24px; border-radius: 50%; font-size: 11px; cursor: pointer; }
.mn-clear:hover { background: rgba(255,255,255,.26); }
.mn-rec { display: flex; gap: 8px; flex-wrap: wrap; padding: 10px 0 0; }
.mn-rc { background: rgba(255,255,255,.08); color: rgba(255,255,255,.75); border: 0; border-radius: 999px; padding: 5px 12px; font: 500 12px var(--font-primary,'DM Sans',sans-serif); cursor: pointer; }
.mn-rc:hover { background: rgba(255,255,255,.16); color: #fff; }
.mn-nav { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2px 10px; padding: 6px 0 12px; }
.mn-nav[hidden], .mn-res[hidden], .mn-rec[hidden] { display: none; }
.mn-nav .menu-item { padding: 11px 14px; border-radius: 10px; border-left: 0; }
.mn-res { padding: 4px 0 12px; max-height: 62vh; overflow-y: auto; overscroll-behavior: contain; }
.mn-it { display: flex; align-items: center; gap: 12px; padding: 9px 12px; border-radius: 10px; cursor: pointer; color: rgba(255,255,255,.85); }
.mn-it.on { background: rgba(255,255,255,.12); color: #fff; }
.mn-it.ia { border: 1px dashed rgba(240,200,74,.45); margin-top: 4px; }
.mn-ic { flex: 0 0 24px; text-align: center; font-size: 16px; }
.mn-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.mn-t { font-size: 14px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mn-t b { font-weight: 700; color: #fff; }
.mn-t mark { background: transparent; color: var(--gold-light); font-weight: 700; }
.mn-s { font-size: 12px; color: rgba(255,255,255,.5); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mn-tipo { font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: rgba(255,255,255,.38); }
.mn-dym { padding: 6px 12px 8px; font-size: 13px; color: rgba(255,255,255,.65); }
.mn-dymb { background: none; border: 0; padding: 0; color: var(--gold-light); font: 700 13px var(--font-primary,'DM Sans',sans-serif); cursor: pointer; text-decoration: underline; }
@media (max-width: 640px) { .mn-nav { grid-template-columns: 1fr; } .mn-kbd { display: none; } .mn-tipo { display: none; } }
.menu-pie { padding: 14px 24px; border-top: 1px solid rgba(255,255,255,.1); font-size: 11px; color: rgba(255,255,255,.28); text-align: center; }
[data-theme="dark"] #topbar-hamburger, [data-theme="dark"] #menu-panel { background:#10161e; }
[data-theme="dark"] .menu-item:hover { background:rgba(255,255,255,.06); }
@media (max-width: 640px) {

#topbar-home-btn { font-size: 12px; padding: 5px 6px 5px 2px; }
#topbar-sep { font-size: 11px; }
#topbar-titulo-seccion { font-size: 11px; }
#topbar-titulo-seccion:only-of-type { font-size: 13px; }
.topbar-util-btn { width: 30px; height: 30px; font-size: 12px; }
#theme-toggle { font-size: 13px; }
#hamburger-btn { padding: 7px 6px; }
#pv-back-label { display:none; }
}
#menu-panel .mn-nav { background:var(--navy-mid); border-bottom:1px solid rgba(255,255,255,.07); }
[data-theme="dark"] #menu-panel .mn-nav { background:#10161e; }
`;

    var st = document.createElement('style');
    st.id = 'sm-estilos';
    st.textContent = CSS;
    document.head.appendChild(st);

    function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
    function attr(s) { return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

    var volver = cfg.volver
        ? '<button type="button" id="' + attr(cfg.volverId) + '" class="topbar-volver"' + (cfg.volverOculto !== undefined ? ' style="display:none"' : '') + '>← <span id="' + attr(cfg.volverTextoId) + '">' + attr(cfg.volverTexto || 'Volver') + '</span></button>'
        : '';
    var titulo = enInicio ? '<span id="topbar-titulo-seccion"></span>'
        : '<span id="topbar-titulo-seccion">' + (cfg.icono ? attr(cfg.icono) + ' ' : '') + '<span id="' + attr(cfg.tituloId || 'topbar-titulo') + '">' + attr(cfg.titulo || '') + '</span></span>';

    var barra = el(
        '<div id="topbar-hamburger">' + volver +
          // En la vista de un problema la barra es solo para el nombre (Inicio y el banco están en el menú)
          (pagina === 'visor' ? '' : '<button type="button" id="topbar-home-btn" aria-label="Inicio">🏠 <span data-i18n="nav.home">Inicio</span></button>' +
          '<span id="topbar-sep"' + (enInicio && seccion === 'inicio' ? '' : ' class="visible"') + '>›</span>') + titulo +
          '<div id="topbar-right">' +
            '<button type="button" class="topbar-util-btn" id="search-toggle" aria-label="Buscar" title="Buscar (Ctrl K)">' +
              '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20.5" y1="20.5" x2="16.2" y2="16.2"/></svg>' +
            '</button>' +
            '<button type="button" class="topbar-util-btn" id="theme-toggle" title="Cambiar tema / Toggle theme"><span class="icon-sun">☀️</span><span class="icon-moon">🌙</span></button>' +
            '<button type="button" class="topbar-util-btn" id="lang-toggle" title="Idioma / Language"><span id="lang-label">ES</span></button>' +
            '<button type="button" id="hamburger-btn" aria-label="Abrir/cerrar menú" aria-expanded="false" aria-controls="menu-panel"><span></span><span></span><span></span></button>' +
          '</div>' +
        '</div>');

    var panel = el(
        '<div id="menu-panel">' +
          '<div class="mn-wrap">' +
            '<div class="mn-search">' +
              '<label class="mn-box" for="mn-input">' +
                '<span class="mn-lupa" aria-hidden="true">🔎</span>' +
                '<span class="mn-field"><span class="mn-ghost" id="mn-ghost" aria-hidden="true"></span>' +
                  '<input id="mn-input" type="text" role="combobox" aria-expanded="false" aria-controls="mn-res" aria-autocomplete="both" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Buscar" placeholder="Buscar personas, equipos, años, problemas…">' +
                '</span>' +
                '<kbd class="mn-kbd" id="mn-kbd" aria-hidden="true">Ctrl K</kbd>' +
                '<button type="button" class="mn-clear" id="mn-clear" hidden aria-label="Borrar">✕</button>' +
              '</label>' +
              '<div class="mn-rec" id="mn-rec" hidden></div>' +
            '</div>' +
            '<nav class="mn-nav" id="mn-nav">' + ITEMS.map(function (x) {
                return '<button type="button" class="menu-item' + (x.id === ACTUAL ? ' activo' : '') + '" id="menu-btn-' + x.id + '">' + x.ico + ' <span data-i18n="nav.' + (x.id === 'inicio' ? 'home' : x.id) + '">' + x.es + '</span></button>';
            }).join('') + '</nav>' +
            '<div class="mn-res" id="mn-res" role="listbox" hidden></div>' +
          '</div>' +
          '<button type="button" class="menu-item" id="menu-avisos">🔔 <span>Avisos</span></button>' +
          '<button type="button" class="menu-item" id="menu-instalar" hidden>📲 <span>Instalar app</span></button>' +
          '<div class="menu-pie" data-i18n="footer.copy">© 2026 · Sitial de Talentos Cubanos en Olimpiadas de Química</div>' +
        '</div>');

    yo.parentNode.insertBefore(barra, yo);
    yo.parentNode.insertBefore(panel, yo);

    // ── Abrir / cerrar (animando la altura; el panel va en el flujo, justo bajo la barra) ──
    var timer = null;
    function abierto() { return panel.classList.contains('abierto'); }
    function abrirMenu() {
        if (abierto()) return;
        clearTimeout(timer);
        // Si hay scroll (la barra va «pegada» arriba) se sube hasta que el menú quede justo bajo la barra
        var destino = Math.max(0, panel.getBoundingClientRect().top + window.scrollY - barra.offsetHeight);
        if (window.scrollY > destino + 2) window.scrollTo({ top: destino, behavior: 'smooth' });
        panel.classList.add('abierto');
        barra.classList.add('menu-abierto');
        barra.querySelector('#hamburger-btn').setAttribute('aria-expanded', 'true');
        panel.style.height = '0px';
        void panel.offsetHeight;                                  // reflujo: fija el punto de partida de la animación
        panel.style.height = panel.scrollHeight + 'px';
        timer = setTimeout(function () { if (abierto()) panel.style.height = 'auto'; }, 360);   // auto: crece con los resultados
    }
    function cerrarMenu() {
        if (!abierto()) return;
        clearTimeout(timer);
        panel.style.height = panel.getBoundingClientRect().height + 'px';
        void panel.offsetHeight;
        panel.classList.remove('abierto');
        panel.style.height = '0px';
        barra.classList.remove('menu-abierto');
        barra.querySelector('#hamburger-btn').setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }
    function toggleMenu() { if (abierto()) cerrarMenu(); else abrirMenu(); }
    window.abrirMenu = abrirMenu; window.cerrarMenu = cerrarMenu; window.toggleMenu = toggleMenu;
    window.SitialMenu = { abrir: abrirMenu, cerrar: cerrarMenu, alternar: toggleMenu, raiz: ROOT };

    function llama(nombre) { if (nombre && typeof window[nombre] === 'function') window[nombre](); }
    function irA(x) {
        if (enInicio) {
            if (x.pagina) location.href = x.pagina;
            else if (typeof window.cambiarSeccion === 'function') window.cambiarSeccion(x.id);
        } else location.href = ROOT + x.ruta;
    }

    panel.querySelector('#menu-avisos').addEventListener('click', function () {
        cerrarMenu();
        if (window.SitialAvisos) window.SitialAvisos.abrir();
    });
    // «Instalar app» solo sale cuando el navegador lo permite (lo dice pwa.js)
    var instalar = panel.querySelector('#menu-instalar');
    function pintaInstalar() { instalar.hidden = !(window._pwaInstalable && window._pwaInstalable()); }
    instalar.addEventListener('click', function () { cerrarMenu(); window._pwaInstall(); });
    window.addEventListener('sitial:instalable', pintaInstalar);
    pintaInstalar();
    // Tocar en cualquier parte de la barra abre o cierra; los botones hacen lo suyo.
    barra.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b || b.id === 'hamburger-btn') { toggleMenu(); return; }
        if (b.id === 'topbar-home-btn') irA(ITEMS[0]);
        else if (b.classList.contains('topbar-volver')) llama(cfg.volver);
        else if (b.id === 'search-toggle') buscar();
        else if (b.id === 'theme-toggle') llama(cfg.tema || 'toggleTheme');
        else if (b.id === 'lang-toggle') { llama(cfg.idioma || 'toggleLang'); if (!enInicio) pinta(); window.dispatchEvent(new Event('sitial:idioma')); }
    });
    panel.querySelector('#mn-nav').addEventListener('click', function (e) {
        var b = e.target.closest('.menu-item');
        if (b) irA(ITEMS.filter(function (x) { return 'menu-btn-' + x.id === b.id; })[0]);
    });
    // Tocar fuera del menú y de la barra lo cierra (ese toque no activa lo que haya debajo)
    document.addEventListener('click', function (e) {
        if (!abierto()) return;
        var t = e.target;
        if (t.closest && (t.closest('#menu-panel') || t.closest('#topbar-hamburger'))) return;
        if (!t.isConnected) return;                              // p. ej. un resultado que se acaba de repintar
        e.preventDefault(); e.stopPropagation();
        cerrarMenu();
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });

    function buscar() {
        if (window.SitialBuscar) { window.SitialBuscar.abrir(); return; }
        abrirMenu();
        panel.querySelector('#mn-input').focus({ preventScroll: true });
        cargarBuscador();
    }

    if (enInicio) return;                                        // el inicio traduce y busca con sus propias funciones

    // ── Resto de páginas: idioma y buscador ──
    function pinta() {
        var l = lang(), en = l === 'en';
        barra.querySelector('#lang-label').textContent = en ? 'EN' : 'ES';
        var casa = barra.querySelector('#topbar-home-btn');
        if (casa) { casa.querySelector('span').textContent = en ? 'Home' : 'Inicio'; casa.setAttribute('aria-label', en ? 'Home' : 'Inicio'); }
        barra.querySelector('#search-toggle').setAttribute('aria-label', en ? 'Search' : 'Buscar');
        panel.querySelector('.menu-pie').textContent = '© 2026 · ' + (en ? 'Cuban Talent Olympiad Registry' : 'Sitial de Talentos Cubanos en Olimpiadas de Química');
        ITEMS.forEach(function (x) { panel.querySelector('#menu-btn-' + x.id + ' span').textContent = x[l]; });
        panel.querySelector('#menu-instalar span').textContent = en ? 'Install app' : 'Instalar app';
        var i = panel.querySelector('#mn-input');
        i.placeholder = en ? 'Search people, teams, years, problems…' : 'Buscar personas, equipos, años, problemas…';
        i.setAttribute('aria-label', en ? 'Search' : 'Buscar');
    }
    pinta();
    document.addEventListener('DOMContentLoaded', pinta);

    // El buscador es el mismo del inicio; sus archivos y datos se bajan la primera vez que se usa
    var cargando = null;
    function script(src) {
        return new Promise(function (ok, mal) {
            var s = document.createElement('script');
            s.src = ROOT + src; s.onload = ok; s.onerror = function () { s.remove(); mal(new Error(src)); };
            document.body.appendChild(s);
        });
    }
    function datos(archivo, id) {
        return fetch(ROOT + 'Data/olimpiadas/' + archivo).then(function (r) { if (!r.ok) throw new Error(archivo); return r.text(); }).then(function (t) {
            var n = new DOMParser().parseFromString(t, 'text/html').getElementById(id);
            if (!n) return;
            var s = document.createElement('script'); s.textContent = n.textContent; document.head.appendChild(s);
        });
    }
    function cargarBuscador() {
        if (window.SitialBuscar) return Promise.resolve();
        if (cargando) return cargando;
        window.SITIAL_RAIZ = ROOT;
        var hayDatos = false;
        try { hayDatos = typeof todasLasOlimpiadas !== 'undefined'; } catch (e) {}
        cargando = Promise.all([
            window.SitialPersonas ? null : script('Assets/js/funciones/personas.js'),
            window.SitialEquipos ? null : script('Assets/js/funciones/equipos.js'),
            hayDatos ? null : datos('olympiad_data.html', 'olympiad-data'),
            hayDatos ? null : datos('professor_data.html', 'professor-data').catch(function () {})
        ]).then(function () { return script('Assets/js/comun/buscar.js'); }).then(function () {
            var i = panel.querySelector('#mn-input');
            if (abierto()) window.SitialBuscar.abrir(i.value);
        }).catch(function () { cargando = null; });
        return cargando;
    }
    panel.querySelector('#mn-input').addEventListener('focus', cargarBuscador);
    document.addEventListener('keydown', function (e) {
        if (window.SitialBuscar) return;
        var tag = (e.target && e.target.tagName) || '';
        var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
        if (((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); buscar(); }
    });
})();
