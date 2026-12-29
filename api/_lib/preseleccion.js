// ════════════════════════════════════════════════════════════════════
// Preselección Nacional: cuentas, borradores, publicación y archivos.
// TODOS los permisos se comprueban aquí; el navegador no decide nada.
// El almacén se inyecta (Vercel Blob, carpeta local o memoria en los tests).
// ════════════════════════════════════════════════════════════════════
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { tablaEtapa, cubaAUtc, claveNota } from '../../Assets/js/preseleccion/promedios.js';
import { ID_VALIDO } from '../../Assets/js/preseleccion/excel.js';

const scrypt = promisify(crypto.scrypt);
export const MAX_MODERADORES = 3;
export const MAX_PDF = 4 * 1024 * 1024;
export const HORAS_SESION = 12;
const MAX_VERSIONES = 30;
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

// ── Saneado de datos: solo entran los campos conocidos ──────────────
const texto = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
const fecha = (v) => (/^\d{4}-\d\d-\d\d$/.test(v) ? v : '');
const lista = (v, max, f) => {
  if (v !== undefined && !Array.isArray(v)) throw new Fallo(400, 'Formato de datos no válido.');
  if ((v || []).length > max) throw new Fallo(400, `Demasiadas filas (máximo ${max}).`);
  return (v || []).map((x) => f(x || {}));
};
const idDe = (x) => (ID_VALIDO.test(x.id) ? String(x.id) : azar(4));
function sinRepetidos(items, que) {
  const vistos = new Set();
  for (const i of items) {
    if (vistos.has(i.id)) throw new Fallo(400, `Hay ${que} con el id «${i.id}» repetido.`);
    vistos.add(i.id);
  }
  return items;
}

export function vacio() {
  return { avisos: [], etapas: [], documentos: [], profesores: [], participantes: [], evaluaciones: [], notas: {}, acuerdo: { texto: '', firmantes: '', fecha: '' } };
}

export function sanear(d, anterior, quien, ahora) {
  if (!d || typeof d !== 'object') throw new Fallo(400, 'Faltan los datos.');
  const antes = new Map((anterior.participantes || []).map((p) => [p.id, p]));
  const codigos = new Set((anterior.participantes || []).map((p) => p.codigo));
  const nuevoCodigo = () => {
    let c;
    do { c = 'P-' + String(crypto.randomInt(1000, 10000)); } while (codigos.has(c));
    codigos.add(c);
    return c;
  };
  const avisos = lista(d.avisos, 100, (a) => ({ id: idDe(a), fecha: fecha(a.fecha), texto_es: texto(a.texto_es, 2000), texto_en: texto(a.texto_en, 2000) }));
  const etapas = sinRepetidos(lista(d.etapas, 30, (e) => ({
    id: idDe(e), nombre_es: texto(e.nombre_es), nombre_en: texto(e.nombre_en), fecha: fecha(e.fecha),
    hora: /^\d\d:\d\d$/.test(e.hora) ? e.hora : '',
    estado: ['pendiente', 'en_curso', 'terminada'].includes(e.estado) ? e.estado : 'pendiente',
    resultados: e.resultados === true,
  })), 'etapas');
  const hayEtapa = (id) => (etapas.some((e) => e.id === id) ? id : '');
  const documentos = sinRepetidos(lista(d.documentos, 200, (x) => ({
    id: idDe(x), tipo: x.tipo === 'examen' ? 'examen' : 'material', titulo: texto(x.titulo), etapa: hayEtapa(x.etapa),
    publicar: isNaN(cubaAUtc(x.publicar)) ? '' : x.publicar,
    archivo: CLAVE_PDF.test(x.archivo) ? x.archivo : '',
    bytes: Number(x.bytes) > 0 ? Math.round(Number(x.bytes)) : 0,
  })), 'documentos');
  const profesores = lista(d.profesores, 60, (p) => ({
    id: idDe(p), nombre: texto(p.nombre), tema: texto(p.tema),
    foto: /^(https:\/\/|Assets\/)[^\s"'<>]+$/.test(p.foto) ? texto(p.foto, 400) : '',
  }));
  const participantes = sinRepetidos(lista(d.participantes, 300, (p) => {
    const id = idDe(p), previo = antes.get(id), nombre = texto(p.nombre);
    // El permiso es para un nombre concreto: si cambia el nombre, hay que volver a marcarlo
    const consentimiento = p.consentimiento === true && (!previo || previo.nombre === nombre);
    const mismo = consentimiento && previo?.consentimiento;
    return {
      id, nombre, provincia: texto(p.provincia, 60), grado: texto(p.grado, 30),
      consentimiento,
      consentimientoPor: consentimiento ? (mismo ? previo.consentimientoPor : quien) : '',
      consentimientoFecha: consentimiento ? (mismo ? previo.consentimientoFecha : new Date(ahora).toISOString().slice(0, 10)) : '',
      codigo: previo?.codigo || nuevoCodigo(),
    };
  }), 'participantes');
  const evaluaciones = sinRepetidos(lista(d.evaluaciones, 60, (e) => {
    const nota_maxima = Number(e.nota_maxima), peso = Number(e.peso);
    if (!(nota_maxima > 0) || !(peso > 0)) throw new Fallo(400, `La evaluación «${texto(e.nombre) || e.id}» necesita nota máxima y peso mayores que 0.`);
    if (!hayEtapa(e.etapa)) throw new Fallo(400, `La evaluación «${texto(e.nombre) || e.id}» no tiene etapa.`);
    return { id: idDe(e), etapa: e.etapa, nombre: texto(e.nombre), fecha: fecha(e.fecha), nota_maxima, peso };
  }), 'evaluaciones');
  const notas = {};
  const hayP = new Set(participantes.map((p) => p.id)), evs = new Map(evaluaciones.map((e) => [e.id, e]));
  for (const [k, n] of Object.entries(d.notas || {})) {
    const [p, e, sobra] = k.split('|');
    if (sobra !== undefined || !hayP.has(p) || !evs.has(e)) continue;   // nota de algo que se borró
    if (n === 'NP' || n === 'PEND') notas[claveNota(p, e)] = n;
    else if (typeof n === 'number' && n >= 0 && n <= evs.get(e).nota_maxima) notas[claveNota(p, e)] = n;
    else if (n !== '' && n !== null) throw new Fallo(400, `Nota fuera de rango: ${p} en ${e}.`);
  }
  const a = d.acuerdo || {};
  return { avisos, etapas, documentos, profesores, participantes, evaluaciones, notas, acuerdo: { texto: texto(a.texto, 6000), firmantes: texto(a.firmantes, 1000), fecha: fecha(a.fecha) } };
}

// ── Lo que puede ver cualquiera ────────────────────────────────────
// Sin permiso no sale ni el nombre, ni la provincia, ni el año escolar, ni el id interno.
export function disponible(doc, ahora) {
  if (!doc.archivo) return false;
  if (!doc.publicar) return doc.tipo !== 'examen';      // un examen sin hora no se abre
  return ahora >= cubaAUtc(doc.publicar);
}

export function vistaPublica(datos, borrador, ahora) {
  const permitidos = new Set((borrador || datos).participantes.filter((p) => p.consentimiento).map((p) => p.id + '\n' + p.nombre));
  const persona = new Map(datos.participantes.map((p) => [p.id,
    p.consentimiento && permitidos.has(p.id + '\n' + p.nombre)
      ? { codigo: p.codigo, nombre: p.nombre, provincia: p.provincia, grado: p.grado }
      : { codigo: p.codigo }]));
  const tablas = datos.etapas.map((et) => ({ et, filas: tablaEtapa(datos, et.id) }));
  return {
    avisos: datos.avisos,
    etapas: datos.etapas.map(({ resultados, ...e }) => e),
    documentos: datos.documentos.filter((d) => d.archivo).map((d) => ({
      id: d.id, tipo: d.tipo, titulo: d.titulo, etapa: d.etapa, publicar: d.publicar,
      abreUtc: d.publicar ? cubaAUtc(d.publicar) : null,
      disponible: disponible(d, ahora),
    })),
    profesores: datos.profesores,
    participantes: tablas.map(({ et, filas }) => ({ etapa: et.id, personas: filas.filter((f) => f.asistio).map((f) => persona.get(f.pid)).sort((a, b) => a.codigo.localeCompare(b.codigo)) })).filter((x) => x.personas.length),
    resultados: tablas.filter(({ et, filas }) => et.resultados && filas.length).map(({ et, filas }) => ({
      etapa: et.id,
      evaluaciones: datos.evaluaciones.filter((e) => e.etapa === et.id).map((e) => ({ id: e.id, nombre: e.nombre, nota_maxima: e.nota_maxima, peso: e.peso })),
      filas: filas.map((f) => ({ ...persona.get(f.pid), notas: f.notas, promedio: f.promedio, posicion: f.posicion, provisional: f.provisional })),
    })),
    acuerdo: datos.acuerdo.texto ? datos.acuerdo : null,
  };
}

const NOMBRES_SECCION = { avisos: 'avisos', etapas: 'calendario', documentos: 'documentos', profesores: 'profesores', participantes: 'participantes', evaluaciones: 'evaluaciones', notas: 'notas', acuerdo: 'acuerdo' };
const cambiadas = (a, b) => Object.keys(NOMBRES_SECCION).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => NOMBRES_SECCION[k]);

// ── Servicio ───────────────────────────────────────────────────────
export function crearServicio({ almacen, secreto, codigo, ahora = Date.now }) {
  const intentos = new Map();          // fallos de acceso recientes (por instancia)
  const memoria = new Map();           // lecturas públicas recientes, para gastar menos cuota

  const listo = () => { if (!almacen || !secreto || secreto.length < 16) throw new Fallo(503, 'La Preselección todavía no está configurada en el servidor.'); };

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

  const cuentas = () => leer('prese/cuentas.json', { usuarios: [] });
  const indice = () => leer('prese/indice.json', { anios: [] });
  const rutaAnio = (a) => `prese/anio/${a}.json`;

  const firma = (s) => crypto.createHmac('sha256', secreto).update(s).digest('base64url');
  function crearSesion(u) {
    const carga = Buffer.from(JSON.stringify({ u: u.id, sv: u.sv, exp: ahora() + HORAS_SESION * 3600000 })).toString('base64url');
    return carga + '.' + firma(carga);
  }
  // Devuelve el moderador de la sesión, comprobando que la cuenta siga existiendo
  async function moderador(token) {
    listo();
    const [carga, f] = String(token || '').split('.');
    if (!carga || !f || !igual(f, firma(carga))) throw new Fallo(401, 'Inicia sesión como moderador.');
    const s = JSON.parse(Buffer.from(carga, 'base64url').toString('utf8'));
    const u = (await cuentas()).datos.usuarios.find((x) => x.id === s.u);
    if (!u || u.sv !== s.sv || s.exp < ahora()) throw new Fallo(401, 'La sesión terminó. Vuelve a entrar.');
    return u;
  }
  const publicoDe = (u) => ({ id: u.id, usuario: u.usuario, nombre: u.nombre, titular: !!u.titular });

  function frenar(claves, max) {
    const t = ahora();
    for (const k of claves) {
      const v = (intentos.get(k) || []).filter((x) => t - x < 900000);
      intentos.set(k, v);
      if (v.length >= max) throw new Fallo(429, 'Demasiados intentos. Espera 15 minutos.');
    }
  }
  const anotarFallo = (claves) => claves.forEach((k) => intentos.get(k).push(ahora()));

  async function nuevaCuenta({ usuario, nombre, clave }) {
    usuario = texto(usuario, 30).toLowerCase();
    if (!/^[a-z0-9_.-]{3,30}$/.test(usuario)) throw new Fallo(400, 'El usuario debe tener de 3 a 30 letras, números, punto o guion, sin espacios.');
    validarClave(clave);
    const sal = azar(16);
    return { id: azar(8), usuario, nombre: texto(nombre, 80) || usuario, sal, hash: (await scrypt(clave, sal, 64)).toString('hex'), sv: 1, creado: new Date(ahora()).toISOString() };
  }
  function validarClave(c) {
    if (typeof c !== 'string' || c.length < 10 || c.length > 200) throw new Fallo(400, 'La contraseña debe tener al menos 10 caracteres.');
  }

  async function anioExistente(anio) {
    const n = Number(anio);
    if (!(await leerPublico('prese/indice.json', { anios: [] })).anios.includes(n)) {
      if (!(await indice()).datos.anios.includes(n)) throw new Fallo(404, 'Ese año no existe.');
      memoria.delete('prese/indice.json');
    }
    return n;
  }

  // Guarda una copia del borrador que se va a sustituir (para poder restaurarlo)
  async function archivar(anio, estado, quien) {
    const id = ahora().toString(36) + azar(3);
    await almacen.escribir(`prese/versiones/${anio}/${id}.json`, json(estado.borrador), { etag: null, tipo: 'application/json' });
    estado.versiones = [{ id, cuando: new Date(ahora()).toISOString(), quien }, ...(estado.versiones || [])];
    const sobran = estado.versiones.splice(MAX_VERSIONES);
    for (const v of sobran) await almacen.borrar(`prese/versiones/${anio}/${v.id}.json`).catch(() => {});
  }
  function anotar(estado, quien, accion) {
    estado.cambios = [{ cuando: new Date(ahora()).toISOString(), quien, accion }, ...(estado.cambios || [])].slice(0, 200);
  }
  async function editar(anio, rev, u, accion) {
    const n = await anioExistente(anio);
    const { datos: estado, etag } = await leer(rutaAnio(n), null);
    if (!estado) throw new Fallo(404, 'Ese año no existe.');
    if (Number(rev) !== estado.rev) throw new Conflicto();
    await accion(estado, n);
    estado.rev++;
    await escribir(rutaAnio(n), estado, etag);
    return vistaModerador(estado, n);
  }
  const vistaModerador = (e, anio) => ({
    anio, rev: e.rev, borrador: e.borrador, publicadoEn: e.publicadoEn || null,
    sinPublicar: !e.publicado || cambiadas(e.publicado, e.borrador).length > 0,
    cambios: e.cambios || [], versiones: e.versiones || [],
    vistaPrevia: vistaPublica(e.borrador, e.borrador, ahora()),
  });

  return {
    async publico(anio) {
      if (!almacen) return { configurado: false, anios: [], anio: null, datos: null };
      const todos = (await leerPublico('prese/indice.json', { anios: [] })).anios;
      let pedido = todos.includes(Number(anio)) ? Number(anio) : null;
      if (pedido === null && !anio) pedido = todos.length ? Math.max(...todos) : null;
      const e = pedido === null ? null : await leerPublico(rutaAnio(pedido), null);
      return {
        configurado: true, anios: [...todos].sort((a, b) => b - a), anio: pedido, ahora: ahora(),
        datos: e?.publicado ? vistaPublica(e.publicado, e.borrador, ahora()) : null,
      };
    },

    async archivo(anio, docId, token, borrador) {
      if (!almacen) throw new Fallo(404, 'No encontrado.');
      if (borrador) await moderador(token);
      const n = await anioExistente(anio);
      const e = borrador ? (await leer(rutaAnio(n), null)).datos : await leerPublico(rutaAnio(n), null);
      const doc = (borrador ? e?.borrador : e?.publicado)?.documentos.find((d) => d.id === docId);
      // Mismo mensaje si no existe o si todavía no toca: no se revela nada
      if (!doc || !doc.archivo || (!borrador && !disponible(doc, ahora()))) throw new Fallo(404, 'Este documento no está disponible.');
      const r = await almacen.leer(doc.archivo, { cache: true });
      if (!r) throw new Fallo(404, 'Falta el archivo.');
      return { datos: r.datos, titulo: doc.titulo || 'documento' };
    },

    async yo(token) {
      if (!almacen || !secreto) return { configurado: false, hayTitular: false, sesion: null };
      let sesion = null;
      try { sesion = publicoDe(await moderador(token)); } catch (e) { if (e.estado !== 401) throw e; }
      return { configurado: true, hayTitular: sesion ? true : (await cuentas()).datos.usuarios.some((u) => u.titular), sesion };
    },

    // Con el código de PRESE_CODIGO: crea la cuenta titular o le cambia la contraseña si se perdió
    async titular(b, ip) {
      listo();
      frenar(['codigo:' + ip], 5);
      if (!codigo || codigo.length < 8 || !igual(b.codigo, codigo)) { anotarFallo(['codigo:' + ip]); throw new Fallo(403, 'Código de instalación incorrecto.'); }
      const { datos, etag } = await cuentas();
      const u = await nuevaCuenta(b);
      const viejo = datos.usuarios.find((x) => x.titular);
      const otros = datos.usuarios.filter((x) => !x.titular);
      if (otros.some((x) => x.usuario === u.usuario)) throw new Fallo(400, 'Ese usuario ya existe.');
      u.titular = true;
      if (viejo) { u.id = viejo.id; u.sv = viejo.sv + 1; }
      datos.usuarios = [u, ...otros];
      await escribir('prese/cuentas.json', datos, etag);
      return { sesion: publicoDe(u), token: crearSesion(u) };
    },

    async entrar(b, ip) {
      listo();
      const usuario = texto(b.usuario, 30).toLowerCase();
      const claves = ['ip:' + ip, 'u:' + usuario];
      frenar([claves[0]], 8);
      frenar([claves[1]], 20);
      const u = (await cuentas()).datos.usuarios.find((x) => x.usuario === usuario);
      const hash = (await scrypt(String(b.clave || '').slice(0, 200), u?.sal || 'x', 64)).toString('hex');
      if (!u || !igual(hash, u.hash)) { anotarFallo(claves); throw new Fallo(401, 'Usuario o contraseña incorrectos.'); }
      return { sesion: publicoDe(u), token: crearSesion(u) };
    },

    async cambiarClave(token, b) {
      const yo = await moderador(token);
      validarClave(b.nueva);
      const { datos, etag } = await cuentas();
      const u = datos.usuarios.find((x) => x.id === yo.id);
      if (!igual((await scrypt(String(b.actual || '').slice(0, 200), u.sal, 64)).toString('hex'), u.hash)) throw new Fallo(403, 'La contraseña actual no es esa.');
      u.sal = azar(16);
      u.hash = (await scrypt(b.nueva, u.sal, 64)).toString('hex');
      u.sv++;                                     // cierra las demás sesiones
      await escribir('prese/cuentas.json', datos, etag);
      return { token: crearSesion(u) };
    },

    async moderadores(token) {
      await moderador(token);
      return { moderadores: (await cuentas()).datos.usuarios.map(publicoDe), max: MAX_MODERADORES };
    },

    async gestionar(token, b) {
      const yo = await moderador(token);
      if (!yo.titular) throw new Fallo(403, 'Solo la cuenta titular puede añadir o quitar moderadores.');
      const { datos, etag } = await cuentas();
      if (b.op === 'crear') {
        if (datos.usuarios.length >= MAX_MODERADORES) throw new Fallo(400, `Ya hay ${MAX_MODERADORES} moderadores. Quita uno antes.`);
        const u = await nuevaCuenta(b);
        if (datos.usuarios.some((x) => x.usuario === u.usuario)) throw new Fallo(400, 'Ese usuario ya existe.');
        datos.usuarios.push(u);
      } else if (b.op === 'quitar') {
        const u = datos.usuarios.find((x) => x.id === b.id);
        if (!u || u.titular) throw new Fallo(400, 'No se puede quitar esa cuenta.');
        datos.usuarios = datos.usuarios.filter((x) => x !== u);
      } else throw new Fallo(400, 'Operación desconocida.');
      await escribir('prese/cuentas.json', datos, etag);
      return { moderadores: datos.usuarios.map(publicoDe), max: MAX_MODERADORES };
    },

    async crearAnio(token, b) {
      const u = await moderador(token);
      const n = Number(b.anio);
      if (!Number.isInteger(n) || n < 2027 || n > 2100) throw new Fallo(400, 'El año debe ser 2027 o posterior.');
      const { datos, etag } = await indice();
      if (datos.anios.includes(n)) throw new Fallo(400, 'Ese año ya existe.');
      const estado = { rev: 1, borrador: vacio(), publicado: null, versiones: [], cambios: [] };
      anotar(estado, u.nombre, 'creó el año');
      const previo = await leer(rutaAnio(n), null);
      if (!previo.datos) await escribir(rutaAnio(n), estado, null);
      datos.anios.push(n);
      await escribir('prese/indice.json', datos, etag);
      return vistaModerador(previo.datos || estado, n);
    },

    async borrador(token, anio) {
      await moderador(token);
      const n = await anioExistente(anio);
      return vistaModerador((await leer(rutaAnio(n), null)).datos, n);
    },

    async guardar(token, b) {
      const u = await moderador(token);
      return editar(b.anio, b.rev, u, async (estado, n) => {
        const nuevo = sanear(b.datos, estado.borrador, u.nombre, ahora());
        const partes = cambiadas(estado.borrador, nuevo);
        if (!partes.length) return;
        await archivar(n, estado, u.nombre);
        estado.borrador = nuevo;
        anotar(estado, u.nombre, 'guardó: ' + partes.join(', '));
      });
    },

    async publicar(token, b) {
      const u = await moderador(token);
      return editar(b.anio, b.rev, u, async (estado) => {
        const partes = estado.publicado ? cambiadas(estado.publicado, estado.borrador) : ['todo'];
        estado.publicado = estado.borrador;
        estado.publicadoEn = new Date(ahora()).toISOString();
        anotar(estado, u.nombre, 'publicó: ' + (partes.join(', ') || 'sin cambios'));
      });
    },

    async restaurar(token, b) {
      const u = await moderador(token);
      return editar(b.anio, b.rev, u, async (estado, n) => {
        const v = (estado.versiones || []).find((x) => x.id === b.version);
        const copia = v && (await almacen.leer(`prese/versiones/${n}/${v.id}.json`));
        if (!copia) throw new Fallo(404, 'Esa versión ya no existe.');
        const datos = JSON.parse(copia.datos.toString('utf8'));
        // Restaurar nunca devuelve un permiso de nombre que se había retirado
        const hoy = new Map(estado.borrador.participantes.map((p) => [p.id, p]));
        for (const p of datos.participantes) {
          if (hoy.has(p.id) && !hoy.get(p.id).consentimiento) Object.assign(p, { consentimiento: false, consentimientoPor: '', consentimientoFecha: '' });
        }
        await archivar(n, estado, u.nombre);
        estado.borrador = datos;
        anotar(estado, u.nombre, 'restauró la versión del ' + v.cuando.slice(0, 16).replace('T', ' '));
      });
    },

    async subir(token, bytes) {
      await moderador(token);
      if (!bytes?.length) throw new Fallo(400, 'El archivo está vacío.');
      if (bytes.length > MAX_PDF) throw new Fallo(413, 'El PDF no puede pasar de 4 MB.');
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
