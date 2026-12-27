/* Descargas sin conexión — SOLO en la app instalada (PWA) y en móviles/tabletas.
   En la web normal este archivo no hace nada.
   · El botón «Descargar» de siempre guarda el archivo en la carpeta elegida
     (por defecto «CNQ») y deja una copia dentro de la app.
   · «Previsualizar» usa esa copia: no vuelve a gastar datos. */
(function () {
    'use strict';
    var instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    if (!instalada || !matchMedia('(pointer: coarse)').matches || !window.caches) return;

    var script = document.currentScript;
    var ROOT = script.src.replace(/Assets\/js\/funciones\/descargas\.js.*$/, '');
    var CACHE = 'docs-guardados';          // sin prefijo «sitial-»: el service worker no la borra al actualizar
    var PDFJS = ROOT + 'Assets/vendor/pdfjs/';
    var hayCarpetas = typeof window.showDirectoryPicker === 'function';

    function es() { return (window._lang || 'es') === 'es'; }
    function tx(a, b) { return es() ? a : b; }
    function abs(href) { return new URL(href, document.baseURI).href; }
    function nombreDe(url) {
        var p = decodeURIComponent(new URL(url).pathname).split('/'), n = p.pop(), a = p.pop();
        return /^\d{4}$/.test(a) && n.indexOf(a) < 0 ? a + '_' + n : n;
    }

    // ── Preferencia de carpeta (IndexedDB admite guardar el «handle») ──
    function db(modo, fn) {
        return new Promise(function (ok, mal) {
            var o = indexedDB.open('sitial-descargas', 1);
            o.onupgradeneeded = function () { o.result.createObjectStore('cfg'); };
            o.onerror = function () { mal(o.error); };
            o.onsuccess = function () {
                var t = o.result.transaction('cfg', modo), r = fn(t.objectStore('cfg'));
                t.oncomplete = function () { o.result.close(); ok(r.result); };
                t.onerror = function () { mal(t.error); };
            };
        });
    }
    var cfg = null;
    db('readonly', function (s) { return s.get('destino'); }).then(function (v) { cfg = v || null; }).catch(function () {});
    function guardarCfg(v) { cfg = v; db('readwrite', function (s) { return s.put(v, 'destino'); }).catch(function () {}); }

    // ── Interfaz mínima ──
    var st = document.createElement('style');
    st.textContent =
        '.dg-ov{position:fixed;inset:0;z-index:100000;background:rgba(4,10,22,.6);display:flex;align-items:flex-end;justify-content:center}' +
        '.dg-hoja{width:100%;max-width:520px;background:var(--card-bg,#fff);color:var(--text,#1a1a2e);border-radius:20px 20px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom,0px));font:14px/1.45 "DM Sans",system-ui,sans-serif}' +
        '.dg-hoja b{display:block;font-size:17px;margin-bottom:4px}.dg-hoja p{margin:0 0 14px;opacity:.75;font-size:13px}' +
        '.dg-hoja button{display:block;width:100%;margin-top:8px;padding:13px;border-radius:12px;border:1px solid var(--border,#dde3f0);background:transparent;color:inherit;font:600 14px "DM Sans",system-ui,sans-serif}' +
        '.dg-hoja button.dg-p{background:#04122b;color:#f0c84a;border-color:#f0c84a}' +
        '.dg-toast{position:fixed;left:12px;right:12px;bottom:84px;z-index:100001;background:#04122b;color:#fff;border-radius:14px;padding:12px 16px;font:500 13px/1.4 "DM Sans",system-ui,sans-serif;text-align:center}' +
        '.dg-toast button{background:none;border:0;color:#f0c84a;font:700 13px "DM Sans",system-ui,sans-serif;margin-left:8px}' +
        '.dg-pdf{height:70vh;overflow:auto;background:#525659;border-radius:10px;padding:8px}' +
        '.dg-pg{background:#fff;margin:0 auto 8px;width:100%}.dg-pg canvas{display:block;width:100%}' +
        '.dg-nota{padding:14px;text-align:center}.dg-nota button{margin:8px 4px 0;padding:9px 14px;border-radius:20px;border:1px solid var(--border,#dde3f0);background:transparent;color:inherit;font-weight:600}';
    document.head.appendChild(st);

    var tEl;
    function toast(msg, accion, fn) {
        if (tEl) tEl.remove();
        tEl = document.createElement('div'); tEl.className = 'dg-toast'; tEl.textContent = msg;
        if (accion) { var b = document.createElement('button'); b.textContent = accion; b.onclick = function () { tEl.remove(); fn(); }; tEl.appendChild(b); }
        document.body.appendChild(tEl);
        var yo = tEl; setTimeout(function () { yo.remove(); }, accion ? 7000 : 4000);
    }

    // Pregunta dónde guardar. Devuelve {modo, handle} o null si se cancela.
    function preguntar() {
        return new Promise(function (ok) {
            var ov = document.createElement('div'); ov.className = 'dg-ov';
            ov.innerHTML = '<div class="dg-hoja" role="dialog" aria-modal="true"><b>' + tx('¿Dónde guardar las descargas?', 'Where should downloads go?') + '</b><p>' +
                tx('Recomendado: en la pantalla siguiente entra en Descargas, crea la carpeta «CNQ» y pulsa «Usar esta carpeta». Solo se pregunta una vez.',
                   'Recommended: on the next screen open Downloads, create a “CNQ” folder and tap “Use this folder”. You are only asked once.') + '</p>' +
                '<button class="dg-p" data-m="cnq">📁 ' + tx('Carpeta CNQ (recomendado)', 'CNQ folder (recommended)') + '</button>' +
                '<button data-m="otra">' + tx('Elegir otra carpeta', 'Choose another folder') + '</button>' +
                '<button data-m="app">' + tx('Guardar solo dentro de la app', 'Keep only inside the app') + '</button>' +
                '<button data-m="no">' + tx('Cancelar', 'Cancel') + '</button></div>';
            function fin(v) { ov.remove(); ok(v); }
            ov.addEventListener('click', function (e) {
                if (e.target === ov) return fin(null);
                var m = e.target.getAttribute('data-m');
                if (!m) return;
                if (m === 'no') return fin(null);
                if (m === 'app') return fin({ modo: 'app' });
                window.showDirectoryPicker({ id: 'cnq', mode: 'readwrite', startIn: 'downloads' }).then(function (h) {
                    // si elige una carpeta que no es «CNQ» en la opción recomendada, se crea dentro
                    return m === 'cnq' && h.name.toLowerCase() !== 'cnq' ? h.getDirectoryHandle('CNQ', { create: true }) : h;
                }).then(function (h) { fin({ modo: 'carpeta', handle: h }); })
                  .catch(function () { toast(tx('No se pudo usar esa carpeta. Prueba con otra.', 'That folder cannot be used. Try another one.')); });
            });
            document.body.appendChild(ov);
        });
    }

    function permiso(h, pedir) {
        var o = { mode: 'readwrite' };
        return h.queryPermission(o).then(function (p) {
            if (p === 'granted' || !pedir) return p === 'granted';
            return h.requestPermission(o).then(function (q) { return q === 'granted'; });
        }).catch(function () { return false; });
    }

    // Copia guardada; si el tamaño ya no coincide con el publicado, se considera antigua
    function copia(url, bytes) {
        return caches.open(CACHE).then(function (c) { return c.match(url); }).then(function (r) {
            return r ? r.blob() : null;
        }).then(function (b) { return b && bytes && b.size !== bytes && navigator.onLine ? null : b; });
    }
    function obtener(url, bytes) {
        return copia(url, bytes).then(function (b) {
            if (b) return { blob: b, nueva: false };
            return fetch(url).then(function (r) {
                if (r.status !== 200) throw new Error('HTTP ' + r.status);
                return r.blob();
            }).then(function (blob) {
                return caches.open(CACHE).then(function (c) {
                    return c.put(url, new Response(blob, { headers: { 'Content-Type': blob.type || 'application/octet-stream' } }));
                }).then(function () { return { blob: blob, nueva: true }; });
            });
        });
    }
    function escribir(h, nombre, blob) {
        return h.getFileHandle(nombre, { create: true }).then(function (f) { return f.createWritable(); })
            .then(function (w) { return w.write(blob).then(function () { return w.close(); }); });
    }
    function bajarNavegador(blob, nombre) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
        a.setAttribute('data-dg', '1'); document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    }

    var ocupado = false;
    function descargar(url, bytes, nombre) {
        if (ocupado) return;
        ocupado = true;
        var destino = !hayCarpetas ? Promise.resolve({ modo: 'navegador' }) :
            cfg ? Promise.resolve(cfg) : preguntar().then(function (v) { if (v) guardarCfg(v); return v; });
        destino.then(function (d) {
            if (!d) return;
            var listo = d.modo === 'carpeta' ? permiso(d.handle, true) : Promise.resolve(false);
            return listo.then(function (conPermiso) {
                if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
                toast(tx('Guardando…', 'Saving…'));
                return obtener(url, bytes).then(function (r) {
                    precargarVisor();
                    if (d.modo === 'navegador') { bajarNavegador(r.blob, nombre); toast(tx('Guardado en la app y enviado a tus descargas', 'Saved in the app and sent to your downloads')); return; }
                    var cambiar = function () { preguntar().then(function (v) { if (v) { guardarCfg(v); descargar(url, bytes, nombre); } }); };
                    if (d.modo === 'app') return toast(tx('Guardado dentro de la app', 'Saved inside the app'), hayCarpetas ? tx('Elegir carpeta', 'Choose folder') : '', cambiar);
                    var fallo = function () { toast(tx('Guardado en la app, pero no en la carpeta', 'Saved in the app, not in the folder'), tx('Cambiar carpeta', 'Change folder'), cambiar); };
                    if (!conPermiso) return fallo();
                    return escribir(d.handle, nombre, r.blob).then(function () {
                        toast(tx('Guardado en la carpeta ', 'Saved to folder ') + d.handle.name, tx('Cambiar', 'Change'), cambiar);
                    }, fallo);
                });
            });
        }).catch(function () {
            toast(tx('No se pudo descargar. Revisa tu conexión.', 'Download failed. Check your connection.'));
        }).then(function () { ocupado = false; });
    }

    // ── Visor de PDF propio (los móviles no muestran PDF guardados dentro de la página) ──
    function precargarVisor() {
        caches.open(CACHE).then(function (c) {
            [PDFJS + 'pdf.min.mjs', PDFJS + 'pdf.worker.min.mjs'].forEach(function (u) {
                c.match(u).then(function (hit) { if (!hit) c.add(u).catch(function () {}); });
            });
        });
    }
    function pintarPDF(area, blob) {
        area.innerHTML = '<div class="dg-nota">⏳</div>';
        return Promise.all([import(PDFJS + 'pdf.min.mjs'), blob.arrayBuffer()]).then(function (x) {
            var lib = x[0];
            lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
            return lib.getDocument({ data: x[1] }).promise;
        }).then(function (pdf) {
            return pdf.getPage(1).then(function (p1) {
                var v = p1.getViewport({ scale: 1 }), cont = document.createElement('div');
                cont.className = 'dg-pdf'; area.innerHTML = ''; area.appendChild(cont);
                // solo se dibujan las páginas visibles: hay PDF de más de 200 páginas
                var io = new IntersectionObserver(function (es_) {
                    es_.forEach(function (en) {
                        var d = en.target;
                        d.dataset.v = en.isIntersecting ? '1' : '';
                        if (!en.isIntersecting) { d.textContent = ''; return; }
                        pdf.getPage(+d.dataset.n).then(function (p) {
                            if (!d.dataset.v || d.firstChild) return;
                            var esc = d.clientWidth * Math.min(devicePixelRatio || 1, 2) / p.getViewport({ scale: 1 }).width;
                            var vp = p.getViewport({ scale: esc }), c = document.createElement('canvas');
                            c.width = vp.width; c.height = vp.height; d.style.aspectRatio = vp.width + '/' + vp.height; d.appendChild(c);
                            p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.catch(function () {});
                        });
                    });
                }, { root: cont, rootMargin: '400px 0px' });
                for (var i = 1; i <= pdf.numPages; i++) {
                    var d = document.createElement('div'); d.className = 'dg-pg'; d.dataset.n = i;
                    d.style.aspectRatio = v.width + '/' + v.height; cont.appendChild(d); io.observe(d);
                }
            });
        });
    }

    // Muestra la copia guardada: primero la de la carpeta (si ya hay permiso), si no la de la app
    function local(url, bytes) {
        return copia(url, bytes).then(function (b) {
            if (!b || !cfg || cfg.modo !== 'carpeta') return b;
            return permiso(cfg.handle, false).then(function (si) {
                if (!si) return b;
                return cfg.handle.getFileHandle(nombreDe(url)).then(function (f) { return f.getFile(); }).catch(function () { return b; });
            });
        });
    }

    // ── Enganches con los botones que ya existen ──
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a.cnq-pdf-btn.primary, #prep-dl');
        if (!a) return;
        e.preventDefault();
        var url = abs(a.getAttribute('href')), bloque = a.closest('.cnq-pdf-block');
        var bytes = bloque ? +bloque.dataset.bytes : 0;
        descargar(url, bytes, a.id === 'prep-dl' ? a.getAttribute('download') : nombreDe(url));
    }, true);

    var verOnline = window._cnqTogglePreview;
    window._cnqTogglePreview = function (btn) {
        var bloque = btn.closest('.cnq-pdf-block'), area = bloque.querySelector('.cnq-pdf-preview-area');
        if (area.style.display !== 'none') return verOnline(btn);          // cerrar
        var url = abs(bloque.dataset.href);
        local(url, +bloque.dataset.bytes).then(function (blob) {
            if (!blob) return verOnline(btn);
            area.style.display = 'block'; btn.textContent = '▲ ' + tx('Ocultar', 'Hide');
            if (bloque.dataset.tipo === 'pdf') return pintarPDF(area, blob).catch(function () { area.style.display = 'none'; verOnline(btn); });
            area.innerHTML = '<div class="dg-nota">' + tx('Ya está guardado. Los Word no se pueden mostrar sin internet: ábrelo con tu aplicación de documentos.',
                'Already saved. Word files cannot be shown offline: open it with your documents app.') +
                '<br><button type="button">' + tx('Abrir archivo', 'Open file') + '</button>' +
                (navigator.onLine ? '<button type="button">' + tx('Ver en línea (usa datos)', 'View online (uses data)') + '</button>' : '') + '</div>';
            var bs = area.querySelectorAll('button');
            bs[0].onclick = function () { bajarNavegador(blob, nombreDe(url)); };
            if (bs[1]) bs[1].onclick = function () { area.style.display = 'none'; verOnline(btn); };
        });
    };

    var prepOnline = window.prepToggle;
    window.prepToggle = function () {
        var v = document.getElementById('prep-viewer'), b = document.getElementById('prep-view-btn');
        var dl = document.getElementById('prep-dl');
        if (!v || !dl || !v.hidden) return prepOnline();
        local(abs(dl.getAttribute('href')), 0).then(function (blob) {
            if (!blob) return prepOnline();
            v.hidden = false; if (b) b.textContent = '▲ ' + tx('Ocultar', 'Hide');
            return pintarPDF(v, blob);
        });
    };
})();
