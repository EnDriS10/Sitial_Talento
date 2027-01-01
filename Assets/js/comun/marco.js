/* Cabecera y pie de TODAS las páginas del Sitial: se editan solo aquí.
   Se carga SIN «defer», justo donde debe aparecer:
     <script src="Assets/js/comun/marco.js" data-parte="cabecera|pie"></script>
   data-variante="sencilla"  cabecera sin contadores; en ordenador solo franjas y «Olimpiadas de Química · Cuba»
   data-variante="mini"      la sencilla, más baja (vista de un problema)
   data-actual="media|noticias|contacto"  en el pie, ese enlace se cambia por «Inicio» */
(function () {
    'use strict';
    var yo = document.currentScript;
    if (!yo) return;
    var cfg = yo.dataset;
    var ROOT = new URL(yo.getAttribute('src'), document.baseURI).pathname.replace(/Assets\/js\/comun\/marco\.js$/, '');

    function en() {
        try { var g = localStorage.getItem('lang'); if (g) return g === 'en'; } catch (e) {}
        return /^en/i.test(navigator.language || 'es');
    }
    function estilo(id, css) {
        if (document.getElementById(id)) return;
        var s = document.createElement('style'); s.id = id; s.textContent = css; document.head.appendChild(s);
    }

    var CSS_CABECERA = `
header.sitial-cab{--navy:#04122b;--gold-light:#f0c84a;--cu-blue:#002a8f;--cu-white:#f2f2f2;--cu-red:#cc0001;flex-shrink:0;font-family:var(--font-primary,'DM Sans',sans-serif)}
[data-theme="dark"] header.sitial-cab{--gold-light:#f5d060;--cu-blue:#4070d0;--cu-white:#c8d4e8;--cu-red:#e05050}
header.sitial-cab *{box-sizing:border-box;margin:0;padding:0}
header.sitial-cab{background: var(--navy); position: relative; overflow: hidden; padding: 52px 24px 48px; text-align: center;}
header.sitial-cab::before{content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 55% 75% at 15% 50%, rgba(0,42,143,.22) 0%, transparent 65%), radial-gradient(ellipse 45% 65% at 85% 40%, rgba(204,0,1,.16) 0%, transparent 65%), radial-gradient(ellipse 60% 50% at 50% 100%, rgba(201,162,39,.10) 0%, transparent 70%);}
header.sitial-cab::after{content: ''; position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.025) 1px, transparent 1px); background-size: 28px 28px; pointer-events: none;}
header.sitial-cab .header-inner{position: relative; z-index: 1; max-width: 960px; margin: 0 auto;}
header.sitial-cab .flag-stripe{display: flex; justify-content: center; gap: 0; margin-bottom: 28px; border-radius: 3px; overflow: hidden; width: 200px; margin-left: auto; margin-right: auto; height: 5px;}
header.sitial-cab .flag-stripe span{display: block; flex: 1;}
header.sitial-cab .flag-stripe span:nth-child(1){background: var(--cu-blue);}
header.sitial-cab .flag-stripe span:nth-child(2){background: var(--cu-white);}
header.sitial-cab .flag-stripe span:nth-child(3){background: var(--cu-red);}
header.sitial-cab .flag-stripe span:nth-child(4){background: var(--cu-white);}
header.sitial-cab .flag-stripe span:nth-child(5){background: var(--cu-blue);}
header.sitial-cab .periodic-eyebrow{font-size: 11px; text-transform: uppercase; letter-spacing: 3px; color: rgba(255,255,255,.4); margin-bottom: 18px; font-weight: 500;}
header.sitial-cab .periodic-title{display: flex; flex-direction: column; align-items: center; gap: 14px; margin-bottom: 18px;}
header.sitial-cab .periodic-word{display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap;}
header.sitial-cab .periodic-word-group{display: flex; gap: 8px;}
header.sitial-cab .el{position: relative; width: 68px; height: 76px; border-radius: 7px; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4px 6px 6px; cursor: default; transition: transform .22s cubic-bezier(.34,1.56,.64,1), box-shadow .22s ease; overflow: hidden; flex-shrink: 0;}
header.sitial-cab .el::before{content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255,255,255,.18) 0%, transparent 60%); border-radius: inherit; pointer-events: none;}
@media (hover: hover){
header.sitial-cab .el:hover{transform: translateY(-5px) scale(1.07); z-index: 2;}
}
header.sitial-cab .el.sel{transform: translateY(-5px) scale(1.07); z-index: 2;}
header.sitial-cab .el-blue{background: linear-gradient(145deg, #0038b8, #002080); border: 1.5px solid rgba(100,140,255,.5); box-shadow: 0 6px 20px rgba(0,40,143,.55), inset 0 1px 0 rgba(255,255,255,.12);}
@media (hover: hover){
header.sitial-cab .el-blue:hover{box-shadow: 0 14px 32px rgba(0,40,143,.7), 0 0 0 2px rgba(100,150,255,.4), inset 0 1px 0 rgba(255,255,255,.2);}
}
header.sitial-cab .el-blue.sel{box-shadow: 0 14px 32px rgba(0,40,143,.7), 0 0 0 2px rgba(100,150,255,.4), inset 0 1px 0 rgba(255,255,255,.2);}
header.sitial-cab .el-red{background: linear-gradient(145deg, #d40001, #940000); border: 1.5px solid rgba(255,100,100,.4); box-shadow: 0 6px 20px rgba(160,0,0,.55), inset 0 1px 0 rgba(255,255,255,.12);}
@media (hover: hover){
header.sitial-cab .el-red:hover{box-shadow: 0 14px 32px rgba(160,0,0,.7), 0 0 0 2px rgba(255,100,100,.4), inset 0 1px 0 rgba(255,255,255,.2);}
}
header.sitial-cab .el-red.sel{box-shadow: 0 14px 32px rgba(160,0,0,.7), 0 0 0 2px rgba(255,100,100,.4), inset 0 1px 0 rgba(255,255,255,.2);}
header.sitial-cab .el-white{background: linear-gradient(145deg, #ffffff, #dde4f0); border: 1.5px solid rgba(180,200,240,.8); box-shadow: 0 6px 20px rgba(0,20,80,.3), inset 0 1px 0 rgba(255,255,255,.9);}
@media (hover: hover){
header.sitial-cab .el-white:hover{box-shadow: 0 14px 32px rgba(0,20,80,.4), 0 0 0 2px rgba(150,180,240,.6), inset 0 1px 0 rgba(255,255,255,.9);}
}
header.sitial-cab .el-white.sel{box-shadow: 0 14px 32px rgba(0,20,80,.4), 0 0 0 2px rgba(150,180,240,.6), inset 0 1px 0 rgba(255,255,255,.9);}
header.sitial-cab .el-num{position: absolute; top: 5px; left: 6px; font-size: 9px; font-weight: 700; line-height: 1; opacity: .8;}
header.sitial-cab .el-symbol{font-family: var(--font-display,'DM Sans',sans-serif); font-size: 32px; font-weight: 700; line-height: 1; letter-spacing: -1px; margin-top: 4px;}
header.sitial-cab .el-name{font-size: 7.5px; font-weight: 600; text-transform: uppercase; letter-spacing: .4px; margin-top: 2px; opacity: .7; white-space: nowrap;}
header.sitial-cab .el-mass{font-size: 8px; font-weight: 400; opacity: .6; margin-top: 1px;}
header.sitial-cab .el-blue .el-num,header.sitial-cab .el-blue .el-symbol,header.sitial-cab .el-blue .el-name,header.sitial-cab .el-blue .el-mass{color: #fff;}
header.sitial-cab .el-red .el-num,header.sitial-cab .el-red .el-symbol,header.sitial-cab .el-red .el-name,header.sitial-cab .el-red .el-mass{color: #fff;}
header.sitial-cab .el-white .el-num,header.sitial-cab .el-white .el-name,header.sitial-cab .el-white .el-mass{color: var(--cu-blue);}
header.sitial-cab .el-white .el-symbol{color: var(--cu-blue);}
header.sitial-cab .el-de{font-family: var(--font-display,'DM Sans',sans-serif); font-size: 13px; font-weight: 700; color: rgba(255,255,255,.25); letter-spacing: 4px; text-transform: uppercase; padding: 0 4px; align-self: center; flex-shrink: 0;}
header.sitial-cab .periodic-subtitle{font-size: 14px; color: rgba(255,255,255,.5); font-weight: 400; letter-spacing: .5px; margin-bottom: 0;}
header.sitial-cab .periodic-subtitle strong{color: rgba(255,255,255,.8); font-weight: 500;}
header.sitial-cab .stats-bar{display: flex; justify-content: center; gap: 28px; margin-top: 36px; flex-wrap: wrap; align-items: center;}
header.sitial-cab .stat{text-align: center;}
header.sitial-cab .stat-num{font-family: var(--font-display,'DM Sans',sans-serif); font-size: 30px; font-weight: 700; color: var(--gold-light); letter-spacing: var(--tracking-heading);}
header.sitial-cab .stat-label{font-size: 11px; text-transform: uppercase; letter-spacing: 1.2px; color: rgba(255,255,255,.5); margin-top: 2px;}
header.sitial-cab .stat-divider{width: 1px; height: 40px; background: rgba(255,255,255,.15);}
header.sitial-cab .stats-context{width: 100%; font-size: 11px; color: rgba(255,255,255,.3); text-transform: uppercase; letter-spacing: 1px; margin-top: 10px;}
@media (max-width: 660px){
header.sitial-cab{padding: 36px 14px 36px;}
header.sitial-cab .el{width: 52px; height: 58px;}
header.sitial-cab .el-symbol{font-size: 24px;}
header.sitial-cab .el-num{font-size: 7.5px; top: 4px; left: 4px;}
header.sitial-cab .el-name{font-size: 6px;}
header.sitial-cab .el-mass{font-size: 6.5px;}
header.sitial-cab .periodic-word{gap: 5px;}
header.sitial-cab .periodic-word-group{gap: 5px;}
header.sitial-cab .el-de{font-size: 10px; letter-spacing: 2px;}
header.sitial-cab .periodic-eyebrow{font-size: 9px; letter-spacing: 2px;}
header.sitial-cab .periodic-subtitle{font-size: 12px;}
header.sitial-cab .stats-bar{gap: 12px; margin-top: 24px;}
header.sitial-cab .stat-num{font-size: 22px;}
header.sitial-cab .stat-label{font-size: 10px;}
header.sitial-cab .stat-divider{display: none;}
}
@media (max-width: 380px){
header.sitial-cab{padding-left: 8px; padding-right: 8px;}
header.sitial-cab .el{width: 44px; height: 52px; padding: 3px;}
header.sitial-cab .el-symbol{font-size: 20px;}
header.sitial-cab .el-name,header.sitial-cab .el-mass{display: none;}
header.sitial-cab .periodic-word,header.sitial-cab .periodic-word-group{gap: 4px;}
}
[data-theme="dark"] header.sitial-cab{background:#070c16}
header.sitial-cab.sencilla{padding:30px 24px 26px}
header.sitial-cab.sencilla .flag-stripe{margin-bottom:18px}
header.sitial-cab.sencilla .periodic-eyebrow{margin-bottom:0}
header.sitial-cab.sencilla .periodic-title,header.sitial-cab.sencilla .periodic-subtitle{display:none}
header.sitial-cab.sencilla.mini{padding:12px 16px 11px}
header.sitial-cab.sencilla.mini .flag-stripe{margin-bottom:8px}
header.sitial-cab.sencilla.grande .periodic-title{margin:16px 0 12px}
@media print{header.sitial-cab,footer.sitial-pie{display:none!important}}
`;

    var CSS_PIE = `
footer.sitial-pie{flex-shrink:0;background:#04122b;color:rgba(255,255,255,.55);text-align:center;padding:28px 20px 22px;margin:0;font:13px/1.6 var(--font-primary,'DM Sans',sans-serif)}
[data-theme="dark"] footer.sitial-pie{background:#070c16}
footer.sitial-pie *{box-sizing:border-box;margin:0;padding:0}
footer.sitial-pie a{color:#f0c84a;text-decoration:none;transition:opacity .2s}
footer.sitial-pie a:hover{opacity:.75}
footer.sitial-pie .footer-links{display:flex;justify-content:center;gap:24px;flex-wrap:wrap;margin-bottom:18px}
footer.sitial-pie .footer-links a{font-size:13px;font-weight:500}
footer.sitial-pie .footer-social{display:flex;justify-content:center;align-items:center;gap:16px;margin-bottom:16px}
footer.sitial-pie .footer-social-icon{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);overflow:hidden;transition:transform .2s,background .2s}
footer.sitial-pie .footer-social-icon:hover{transform:translateY(-3px);background:rgba(255,255,255,.16)}
footer.sitial-pie .footer-social-icon svg{width:20px;height:20px;display:block}
footer.sitial-pie .pie-copy{font-size:12px;opacity:.5;margin-top:6px}
@media (pointer:coarse){footer.sitial-pie .footer-links{gap:6px 18px}footer.sitial-pie .footer-links a{display:inline-block;padding:9px 4px}}
`;

    var CABECERA = `<header class="sitial-cab">
    <div class="header-inner">

        <div class="flag-stripe">
            <span></span><span></span><span></span><span></span><span></span>
        </div>

        <p class="periodic-eyebrow" data-i18n="header.eyebrow">Olimpiadas de Química &nbsp;·&nbsp; Cuba</p>

        <div class="periodic-title">

            <div class="periodic-word">
                <div class="periodic-word-group">
                    <div class="el el-blue" title="Silicio · 14">
                        <span class="el-num">14</span>
                        <span class="el-symbol">Si</span>
                        <span class="el-name">Silicio</span>
                        <span class="el-mass">28.085</span>
                    </div>
                    <div class="el el-white" title="Titanio · 22">
                        <span class="el-num">22</span>
                        <span class="el-symbol">Ti</span>
                        <span class="el-name">Titanio</span>
                        <span class="el-mass">47.867</span>
                    </div>
                    <div class="el el-red" title="Aluminio · 13">
                        <span class="el-num">13</span>
                        <span class="el-symbol">Al</span>
                        <span class="el-name">Aluminio</span>
                        <span class="el-mass">26.982</span>
                    </div>
                </div>

                <span class="el-de">de</span>

                <div class="periodic-word-group">
                    <div class="el el-blue" title="Tantalo · 73">
                        <span class="el-num">73</span>
                        <span class="el-symbol">Ta</span>
                        <span class="el-name">Tantalo</span>
                        <span class="el-mass">180.95</span>
                    </div>
                    <div class="el el-white" title="??? · ??">
                        <span class="el-num">??</span>
                        <span class="el-symbol">Le</span>
                        <span class="el-name">???</span>
                        <span class="el-mass">??</span>
                    </div>
                    <div class="el el-red" title="Nitrógeno · 7">
                        <span class="el-num">7</span>
                        <span class="el-symbol">N</span>
                        <span class="el-name">Nitrógeno</span>
                        <span class="el-mass">14.007</span>
                    </div>
                    <div class="el el-blue" title="Torio · 90">
                        <span class="el-num">90</span>
                        <span class="el-symbol">Th</span>
                        <span class="el-name">Torio</span>
                        <span class="el-mass">232.04</span>
                    </div>
                    <div class="el el-white" title="Oxígeno · 8">
                        <span class="el-num">8</span>
                        <span class="el-symbol">O</span>
                        <span class="el-name">Oxígeno</span>
                        <span class="el-mass">15.999</span>
                    </div>
                    <div class="el el-red" title="Azufre · 16">
                        <span class="el-num">16</span>
                        <span class="el-symbol">S</span>
                        <span class="el-name">Azufre</span>
                        <span class="el-mass">32.065</span>
                    </div>
                </div>
            </div>

        </div><p class="periodic-subtitle" data-i18n="header.subtitle">
            Reconociendo la excelencia de estudiantes cubanos en <strong>Olimpiadas de Química</strong>
        </p>

        <div class="stats-bar">
            <div class="stat">
                <div class="stat-num" id="stat-total">—</div>
                <div class="stat-label" data-i18n="stats.participations">Participaciones</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat">
                <div class="stat-num" id="stat-estudiantes">—</div>
                <div class="stat-label" data-i18n="stats.students">Estudiantes</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat">
                <div class="stat-num" id="stat-oro">—</div>
                <div class="stat-label" data-i18n="stats.gold">Oro 🥇</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat">
                <div class="stat-num" id="stat-plata">—</div>
                <div class="stat-label" data-i18n="stats.silver">Plata 🥈</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat">
                <div class="stat-num" id="stat-bronce">—</div>
                <div class="stat-label" data-i18n="stats.bronze">Bronce 🥉</div>
            </div>
            <div class="stat-divider"></div>
            <div class="stat">
                <div class="stat-num" id="stat-mencion">—</div>
                <div class="stat-label" data-i18n="stats.mention">Menciones 🎖</div>
            </div>
            <div class="stats-context" id="stats-context">Totales en todas las olimpiadas</div>
        </div>

    </div>
</header>
`;

    var SOCIAL = `    <div class="footer-social">
        <a class="footer-social-icon" href="https://t.me/Concursantes_Quimica" target="_blank" rel="noopener" aria-label="Telegram">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="12" fill="#29A8E4"/>
                <path d="M5.5 11.8l2.7 1 1.05 3.4c.07.2.32.27.49.13l1.5-1.22a.36.36 0 01.44-.02l2.7 1.96c.19.14.46.03.5-.2l1.85-8.9c.05-.25-.18-.46-.42-.37L5.37 11.15c-.27.1-.26.5.13.65z" fill="#fff"/>
                <path d="M8.2 12.8l.27 2.9c.03.24.34.3.46.1l1.18-1.5" fill="#D2E5F1"/>
                <path d="M8.2 12.8l5.3-3.3" stroke="#fff" stroke-width=".5" stroke-linecap="round"/>
            </svg>
        </a>
        <a class="footer-social-icon" href="https://www.instagram.com/la_agustineta?igsh=N3ptZGVmY3ZjYnA4" target="_blank" rel="noopener" aria-label="Instagram">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <radialGradient id="footerIgGrad" cx="30%" cy="107%" r="150%">
                        <stop offset="0%" stop-color="#fdf497"/>
                        <stop offset="5%" stop-color="#fdf497"/>
                        <stop offset="45%" stop-color="#fd5949"/>
                        <stop offset="60%" stop-color="#d6249f"/>
                        <stop offset="90%" stop-color="#285AEB"/>
                    </radialGradient>
                </defs>
                <circle cx="12" cy="12" r="12" fill="url(#footerIgGrad)"/>
                <rect x="6.6" y="6.6" width="10.8" height="10.8" rx="3.1" fill="none" stroke="#fff" stroke-width="1.3"/>
                <circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.3"/>
                <circle cx="15.35" cy="8.65" r="0.85" fill="#fff"/>
            </svg>
        </a>
    </div>`;

    function insertar(html) {
        var t = document.createElement('template'); t.innerHTML = html.trim();
        var n = t.content.firstElementChild;
        yo.parentNode.insertBefore(n, yo);
        return n;
    }

    if (cfg.parte === 'cabecera') {
        estilo('sm-cabecera', CSS_CABECERA);
        var cab = insertar(CABECERA);
        if (cfg.variante) {                       // páginas sin contadores
            cab.classList.add('sencilla');
            if (cfg.variante === 'mini') cab.classList.add('mini');
            cab.querySelector('.stats-bar').remove();
            var traducir = function () {
                cab.querySelector('.periodic-eyebrow').textContent = en() ? 'Chemistry Olympiads · Cuba' : 'Olimpiadas de Química · Cuba';
                cab.querySelector('.periodic-subtitle').textContent = en() ? 'Recognising the excellence of Cuban students in Chemistry Olympiads' : 'Reconociendo la excelencia de estudiantes cubanos en Olimpiadas de Química';
            };
            traducir();
            window.addEventListener('sitial:idioma', traducir);
        }
        return;
    }

    estilo('sm-pie', CSS_PIE);
    var ENLACES = [
        { id: 'noticias', ico: '📰', es: 'Noticias y Entrevistas', en: 'News & Interviews', ruta: 'noticias' },
        { id: 'media', ico: '📸', es: 'Media', en: 'Media', ruta: 'media' },
        { id: 'contacto', ico: '📌', es: 'Enlaces y Contacto', en: 'Links & Contact', ruta: 'Contacto' }
    ].map(function (x) { return x.id === cfg.actual ? { id: 'inicio', ico: '🏠', es: 'Inicio', en: 'Home', ruta: '' } : x; });
    var pie = insertar('<footer class="sitial-pie"><div class="footer-links">' + ENLACES.map(function (x) {
        return '<a href="' + ROOT + x.ruta + '" data-pie="' + x.id + '"></a>';
    }).join('') + '</div>' + SOCIAL + '<p class="pie-copy"></p></footer>');
    function pinta() {
        var l = en() ? 'en' : 'es';
        ENLACES.forEach(function (x) { pie.querySelector('[data-pie="' + x.id + '"]').textContent = x.ico + ' ' + x[l]; });
        pie.querySelector('.pie-copy').textContent = '© 2026 · ' + (l === 'en' ? 'Cuban Talent Olympiad Registry' : 'Sitial de Talentos Cubanos en Olimpiadas de Química');
    }
    pinta();
    window.addEventListener('sitial:idioma', pinta);
})();
