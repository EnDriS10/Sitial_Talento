// /api/preseleccion — ver README («Preselección Nacional»).
import { avisos } from './_lib/avisos-entorno.js';
import { Readable } from 'node:stream';
import { Fallo, MAX_PARTE, HORAS_SESION } from './_lib/preseleccion.js';
import { obtener, estado } from './_lib/preseleccion-entorno.js';
import { origenPermitido, ipDe } from './_lib/guard.js';

const galleta = (req) => (/(?:^|;\s*)prese_ses=([^;]+)/.exec(req.headers.cookie || '') || [])[1] || '';
function ponerGalleta(req, res, token) {
  const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host || '');
  res.setHeader('Set-Cookie', `prese_ses=${token}; Path=/api/preseleccion; HttpOnly; SameSite=Strict; Max-Age=${token ? HORAS_SESION * 3600 : 0}${local ? '' : '; Secure'}`);
}

async function cuerpo(req, max) {
  if (req.body !== undefined && req.body !== null) return req.body;
  const partes = [];
  let total = 0;
  for await (const c of req) {
    total += c.length;
    if (total > max) throw new Fallo(413, 'Demasiado grande.');
    partes.push(c);
  }
  return Buffer.concat(partes);
}

function responder(res, estado, obj, cache = 'private, no-store') {
  res.statusCode = estado;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  res.end(JSON.stringify(obj));
}

export default async function handler(req, res) {
  try {
    const s = await obtener();
    const q = new URL(req.url, 'http://localhost').searchParams;
    const a = q.get('a') || 'publico';
    const token = galleta(req);

    if (req.method === 'GET') {
      if (a === 'estado') return responder(res, 200, await estado());
      if (a === 'publico') return responder(res, 200, await s.publico(q.get('anio')), 'public, max-age=0, s-maxage=20, stale-while-revalidate=20');
      if (a === 'pdf') {
        const { datos, titulo } = await s.archivo(q.get('anio'), q.get('doc'), token);
        const nombre = encodeURIComponent(titulo.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'documento') + '.pdf';
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('Content-Disposition', `${q.get('descargar') ? 'attachment' : 'inline'}; filename*=UTF-8''${nombre}`);
        // Por trozos: así pueden pasar de los 4,5 MB que admite una respuesta de golpe
        const trozos = [];
        for (let i = 0; i < datos.length; i += 65536) trozos.push(datos.subarray(i, i + 65536));
        return Readable.from(trozos).pipe(res);
      }
      if (a === 'yo') return responder(res, 200, await s.yo(token));
      if (a === 'datos') return responder(res, 200, await s.datos(token, q.get('anio')));
      throw new Fallo(404, 'No encontrado.');
    }

    if (req.method !== 'POST') throw new Fallo(405, 'Método no permitido.');
    if (!origenPermitido(req)) throw new Fallo(403, 'Origen no permitido.');

    if (a === 'parte') return responder(res, 200, await s.subirParte(token, q.get('subida'), q.get('i'), await cuerpo(req, MAX_PARTE)));

    let b = await cuerpo(req, 2 * 1024 * 1024);
    if (Buffer.isBuffer(b) || typeof b === 'string') {
      try { b = JSON.parse(String(b) || '{}'); } catch (e) { throw new Fallo(400, 'Formato no válido.'); }
    }
    if (a === 'salir') { ponerGalleta(req, res, ''); return responder(res, 200, {}); }
    if (a === 'entrar') {
      const r = await s.entrar(b, ipDe(req));
      ponerGalleta(req, res, r.token);
      return responder(res, 200, { sesion: r.sesion });
    }
    if (a === 'cuenta') {
      const r = await s.cambiarCuenta(token, b);
      ponerGalleta(req, res, r.token);
      return responder(res, 200, { sesion: r.sesion });
    }
    if (a === 'reenviar') return responder(res, 200, await s.reenviar(b));
    if (a === 'cambiar-claves') { const r = await s.cambiarClaves(token); ponerGalleta(req, res, ''); return responder(res, 200, r); }
    const acciones = { 'crear-anio': 'crearAnio', guardar: 'guardar', restaurar: 'restaurar', 'subir-fin': 'subirFin' };
    if (acciones[a]) {
      const r = await s[acciones[a]](token, b);
      // Al publicar notas salen las notificaciones; si fallan, lo guardado no se pierde
      if (a === 'guardar' && b.datos?.selectivas?.some((x) => x.visible)) {
        try { await (await avisos()).enviar(); }
        catch (e) { console.error('avisos:', e.message); }
      }
      return responder(res, 200, r);
    }
    throw new Fallo(404, 'No encontrado.');
  } catch (e) {
    if (!(e instanceof Fallo)) console.error('preseleccion:', e);
    responder(res, e.estado || 500, { error: e instanceof Fallo ? e.message : 'Error del servidor. Inténtalo de nuevo.' });
  }
}
