/* Cabecera compacta: se ve grande al entrar, se encoge sola y al tocarla vuelve a crecer.
   En el móvil, en todas las páginas con cabecera; en Historial por Eventos y por Medallas, también en el ordenador. */
(function () {
    'use strict';
    var header = document.querySelector('header.sitial-cab');
    var movil = window.matchMedia && matchMedia('(max-width: 660px)');
    if (!header || !movil) return;
    var siempre = /^(eventos|sitial)$/.test(document.body.dataset.seccion || '');
    var activa = function () { return siempre || movil.matches; };

    var st = document.createElement('style');
    st.textContent = (siempre ? '@media screen{' : '@media (max-width:660px){') +
        'header.sitial-cab{cursor:pointer;-webkit-tap-highlight-color:transparent}' +
        'header.sitial-cab.compacta{padding:10px 8px}' +
        'header.sitial-cab.compacta .flag-stripe,header.sitial-cab.compacta .periodic-eyebrow,header.sitial-cab.compacta .periodic-subtitle,header.sitial-cab.compacta .stats-bar{display:none!important}' +
        'header.sitial-cab.compacta .periodic-title{display:flex!important;margin:0}' +
        'header.sitial-cab.compacta .periodic-word{flex-wrap:nowrap;gap:11px}header.sitial-cab.compacta .periodic-word-group{gap:3px}' +   // 11px separa «SiTiAl» de «TaLeNThOS»
        'header.sitial-cab.compacta .el{width:29px;height:32px;padding:0;border-radius:5px}' +
        'header.sitial-cab.compacta .el-symbol{font-size:15px;margin:0}' +
        'header.sitial-cab.compacta .el-num,header.sitial-cab.compacta .el-name,header.sitial-cab.compacta .el-mass,header.sitial-cab.compacta .el-de{display:none}' +
        'header.sitial-cab.grande .periodic-title{display:flex!important}header.sitial-cab.grande .periodic-subtitle{display:block!important}header.sitial-cab.grande .stats-bar{display:flex!important}' +
        '}' +
        // En ordenador (Eventos y Medallas) la versión encogida conserva un buen tamaño
        (siempre ? '@media screen and (min-width:661px){' +
            'header.sitial-cab.compacta{padding:14px 8px}' +
            'header.sitial-cab.compacta .periodic-word{gap:22px}header.sitial-cab.compacta .periodic-word-group{gap:6px}' +
            'header.sitial-cab.compacta .el{width:56px;height:62px;border-radius:7px}' +
            'header.sitial-cab.compacta .el-symbol{font-size:27px;margin-top:6px}' +
            'header.sitial-cab.compacta .el-num{display:block;font-size:8px;top:4px;left:5px}' +
        '}' : '');
    document.head.appendChild(st);

    var reloj = 0, desde = 0;
    function poner(compacta) {
        clearTimeout(reloj);
        if (header.classList.contains('compacta') === compacta) return;
        var antes = header.offsetHeight;
        header.classList.toggle('compacta', compacta);
        header.classList.toggle('grande', !compacta);
        desde = window.scrollY;
        if (!header.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var o = { duration: 420, easing: 'cubic-bezier(.4,0,.2,1)' };
        header.animate([{ height: antes + 'px' }, { height: header.offsetHeight + 'px' }], o);
        var titulo = header.querySelector('.periodic-title');
        if (titulo) titulo.animate([{ transform: 'scale(' + (compacta ? 1.5 : .7) + ')', opacity: .4 }, { transform: 'none', opacity: 1 }], o);
    }
    if (activa()) reloj = setTimeout(function () { poner(true); }, 2200);
    function soltar() { Array.prototype.forEach.call(header.querySelectorAll('.el.sel'), function (e) { e.classList.remove('sel'); }); }
    function encogerLuego() { clearTimeout(reloj); reloj = setTimeout(function () { soltar(); poner(true); }, 7000); }
    header.addEventListener('click', function (e) {
        if (!activa()) return;
        var el = e.target.closest && e.target.closest('.el');
        if (header.classList.contains('compacta')) {        // pequeña: cualquier toque solo la amplía
            poner(false); encogerLuego(); return;
        }
        if (el) {                                           // grande: tocar un elemento lo selecciona
            var estaba = el.classList.contains('sel');
            soltar();
            if (!estaba) el.classList.add('sel');
            encogerLuego(); return;
        }
        soltar(); poner(true);                              // grande: tocar el fondo la encoge
    });
    addEventListener('scroll', function () {
        if (activa() && header.classList.contains('grande') && Math.abs(window.scrollY - desde) > 80) { soltar(); poner(true); }
    }, { passive: true });
})();
