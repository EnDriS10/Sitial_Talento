/* Visor de PDF para «Ver aquí» y «Previsualizar».
   Los móviles no muestran un PDF dentro de la página (lo descargan o enseñan solo la
   primera hoja), así que se dibuja con PDF.js, que viene incluido en Assets/vendor/.
   · Solo se descarga (PDF.js y el documento) cuando alguien pulsa para verlo.
   · Dibuja únicamente las páginas visibles y pide el PDF por trozos.
   · Sin conexión muestra un aviso con botón para reintentar. */
(function () {
    'use strict';
    var script = document.currentScript;
    var ROOT = script.src.replace(/Assets\/js\/funciones\/visor-pdf\.js.*$/, '');
    var PDFJS = ROOT + 'Assets/vendor/pdfjs/';

    function tx(a, b) { return (window._lang || 'es') === 'es' ? a : b; }

    var st = document.createElement('style');
    st.textContent =
        '.pdf-hojas{height:70vh;overflow:auto;background:#525659;border-radius:10px;padding:8px;-webkit-overflow-scrolling:touch}' +
        '.pdf-hoja{background:#fff;margin:0 auto 8px;width:100%}.pdf-hoja canvas{display:block;width:100%}' +
        '.pdf-aviso{padding:18px 14px;text-align:center;font-size:14px;line-height:1.5}' +
        '.pdf-aviso button{margin-top:10px;padding:9px 18px;border-radius:20px;border:1px solid var(--border,#dde3f0);background:transparent;color:inherit;font:600 13px "DM Sans",system-ui,sans-serif}';
    document.head.appendChild(st);

    function necesitaVisor() {
        return navigator.pdfViewerEnabled === false || matchMedia('(pointer: coarse)').matches;
    }

    function aviso(area, reintentar) {
        area.innerHTML = '<div class="pdf-aviso" role="status">📡 ' + (navigator.onLine
            ? tx('No se pudo cargar el documento. Revisa tu conexión.', 'The document could not be loaded. Check your connection.')
            : tx('No tienes conexión a internet. Conéctate para ver el documento.', 'You are offline. Connect to the internet to view this document.')) +
            '<br><button type="button">' + tx('Reintentar', 'Try again') + '</button></div>';
        area.querySelector('button').onclick = reintentar;
    }

    var libreria = null;
    function cargarLibreria() {
        if (!libreria) {
            libreria = import(PDFJS + 'pdf.min.mjs').then(function (lib) {
                lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
                return lib;
            });
            libreria.catch(function () { libreria = null; });      // sin red: se podrá reintentar
        }
        return libreria;
    }

    // origen: { url } (se baja por trozos) o { data: ArrayBuffer } (copia guardada)
    function pintar(area, origen) {
        var carga = document.createElement('div');
        carga.className = 'pdf-aviso'; carga.textContent = '⏳ ' + tx('Cargando…', 'Loading…');
        area.innerHTML = ''; area.appendChild(carga);
        return cargarLibreria().then(function (lib) {
            var op = origen.data ? { data: origen.data }
                : { url: new URL(origen.url, document.baseURI).href, disableAutoFetch: true, disableStream: true, rangeChunkSize: 65536 };
            return lib.getDocument(op).promise;
        }).then(function (pdf) {
            return pdf.getPage(1).then(function (p1) {
                if (!area.contains(carga)) return pdf.destroy();         // se cerró mientras cargaba
                var v = p1.getViewport({ scale: 1 }), cont = document.createElement('div');
                cont.className = 'pdf-hojas'; area.innerHTML = ''; area.appendChild(cont);
                var io = new IntersectionObserver(function (entradas) {
                    entradas.forEach(function (en) {
                        var d = en.target;
                        d.dataset.v = en.isIntersecting ? '1' : '';
                        if (!en.isIntersecting) { d.textContent = ''; return; }
                        pdf.getPage(+d.dataset.n).then(function (p) {
                            if (!d.dataset.v || d.firstChild) return;
                            var esc = d.clientWidth * Math.min(devicePixelRatio || 1, 2) / p.getViewport({ scale: 1 }).width;
                            var vp = p.getViewport({ scale: esc }), c = document.createElement('canvas');
                            c.width = vp.width; c.height = vp.height;
                            d.style.aspectRatio = vp.width + '/' + vp.height; d.appendChild(c);
                            return p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
                        }).catch(function () {});
                    });
                }, { root: cont, rootMargin: '80px 0px' });
                for (var i = 1; i <= pdf.numPages; i++) {
                    var d = document.createElement('div');
                    d.className = 'pdf-hoja'; d.dataset.n = i; d.style.aspectRatio = v.width + '/' + v.height;
                    cont.appendChild(d); io.observe(d);
                }
            });
        });
    }

    window.SitialPDF = { pintar: pintar, aviso: aviso, necesitaVisor: necesitaVisor };
})();
