// Tarea diaria de Vercel: envía la contraseña de moderador a quien aún no tenga la de este año.
// Se puede llamar las veces que sea: cada correo la recibe una sola vez.
import { obtener } from './_lib/preseleccion-entorno.js';
import { avisos } from './_lib/avisos-entorno.js';

export default async function handler(req, res) {
  const secreto = process.env.CRON_SECRET;
  let estado = 200, salida;
  if (secreto && req.headers.authorization !== 'Bearer ' + secreto) { estado = 401; salida = { error: 'No autorizado.' }; }
  else {
    try { salida = await (await obtener()).repartir(); }
    catch (e) { console.error('preseleccion-correo:', e.message); estado = e.estado || 500; salida = { error: 'No se pudo enviar. Revisa la configuración.' }; }
  }
  // Notificaciones pendientes (por si el envío al publicar no llegó a hacerse)
  if (estado !== 401) {
    try { await (await avisos()).enviar(); }
    catch (e) { console.error('avisos:', e.message); }
  }
  res.statusCode = estado;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(salida));
}
