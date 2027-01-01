/* ══════════════════════════════════════════════════════════════
   «Añadir a mi calendario»: crea un archivo .ics que abren
   Google Calendar, el calendario del iPhone, Outlook…
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';
    function dia(f, suma) {
        var d = new Date(f + 'T00:00:00Z');
        d.setUTCDate(d.getUTCDate() + (suma || 0));
        return d.toISOString().slice(0, 10).replace(/-/g, '');
    }
    function limpio(t) { return String(t).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n'); }

    // eventos: [{ titulo, desde: 'AAAA-MM-DD', hasta?, lugar? }] (días completos)
    function crear(eventos) {
        var ahora = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
        var lineas = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sitial de Talentos//ES'];
        eventos.filter(function (e) { return /^\d{4}-\d{2}-\d{2}$/.test(e.desde); }).forEach(function (e, i) {
            lineas.push('BEGIN:VEVENT', 'UID:' + dia(e.desde) + '-' + i + '@sitialtalento', 'DTSTAMP:' + ahora,
                'DTSTART;VALUE=DATE:' + dia(e.desde), 'DTEND;VALUE=DATE:' + dia(e.hasta || e.desde, 1), 'SUMMARY:' + limpio(e.titulo));
            if (e.lugar) lineas.push('LOCATION:' + limpio(e.lugar));
            lineas.push('END:VEVENT');
        });
        lineas.push('END:VCALENDAR');
        return lineas.join('\r\n') + '\r\n';
    }
    function descargar(nombre, eventos) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([crear(eventos)], { type: 'text/calendar' }));
        a.download = nombre + '.ics';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    }
    (typeof window !== 'undefined' ? window : globalThis).SitialCalendario = { crear: crear, descargar: descargar };
})();
