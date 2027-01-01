// Une los avisos con lo que hay en Vercel: el mismo almacén y secreto de la Preselección
import webpush from 'web-push';
import { crearAlmacen, obtener as preseleccion } from './preseleccion-entorno.js';
import { calcularAvisos, crearAvisos } from './avisos.js';

export async function listarAvisos() {
  let psn = null;
  try {
    const s = await preseleccion();
    const { anios } = await s.publico(null);
    if (anios?.length) psn = await s.publico(anios[0]);
  } catch (e) { console.error('avisos (preselección):', e.message); }
  return calcularAvisos({ psn });
}

let servicio;
export async function avisos() {
  if (!servicio) {
    const web = process.env.PRESE_URL || 'https://sitialtalento.vercel.app';
    servicio = crearAvisos({
      almacen: await crearAlmacen(),
      secreto: process.env.PRESE_SECRET,
      listar: listarAvisos,
      enviarPush: (sub, texto, k) => webpush.sendNotification(sub, texto, {
        TTL: 3 * 24 * 3600, timeout: 8000, vapidDetails: { subject: web, publicKey: k.publica, privateKey: k.privada },
      }),
    });
  }
  return servicio;
}
