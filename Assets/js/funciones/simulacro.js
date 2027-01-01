/* ══════════════════════════════════════════════════════════════
   SIMULACRO — cronómetro para hacer un examen como el del concurso.
   Se guarda la hora de fin, así sigue bien aunque se cambie de página,
   se recargue o se apague la pantalla. Lo carga pwa.js.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    var CLAVE = 'simulacro';
    var chip = null, fondo = null, reloj = null;

    function es() {
        try { return (window._lang || localStorage.getItem('lang') || 'es') !== 'en'; } catch (e) { return true; }
    }
    function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } }
    var memoria = leer();                       // si no hay almacenamiento, al menos dura en esta página
    function guardar(v) {
        memoria = v;
        try { if (v) localStorage.setItem(CLAVE, JSON.stringify(v)); else localStorage.removeItem(CLAVE); } catch (e) {}
    }
    function queda(s) { return Math.max(0, s.pausa != null ? s.pausa : s.fin - Date.now()); }
    function formato(ms) {
        var n = Math.ceil(ms / 1000), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, s = n % 60;
        return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }

    var css = document.createElement('style');
    css.textContent =
        '.sim-abrir{display:block;margin:0 auto 16px}' +
        '.sim-chip{position:fixed;left:12px;bottom:80px;z-index:99998;display:flex;align-items:center;gap:8px;background:#04122b;color:#f0c84a;border:1px solid rgba(240,200,74,.5);border-radius:999px;padding:6px 8px 6px 14px;font:700 15px "DM Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 8px 24px rgba(0,0,0,.35)}' +
        '.sim-chip button{background:rgba(255,255,255,.12);border:0;border-radius:50%;width:30px;height:30px;color:inherit;cursor:pointer;font-size:13px}' +
        '.sim-chip.sim-poco{background:#8a1c1c;color:#fff}' +
        '.sim-fondo{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px}' +
        '.sim-caja{background:#04122b;color:#fff;border-radius:18px;padding:20px;width:min(340px,100%);text-align:center;font:14px/1.45 "DM Sans",system-ui,sans-serif}' +
        '.sim-caja h2{margin:0 0 6px;font-size:18px;color:#f0c84a}.sim-caja p{margin:0 0 14px;opacity:.8}' +
        '.sim-horas{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px}' +
        '.sim-caja button{border:0;border-radius:10px;padding:11px 0;font:700 14px "DM Sans",system-ui,sans-serif;cursor:pointer;background:#f0c84a;color:#04122b}' +
        '.sim-caja .sim-cerrar{width:100%;background:rgba(255,255,255,.12);color:#fff}' +
        '@media print{.sim-chip,.sim-fondo{display:none!important}}';
    document.head.appendChild(css);

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto) e.textContent = texto;
        return e;
    }

    function parar() {
        guardar(null); clearInterval(reloj); reloj = null;
        if (chip) { chip.remove(); chip = null; }
    }

    function pinta() {
        var s = memoria;
        if (!s) return parar();
        var ms = queda(s), tiempo = chip.firstChild, pausa = chip.children[1];
        tiempo.textContent = ms ? '⏱️ ' + formato(ms) : (es() ? '⏰ ¡Tiempo!' : '⏰ Time is up!');
        chip.classList.toggle('sim-poco', ms < 10 * 60000);
        pausa.hidden = !ms;
        pausa.textContent = s.pausa != null ? '▶' : '❚❚';
        pausa.setAttribute('aria-label', s.pausa != null ? (es() ? 'Seguir' : 'Resume') : (es() ? 'Pausar' : 'Pause'));
        if (!ms && !s.avisado) {
            s.avisado = true; guardar(s);
            if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]);
        }
    }

    function mostrar() {
        if (!chip) {
            chip = el('div', 'sim-chip'); chip.setAttribute('role', 'timer');
            var pausa = el('button'), fin = el('button', '', '✕');
            pausa.type = fin.type = 'button';
            pausa.onclick = function () {
                var s = memoria;
                if (s.pausa != null) guardar({ fin: Date.now() + s.pausa });
                else guardar({ fin: s.fin, pausa: queda(s) });
                pinta();
            };
            fin.setAttribute('aria-label', es() ? 'Terminar' : 'Stop');
            fin.onclick = function () {
                if (!queda(memoria) || confirm(es() ? '¿Terminar el simulacro?' : 'Stop the practice exam?')) parar();
            };
            chip.appendChild(el('span')); chip.appendChild(pausa); chip.appendChild(fin);
            document.body.appendChild(chip);
        }
        clearInterval(reloj); reloj = setInterval(pinta, 500);
        pinta();
    }

    function cerrar() { if (fondo) { fondo.remove(); fondo = null; } }

    function abrir() {
        cerrar();
        fondo = el('div', 'sim-fondo');
        var caja = el('div', 'sim-caja'), horas = el('div', 'sim-horas');
        caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true');
        caja.appendChild(el('h2', '', es() ? '⏱️ Simulacro' : '⏱️ Practice exam'));
        caja.appendChild(el('p', '', es() ? 'Elige cuánto dura, abre el examen y a trabajar. El cronómetro te acompaña abajo.' : 'Pick a duration, open the exam and start. The timer stays at the bottom.'));
        [1, 2, 3, 4, 5].forEach(function (h) {
            var b = el('button', '', h + ' h'); b.type = 'button';
            b.onclick = function () { guardar({ fin: Date.now() + h * 3600000 }); cerrar(); mostrar(); };
            horas.appendChild(b);
        });
        var x = el('button', 'sim-cerrar', es() ? 'Cancelar' : 'Cancel'); x.type = 'button'; x.onclick = cerrar;
        caja.appendChild(horas); caja.appendChild(x); fondo.appendChild(caja);
        fondo.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === fondo) cerrar(); });
        document.body.appendChild(fondo);
    }

    window.SitialSimulacro = { abrir: abrir };
    function iniciar() { if (memoria) mostrar(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
