// /api/preseleccion — ver README («Preselección Nacional»).
// Variables en Vercel: un almacén Blob PRIVADO conectado al proyecto, PRESE_SECRET y PRESE_CODIGO.
import { crearServicio, almacenBlob, almacenCarpeta, Fallo, MAX_PDF, HORAS_SESION } from './_lib/preseleccion.js';
import { origenPermitido, ipDe } from './_lib/guard.js';

async function crearAlmacen() {
  if (process.env.PRESE_DIR && !process.env.VERCEL) {
    const [fs, path] = await Promise.all([import('node:fs/promises'), import('node:path')]);
    return almacenCarpeta(fs, path.default, process.env.PRESE_DIR);
  }
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return almacenBlob(await import('@vercel/blob'));
  return null;
}

let servicio = null;
async function obtener() {
  if (!servicio) servicio = crearServicio({ almacen: await crearAlmacen(), secreto: process.env.PRESE_SECRET, codigo: process.env.PRESE_CODIGO });
  return servicio;
}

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
      if (a === 'publico') return responder(res, 200, await s.publico(q.get('anio')), 'public, max-age=0, s-maxage=30, stale-while-revalidate=30');
      if (a === 'pdf') {
        const borrador = q.get('borrador') === '1';
        const { datos, titulo } = await s.archivo(q.get('anio'), q.get('doc'), token, borrador);
        const nombre = encodeURIComponent(titulo.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'documento') + '.pdf';
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('Content-Disposition', `${q.get('descargar') ? 'attachment' : 'inline'}; filename*=UTF-8''${nombre}`);
        return res.end(datos);
      }
      if (a === 'yo') return responder(res, 200, await s.yo(token));
      if (a === 'borrador') return responder(res, 200, await s.borrador(token, q.get('anio')));
      if (a === 'moderadores') return responder(res, 200, await s.moderadores(token));
      throw new Fallo(404, 'No encontrado.');
    }

    if (req.method !== 'POST') throw new Fallo(405, 'Método no permitido.');
    if (!origenPermitido(req)) throw new Fallo(403, 'Origen no permitido.');

    if (a === 'subir') return responder(res, 200, await s.subir(token, await cuerpo(req, MAX_PDF)));

    let b = await cuerpo(req, 1024 * 1024);
    if (Buffer.isBuffer(b) || typeof b === 'string') {
      try { b = JSON.parse(String(b) || '{}'); } catch (e) { throw new Fallo(400, 'Formato no válido.'); }
    }
    if (a === 'salir') { ponerGalleta(req, res, ''); return responder(res, 200, {}); }
    if (a === 'titular' || a === 'entrar') {
      const r = await s[a](b, ipDe(req));
      ponerGalleta(req, res, r.token);
      return responder(res, 200, { sesion: r.sesion });
    }
    if (a === 'clave') { ponerGalleta(req, res, (await s.cambiarClave(token, b)).token); return responder(res, 200, {}); }
    const acciones = { moderadores: 'gestionar', 'crear-anio': 'crearAnio', guardar: 'guardar', publicar: 'publicar', restaurar: 'restaurar' };
    if (acciones[a]) return responder(res, 200, await s[acciones[a]](token, b));
    throw new Fallo(404, 'No encontrado.');
  } catch (e) {
    if (!(e instanceof Fallo)) console.error('preseleccion:', e);
    responder(res, e.estado || 500, { error: e instanceof Fallo ? e.message : 'Error del servidor. Inténtalo de nuevo.' });
  }
}
