// Une el servicio de la Preselección con Vercel: almacén, correo (Yahoo o Gmail) y variables.
import { crearServicio, almacenBlob, almacenCarpeta, almacenS3, almacenMixto, listaCorreos } from './preseleccion.js';

// Opcional: almacén compatible con S3 para los PDF (más espacio que Blob)
async function almacenDePdf() {
  const env = process.env;
  const url = (env.PRESE_S3_URL || '').trim().replace(/\/+$/, ''), deposito = (env.PRESE_S3_BUCKET || '').trim();
  if (!url || !deposito || !env.PRESE_S3_ID || !env.PRESE_S3_CLAVE) return null;
  const base = `${/^https:\/\//.test(url) ? url : 'https://' + url}/${deposito}`;
  const { AwsClient } = await import('aws4fetch');
  const cliente = new AwsClient({
    accessKeyId: env.PRESE_S3_ID.trim(), secretAccessKey: env.PRESE_S3_CLAVE.trim(), service: 's3',
    region: (/s3[.-]([a-z0-9-]+)\.backblazeb2\.com/.exec(base) || [])[1] || 'auto',
  });
  return almacenS3({ base, firmar: (u, o) => cliente.fetch(u, o) });
}

export async function crearAlmacen() {
  if (process.env.PRESE_DIR && !process.env.VERCEL) {
    const [fs, path] = await Promise.all([import('node:fs/promises'), import('node:path')]);
    return almacenCarpeta(fs, path.default, process.env.PRESE_DIR);
  }
  if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return null;
  const blob = almacenBlob(await import('@vercel/blob'));
  const pdf = await almacenDePdf();
  return pdf ? almacenMixto(blob, pdf) : blob;
}

// Servidor de salida según la cuenta que envía (Yahoo o Gmail)
export function servidorDe(correo) {
  const dominio = String(correo).split('@')[1]?.toLowerCase() || '';
  if (/^(yahoo\.|ymail\.|rocketmail\.)/.test(dominio)) return 'smtp.mail.yahoo.com';
  return /^(gmail|googlemail)\.com$/.test(dominio) ? 'smtp.gmail.com' : null;
}

function transporte() {
  const usuario = (process.env.PRESE_CORREO_ENVIO || '').trim(), clave = (process.env.PRESE_CORREO_CLAVE || '').replace(/\s/g, '');
  const host = servidorDe(usuario);
  if (!host || !clave) return null;
  return import('nodemailer').then(({ default: m }) => m.createTransport({ host, port: 465, secure: true, auth: { user: usuario, pass: clave } }));
}

async function crearEnvio() {
  const usuario = (process.env.PRESE_CORREO_ENVIO || '').trim();
  const t = await transporte();
  if (t) return (para, asunto, texto) => t.sendMail({ from: `"Sitial de Talentos Cubanos" <${usuario}>`, to: para, subject: asunto, text: texto });
  // En tu ordenador, sin cuenta de envío, el correo se ve en la consola
  if (process.env.PRESE_DIR && !process.env.VERCEL) return async (para, asunto, texto) => console.log(`\n── correo para ${para}: ${asunto}\n${texto}\n──`);
  return null;
}

// Revisión de la configuración (/api/preseleccion?a=estado). No muestra ningún valor secreto.
async function probar(falta, f) {
  if (falta) return 'FALTA: ' + falta;
  try { await f(); return 'bien'; }
  catch (e) { console.error('preseleccion estado:', e.message); return 'ERROR: ' + String(e.message).slice(0, 120); }
}
let revision = null;
export async function estado() {
  if (revision && Date.now() - revision.t < 60000) return revision.v;
  const env = process.env;
  const sinVars = (...n) => n.filter((x) => !(env[x] || '').trim()).join(', ');
  const local = env.PRESE_DIR && !env.VERCEL;
  const v = {
    PRESE_SECRET: (env.PRESE_SECRET || '').length >= 16 ? 'bien' : 'FALTA (mínimo 16 caracteres)',
    PRESE_CORREOS: listaCorreos(env.PRESE_CORREOS).length + ' correo(s) válido(s)',
    'Blob (notas)': await probar(!local && !env.BLOB_STORE_ID && !env.BLOB_READ_WRITE_TOKEN && 'conectar un Blob privado al proyecto', async () => (await crearAlmacen()).leer('prese/v2/indice.json')),
    'PDF en S3/B2': !sinVars('PRESE_S3_URL') && !sinVars('PRESE_S3_BUCKET')
      ? await probar(sinVars('PRESE_S3_ID', 'PRESE_S3_CLAVE'), async () => {
        const a = await almacenDePdf();
        await a.escribir('prese/partes/revision', Buffer.from('ok'), { tipo: 'text/plain' });
        await a.borrar('prese/partes/revision');
      })
      : 'no configurado: los PDF van a Blob',
    'Correo de envío': await probar(sinVars('PRESE_CORREO_ENVIO', 'PRESE_CORREO_CLAVE') || (!servidorDe(env.PRESE_CORREO_ENVIO) && 'una cuenta Yahoo o Gmail'), async () => (await transporte()).verify()),
  };
  revision = { t: Date.now(), v };
  return v;
}

let servicio = null;
export async function obtener() {
  if (!servicio) {
    servicio = crearServicio({
      almacen: await crearAlmacen(), secreto: process.env.PRESE_SECRET, correos: listaCorreos(process.env.PRESE_CORREOS),
      enviar: await crearEnvio(), web: process.env.PRESE_URL || undefined,
    });
  }
  return servicio;
}
