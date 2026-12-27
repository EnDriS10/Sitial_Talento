/* Cabecera compacta en el móvil: se ve grande al entrar, se encoge sola y al tocarla vuelve a crecer. */
(function () {
    'use strict';
    var header = document.querySelector('header');
    var movil = window.matchMedia && matchMedia('(max-width: 660px)');
    if (!header || !movil) return;

    var st = document.createElement('style');
    st.textContent = '@media (max-width:660px){' +
        'header{cursor:pointer;-webkit-tap-highlight-color:transparent}' +
        'header.compacta{padding:10px 8px}' +
        'header.compacta .flag-stripe,header.compacta .periodic-eyebrow,header.compacta .periodic-subtitle,header.compacta .stats-bar{display:none!important}' +
        'header.compacta .periodic-title{display:flex!important;margin:0}' +
        'header.compacta .periodic-word{flex-wrap:nowrap;gap:3px}header.compacta .periodic-word-group{gap:3px}' +
        'header.compacta .el{width:29px;height:32px;padding:0;border-radius:5px}' +
        'header.compacta .el-symbol{font-size:15px;margin:0}' +
        'header.compacta .el-num,header.compacta .el-name,header.compacta .el-mass,header.compacta .el-de{display:none}' +
        'header.grande .periodic-title{display:flex!important}header.grande .periodic-subtitle{display:block!important}header.grande .stats-bar{display:flex!important}' +
        '}';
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
    if (movil.matches) reloj = setTimeout(function () { poner(true); }, 2200);
    header.addEventListener('click', function () {
        if (!movil.matches) return;
        var abrir = header.classList.contains('compacta');
        poner(!abrir);
        if (abrir) reloj = setTimeout(function () { poner(true); }, 7000);
    });
    addEventListener('scroll', function () {
        if (movil.matches && header.classList.contains('grande') && Math.abs(window.scrollY - desde) > 80) poner(true);
    }, { passive: true });
})();
