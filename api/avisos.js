// GET  /api/avisos            → publicaciones importantes + clave pública para las notificaciones
// GET  /api/avisos?enviar=1   → envía las notificaciones pendientes (cada una una sola vez)
// GET  /api/avisos?racha=1    → aviso diario de «tu racha peligra» (tarea de Vercel, vercel.json)
// POST /api/avisos            → { sub, idioma } para activar · { baja: endpoint } para desactivar
import { avisos, listarAvisos } from './_lib/avisos-entorno.js';
import { Fallo } from './_lib/preseleccion.js';
import { ipDe, origenPermitido } from './_lib/guard.js';

function responder(res, estado, datos, cache = 'no-store') {
  res.statusCode = estado;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.end(JSON.stringify(datos));
}

async function cuerpo(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  let texto = req.body ? String(req.body) : '';
  if (!texto) {
    const partes = []; let n = 0;
    for await (const c of req) { n += c.length; if (n > 4096) throw new Fallo(413, 'Demasiado grande.'); partes.push(c); }
    texto = Buffer.concat(partes).toString('utf8');
  }
  try { return JSON.parse(texto || '{}'); } catch (e) { throw new Fallo(400, 'Formato no válido.'); }
}

export default async function handler(req, res) {
  try {
    const consulta = new URL(req.url, 'http://localhost').search;
    if (req.method === 'GET') {
      // La caché del servidor de Vercel evita gastar cuota del almacén en cada visita.
      // Solo se admiten estas dos direcciones: otra cualquiera se saltaría la caché.
      if (consulta === '?enviar=1') return responder(res, 200, await (await avisos()).enviar(), 'public, max-age=0, s-maxage=300');
      if (consulta === '?racha=1') return responder(res, 200, await (await avisos()).recordarRacha());
      if (consulta) throw new Fallo(400, 'Consulta no válida.');
      return responder(res, 200, { clave: (await avisos()).clave(), avisos: await listarAvisos() }, 'public, max-age=0, s-maxage=3600');
    }
    if (req.method !== 'POST') throw new Fallo(405, 'Método no permitido.');
    if (!origenPermitido(req)) throw new Fallo(403, 'Origen no permitido.');
    const b = await cuerpo(req), s = await avisos();
    if (b.baja) return responder(res, 200, await s.baja(String(b.baja)));
    return responder(res, 200, await s.suscribir(b.sub, b.idioma, ipDe(req), typeof b.racha === 'boolean' ? b.racha : undefined));
  } catch (e) {
    if (!(e instanceof Fallo)) console.error('avisos:', e);
    responder(res, e.estado || 500, { error: e instanceof Fallo ? e.message : 'Error del servidor.' });
  }
}
