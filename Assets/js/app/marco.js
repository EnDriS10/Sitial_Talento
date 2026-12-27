/* Cabecera, pie y ventanas comunes del inicio y las secciones (un solo sitio para editarlos).
   Se carga SIN «defer», justo donde debe aparecer: <script src="Assets/js/app/marco.js" data-parte="cabecera|pie"></script> */
(function () {
    var yo = document.currentScript, partes = {};
    partes.cabecera = `<header>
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
    partes.pie = `    <!-- Overlay global del artículo "Honor a quien Honor Merece": está en el marco
         común para abrirse desde cualquier página (p. ej. Historial por Eventos). -->
    <div id="modal-overlay">
        <div id="modal-topbar">
            <button id="modal-back-btn" onclick="cerrarArticulo()">← Volver</button>
            <span id="modal-topbar-title">Honor a quien Honor Merece</span>
            <button id="modal-share-btn" onclick="compartirArticuloHonor()" aria-label="Compartir" title="Compartir">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>
            </button>
        </div>
        <div id="modal-scroll">
            <div id="modal-body"></div>
        </div>
        <div class="foto-share-toast" id="honor-share-toast"></div>
    </div>
<div id="tarjeta-modal-overlay" onclick="cerrarTarjetaModal(event)">
    <div id="tarjeta-modal-card" onclick="event.stopPropagation()">
        <div id="tarjeta-modal-actions">
            <button id="tarjeta-modal-share" onclick="abrirPanelCompartir(null, 'tarjeta-share-panel')" aria-label="Compartir" title="Compartir">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="10.5" x2="15.4" y2="6.5"></line><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line></svg>
            </button>
            <button id="tarjeta-modal-close" onclick="cerrarTarjetaModal(null, true)" aria-label="Cerrar">✕</button>
        </div>
        <span id="tarjeta-modal-prov" style="display:none;position:absolute;top:14px;left:14px;padding:4px 11px;border-radius:10px;font-size:14px;font-weight:700;background:rgba(201,162,39,.15);color:#7a5800;letter-spacing:.3px;cursor:pointer;user-select:none;"></span>
        <div id="tarjeta-modal-avatar-wrap" onclick="abrirFotoZoom()"></div>
        <h2 id="tarjeta-modal-nombre"></h2>
        <p id="tarjeta-modal-subtitulo"></p>
        <div class="tarjeta-modal-divider"></div>
        <div id="tarjeta-modal-chips"></div>
        <div id="tarjeta-modal-perfil" class="tarjeta-modal-perfil" style="display:none;"></div>
        <div id="tarjeta-modal-vermas" class="tarjeta-modal-vermas" style="display:none;"></div>

        <div id="tarjeta-share-panel" class="foto-share-panel" onclick="event.stopPropagation()">
            <p class="foto-share-panel-titulo" data-i18n="share.title">Compartir</p>
            <div class="foto-share-grid">
                <button class="foto-share-opcion" onclick="compartirRed('whatsapp', 'tarjeta-share-panel')">
                    <span class="foto-share-icono whatsapp"><svg viewBox="0 0 24 24" fill="#fff"><path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.2.2-.3.2-.5.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.1.2-.3.3-.4.1-.2 0-.4 0-.5C11 9.2 10.6 8 10.4 7.6c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-1 1-1 2.3 0 1.4 1 2.7 1.1 2.9.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.6-.4z"/><path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.6 1.5 5.2L2 22l4.9-1.5c1.5.8 3.2 1.3 5.1 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.7 0-3.3-.5-4.6-1.3l-.3-.2-3.2 1 1-3.1-.2-.3C3.8 15 3.2 13.5 3.2 12c0-4.8 3.9-8.8 8.8-8.8s8.8 3.9 8.8 8.8-4 8.2-8.8 8.2z"/></svg></span>
                    <span class="foto-share-label">WhatsApp</span>
                </button>
                <button class="foto-share-opcion" onclick="compartirRed('facebook', 'tarjeta-share-panel')">
                    <span class="foto-share-icono facebook"><svg viewBox="0 0 24 24" fill="#fff"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg></span>
                    <span class="foto-share-label">Facebook</span>
                </button>
                <button class="foto-share-opcion" onclick="compartirRed('x', 'tarjeta-share-panel')">
                    <span class="foto-share-icono x"><svg viewBox="0 0 24 24" fill="#fff"><path d="M18.9 2H22l-7.2 8.3L23.3 22H16.9l-5-6.5-5.7 6.5H2.9l7.7-8.8L1.9 2h6.5l4.5 6 5-6zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20z"/></svg></span>
                    <span class="foto-share-label">X</span>
                </button>
                <button class="foto-share-opcion" onclick="compartirRed('telegram', 'tarjeta-share-panel')">
                    <span class="foto-share-icono telegram"><svg viewBox="0 0 24 24" fill="#fff"><path d="M21.9 4.3 18.6 20c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2l-11 6.9-4.7-1.5c-1-.3-1-1 .2-1.5L20.6 3c.8-.3 1.6.2 1.3 1.3z"/></svg></span>
                    <span class="foto-share-label">Telegram</span>
                </button>
                <button class="foto-share-opcion" onclick="compartirRed('link', 'tarjeta-share-panel')">
                    <span class="foto-share-icono link"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.1"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1.1"></path></svg></span>
                    <span class="foto-share-label" data-i18n="share.copyLink">Copiar enlace</span>
                </button>
            </div>
            <div class="foto-share-toast" id="tarjeta-share-toast"></div>
        </div>
    </div>
</div>

<div id="foto-zoom-overlay" onclick="cerrarFotoZoom()">
    <!-- Zoom de foto de PERFIL (avatar de tarjeta / tabla): es solo una vista
         ampliada, sin compartir ni descargar — esas acciones quedan
         reservadas a la galería de Media (media.html) y a la propia tarjeta
         del sitial (botón de compartir en tarjeta-modal-card). -->
    <button id="foto-zoom-close" onclick="cerrarFotoZoom()" aria-label="Cerrar">✕</button>
    <img id="foto-zoom-img" src="" alt="">
    <div id="foto-zoom-nombre"></div>
</div>

<div id="logo-zoom-overlay" onclick="cerrarLogoZoom()">
    <button id="logo-zoom-close" onclick="cerrarLogoZoom()" aria-label="Cerrar">✕</button>
    <img id="logo-zoom-img" src="" alt="">
    <div id="logo-zoom-nombre"></div>
</div>

<div id="prov-tooltip"></div>

<footer>
    <div class="footer-links">
        <a href="noticias.html" class="footer-link-noticias">📰 Noticias y Entrevistas</a>
        <a href="media.html" class="footer-link-media">📸 Media</a>
        <a href="Contacto" class="footer-link-contacto">📌 Enlaces y Contacto</a>
    </div>
    <div class="footer-social">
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
    </div>
    <p id="footer-copy-el" style="font-size:12px;opacity:.5;margin-top:6px;">
        © 2026 · Sitial de Talentos Cubanos en Olimpiadas de Química
    </p>
</footer>
`;
    yo.insertAdjacentHTML('beforebegin', partes[yo.dataset.parte]);
})();
