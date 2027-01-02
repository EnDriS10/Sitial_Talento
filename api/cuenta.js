// /api/cuenta?a=…  — cuentas, juego, amigos, liga y comentarios.
import { Fallo } from './_lib/cuentas-base.js';
import { obtener, galleta } from './_lib/cuentas-entorno.js';
import { DIAS_SESION } from './_lib/cuentas.js';
import { origenPermitido, ipDe } from './_lib/guard.js';

const GET = {
  yo: async (s, t) => ({ ...(await s.cuentas.yo(t)), contacto: process.env.CUENTAS_CONTACTO || '' }),
  juego: (s, t) => s.juego.estado(t),
  amigos: (s, t) => s.social.amigos(t),
  liga: (s, t) => s.social.liga(t),
  comentarios: (s, t, q) => s.social.comentarios(q.get('problema')),
  popularidad: (s) => s.social.popularidad(),
};
const POST = {
  registrar: (s, t, b, ip) => s.cuentas.registrar(b, ip),
  entrar: (s, t, b, ip) => s.cuentas.entrar(b, ip),
  salir: (s, t) => s.cuentas.salir(t),
  reenviar: (s, t) => s.cuentas.reenviar(t),
  confirmar: (s, t, b) => s.cuentas.confirmarCorreo(t, b),
  olvide: (s, t, b, ip) => s.cuentas.olvide(b, ip),
  restablecer: (s, t, b, ip) => s.cuentas.restablecer(b, ip),
  borrar: (s, t, b) => s.cuentas.borrarCuenta(t, b),
  'crear-verificacion': (s, t, b) => s.cuentas.crearVerificacion(t, b),
  verificarme: (s, t, b) => s.cuentas.verificarme(t, b),
  'quitar-verificacion': (s, t, b) => s.cuentas.quitarVerificacion(t, b),
  comprar: (s, t, b) => s.juego.comprar(t, b),
  pista: (s, t, b) => s.juego.gastarPista(t, b),
  importar: (s, t, b) => s.juego.importar(t, b),
  amistad: (s, t, b) => s.social.pedirAmistad(t, b),
  'quitar-amistad': (s, t, b) => s.social.quitarAmistad(t, b),
  comentar: (s, t, b) => s.social.comentar(t, b),
  denunciar: (s, t, b) => s.social.denunciar(t, b),
  moderar: (s, t, b) => s.social.moderar(t, b),
};

async function cuerpo(req) {
  let b = req.body;
  if (b === undefined) {
    const partes = [];
    let total = 0;
    for await (const c of req) { total += c.length; if (total > 40000) throw new Fallo(413, 'Demasiado grande.'); partes.push(c); }
    b = Buffer.concat(partes);
  }
  if (Buffer.isBuffer(b) || typeof b === 'string') {
    try { b = JSON.parse(String(b) || '{}'); } catch { throw new Fallo(400, 'Formato no válido.'); }
  }
  return b || {};
}

function responder(req, res, estado, obj, token) {
  if (token !== undefined) {
    const local = /^(localhost|127\.0\.0\.1)(:|$)/.test(req.headers.host || '');
    res.setHeader('Set-Cookie', `sitial_ses=${token}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${token ? DIAS_SESION * 86400 : 0}${local ? '' : '; Secure'}`);
  }
  res.statusCode = estado;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.end(JSON.stringify(obj));
}

export default async function handler(req, res) {
  try {
    const q = new URL(req.url, 'http://localhost').searchParams;
    const a = q.get('a') || 'yo';
    const tabla = req.method === 'GET' ? GET : req.method === 'POST' ? POST : null;
    if (!tabla || !Object.hasOwn(tabla, a)) throw new Fallo(404, 'No encontrado.');
    if (req.method === 'POST' && !origenPermitido(req)) throw new Fallo(403, 'Origen no permitido.');
    const s = await obtener();
    const r = req.method === 'GET' ? await tabla[a](s, galleta(req), q) : await tabla[a](s, galleta(req), await cuerpo(req), ipDe(req));
    const { token, ...resto } = r && !Array.isArray(r) ? r : { token: undefined };
    responder(req, res, 200, Array.isArray(r) ? r : resto, a === 'salir' || a === 'borrar' ? '' : token);
  } catch (e) {
    if (!(e instanceof Fallo)) console.error('cuenta:', e);
    responder(req, res, e.estado || 500, { error: e instanceof Fallo ? e.message : 'Error del servidor. Inténtalo de nuevo.' });
  }
}
