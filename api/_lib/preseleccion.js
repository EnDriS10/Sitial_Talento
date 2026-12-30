// ════════════════════════════════════════════════════════════════════
// Preselección Nacional: cuentas de moderador, datos, archivos y permisos.
// TODOS los permisos se comprueban aquí; el navegador no decide nada.
// Almacén y correo se inyectan (Vercel Blob y correo, o memoria en los tests).
// ════════════════════════════════════════════════════════════════════
import crypto from 'node:crypto';
import { rankingSelectiva, rankingGeneral } from '../../Assets/js/preseleccion/promedios.js';

export const MAX_PDF = 25 * 1024 * 1024;
export const MAX_PARTE = 2 * 1024 * 1024;
export const HORAS_SESION = 12;
export const TIPOS = ['selectiva', 'libro', 'folleto', 'material'];
const MAX_VERSIONES = 20;
const CLAVE_PDF = /^prese\/pdf\/[a-f0-9]{32}\.pdf$/;

export class Fallo extends Error {
  constructor(estado, mensaje) { super(mensaje); this.estado = estado; }
}
export class Conflicto extends Fallo {
  constructor() { super(409, 'Alguien más guardó cambios mientras editabas. Recarga y vuelve a intentarlo.'); }
}

const json = (o) => Buffer.from(JSON.stringify(o));
const azar = (n = 8) => crypto.randomBytes(n).toString('hex');
const igual = (a, b) => {
  const h = (x) => crypto.createHash('sha256').update(String(x)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};
export const anioCuba = (t) => Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Havana', year: 'numeric' }).format(t));
export const listaCorreos = (s) => [...new Set(String(s || '').split(/[,;\s]+/).map((c) => c.trim().toLowerCase()).filter((c) => /^[^@]+@[^@]+\.[^@]+$/.test(c)))];

// ── Saneado de datos: solo entran los campos conocidos ──────────────
const texto = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
const fecha = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : '');
const idDe = (x) => (/^[\w-]{1,30}$/.test(x.id) ? String(x.id) : azar(5));
const lista = (v, max, f) => {
  if (v !== undefined && !Array.isArray(v)) throw new Fallo(400, 'Formato de datos no válido.');
  if ((v || []).length > max) throw new Fallo(400, `Demasiadas filas (máximo ${max}).`);
  const r = (v || []).map((x) => f(x || {}));
  if (new Set(r.map((x) => x.id)).size !== r.length) throw new Fallo(400, 'Hay identificadores repetidos.');
  return r;
};

export const vacio = () => ({ minimo: 3, participantes: [], selectivas: [], materiales: [], avisos: [], calendario: [], profesores: [], acuerdo: { texto: '', firmantes: '', fecha: '' } });

export function sanear(d) {
  if (!d || typeof d !== 'object') throw new Fallo(400, 'Faltan los datos.');
  const participantes = lista(d.participantes, 300, (p) => ({ id: idDe(p), nombre: texto(p.nombre, 100), provincia: texto(p.provincia, 60) }));
  const nombres = participantes.map((p) => p.nombre.toLowerCase());
  if (nombres.some((n) => !n)) throw new Fallo(400, 'Hay un estudiante sin nombre.');
  if (new Set(nombres).size !== nombres.length) throw new Fallo(400, 'Hay dos estudiantes con el mismo nombre.');
  const selectivas = lista(d.selectivas, 40, (s) => {
    const nombre = texto(s.nombre, 100) || 'Selectiva';
    const preguntas = (Array.isArray(s.preguntas) ? s.preguntas : []).slice(0, 40).map((q) => ({ max: Number(q?.max) }));
    if (preguntas.some((q) => !(q.max > 0))) throw new Fallo(400, `«${nombre}»: cada pregunta necesita un máximo mayor que 0.`);
    const puntos = {};
    for (const p of participantes) {
      const fila = s.puntos?.[p.id];
      if (!Array.isArray(fila)) continue;
      const limpia = preguntas.map((q, i) => {
        const n = fila[i];
        if (n === null || n === undefined || n === '') return null;
        if (typeof n !== 'number' || !(n >= 0) || n > q.max) throw new Fallo(400, `«${nombre}»: nota fuera de rango de ${p.nombre} en la pregunta ${i + 1}.`);
        return n;
      });
      if (limpia.some((n) => n !== null)) puntos[p.id] = limpia;
    }
    return { id: idDe(s), nombre, fecha: fecha(s.fecha), visible: s.visible === true, preguntas, puntos };
  });
  const materiales = lista(d.materiales, 200, (m) => ({
    id: idDe(m), tipo: TIPOS.includes(m.tipo) ? m.tipo : 'material', titulo: texto(m.titulo), visible: m.visible === true,
    archivo: CLAVE_PDF.test(m.archivo) ? m.archivo : '', bytes: Number(m.bytes) > 0 ? Math.round(Number(m.bytes)) : 0,
  }));
  const avisos = lista(d.avisos, 100, (a) => ({ id: idDe(a), fecha: fecha(a.fecha), visible: a.visible === true, texto_es: texto(a.texto_es, 2000), texto_en: texto(a.texto_en, 2000) }));
  const calendario = lista(d.calendario, 60, (c) => ({ id: idDe(c), fecha: fecha(c.fecha), actividad: texto(c.actividad) }));
  const profesores = lista(d.profesores, 60, (p) => ({ id: idDe(p), nombre: texto(p.nombre), tema: texto(p.tema), foto: /^(https:\/\/|Assets\/)[^\s"'<>]+$/.test(p.foto) ? texto(p.foto, 400) : '' }));
  const a = d.acuerdo || {};
  const minimo = Math.min(40, Math.max(1, Math.round(Number(d.minimo)) || 1));
  return { minimo, participantes, selectivas, materiales, avisos, calendario, profesores, acuerdo: { texto: texto(a.texto, 6000), firmantes: texto(a.firmantes, 1000), fecha: fecha(a.fecha) } };
}

// ── Lo que puede ver cualquiera: solo lo marcado como publicado ────
export function vistaPublica(d) {
  const publicadas = d.selectivas.filter((s) => s.visible);
  return {
    minimo: d.minimo,
    selectivas: publicadas.map((s) => ({ id: s.id, nombre: s.nombre, fecha: s.fecha, preguntas: s.preguntas, filas: rankingSelectiva(s, d.participantes) })),
    general: rankingGeneral(publicadas, d.participantes, d.minimo),
    materiales: d.materiales.filter((m) => m.visible && m.archivo).map(({ archivo, visible, ...m }) => m),
    avisos: d.avisos.filter((a) => a.visible),
    calendario: d.calendario,
    profesores: d.profesores,
    acuerdo: d.acuerdo.texto ? d.acuerdo : null,
  };
}

const SECCIONES = { minimo: 'mínimo de exámenes', participantes: 'estudiantes', selectivas: 'notas', materiales: 'archivos', avisos: 'avisos', calendario: 'calendario', profesores: 'profesores', acuerdo: 'acuerdo' };
const cambiadas = (a, b) => Object.keys(SECCIONES).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => SECCIONES[k]);

// ── Servicio ───────────────────────────────────────────────────────
export function crearServicio({ almacen, secreto, correos = [], enviar, web = 'https://sitialtalento.vercel.app', ahora = Date.now }) {
  const intentos = new Map();          // fallos de acceso recientes (por instancia)
  const memoria = new Map();           // lecturas recientes, para gastar menos cuota

  const listo = () => {
    if (!almacen || !secreto || secreto.length < 16) throw new Fallo(503, 'Falta configurar el almacenamiento o PRESE_SECRET en el servidor.');
  };
  async function leer(clave, porDefecto) {
    const r = await almacen.leer(clave);
    return r ? { datos: JSON.parse(r.datos.toString('utf8')), etag: r.etag } : { datos: porDefecto, etag: null };
  }
  async function leerPublico(clave, porDefecto) {
    const m = memoria.get(clave);
    if (m && ahora() - m.t < 15000) return m.v;
    const v = (await leer(clave, porDefecto)).datos;
    memoria.set(clave, { t: ahora(), v });
    return v;
  }
  async function escribir(clave, datos, etag) {
    await almacen.escribir(clave, json(datos), { etag, tipo: 'application/json' });
    memoria.delete(clave);
  }
  const indice = () => leer('prese/v2/indice.json', { anios: [] });
  const acceso = () => leer('prese/v2/acceso.json', { version: 1, enviados: {} });
  const rutaAnio = (a) => `prese/v2/anio/${a}.json`;

  // ── Cuentas de moderador ──
  // Solo existen para los correos de PRESE_CORREOS. Cada una empieza con un usuario y una
  // contraseña aleatorios (se calculan del secreto, no se guardan) que hay que cambiar al entrar.
  // La contraseña propia se guarda cifrada (scrypt). Cada 1 de enero (hora de Cuba) se vuelve a empezar.
  const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
  const derivar = (texto_, n) => {
    const h = crypto.createHmac('sha256', secreto).update(texto_).digest();
    return Array.from({ length: n }, (_, i) => LETRAS[h[i] % LETRAS.length]).join('');
  };
  const claveTemporal = (correo, anio, version, r = 0) => derivar(`clave|${correo}|${anio}|${version}${r ? '|' + r : ''}`, 16).replace(/(.{4})(?=.)/g, '$1-');
  const sinGuiones = (c) => String(c || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cifrar = (clave, sal) => crypto.scryptSync(String(clave), sal, 32).toString('hex');

  // Estado de la cuenta de un correo en este año
  function cuentaDe(datos, correo) {
    const c = datos.cuentas?.[correo] || {};
    const alDia = c.anio === anioCuba(ahora()) && c.version === datos.version;
    return {
      usuario: c.usuario || 'mod-' + derivar(`usuario|${correo}`, 6),
      propia: alDia && !!c.hash, sal: c.sal, hash: c.hash,
      r: alDia ? c.r || 0 : 0, n: c.n || 0, recupera: alDia ? c.recupera || 0 : 0,
    };
  }
  const guardarCuenta = (datos, correo, c) => {
    (datos.cuentas ||= {})[correo] = { anio: anioCuba(ahora()), version: datos.version, ...c };
  };

  async function mandarClave(datos, correo, r = null) {
    if (!enviar) throw new Fallo(503, 'El correo no está configurado en el servidor (PRESE_CORREO_ENVIO y PRESE_CORREO_CLAVE).');
    const anio = anioCuba(ahora()), c = cuentaDe(datos, correo);
    await enviar(correo, `Sitial de Talentos Cubanos — acceso de moderador ${anio}`, [
      'SITIAL DE TALENTOS CUBANOS', 'Preselección Nacional · Acceso de moderador', '',
      r === null ? `Estos son tus datos para ${anio}:` : 'Pediste recuperar el acceso. Estos datos valen 24 horas:', '',
      `  Usuario: ${c.usuario}`, '  Contraseña:', '', '    ' + claveTemporal(correo, anio, datos.version, r ?? c.r), '',
      `Entrar como moderador: ${web}/Preseleccion?moderador`, `El Sitial: ${web}`, '',
      'Al entrar tendrás que elegir tu propio usuario y contraseña.',
      `Valen hasta el 31 de diciembre de ${anio}; ese día te llegarán datos nuevos.`,
      'No reenvíes este correo.',
    ].join('\n'));
  }
  // Envía los datos de acceso a quien aún no los tenga este año (lo llama la tarea diaria)
  async function repartir() {
    listo();
    const anio = anioCuba(ahora());
    const resultado = { anio, enviados: 0, fallos: 0 };
    for (const correo of correos) {
      const { datos, etag } = await acceso();
      const e = datos.enviados[correo];
      if (e && e.anio === anio && e.version === datos.version) continue;
      try {
        await mandarClave(datos, correo);
        datos.enviados[correo] = { anio, version: datos.version, t: ahora() };
        await escribir('prese/v2/acceso.json', datos, etag);
        resultado.enviados++;
      } catch (err) { console.error('preseleccion correo:', err.message); resultado.fallos++; }
    }
    return resultado;
  }

  const firma = (s) => crypto.createHmac('sha256', secreto).update(s).digest('base64url');
  function crearSesion(correo, version, n) {
    const carga = Buffer.from(JSON.stringify({ c: correo, a: anioCuba(ahora()), v: version, n, exp: ahora() + HORAS_SESION * 3600000 })).toString('base64url');
    return carga + '.' + firma(carga);
  }
  const sesionDe = (correo, c) => ({ correo, usuario: c.usuario, cambiar: !c.propia });
  // Con datos provisionales solo se puede elegir usuario y contraseña (pendiente: true)
  async function moderador(token, { pendiente = false } = {}) {
    listo();
    const [carga, f] = String(token || '').split('.');
    if (!carga || !f || !igual(f, firma(carga))) throw new Fallo(401, 'Inicia sesión como moderador.');
    const s = JSON.parse(Buffer.from(carga, 'base64url').toString('utf8'));
    const { datos } = await acceso();
    const c = cuentaDe(datos, s.c);
    if (!correos.includes(s.c) || s.a !== anioCuba(ahora()) || s.exp < ahora() || s.v !== datos.version || s.n !== c.n) throw new Fallo(401, 'La sesión terminó. Vuelve a entrar.');
    if (!c.propia && !pendiente) throw new Fallo(403, 'Antes tienes que elegir tu usuario y contraseña.');
    return sesionDe(s.c, c);
  }
  // Se entra con el usuario o con el correo
  const correoDe = (datos, quien) => correos.find((x) => x === quien || cuentaDe(datos, x).usuario === quien);

  async function anioExistente(anio) {
    const n = Number(anio);
    if (!(await leerPublico('prese/v2/indice.json', { anios: [] })).anios.includes(n)) {
      if (!(await indice()).datos.anios.includes(n)) throw new Fallo(404, 'Ese año no existe.');
      memoria.delete('prese/v2/indice.json');
    }
    return n;
  }
  async function archivar(anio, estado, quien) {
    const id = ahora().toString(36) + azar(3);
    await almacen.escribir(`prese/v2/versiones/${anio}/${id}.json`, json(estado.datos), { etag: null, tipo: 'application/json' });
    estado.versiones = [{ id, cuando: new Date(ahora()).toISOString(), quien }, ...estado.versiones];
    for (const v of estado.versiones.splice(MAX_VERSIONES)) await almacen.borrar(`prese/v2/versiones/${anio}/${v.id}.json`).catch(() => {});
  }
  const anotar = (estado, quien, accion) => { estado.cambios = [{ cuando: new Date(ahora()).toISOString(), quien, accion }, ...estado.cambios].slice(0, 200); };
  const vista = (e, anio) => ({ anio, rev: e.rev, datos: e.datos, cambios: e.cambios, versiones: e.versiones });
  async function editar(anio, rev, accion) {
    const n = await anioExistente(anio);
    const { datos: estado, etag } = await leer(rutaAnio(n), null);
    if (!estado) throw new Fallo(404, 'Ese año no existe.');
    if (Number(rev) !== estado.rev) throw new Conflicto();
    await accion(estado, n);
    estado.rev++;
    await escribir(rutaAnio(n), estado, etag);
    return vista(estado, n);
  }

  return {
    repartir,

    async publico(anio) {
      if (!almacen) return { configurado: false, anios: [], anio: null, datos: null };
      const anios = [...(await leerPublico('prese/v2/indice.json', { anios: [] })).anios].sort((a, b) => b - a);
      const pedido = anios.includes(Number(anio)) ? Number(anio) : null;
      const e = pedido === null ? null : await leerPublico(rutaAnio(pedido), null);
      return { configurado: true, anios, anio: pedido, datos: e ? vistaPublica(e.datos) : null };
    },

    async archivo(anio, id, token) {
      if (!almacen) throw new Fallo(404, 'No encontrado.');
      let esModerador = false;
      if (token) esModerador = await moderador(token).then(() => true, () => false);
      const n = await anioExistente(anio);
      const e = esModerador ? (await leer(rutaAnio(n), null)).datos : await leerPublico(rutaAnio(n), null);
      const m = e?.datos.materiales.find((x) => x.id === id);
      // Mismo mensaje si no existe o si está oculto: no se revela nada
      if (!m || !m.archivo || (!m.visible && !esModerador)) throw new Fallo(404, 'Este documento no está disponible.');
      const r = await almacen.leer(m.archivo, { cache: true });
      if (!r) throw new Fallo(404, 'Falta el archivo.');
      return { datos: r.datos, titulo: m.titulo || 'documento' };
    },

    async yo(token) {
      if (!almacen || !secreto || !correos.length) return { configurado: false, sesion: null };
      let sesion = null;
      try { sesion = await moderador(token, { pendiente: true }); } catch (e) { if (e.estado !== 401) throw e; }
      return { configurado: true, sesion };
    },

    async entrar(b, ip) {
      listo();
      const quien = texto(b.usuario || b.correo, 100).toLowerCase();
      const clave = 'ip:' + ip;
      const recientes = (intentos.get(clave) || []).filter((t) => ahora() - t < 900000);
      intentos.set(clave, recientes);
      if (recientes.length >= 8) throw new Fallo(429, 'Demasiados intentos. Espera 15 minutos.');
      const { datos, etag } = await acceso();
      const correo = correoDe(datos, quien);
      let c = correo && cuentaDe(datos, correo), bien = false;
      const esTemporal = (r) => igual(sinGuiones(b.clave), sinGuiones(claveTemporal(correo, anioCuba(ahora()), datos.version, r)));
      if (c?.propia) {
        bien = igual(cifrar(b.clave, c.sal), c.hash);
        if (!bien && c.recupera > ahora() && esTemporal(c.r + 1)) {
          // Recuperación usada: se olvida la contraseña anterior y se cierran sus sesiones
          guardarCuenta(datos, correo, { usuario: c.usuario, r: c.r + 1, n: c.n + 1 });
          await escribir('prese/v2/acceso.json', datos, etag);
          c = cuentaDe(datos, correo); bien = true;
        }
      } else if (c) bien = esTemporal(c.r);
      if (!bien) { recientes.push(ahora()); throw new Fallo(401, 'Usuario o contraseña incorrectos.'); }
      return { sesion: sesionDe(correo, c), token: crearSesion(correo, datos.version, c.n) };
    },

    // Elegir (la primera vez, obligatorio) o cambiar el usuario y la contraseña
    async cambiarCuenta(token, b) {
      const yo = await moderador(token, { pendiente: true });
      const { datos, etag } = await acceso();
      const c = cuentaDe(datos, yo.correo);
      const usuario = String(b.usuario || '').trim().toLowerCase(), clave = String(b.clave || '');
      if (c.propia && !igual(cifrar(b.actual, c.sal), c.hash)) throw new Fallo(400, 'La contraseña actual no es correcta.');
      if (!/^[a-z0-9._-]{3,30}$/.test(usuario)) throw new Fallo(400, 'El usuario debe tener de 3 a 30 letras sin tilde, números, puntos o guiones.');
      if (usuario.startsWith('mod-')) throw new Fallo(400, 'Elige un usuario tuyo, que no empiece por «mod-».');
      if (correos.some((x) => x !== yo.correo && cuentaDe(datos, x).usuario === usuario)) throw new Fallo(400, 'Ese usuario ya está cogido.');
      if (clave.length < 10 || clave.length > 100) throw new Fallo(400, 'La contraseña debe tener al menos 10 caracteres.');
      if (sinGuiones(clave) === sinGuiones(claveTemporal(yo.correo, anioCuba(ahora()), datos.version, c.r))) throw new Fallo(400, 'Elige una contraseña distinta de la que te llegó.');
      const sal = azar(16), n = c.n + 1;
      guardarCuenta(datos, yo.correo, { usuario, sal, hash: cifrar(clave, sal), r: c.r, n });
      await escribir('prese/v2/acceso.json', datos, etag);
      return { sesion: { correo: yo.correo, usuario, cambiar: false }, token: crearSesion(yo.correo, datos.version, n) };
    },

    // «No me ha llegado» u «olvidé la contraseña»: solo escribe a un correo autorizado.
    // La contraseña propia sigue valiendo hasta que se use la de recuperación.
    async reenviar(b) {
      listo();
      const quien = texto(b.usuario || b.correo, 100).toLowerCase();
      const { datos, etag } = await acceso();
      const correo = correoDe(datos, quien);
      if (correo) {
        const e = datos.enviados[correo];
        const anio = anioCuba(ahora());
        if (!e || e.anio !== anio || e.version !== datos.version || ahora() - e.t > 600000) {
          const c = cuentaDe(datos, correo);
          await mandarClave(datos, correo, c.propia ? c.r + 1 : null);
          if (c.propia) guardarCuenta(datos, correo, { usuario: c.usuario, sal: c.sal, hash: c.hash, r: c.r, n: c.n, recupera: ahora() + 86400000 });
          datos.enviados[correo] = { anio, version: datos.version, t: ahora() };
          await escribir('prese/v2/acceso.json', datos, etag);
        }
      }
      return { mensaje: 'Si está autorizado, los datos van de camino a tu correo (mira también en spam). Se pueden pedir una vez cada 10 minutos.' };
    },

    // Por si algo se filtra: anula todas las contraseñas, cierra sesiones y manda datos nuevos
    async cambiarClaves(token) {
      await moderador(token);
      const { datos, etag } = await acceso();
      datos.version++;
      await escribir('prese/v2/acceso.json', datos, etag);
      return repartir();
    },

    async crearAnio(token, b) {
      const u = await moderador(token);
      const n = Number(b.anio);
      if (!Number.isInteger(n) || n < 2027 || n > 2100) throw new Fallo(400, 'El año debe ser 2027 o posterior.');
      const { datos, etag } = await indice();
      if (datos.anios.includes(n)) throw new Fallo(400, 'Ese año ya existe.');
      const estado = { rev: 1, datos: vacio(), versiones: [], cambios: [] };
      anotar(estado, u.correo, 'creó el año');
      const previo = (await leer(rutaAnio(n), null)).datos;
      if (!previo) await escribir(rutaAnio(n), estado, null);
      datos.anios.push(n);
      await escribir('prese/v2/indice.json', datos, etag);
      return vista(previo || estado, n);
    },

    async datos(token, anio) {
      await moderador(token);
      const n = await anioExistente(anio);
      return vista((await leer(rutaAnio(n), null)).datos, n);
    },

    async guardar(token, b) {
      const u = await moderador(token);
      return editar(b.anio, b.rev, async (estado, n) => {
        const nuevo = sanear(b.datos);
        const partes = cambiadas(estado.datos, nuevo);
        if (!partes.length) return;
        await archivar(n, estado, u.correo);
        estado.datos = nuevo;
        anotar(estado, u.correo, 'guardó: ' + partes.join(', '));
      });
    },

    async restaurar(token, b) {
      const u = await moderador(token);
      return editar(b.anio, b.rev, async (estado, n) => {
        const v = estado.versiones.find((x) => x.id === b.version);
        const copia = v && (await almacen.leer(`prese/v2/versiones/${n}/${v.id}.json`));
        if (!copia) throw new Fallo(404, 'Esa versión ya no existe.');
        await archivar(n, estado, u.correo);
        estado.datos = JSON.parse(copia.datos.toString('utf8'));
        anotar(estado, u.correo, 'restauró la versión del ' + v.cuando.slice(0, 16).replace('T', ' '));
      });
    },

    // Los PDF suben en trozos: una conexión lenta solo repite el trozo que falle
    async subirParte(token, subida, i, bytes) {
      await moderador(token);
      if (!/^[a-f0-9]{32}$/.test(subida) || !(Number(i) >= 0 && Number(i) < 40) || !Number.isInteger(Number(i))) throw new Fallo(400, 'Subida no válida.');
      if (!bytes?.length || bytes.length > MAX_PARTE) throw new Fallo(413, 'Trozo no válido.');
      const k = `prese/partes/${subida}/${Number(i)}`;
      const previo = await almacen.leer(k);
      await almacen.escribir(k, bytes, { etag: previo?.etag ?? null, tipo: 'application/octet-stream' });
      return {};
    },
    async subirFin(token, b) {
      await moderador(token);
      const n = Number(b.partes);
      if (!/^[a-f0-9]{32}$/.test(b.subida) || !Number.isInteger(n) || n < 1 || n > 40) throw new Fallo(400, 'Subida no válida.');
      const trozos = [];
      for (let i = 0; i < n; i++) {
        const r = await almacen.leer(`prese/partes/${b.subida}/${i}`);
        if (!r) throw new Fallo(400, 'Falta un trozo del archivo. Vuelve a subirlo.');
        trozos.push(r.datos);
      }
      const bytes = Buffer.concat(trozos);
      for (let i = 0; i < n; i++) await almacen.borrar(`prese/partes/${b.subida}/${i}`).catch(() => {});
      if (bytes.length > MAX_PDF) throw new Fallo(413, 'El PDF no puede pasar de 25 MB.');
      if (bytes.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Fallo(400, 'El archivo no es un PDF.');
      const archivo = `prese/pdf/${azar(16)}.pdf`;
      await almacen.escribir(archivo, bytes, { etag: null, tipo: 'application/pdf' });
      return { archivo, bytes: bytes.length };
    },
  };
}

// ── Almacenes ──────────────────────────────────────────────────────
export function almacenMemoria() {
  const m = new Map();
  return {
    async leer(k) { return m.has(k) ? { ...m.get(k) } : null; },
    async escribir(k, datos, { etag }) {
      if ((m.get(k)?.etag ?? null) !== etag) throw new Conflicto();
      m.set(k, { datos: Buffer.from(datos), etag: azar() });
    },
    async borrar(k) { m.delete(k); },
    claves: () => [...m.keys()],
  };
}

// Solo para probar en tu ordenador (PRESE_DIR=carpeta npm run dev)
export function almacenCarpeta(fs, path, raiz) {
  const ruta = (k) => path.join(raiz, k);
  const marca = (b) => crypto.createHash('sha1').update(b).digest('hex');
  return {
    async leer(k) {
      try { const datos = await fs.readFile(ruta(k)); return { datos, etag: marca(datos) }; }
      catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    },
    async escribir(k, datos, { etag }) {
      const actual = await this.leer(k);
      if ((actual?.etag ?? null) !== etag) throw new Conflicto();
      await fs.mkdir(path.dirname(ruta(k)), { recursive: true });
      await fs.writeFile(ruta(k), datos);
    },
    async borrar(k) { await fs.rm(ruta(k), { force: true }); },
  };
}

// Almacén compatible con S3 (Backblaze B2, Cloudflare R2…) con un depósito PRIVADO.
// Solo para archivos: no hace control de versiones (etag).
export function almacenS3({ firmar, base }) {
  async function pedir(k, opciones) {
    const r = await firmar(`${base}/${k}`, opciones);
    const metodo = opciones?.method || 'GET';
    // 404 solo es normal al leer o borrar; al subir significa que el depósito no existe
    if (!r.ok && !(r.status === 404 && metodo !== 'PUT')) throw new Error('Almacén de archivos: error ' + r.status);
    return r;
  }
  return {
    async leer(k) {
      const r = await pedir(k);
      return r.status === 404 ? null : { datos: Buffer.from(await r.arrayBuffer()), etag: null };
    },
    async escribir(k, datos, { tipo }) { await pedir(k, { method: 'PUT', headers: { 'Content-Type': tipo }, body: datos }); },
    async borrar(k) { await pedir(k, { method: 'DELETE' }); },
  };
}

// Los PDF van al almacén grande; el resto (notas, avisos…) se queda en el principal.
// Los PDF subidos antes del cambio se siguen leyendo del principal.
export function almacenMixto(principal, archivos) {
  const de = (k) => (/^prese\/(pdf|partes)\//.test(k) ? archivos : principal);
  return {
    async leer(k, op) { return (await de(k).leer(k, op)) || (de(k) === archivos ? principal.leer(k, op) : null); },
    escribir: (k, datos, op) => de(k).escribir(k, datos, op),
    borrar: (k) => de(k).borrar(k),
  };
}

// Vercel Blob PRIVADO: nada se puede abrir con un enlace, todo pasa por la función
export function almacenBlob(blob) {
  return {
    async leer(k, { cache = false } = {}) {
      const r = await blob.get(k, { access: 'private', useCache: cache });
      if (!r || r.statusCode !== 200) return null;
      return { datos: Buffer.from(await new Response(r.stream).arrayBuffer()), etag: r.blob.etag };
    },
    async escribir(k, datos, { etag, tipo }) {
      try {
        await blob.put(k, datos, { access: 'private', contentType: tipo, addRandomSuffix: false, ...(etag ? { ifMatch: etag } : { allowOverwrite: false }) });
      } catch (e) {
        if (e instanceof blob.BlobPreconditionFailedError || /already exists/i.test(e.message)) throw new Conflicto();
        throw e;
      }
    },
    async borrar(k) { await blob.del(k); },
  };
}
