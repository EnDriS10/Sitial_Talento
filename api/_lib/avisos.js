// ════════════════════════════════════════════════════════════════════
// AVISOS: solo las publicaciones importantes (Problemas Preparatorios,
// Concurso Nacional, resultados del nacional, de eventos y de la
// Preselección). Se calculan de los datos publicados: no hay que
// escribir nada a mano. Cada aviso tiene una clave fija y se envía una vez.
// ════════════════════════════════════════════════════════════════════
import { readFileSync } from 'node:fs';
import { createECDH, createHash, createHmac } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { Fallo, Conflicto, anioCuba } from './preseleccion.js';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const leerArchivo = (rel) => readFileSync(RAIZ + rel, 'utf8');

function datosDe(html, nombres) {
  const code = [...html.matchAll(/<script(?![^>]*application\/json)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  const sandbox = vm.createContext({ window: {}, console: { log() {}, warn() {}, error() {} } });
  return vm.runInContext(`${code}\n;({${nombres.map((n) => `${n}: typeof ${n} !== 'undefined' ? ${n} : null`).join(',')}})`, sandbox, { timeout: 3000 });
}
const intentar = (f, porDefecto) => { try { return f(); } catch (e) { console.error('avisos:', e.message); return porDefecto; } };

const aviso = (id, anio, url, es, en) => ({ id, anio, url, es: { titulo: es[0], texto: es[1] }, en: { titulo: en[0], texto: en[1] } });

// psn: datos públicos de la preselección del año más reciente (o null)
export function calcularAvisos({ leer = leerArchivo, psn = null, ahora = Date.now() } = {}) {
  const desde = anioCuba(ahora) - 1;           // lo antiguo nunca avisa
  const lista = [];

  intentar(() => {
    const d = JSON.parse(leer('Data/cnq/home_docs.json'));
    const anio = Number(String(d.edicion || '').slice(-4));
    if (d.pdf && anio >= desde) lista.push(aviso(`prep:${d.edicion}`, anio, '#prep-home',
      ['Nuevos Problemas Preparatorios', `Ya están en el Inicio los de la edición ${d.edicion}.`],
      ['New Preparatory Problems', `The ${d.edicion} set is now on the home page.`]));
  });

  intentar(() => {
    const { years } = JSON.parse(leer('Data/cnq/CNQ_files.json'));
    for (const [a, v] of Object.entries(years)) {
      if (a >= desde && Object.keys(v.files).some((f) => /^Day/i.test(f))) lista.push(aviso(`nacional:${a}`, Number(a), 'Olimpiada_Cubana/Concursos',
        [`Publicado el Concurso Nacional ${a}`, 'Ya puedes ver los exámenes.'],
        [`National Contest ${a} published`, 'The exams are now available.']));
    }
  });

  intentar(() => {
    const { todasLasCNQ } = datosDe(leer('Data/cnq/CNQ_data.html'), ['todasLasCNQ']);
    const filas = Object.values(todasLasCNQ).flat().filter((r) => r.año >= desde);
    for (const a of new Set(filas.map((r) => r.año))) {
      const prov = filas.filter((r) => r.año === a).every((r) => r.provisional);
      lista.push(aviso(`resnac:${a}${prov ? ':prov' : ''}`, a, `Olimpiada_Cubana/Ranking/${a}`,
        [`Resultados ${prov ? 'provisionales ' : ''}del Nacional ${a}`, 'Consulta las medallas y la preselección.'],
        [`${prov ? 'Provisional ' : ''}National ${a} results`, 'See the medals and the pre-selection.']));
    }
  });

  intentar(() => {
    const d = datosDe(leer('Data/olimpiadas/olympiad_data.html'), ['todasLasOlimpiadas', 'nombreOlimpiada', 'datosOtras']);
    const eventos = new Map();
    for (const [ol, filas] of Object.entries(d.todasLasOlimpiadas || {})) {
      for (const r of filas) eventos.set(`${ol}:${r.año}`, { nombre: d.nombreOlimpiada?.[ol] || ol, anio: r.año, url: `equipo.html?ol=${ol}&anio=${r.año}` });
    }
    for (const r of d.datosOtras || []) eventos.set(`${r.Olimp}:${r.año}`, { nombre: r.Olimpiada || r.Olimp, anio: r.año, url: `Equipo/${r.año}` });
    for (const [k, e] of eventos) {
      if (e.anio >= desde) lista.push(aviso(`evento:${k}`, e.anio, e.url,
        [`Resultados: ${e.nombre} ${e.anio}`, 'Mira cómo le fue al equipo de Cuba.'],
        [`Results: ${e.nombre} ${e.anio}`, 'See how the Cuban team did.']));
    }
  });

  for (const s of psn?.datos?.selectivas || []) {
    if (psn.anio >= desde && s.filas?.length) lista.push(aviso(`psn:${psn.anio}:${s.id}`, psn.anio, 'Preseleccion',
      [`Preselección ${psn.anio}: nuevas notas`, `Se publicó «${s.nombre}».`],
      [`Pre-selection ${psn.anio}: new scores`, `“${s.nombre}” was published.`]));
  }

  return lista.sort((a, b) => b.anio - a.anio);
}

// Claves del envío (VAPID): salen de PRESE_SECRET, así no hay variables nuevas que configurar
export function clavesPush(secreto) {
  if (!secreto || secreto.length < 16) return null;
  const privada = createHash('sha256').update(createHmac('sha256', secreto).update('sitial-avisos').digest()).digest();
  const ecdh = createECDH('prime256v1');
  ecdh.setPrivateKey(privada);
  return { publica: ecdh.getPublicKey().toString('base64url'), privada: privada.toString('base64url') };
}

// Solo servidores de notificaciones de los navegadores: el servidor no llama a ninguna otra dirección
const SERVIDORES = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|web\.push\.apple\.com)$/;
function validar(sub) {
  let u;
  try { u = new URL(sub.endpoint); } catch (e) { throw new Fallo(400, 'Suscripción no válida.'); }
  const { p256dh, auth } = sub.keys || {};
  const b64 = (s, max) => typeof s === 'string' && s.length <= max && /^[A-Za-z0-9_-]+=*$/.test(s);
  if (u.protocol !== 'https:' || u.port || !SERVIDORES.test(u.hostname) || sub.endpoint.length > 700 || !b64(p256dh, 120) || !b64(auth, 40)) throw new Fallo(400, 'Suscripción no válida.');
  return { endpoint: sub.endpoint, keys: { p256dh, auth } };
}

const SUBS = 'avisos/subs.json', ENVIADO = 'avisos/enviado.json';
const MAX_SUBS = 3000;

export function crearAvisos({ almacen, secreto, listar, enviarPush, ahora = Date.now }) {
  const claves = clavesPush(secreto);
  const usos = new Map();
  const huella = (endpoint) => createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 32);

  async function leer(k, porDefecto) {
    const r = await almacen.leer(k);
    return r ? { datos: JSON.parse(r.datos.toString('utf8')), etag: r.etag } : { datos: porDefecto, etag: null };
  }
  const escribir = (k, datos, etag) => almacen.escribir(k, Buffer.from(JSON.stringify(datos)), { etag, tipo: 'application/json' });

  // Cambia un archivo sin pisar lo que otro guardó a la vez. «cambio» devuelve false si no hay nada que escribir
  async function editar(k, porDefecto, cambio) {
    for (let i = 0; i < 4; i++) {
      const { datos, etag } = await leer(k, structuredClone(porDefecto));
      if (cambio(datos) === false) return;
      try { return await escribir(k, datos, etag); }
      catch (e) { if (!(e instanceof Conflicto)) throw e; }
    }
    throw new Fallo(503, 'Inténtalo de nuevo.');
  }

  // La primera vez todo lo ya publicado se da por avisado
  async function estado(avisos) {
    const e = await leer(ENVIADO, null);
    if (e.datos) return e;
    try { await escribir(ENVIADO, { claves: avisos.map((a) => a.id) }, null); }
    catch (err) { if (!(err instanceof Conflicto)) throw err; }
    return { datos: null, etag: null };
  }

  const listo = () => { if (!almacen || !claves) throw new Fallo(503, 'Las notificaciones no están configuradas.'); };

  return {
    clave: () => (almacen && claves ? claves.publica : null),

    // racha: true/false activa o quita el aviso de la tarde; sin indicarlo se respeta lo que había
    async suscribir(sub, idioma, ip, racha) {
      listo();
      const hora = Math.floor(ahora() / 3600000), k = `${ip}:${hora}`;
      if (usos.size > 5000) usos.clear();
      usos.set(k, (usos.get(k) || 0) + 1);
      if (usos.get(k) > 20) throw new Fallo(429, 'Demasiados intentos. Prueba más tarde.');
      const s = validar(sub || {}), id = huella(s.endpoint), l = idioma === 'en' ? 'en' : 'es';
      await estado(await listar());
      await editar(SUBS, {}, (todas) => {
        const antes = todas[id], r = racha === undefined ? !!antes?.r : racha === true;
        if (antes && antes.l === l && !!antes.r === r && antes.s.keys.auth === s.keys.auth) return false;
        if (!antes && Object.keys(todas).length >= MAX_SUBS) throw new Fallo(503, 'No caben más suscripciones por ahora.');
        todas[id] = r ? { s, l, r: 1 } : { s, l };
      });
      return { ok: true };
    },

    async baja(endpoint) {
      listo();
      const id = huella(endpoint);
      await editar(SUBS, {}, (todas) => { if (!todas[id]) return false; delete todas[id]; });
      return { ok: true };
    },

    // «Tu racha peligra»: una vez al día, por la tarde de Cuba. El servidor no sabe nada de
    // la racha de nadie: el teléfono mira la suya al recibirlo (sw.js)
    async recordarRacha() {
      listo();
      if (new Date(ahora()).getUTCHours() !== 23) return { enviados: 0, fueraDeHora: true };
      const dia = new Date(ahora()).toISOString().slice(0, 10);
      const quienes = Object.entries((await leer(SUBS, {})).datos).filter(([, x]) => x.r);
      if (!quienes.length) return { enviados: 0 };
      const marca = await leer('avisos/racha.json', {});
      if (marca.datos.dia === dia) return { enviados: 0 };
      try { await escribir('avisos/racha.json', { dia }, marca.etag); }
      catch (e) { if (e instanceof Conflicto) return { enviados: 0, ocupado: true }; throw e; }
      let enviados = 0;
      for (let i = 0; i < quienes.length; i += 50) {
        await Promise.all(quienes.slice(i, i + 50).map(async ([, { s, l }]) => {
          try { await enviarPush(s, JSON.stringify({ tag: 'racha', idioma: l, url: 'Banco_Problemas?sa=racha' }), claves); enviados++; }
          catch (e) { console.error('avisos (racha):', e.statusCode || e.message); }
        }));
      }
      return { enviados };
    },

    // Se puede llamar las veces que sea: cada aviso sale una sola vez
    async enviar() {
      listo();
      const avisos = await listar();
      const { datos, etag } = await estado(avisos);
      if (!datos) return { inicial: true, enviados: 0 };
      const nuevos = avisos.filter((a) => !datos.claves.includes(a.id));
      if (!nuevos.length) return { enviados: 0, nuevos: 0 };
      // Se apuntan antes de enviar: si dos llamadas coinciden, solo una envía
      try { await escribir(ENVIADO, { claves: [...datos.claves, ...nuevos.map((a) => a.id)] }, etag); }
      catch (e) { if (e instanceof Conflicto) return { enviados: 0, ocupado: true }; throw e; }

      const todas = Object.entries((await leer(SUBS, {})).datos);
      const muertas = new Set();
      let enviados = 0;
      const mensajes = (l) => (nuevos.length > 3
        ? [{ titulo: 'Sitial', cuerpo: l === 'en' ? `${nuevos.length} new publications` : `Hay ${nuevos.length} publicaciones nuevas`, url: '', tag: 'sitial-varios' }]
        : nuevos.map((a) => ({ titulo: a[l].titulo, cuerpo: a[l].texto, url: a.url, tag: a.id })));
      for (let i = 0; i < todas.length; i += 50) {
        await Promise.all(todas.slice(i, i + 50).map(async ([id, { s, l }]) => {
          for (const m of mensajes(l)) {
            try { await enviarPush(s, JSON.stringify(m), claves); enviados++; }
            catch (e) {
              if (e.statusCode === 404 || e.statusCode === 410) { muertas.add(id); return; }
              console.error('avisos: no se pudo enviar', e.statusCode || e.message);
            }
          }
        }));
      }
      if (muertas.size) await editar(SUBS, {}, (t) => { for (const id of muertas) delete t[id]; });
      return { enviados, nuevos: nuevos.length };
    },
  };
}
