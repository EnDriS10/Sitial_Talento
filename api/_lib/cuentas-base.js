// Piezas comunes: errores, huellas, validación y límites.
import crypto from 'node:crypto';

export class Fallo extends Error {
  constructor(estado, mensaje) { super(mensaje); this.estado = estado; }
}
export const DIA = 864e5;
export const huella = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
export const ficha = () => crypto.randomBytes(32).toString('base64url');
export const cifrar = (clave, sal) => crypto.scryptSync(String(clave), sal, 32).toString('hex');
export const iguales = (a, b) => crypto.timingSafeEqual(Buffer.from(huella(a)), Buffer.from(huella(b)));

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sin 0/O ni 1/I/L
export const codigo = (n) => Array.from({ length: n }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join('');
export const limpiarCodigo = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export const texto = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
export function validarRegistro(d) {
  const usuario = texto(d.usuario, 20), nombre = texto(d.nombre, 60), correo = texto(d.correo, 120).toLowerCase(), clave = String(d.clave || '');
  if (!/^[a-zA-Z0-9_.]{3,20}$/.test(usuario)) throw new Fallo(400, 'El usuario lleva de 3 a 20 letras, números, punto o guion bajo.');
  if (!nombre) throw new Fallo(400, 'Escribe tu nombre.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) throw new Fallo(400, 'Ese correo no parece válido.');
  validarClave(clave);
  return { usuario, nombre, correo, clave };
}
export function validarClave(c) {
  if (String(c).length < 10 || String(c).length > 200) throw new Fallo(400, 'La contraseña debe tener al menos 10 caracteres.');
}

// Día (AAAA-MM-DD) en hora de Cuba y lunes de esa semana
export const diaCuba = (t) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Havana' }).format(t);
export const moverDia = (dia, n) => new Date(Date.parse(dia + 'T12:00:00Z') + n * DIA).toISOString().slice(0, 10);
export const lunes = (dia) => moverDia(dia, -((new Date(dia + 'T12:00:00Z').getUTCDay() + 6) % 7));

// Límite de intentos guardado en la base: las funciones de Vercel no comparten memoria
export function crearLimite(db, ahora) {
  return async function limitar(clave, max, ventana) {
    const t = ahora();
    const f = await db.uno(
      `INSERT INTO limites (clave, n, hasta) VALUES (?, 1, ?)
       ON CONFLICT(clave) DO UPDATE SET n = CASE WHEN hasta < ? THEN 1 ELSE n + 1 END,
                                        hasta = CASE WHEN hasta < ? THEN excluded.hasta ELSE hasta END
       RETURNING n`, clave, t + ventana, t, t);
    if (f.n > max) throw new Fallo(429, 'Demasiados intentos. Espera un rato y vuelve a probar.');
  };
}
