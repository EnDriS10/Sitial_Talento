/* Menú hamburguesa para las páginas secundarias (media, noticias, Banco de Problemas,
   equipos y visor de problemas). Es el mismo menú de la página principal, pero
   NO muestra la página en la que ya estás. Se inyecta en .mp-topbar-actions. */
(function () {
    'use strict';
    var bar = document.querySelector('.mp-topbar-actions, .np-topbar-actions');
    if (!bar || document.getElementById('sm-btn')) return;

    var path = location.pathname;
    var ROOT = path.replace(/(Equipo\/.*|Persona\/.*|persona(\.html)?|Banco_Problemas\/.*|Problem_Data\/.*|media(\.html)?|noticias(\.html)?|Banco_Problemas(\.html)?|equipo(\.html)?)$/, '');
    if (!/\/$/.test(ROOT)) ROOT = ROOT.replace(/[^/]*$/, '');

    var ITEMS = [
        { id: 'inicio',   ico: '🏠', es: 'Inicio',                       en: 'Home',                        href: ROOT },
        { id: 'eventos',  ico: '🔍', es: 'Historial por Eventos',        en: 'Results by Event',           href: ROOT + 'Historial_Eventos' },
        { id: 'sitial',   ico: '🏅', es: 'Historial por Medallas',       en: 'Hall of Medals',           href: ROOT + 'Historial_Medallas' },
        { id: 'cnq',      ico: '🧪', es: 'Olimpiada Cubana de Química',  en: 'Cuban Chemistry Olympiad',    href: ROOT + 'Olimpiada_Cubana' },
        { id: 'banco',    ico: '📝', es: 'Banco de Problemas',           en: 'Problem Bank',                href: ROOT + 'Banco_Problemas' },
        { id: 'honor',    ico: '🎓', es: 'Honor a quien Honor Merece',   en: 'Hall of Fame',    href: ROOT + 'Honor_Merece' },
        { id: 'noticias', ico: '📰', es: 'Noticias y Entrevistas',       en: 'News & Interviews',           href: ROOT + 'noticias' },
        { id: 'media',    ico: '📸', es: 'Media',                        en: 'Media',                       href: ROOT + 'media' },
        { id: 'contacto', ico: '📌', es: 'Enlaces y Contacto',           en: 'Links & Contact',             href: ROOT + 'Contacto' }
    ];
    // ¿en qué página estamos?  (equipo.html pertenece a «Historial por Eventos» pero es una página aparte: se muestra todo)
    var actual = /\/Banco_Problemas(\.html)?(\/|$)|\/Problem_Data\//.test(path) ? 'banco'
        : /\/media(\.html)?\/?$/.test(path) ? 'media'
        : /\/noticias(\.html)?\/?$/.test(path) ? 'noticias' : '';

    function lang() { try { var g = localStorage.getItem('lang'); if (g) return g; } catch (e) {} return (navigator.language || 'es').toLowerCase().indexOf('en') === 0 ? 'en' : 'es'; }

    var st = document.createElement('style');
    st.textContent =
        '#sm-btn,#sm-lupa{display:inline-flex;flex-direction:column;justify-content:center;align-items:center;width:38px;height:38px;padding:0 9px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;cursor:pointer;flex-shrink:0}' +
        '#sm-lupa{flex-direction:row;padding:0}#sm-lupa svg{width:17px;height:17px}' +
        '#sm-btn{gap:4px}#sm-btn:hover,#sm-lupa:hover{background:rgba(255,255,255,.18)}' +
        '#sm-btn span{display:block;width:100%;height:2px;border-radius:2px;background:#fff;transition:transform .25s,opacity .2s}' +
        '#sm-btn.on span:nth-child(1){transform:translateY(6px) rotate(45deg)}#sm-btn.on span:nth-child(2){opacity:0}#sm-btn.on span:nth-child(3){transform:translateY(-6px) rotate(-45deg)}' +
        /* panel EN EL FLUJO, pegado bajo la barra: no flota, se mueve con la página y se abre/cierra animando la altura */
        '#sm-panel{position:relative;z-index:40;flex-shrink:0;width:100%;display:flex;flex-direction:column;background:#04122b;height:0;overflow:hidden;opacity:0;visibility:hidden;' +
            'transition:height .34s cubic-bezier(.4,0,.2,1),opacity .22s ease,visibility 0s linear .34s}' +
        '[data-theme="dark"] #sm-panel{background:#10161e}' +
        '#sm-panel.on{opacity:1;visibility:visible;transition:height .34s cubic-bezier(.4,0,.2,1),opacity .28s ease .05s,visibility 0s}' +
        '@media (prefers-reduced-motion:reduce){#sm-panel,#sm-panel.on{transition:none}}' +
        '#sm-panel a{display:flex;gap:10px;align-items:center;padding:14px 22px;color:rgba(255,255,255,.85);text-decoration:none;border-left:3px solid transparent;font-family:\'DM Sans\',system-ui,sans-serif;font-size:14px;font-weight:500}' +
        '#sm-panel a:hover{background:rgba(255,255,255,.07);color:#fff}' +
        '#sm-panel .sm-pie{padding:12px 22px 16px;color:rgba(255,255,255,.4);font:11px \'DM Sans\',system-ui,sans-serif}' +
        '#sm-panel .sm-search{padding:14px 22px 6px}' +
        '#sm-panel .sm-search input{width:100%;height:42px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.09);color:#fff;font:500 14px \'DM Sans\',system-ui,sans-serif;outline:0}' +
        '#sm-panel .sm-search input::placeholder{color:rgba(255,255,255,.45)}' +
        '#sm-panel .sm-search input:focus{border-color:#f0c84a;box-shadow:0 0 0 3px rgba(240,200,74,.18)}';
    document.head.appendChild(st);

    var topbar = bar.closest('.mp-topbar, .np-topbar') || bar;
    // Lupa: entre la sección (a la izquierda) y el resto de botones (modo, idioma, menú)
    var lupa = document.createElement('button');
    lupa.id = 'sm-lupa'; lupa.type = 'button'; lupa.title = 'Ctrl K';
    lupa.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20.5" y1="20.5" x2="16.2" y2="16.2"/></svg>';
    bar.insertBefore(lupa, bar.firstChild);
    var btn = document.createElement('button');
    btn.id = 'sm-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Menú'); btn.innerHTML = '<span></span><span></span><span></span>';
    bar.appendChild(btn);
    var panel = document.createElement('nav'); panel.id = 'sm-panel';
    topbar.parentNode.insertBefore(panel, topbar.nextSibling);          // justo debajo de la barra, dentro del flujo

    function pinta() {
        var l = lang();
        var en = l === 'en';
        lupa.setAttribute('aria-label', en ? 'Search' : 'Buscar');
        panel.innerHTML = '<form class="sm-search" role="search"><input type="search" id="sm-q" autocomplete="off" aria-label="' + (en ? 'Search' : 'Buscar') + '" placeholder="' + (en ? 'Search people, teams, years, problems…' : 'Buscar personas, equipos, años, problemas…') + '"></form>' + ITEMS.filter(function (x) { return x.id !== actual; }).map(function (x) {
            return '<a href="' + x.href + '">' + x.ico + ' <span>' + (l === 'en' ? x.en : x.es) + '</span></a>';
        }).join('') + '<div class="sm-pie">© 2026 · Sitial de Talentos Cubanos</div>';
    }

    // Abrir/cerrar animando la altura. Si la barra va «pegada» arriba por el scroll, se sube hasta el menú.
    var timer = null;
    function abierto() { return panel.classList.contains('on'); }
    function abre(v) {
        clearTimeout(timer);
        if (v && !abierto()) {
            var y = panel.getBoundingClientRect().top + window.scrollY, destino = Math.max(0, y - topbar.offsetHeight);
            if (window.scrollY > destino + 2) window.scrollTo({ top: destino, behavior: 'smooth' });
            panel.classList.add('on'); btn.classList.add('on');
            panel.style.height = '0px'; void panel.offsetHeight; panel.style.height = panel.scrollHeight + 'px';
            timer = setTimeout(function () { if (abierto()) panel.style.height = 'auto'; }, 360);
        } else if (!v && abierto()) {
            panel.style.height = panel.getBoundingClientRect().height + 'px'; void panel.offsetHeight;
            panel.classList.remove('on'); btn.classList.remove('on'); panel.style.height = '0px';
        }
    }
    function enfocar() { abre(true); var i = panel.querySelector('#sm-q'); if (i) i.focus({ preventScroll: true }); }
    btn.onclick = function (e) { e.stopPropagation(); abre(!abierto()); };
    lupa.onclick = function (e) { e.stopPropagation(); enfocar(); };
    // Tocar fuera del menú y de la barra lo cierra (ese toque no activa lo que haya debajo)
    document.addEventListener('click', function (e) {
        if (!abierto()) return;
        var t = e.target;
        if (t.closest && (t.closest('#sm-panel') || t.closest('.mp-topbar, .np-topbar'))) return;
        e.preventDefault(); e.stopPropagation(); abre(false);
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') abre(false); });
    pinta();
    // El buscador vive en la página principal: aquí se escribe y se continúa allí (con el texto ya puesto)
    panel.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = (panel.querySelector('#sm-q') || {}).value || '';
        location.href = ROOT + (q.trim() ? '?buscar=' + encodeURIComponent(q.trim()) : '');
    });
    document.addEventListener('keydown', function (e) {
        var tag = (e.target && e.target.tagName) || '';
        var escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
        if (((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); enfocar(); }
    });
    // Si cambia el idioma (botón ES/EN de la página) se vuelve a pintar
    var lb = document.getElementById('mp-lang-btn') || document.getElementById('np-lang-btn') || document.getElementById('pv-lang-btn');
    if (lb) new MutationObserver(pinta).observe(lb, { childList: true, characterData: true, subtree: true });
    // Pie de página: que los enlaces sigan el idioma elegido
    function traducirPie() {
        var en = lang() === 'en';
        Array.prototype.forEach.call(document.querySelectorAll('.footer-links a'), function (a) {
            var h = a.getAttribute('href') || '';
            if (/#noticias$|noticias\.html/.test(h)) a.textContent = '📰 ' + (en ? 'News & Interviews' : 'Noticias y Entrevistas');
            else if (/#contacto$/.test(h)) a.textContent = '📌 ' + (en ? 'Links & Contact' : 'Enlaces y Contacto');
            else if (/#inicio$/.test(h)) a.textContent = '🏠 ' + (en ? 'Home' : 'Inicio');
        });
    }
    traducirPie();
    document.addEventListener('click', function () { setTimeout(traducirPie, 0); });
})();
