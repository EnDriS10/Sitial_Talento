/* ══════════════════════════════════════════════════════════════
   Service Worker — Sitial de Talentos Cubanos (PWA / modo offline)

   Estrategias
   · Páginas (HTML) ........ red primero (siempre lo último publicado en
                             Vercel) y, si no hay red o tarda >4 s, la
                             copia guardada. Rutas bonitas sin conexión
                             (/Historial_Eventos/IChO, /Equipo/…,
                             /Banco_Problemas/<id>/<tab>) se resuelven
                             contra su página real.
   · Data/ y Problem_Data/ . red primero (3 s) → caché. Los datos se
                             actualizan solos al volver a tener internet.
   · Assets/ y JS/CSS UI ... caché primero + actualización en segundo plano.
   · Fuentes / CDN ......... caché primero + actualización en segundo plano.
   · Imágenes de Imgur ..... caché primero (máx. 250), pedidas con CORS para
                             no gastar cuota con respuestas "opacas".
   · /api/ ................. nunca se cachea.

   Todas las rutas se calculan relativas al scope del SW, así que
   funciona igual en Vercel (raíz) y en GitHub Pages (/Sitial_Talento/).

   · Con «ahorro de datos» o red 2G/3G no se precargan los archivos
     pesados: se guardan la primera vez que se usan.

   Para forzar que todos los usuarios renueven la caché de la "carcasa"
   tras un cambio grande, sube VERSION.
   ══════════════════════════════════════════════════════════════ */
const VERSION   = 'v55';
const SHELL     = 'sitial-shell-' + VERSION;
// Datos e imágenes conservan nombre fijo: subir VERSION no obliga a volver a descargarlos.
const DATA      = 'sitial-data-v33';
const STATIC    = 'sitial-static-' + VERSION;
const IMAGES    = 'sitial-img-v24';
const AUDIO     = 'sitial-audio-v1';  // la música no cambia: se baja una vez
const MAX_IMGS  = 250;
const ROOT      = self.registration.scope;               // termina en "/"

const PRECACHE_SHELL = [
  '', 'index.html', 'media.html', 'noticias.html', 'Banco_Problemas.html',
  'equipo.html', 'persona.html', 'offline.html', 'manifest.webmanifest',
  'Problem_Data/visor.html',
  'Pages/Historial_Eventos.html', 'Pages/Historial_Medallas.html', 'Pages/Olimpiada_Cubana.html', 'Pages/Honor_Merece.html', 'Pages/Contacto.html', 'Pages/Preseleccion.html',
  'Assets/css/preseleccion.css', 'Assets/js/preseleccion/vista.js', 'Assets/js/preseleccion/moderador.js', 'Assets/js/preseleccion/datos.js', 'Assets/js/preseleccion/promedios.js', 'Assets/js/preseleccion/excel.js',
  'Assets/css/app.css', 'Assets/js/app/marco.js', 'Assets/js/app/i18n.js', 'Assets/js/app/interfaz.js', 'Assets/js/app/honor.js', 'Assets/js/app/comun.js', 'Assets/js/app/arranque.js', 'Assets/js/app/historial.js', 'Assets/js/app/fotos.js', 'Assets/js/app/navegacion.js', 'Assets/js/app/inicio.js', 'Assets/js/app/cnq.js', 'Assets/js/app/estadisticas.js',
  'Assets/css/modern-ui.css', 'Assets/js/comun/modern-ui.js', 'Assets/css/typography.css', 'Assets/js/funciones/equipos.js', 'Assets/js/funciones/personas.js',
  'Assets/js/comun/pwa.js', 'Assets/js/comun/avisos.js', 'Assets/js/comun/app.js', 'Assets/js/comun/app-juego.js', 'Assets/js/comun/app-racha.js', 'Assets/js/funciones/simulacro.js', 'Assets/js/funciones/cortes.js', 'Assets/js/funciones/calendario-ics.js', 'Assets/js/comun/a11y.js', 'Assets/js/comun/buscar.js', 'Assets/js/funciones/tools.js', 'Assets/js/comun/chatbot.js',
  'Assets/js/comun/menu.js', 'Assets/js/funciones/tabla-periodica.js', 'Assets/js/funciones/descargas.js', 'Assets/js/funciones/visor-pdf.js', 'Assets/js/comun/cabecera.js', 'Assets/js/comun/marco.js',
  'Assets/icons/icon-192.png', 'Assets/icons/icon-512.png',
  'Assets/js/temporadas/calendario.js', 'Assets/js/temporadas/decoraciones/acertijo.js', 'Assets/js/temporadas/decoraciones/amor.js', 'Assets/js/temporadas/decoraciones/cafe.js', 'Assets/js/temporadas/decoraciones/comun.js', 'Assets/js/temporadas/decoraciones/cristales.js', 'Assets/js/temporadas/decoraciones/cumple.js', 'Assets/js/temporadas/decoraciones/finlay.js', 'Assets/js/temporadas/decoraciones/halloween.js', 'Assets/js/temporadas/decoraciones/icho.js', 'Assets/js/temporadas/decoraciones/interruptor.js', 'Assets/js/temporadas/decoraciones/mol.js', 'Assets/js/temporadas/decoraciones/navidad.js', 'Assets/js/temporadas/decoraciones/nobel.js', 'Assets/js/temporadas/decoraciones/pi.js', 'Assets/js/temporadas/decoraciones/frascos.js', 'Assets/js/temporadas/decoraciones/estrella.js', 'Assets/js/temporadas/decoraciones/confeti.js', 'Assets/img/finlay.webp', 'Assets/img/icho-2027.webp', 'Assets/js/temporadas/decoraciones/pocion.js', 'Assets/js/temporadas/decoraciones/maldito.js', 'Assets/js/temporadas/decoraciones/murcielago.js', 'Assets/js/temporadas/decoraciones/microscopio.js', 'Assets/js/temporadas/decoraciones/birrete.js', 'Assets/js/temporadas/decoraciones/capsula.js', 'Assets/js/temporadas/decoraciones/quimico.js', 'Assets/js/temporadas/decoraciones/telaranas.js', 'Assets/js/temporadas/decoraciones/trabajo.js', 'Assets/js/temporadas/efectos/caida.js', 'Assets/js/temporadas/efectos/fuegos.js', 'Assets/js/temporadas/efectos/hojas.js', 'Assets/js/temporadas/efectos/nieve.js', 'Assets/js/temporadas/efectos/petalos.js', 'Assets/js/temporadas/efectos/sol.js', 'Assets/js/temporadas/lienzo.js', 'Assets/js/temporadas/mensajes.js', 'Assets/js/temporadas/motor.js', 'Assets/js/temporadas/musica.js', 'Assets/js/temporadas/astronomia.js', 'Assets/css/temporadas.css', 'Assets/fonts/pixelify-sans-700.woff2'
];
const PRECACHE_DATA = [
  'Data/temporadas/frases.json', 'Data/temporadas/nobel.json', 'Data/temporadas/musica.json', 'Data/olimpiadas/olympiad_data.html', 'Data/olimpiadas/professor_data.html', 'Data/olimpiadas/olympiad_date.html',
  'Data/prensa/media_data.html', 'Data/prensa/newspapers.html', 'Data/cnq/CNQ_data.html', 'Data/cnq/CNQ_files.json', 'Data/cnq/home_docs.json',
  'Data/honor/honor_merece_ES.html', 'Data/honor/honor_merece_EN.html', 'Data/prensa/entrevistas_data.html',
  'Problem_Data/problemas_data.html', 'Problem_Data/imagenes.html'
];
// Pesados (≈1,4 MB sin comprimir): solo se adelantan con buena conexión
const PRECACHE_PESADOS_DATA = ['Problem_Data/problemas_contenido.html', 'Problem_Data/mol-graph.html'];
const PRECACHE_PESADOS_SHELL = ['Assets/vendor/xlsx.mini.min.js'];

function conexionLimitada() {
  const c = self.navigator.connection;
  return !!c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || ''));
}

const SECCIONES = ['Historial_Eventos', 'Historial_Medallas', 'Olimpiada_Cubana', 'Honor_Merece', 'Contacto', 'Preseleccion'];   // Pages/<nombre>.html

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const add = async (name, list) => {
      const c = await caches.open(name);
      // allSettled: si un archivo no existe (404) no se cae toda la instalación
      await Promise.allSettled(list.map((p) => c.add(new Request(ROOT + p, { cache: 'no-cache' }))));
    };
    await add(SHELL, PRECACHE_SHELL);
    await add(DATA, PRECACHE_DATA);
    if (!conexionLimitada()) {
      await add(SHELL, PRECACHE_PESADOS_SHELL);
      await add(DATA, PRECACHE_PESADOS_DATA);
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keep = [SHELL, DATA, STATIC, IMAGES, AUDIO];
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('sitial-') && !keep.includes(n)).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// ¿Se está usando la app instalada? Lo dice la última página abierta (pwa.js)
const MARCA_APP = ROOT + '__modo_app';
let modoApp = null;
async function esApp() {
  if (modoApp === null) modoApp = !!(await (await caches.open(DATA)).match(MARCA_APP));
  return modoApp;
}

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
  if (e.data && e.data.modo) {
    modoApp = e.data.modo === 'app';
    e.waitUntil(caches.open(DATA).then((c) => (modoApp ? c.put(MARCA_APP, new Response('1')) : c.delete(MARCA_APP))));
  }
});

// ── notificaciones (solo publicaciones importantes) ─────────────
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data.json(); } catch (e) { /* aviso genérico */ }
  if (d.tag === 'racha') { event.waitUntil(avisoRacha(d)); return; }
  event.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'Sitial', {
      body: d.cuerpo || '', tag: d.tag, icon: ROOT + 'Assets/icons/icon-192.png', data: { url: d.url || '' },
    }),
    self.navigator.setAppBadge ? self.navigator.setAppBadge().catch(() => {}) : null,
  ]));
});

// La racha solo la sabe el teléfono (app-racha.js la deja apuntada en la caché «racha»)
async function avisoRacha(d) {
  let r = {};
  try { r = await (await (await caches.open('racha')).match(ROOT + '__racha')).json(); } catch (e) {}
  const f = new Date(), hoy = f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
  const en = d.idioma === 'en', hecho = r.hecho === hoy;
  const titulo = hecho ? (en ? '✅ Streak safe' : '✅ Racha al día')
    : r.n ? (en ? `🔥 Your ${r.n}-day streak is at risk` : `🔥 Tu racha de ${r.n} ${r.n === 1 ? 'día' : 'días'} peligra`)
      : (en ? '🔥 Start your streak today' : '🔥 Empieza hoy tu racha');
  await self.registration.showNotification(titulo, {
    body: hecho ? '' : (en ? 'Pass a problem before the day ends.' : 'Aprueba un problema antes de que acabe el día.'),
    tag: 'racha', silent: hecho, icon: ROOT + 'Assets/icons/icon-192.png', data: { url: d.url || '' },
  });
  // Android pide enseñar algo siempre: si ya está hecho, se quita al instante
  if (hecho) (await self.registration.getNotifications({ tag: 'racha' })).forEach((n) => n.close());
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  let destino = new URL((event.notification.data && event.notification.data.url) || '', ROOT).href;
  if (!destino.startsWith(ROOT)) destino = ROOT;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (ventanas) => {
    const v = ventanas.find((c) => c.url.startsWith(ROOT));
    if (v) {
      try { const n = await v.navigate(destino); return (n || v).focus(); } catch (e) { /* se abre una nueva */ }
    }
    return self.clients.openWindow(destino);
  }));
});

// ── utilidades ──────────────────────────────────────────────────
function conTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

// La respuesta de red se guarda aunque llegue después del límite de espera: así
// con conexión lenta se muestra la copia y queda actualizada para la próxima vez.
function pedirYGuardar(event, req, cache) {
  // Lo propio se pregunta siempre al servidor («no-cache»): si no, la caché del navegador
  // devolvía el archivo viejo y se quedaba guardado (botones y menú sin actualizar).
  const propio = req.mode !== 'navigate' && new URL(req.url).origin === self.location.origin;
  const net = fetch(req, propio ? { cache: 'no-cache' } : undefined);
  event.waitUntil(net.then((r) => (r && r.ok ? cache.put(req, r.clone()) : null)).catch(() => {}));
  return net;
}

async function redGuardando(event, req, cacheName, ms) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  const net = pedirYGuardar(event, req, cache);
  if (!hit) return net;               // sin copia no hay límite: se espera a la red
  try {
    return await conTimeout(net, ms);
  } catch (err) {
    return hit;
  }
}

async function cachePrimero(event, req, cacheName, revalidar) {
  const cache = await caches.open(cacheName);
  // Lo precargado al instalar está en SHELL: también vale (si no, offline faltaban JS/CSS)
  const hit = await cache.match(req) || await (await caches.open(SHELL)).match(req);
  if (hit) {
    if (revalidar) pedirYGuardar(event, req, cache).catch(() => {});
    return hit;
  }
  return pedirYGuardar(event, req, cache);
}

async function recortar(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

async function imagenImgur(req) {
  const cache = await caches.open(IMAGES);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    const res = await fetch(req.url, { mode: 'cors', credentials: 'omit' });
    if (res && res.ok) {
      await cache.put(req.url, res.clone());
      recortar(IMAGES, MAX_IMGS);
    }
    return res;
  } catch (e) {
    return fetch(req); // sin CORS: que lo resuelva el navegador normalmente
  }
}

// Ruta relativa al scope, sin query ni hash
function rutaRel(url) {
  const u = new URL(url);
  return decodeURIComponent(u.pathname.slice(new URL(ROOT).pathname.length));
}

// Dada una ruta "bonita", devuelve la página real que la sirve (o null)
async function paginaParaRuta(rel, url) {
  const seg = rel.split('/').filter(Boolean);
  const cache = await caches.open(SHELL);
  const get = (p) => cache.match(ROOT + p, { ignoreSearch: true });
  if (!seg.length) return (await get('index.html')) || get('');
  if (SECCIONES.includes(seg[0])) return get('Pages/' + seg[0] + '.html');
  if (seg[0] === 'media') return get('media.html');
  if (seg[0] === 'noticias') return get('noticias.html');
  if (seg[0] === 'Banco_Problemas' && seg.length === 1) return get('Banco_Problemas.html');
  if (seg[0] === 'Banco_Problemas' && seg.length >= 2) {
    const q = '?id=' + encodeURIComponent(seg[1]) + '&tab=' + encodeURIComponent(seg[2] || 'enunciado');
    return Response.redirect(ROOT + 'Problem_Data/visor.html' + q, 302);
  }
  if (seg[0] === 'Persona' && seg.length >= 2) {
    return Response.redirect(ROOT + 'persona.html?n=' + encodeURIComponent(seg[1]), 302);
  }
  if (seg[0] === 'Equipo' && seg.length === 2 && /^\d{4}$/.test(seg[1])) {
    return Response.redirect(ROOT + 'equipo.html?anio=' + seg[1], 302);
  }
  if (seg[0] === 'Equipo' && seg.length >= 2) {
    const q = '?ol=' + encodeURIComponent(seg[1]) + '&anio=' + encodeURIComponent(seg[2] || '') + (seg[3] ? '&sub=' + encodeURIComponent(seg[3]) : '');
    return Response.redirect(ROOT + 'equipo.html' + q, 302);
  }
  return null;
}

async function navegacion(event, req) {
  const rel = rutaRel(req.url);
  const cache = await caches.open(SHELL);
  // En la app las pantallas salen al instante de la copia guardada y se renuevan por detrás
  if (await esApp()) {
    const seg = rel.split('/').filter(Boolean);
    const fija = !seg.length || SECCIONES.includes(seg[0]) || (seg.length === 1 && ['media', 'noticias', 'Banco_Problemas'].includes(seg[0]));
    const copia = await cache.match(req, { ignoreSearch: true }) || (fija ? await paginaParaRuta(rel, req.url) : null);
    if (copia) {
      pedirYGuardar(event, req, cache).catch(() => {});
      return copia;
    }
  }
  try {
    // Con copia guardada no se espera más de 4 s a la red
    const tieneCopia = await cache.match(req, { ignoreSearch: true });
    const net = pedirYGuardar(event, req, cache);
    const res = tieneCopia ? await conTimeout(net, 4000) : await net;
    if (res.ok) return res;
    // 404 de una ruta bonita: la resolvemos directamente con su página real
    if (res.status === 404) {
      const alt = await paginaParaRuta(rel, req.url);
      if (alt) return alt;
    }
    return res;
  } catch (err) {
    const exacta = await cache.match(req, { ignoreSearch: false }) || await cache.match(req, { ignoreSearch: true });
    if (exacta) return exacta;
    const alt = await paginaParaRuta(rel, req.url);
    if (alt) return alt;
    return (await cache.match(ROOT + 'offline.html')) || Response.error();
  }
}

// ── fetch ───────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Cross-origin
  if (url.origin !== location.origin) {
    if (url.hostname === 'i.imgur.com') { event.respondWith(imagenImgur(req)); return; }
    if (/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|esm\.sh)$/.test(url.hostname)) {
      event.respondWith(cachePrimero(event, req, STATIC, true).catch(() => Response.error()));
    }
    return;
  }

  const rel = rutaRel(req.url);
  // Assets/docs: PDF/Word pesados que se piden por rangos (visor de PDF): se dejan pasar tal cual,
  // sin cachearlos (cache.put no admite respuestas parciales y no queremos 10 MB por visita).
  if (rel.startsWith('api/') || rel === 'sw.js' || (rel.startsWith('Assets/docs/') && !rel.endsWith('home-preview.jpg'))) return;

  if (req.mode === 'navigate') { event.respondWith(navegacion(event, req)); return; }

  if (rel.startsWith('Data/') || rel.startsWith('Problem_Data/')) {
    event.respondWith(redGuardando(event, req, DATA, 3000).catch(() => Response.error()));
    return;
  }
  // Visor de PDF de la app: va con los documentos guardados (no se borra al actualizar)
  if (rel.startsWith('Assets/vendor/pdfjs/')) {
    event.respondWith(cachePrimero(event, req, 'docs-guardados', false).catch(() => Response.error()));
    return;
  }
  if (rel.startsWith('Assets/audio/')) {
    event.respondWith(cachePrimero(event, req, AUDIO, false).catch(() => Response.error()));
    return;
  }
  if (rel.startsWith('Assets/') || rel === 'manifest.webmanifest') {
    // JS/CSS de UI cambian con los despliegues: revalidar. Imágenes/logos: caché primero.
    const revalidar = /\.(js|css|webmanifest)$/.test(rel);
    event.respondWith(cachePrimero(event, req, STATIC, revalidar).catch(() => Response.error()));
  }
});
