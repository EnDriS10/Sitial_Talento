
// ════ FOTO ZOOM ════
function abrirFotoZoom() {
    if (!_tarjetaModalActual) return;
    const foto = fotosPorNombre[_tarjetaModalActual.nombre];
    if (!foto) return;
    document.getElementById('foto-zoom-img').src = foto;
    document.getElementById('foto-zoom-img').alt = _tarjetaModalActual.nombre;
    document.getElementById('foto-zoom-nombre').textContent = _tarjetaModalActual.nombre;
    document.getElementById('foto-zoom-overlay').classList.add('abierto');
}

// Abre foto directamente sin abrir modal (para participantes en tabla)
function abrirFotoDirecta(foto, nombre) {
    if (!foto) return;
    document.getElementById('foto-zoom-img').src  = foto;
    document.getElementById('foto-zoom-img').alt  = nombre;
    document.getElementById('foto-zoom-nombre').textContent = nombre;
    document.getElementById('foto-zoom-overlay').classList.add('abierto');
}
function cerrarFotoZoom() {
    document.getElementById('foto-zoom-overlay').classList.remove('abierto');
}

// ════ COMPARTIR / DESCARGAR FOTOS (galería Media y fotos de perfil) ════
function abrirPanelCompartir(imgId, panelId) {
    panelId = panelId || 'foto-share-panel';
    const panel = document.getElementById(panelId);
    if (!panel) return;
    _prepararOpcionNativaCompartir(panel, panelId);
    panel.classList.toggle('abierto');
}

function cerrarPanelCompartir(panelId) {
    const panel = document.getElementById(panelId || 'foto-share-panel');
    if (panel) panel.classList.remove('abierto');
}

// Construye el enlace a compartir. Si se comparte desde la galería de Media
// (foto-share-panel) con una foto abierta, el enlace lleva directamente a la
// sección Media y abre esa foto en zoom; en cualquier otro caso, enlaza a la
// página principal del sitial.
function _enlaceCompartirActual(panelId) {
    const base = location.origin + _rutaBaseSinIndex();
    if (panelId === 'tarjeta-share-panel' && _tarjetaModalActual && _tarjetaModalActual.nombre) {
        return `${base}${_seccionPathMap.sitial}/cuadrito=${encodeURIComponent(_slugTarjeta(_tarjetaModalActual.nombre))}#sitial`;
    }
    return base;
}

// ID estable para cada tarjeta del sitial, usado en el enlace de compartir
// (?tarjeta=id) igual de espíritu que media.html?foto=archivo. Se deriva del
// nombre del estudiante (sin tildes, en minúsculas, separado por guiones).
function _slugTarjeta(nombre) {
    return (nombre || '')
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
// Busca un estudiante por el slug de su nombre (para abrir tarjeta desde un
// enlace compartido ?tarjeta=slug).
function _estudiantePorSlug(slug) {
    if (!slug) return null;
    return (window._estudiantesTodos || []).find(e => _slugTarjeta(e.nombre) === slug) || null;
}

function _prepararOpcionNativaCompartir(panel, panelId) {
    const grid = panel.querySelector('.foto-share-grid');
    if (!grid || !navigator.share || grid.querySelector('.foto-share-opcion-nativo')) return;
    const btn = document.createElement('button');
    btn.className = 'foto-share-opcion foto-share-opcion-nativo';
    btn.innerHTML = `<span class="foto-share-icono" style="background:rgba(255,255,255,.16)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"></path><polyline points="16 6 12 2 8 6"></polyline><line x1="12" y1="2" x2="12" y2="15"></line></svg></span><span class="foto-share-label" data-i18n="share.more">${T('share.more')}</span>`;
    btn.onclick = () => compartirNativo(panelId);
    grid.insertBefore(btn, grid.firstChild);
}

// Texto de compartir: varía según si se comparte una foto (media/perfil) o
// una tarjeta del sitial de honor.
function _textoCompartir(panelId) {
    const esEn = window._lang === 'en';
    if (panelId === 'tarjeta-share-panel' && _tarjetaModalActual) {
        return esEn
            ? `Check out ${_tarjetaModalActual.nombre}'s profile on Sitial de Talentos`
            : `Mira la tarjeta de ${_tarjetaModalActual.nombre} en Sitial de Talentos`;
    }
    return esEn ? 'Check out this photo on Sitial de Talentos' : 'Mira esta foto en Sitial de Talentos';
}

function compartirNativo(panelId) {
    const url  = _enlaceCompartirActual(panelId);
    navigator.share({
        title: 'Sitial de Talentos',
        text: _textoCompartir(panelId),
        url
    }).catch(() => {});
}

function compartirRed(red, panelId) {
    if (red === 'link') { copiarEnlacePagina(panelId); return; }
    const urlEnc = encodeURIComponent(_enlaceCompartirActual(panelId));
    const texto  = encodeURIComponent(_textoCompartir(panelId));
    let enlace = '';
    switch (red) {
        case 'whatsapp': enlace = `https://wa.me/?text=${texto}%20${urlEnc}`; break;
        case 'facebook': enlace = `https://www.facebook.com/sharer/sharer.php?u=${urlEnc}`; break;
        case 'x':        enlace = `https://twitter.com/intent/tweet?text=${texto}&url=${urlEnc}`; break;
        case 'telegram': enlace = `https://t.me/share/url?url=${urlEnc}&text=${texto}`; break;
        default: return;
    }
    window.open(enlace, '_blank', 'noopener,noreferrer,width=560,height=620');
}

function copiarEnlacePagina(panelId) {
    const url    = _enlaceCompartirActual(panelId);
    const esEn   = window._lang === 'en';
    const toastId = panelId === 'tarjeta-share-panel' ? 'tarjeta-share-toast' : 'foto-share-toast';
    const finalizar = (ok) => mostrarToastCompartir(
        toastId,
        ok ? (esEn ? 'Link copied!' : '¡Enlace copiado!') : (esEn ? 'Could not copy link' : 'No se pudo copiar el enlace')
    );
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => finalizar(true)).catch(() => finalizar(false));
    } else {
        try {
            const tmp = document.createElement('textarea');
            tmp.value = url;
            tmp.style.position = 'fixed';
            tmp.style.opacity  = '0';
            document.body.appendChild(tmp);
            tmp.select();
            document.execCommand('copy');
            document.body.removeChild(tmp);
            finalizar(true);
        } catch (e) { finalizar(false); }
    }
}

function mostrarToastCompartir(toastId, mensaje) {
    const toast = document.getElementById(toastId);
    if (!toast) return;
    toast.textContent = mensaje;
    toast.classList.add('visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('visible'), 2200);
}

async function descargarFotoActual(imgId) {
    const img = document.getElementById(imgId);
    if (!img || !img.src) return;
    try {
        const resp = await fetch(img.src, { mode: 'cors' });
        if (!resp.ok) throw new Error('fetch falló');
        const blob    = await resp.blob();
        const blobUrl = URL.createObjectURL(blob);
        const nombre  = (img.alt || 'foto').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase() || 'foto';
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = `sitial-de-talentos-${nombre}.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
    } catch (err) {
        // Fallback si el fetch falla por CORS: abrir la imagen en pestaña nueva
        window.open(img.src, '_blank', 'noopener,noreferrer');
    }
}

// Abre logo sobre fondo blanco
function abrirLogoZoom(src, nombre) {
    document.getElementById('logo-zoom-img').src = src;
    document.getElementById('logo-zoom-img').alt = nombre;
    document.getElementById('logo-zoom-nombre').textContent = nombre;
    document.getElementById('logo-zoom-overlay').classList.add('abierto');
}
function cerrarLogoZoom() {
    document.getElementById('logo-zoom-overlay').classList.remove('abierto');
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        const _mp = document.getElementById('menu-panel');
        if (_mp && _mp.classList.contains('abierto')) { cerrarMenu(); return; }
        const panelMedia   = document.getElementById('foto-share-panel');
        const panelTarjeta = document.getElementById('tarjeta-share-panel');
        if (panelMedia && panelMedia.classList.contains('abierto')) {
            cerrarPanelCompartir('foto-share-panel');
        } else if (panelTarjeta && panelTarjeta.classList.contains('abierto')) {
            cerrarPanelCompartir('tarjeta-share-panel');
        } else if (document.getElementById('logo-zoom-overlay').classList.contains('abierto')) {
            cerrarLogoZoom();
        } else if (document.getElementById('foto-zoom-overlay').classList.contains('abierto')) {
            cerrarFotoZoom();
        } else if (document.getElementById('modal-overlay').style.display === 'flex') {
            cerrarArticulo();
        } else if (document.getElementById('tarjeta-modal-overlay').classList.contains('abierto')) {
            cerrarTarjetaModal(null, true);
        } else {
            cerrarArticulo();
        }
    }
});
