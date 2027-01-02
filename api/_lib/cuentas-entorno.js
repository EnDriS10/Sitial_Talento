// Une las piezas con Vercel: base, correo, reglas, personas y problemas.
import fs from 'node:fs';
import path from 'node:path';
import { dbTurso, dbSqlite } from './cuentas-db.js';
import { crearCuentas } from './cuentas.js';
import { crearJuego, cargarReglas } from './cuentas-juego.js';
import { crearSocial } from './cuentas-social.js';
import { Fallo } from './cuentas-base.js';
import { datosProblema } from './problemas.js';
import { slugify } from './sitial-data.js';
import { servidorDe } from './preseleccion-entorno.js';

const leer = (r) => fs.readFileSync(path.join(process.cwd(), r), 'utf8');

async function correo() {
  const usuario = (process.env.PRESE_CORREO_ENVIO || '').trim(), clave = (process.env.PRESE_CORREO_CLAVE || '').replace(/\s/g, '');
  const host = servidorDe(usuario);
  if (host && clave) {
    const { default: m } = await import('nodemailer');
    const t = m.createTransport({ host, port: 465, secure: true, auth: { user: usuario, pass: clave } });
    return (para, asunto, texto) => t.sendMail({ from: `"Sitial de Talentos Cubanos" <${usuario}>`, to: para, subject: asunto, text: texto });
  }
  if (!process.env.VERCEL) return async (para, asunto, texto) => console.log(`── correo para ${para}: ${asunto}\n${texto}`);
  throw new Fallo(503, 'Falta configurar el correo en el servidor.');
}

// Nombres y fotos del Sitial, sacados de los archivos de datos
let mapa = null;
function personasDelSitial() {
  if (mapa) return mapa;
  mapa = new Map();
  const todo = leer('Data/olimpiadas/olympiad_data.html') + leer('Data/olimpiadas/professor_data.html');
  for (const linea of todo.split('\n')) {
    const nombre = /nombre:\s*"([^"]+)"/.exec(linea)?.[1];
    if (!nombre) continue;
    const foto = /foto:\s*"(https:[^"]+)"/.exec(linea)?.[1];
    const s = slugify(nombre);
    mapa.set(s, mapa.get(s) || foto || null);
  }
  return mapa;
}
const personas = {
  async existe(slug) { return personasDelSitial().has(slug); },
  foto: (slug) => personasDelSitial().get(slug) || null,
};

let servicio = null;
export const problemas = { async buscar(id) { try { return datosProblema(id); } catch { return null; } } };

export const galleta = (req) => (/(?:^|;\s*)sitial_ses=([^;]+)/.exec(req.headers.cookie || '') || [])[1] || '';

export async function obtener() {
  if (servicio) return servicio;
  const { TURSO_URL, TURSO_TOKEN, CUENTAS_ADMIN = '', CUENTAS_DB } = process.env;
  let db;
  if (TURSO_URL) db = await dbTurso(TURSO_URL, TURSO_TOKEN);
  else if (!process.env.VERCEL) db = await dbSqlite(CUENTAS_DB || ':memory:');
  else throw new Fallo(503, 'Las cuentas todavía no están configuradas.');
  const cuentas = crearCuentas({ db, enviar: await correo(), personas, admins: CUENTAS_ADMIN.toLowerCase().split(/[,;\s]+/).filter(Boolean) });
  const reglas = cargarReglas(leer('Assets/js/comun/app-juego.js'));
  servicio = { db, cuentas, juego: crearJuego({ db, cuentas, reglas, problemas }), social: crearSocial({ db, cuentas }) };
  return servicio;
}

// Para api/tutor.js: guarda la nota si quien envía tiene sesión. Nunca rompe la calificación.
export async function registrarCalificacion(req, problemaId, final, max) {
  const token = galleta(req);
  if (!token || !(max > 0)) return null;
  try {
    const s = await obtener();
    const u = await s.cuentas.confirmado(token);
    return await s.juego.registrarNota(u.id, problemaId, Math.max(0, Math.min(1, final / max)));
  } catch (e) { console.error('cuentas, nota:', e.message); return null; }
}
