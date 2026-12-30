import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RAIZ, leer } from './helpers.mjs';
import { notaFila, rankingSelectiva, rankingGeneral } from '../Assets/js/preseleccion/promedios.js';
import { validarHoja, leerLibro, crearPlantilla } from '../Assets/js/preseleccion/excel.js';
import { crearServicio, almacenMemoria, sanear, vacio, listaCorreos, almacenS3, almacenMixto } from '../api/_lib/preseleccion.js';
import { servidorDe } from '../api/_lib/preseleccion-entorno.js';

const Q = [{ max: 20 }, { max: 30 }];
const P = ['a', 'b', 'c', 'd'].map((id) => ({ id, nombre: id.toUpperCase(), provincia: '' }));

test('nota por preguntas: en blanco cuenta 0 y la fila vacía es no presentado', () => {
  assert.deepEqual(notaFila(Q, [10, 30]), { total: 40, max: 50, porciento: 80 });
  assert.equal(notaFila(Q, [10, null]).porciento, 20);
  assert.equal(notaFila(Q, [null, null]), null);
  assert.equal(notaFila(Q, undefined), null);
});

test('ranking con empates y resultado general al llegar al mínimo', () => {
  const s1 = { preguntas: [{ max: 10 }], puntos: { a: [9], b: [8], c: [8], d: [5] } };
  const s2 = { preguntas: [{ max: 10 }], puntos: { a: [7], b: [10] } };
  assert.deepEqual(rankingSelectiva(s1, P).map((f) => f.posicion), [1, 2, 2, 4]);
  assert.deepEqual(rankingGeneral([s1], P, 2), []);
  const g = rankingGeneral([s1, s2], P, 2);
  assert.deepEqual(g.map((f) => [f.nombre, f.porciento]), [['B', 90], ['A', 80], ['C', 40], ['D', 25]]);
});

const HOJA = () => [['Nombre', 'Provincia', 'P1', 'P2'], ['Máximo', '', 20, 30], ['Ana', 'Matanzas', 15, '7,5'], ['Luis', '', '', '']];

test('Excel: se importa bien y cada error señala su fila', () => {
  const r = validarHoja(HOJA());
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.filas[0].puntos, [15, 7.5]);
  const mala = [...HOJA(), ['ana', '', 1, 1], ['', '', 3, 3], ['Eva', '', 21, 'x']];
  const m = validarHoja(mala);
  assert.equal(m.filas, undefined);
  const todo = m.errores.map((e) => e.fila + ':' + e.msg).join('\n');
  for (const x of [/5:.*repetido/, /6:.*sin nombre/, /7:.*«21».*P1/, /7:.*«x».*P2/]) assert.match(todo, x);
  assert.match(validarHoja([['Nombre', 'P1'], ['Ana', 3]]).errores[0].msg, /Máximo/);
});

test('Excel: la plantilla se escribe y se vuelve a leer igual (librería del repo)', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'x-'));
  copyFileSync(join(RAIZ, 'Assets/vendor/xlsx.mini.min.js'), join(carpeta, 'x.cjs'));
  const XLSX = createRequire(import.meta.url)(join(carpeta, 'x.cjs'));
  const d = validarHoja(HOJA());
  const r = leerLibro(XLSX, crearPlantilla(XLSX, d.preguntas, d.filas));
  assert.deepEqual(r, d);
  rmSync(carpeta, { recursive: true, force: true });
});

// ── Contraseñas, permisos y publicación ──────────────────────────
const PDF = Buffer.from('%PDF-1.4 ejemplo');
const CORREOS = ['uno@ejemplo.com', 'dos@ejemplo.com'];
const CLAVE = 'mi-clave-larga-1';
async function montar() {
  const reloj = { t: Date.UTC(2027, 1, 1) }, buzon = [];
  const s = crearServicio({ almacen: almacenMemoria(), secreto: 's'.repeat(32), correos: CORREOS, ahora: () => reloj.t,
    enviar: async (para, asunto, texto) => buzon.push({ para, asunto, texto }) });
  await s.repartir();
  const ultimo = (c) => buzon.findLast((m) => m.para === c).texto;
  const claveDe = (c) => /^ {4}(\S+)$/m.exec(ultimo(c))[1];
  const usuarioDe = (c) => /Usuario: (\S+)/.exec(ultimo(c))[1];
  const entrar = (usuario, clave, ip = 'ip') => s.entrar({ usuario, clave }, ip);
  const primera = await entrar(usuarioDe(CORREOS[0]), claveDe(CORREOS[0]));
  const { token } = await s.cambiarCuenta(primera.token, { usuario: 'cesar', clave: CLAVE });
  const v = await s.crearAnio(token, { anio: 2027 });
  return { s, token, reloj, buzon, claveDe, usuarioDe, entrar, v };
}
const estado = (codigo) => (e) => e.estado === codigo;

test('cada correo recibe usuario y contraseña aleatorios y tiene que cambiarlos al entrar', async () => {
  const { s, buzon, claveDe, usuarioDe, entrar } = await montar();
  assert.equal(buzon.length, 2);
  assert.notEqual(claveDe(CORREOS[1]), claveDe(CORREOS[0]));
  assert.match(usuarioDe(CORREOS[1]), /^mod-[a-z0-9]{6}$/);
  assert.match(buzon[0].texto, /SITIAL DE TALENTOS CUBANOS[\s\S]*\/Preseleccion\?moderador/);
  await s.repartir();
  await s.reenviar({ usuario: CORREOS[1] });          // hace menos de 10 minutos: no se repite
  await s.reenviar({ usuario: 'intruso@ejemplo.com' });
  assert.equal(buzon.length, 2);

  const r = await entrar(CORREOS[1], claveDe(CORREOS[1]));
  assert.equal(r.sesion.cambiar, true);
  for (const f of [() => s.datos(r.token, 2027), () => s.crearAnio(r.token, { anio: 2028 }), () => s.cambiarClaves(r.token)]) await assert.rejects(f, estado(403));
  for (const mal of [{ usuario: 'cesar', clave: CLAVE }, { usuario: usuarioDe(CORREOS[1]), clave: CLAVE }, { usuario: 'gmo', clave: 'corta' }, { usuario: 'gmo', clave: claveDe(CORREOS[1]) }]) {
    await assert.rejects(s.cambiarCuenta(r.token, mal), estado(400));
  }
  const n = await s.cambiarCuenta(r.token, { usuario: 'Gmo', clave: CLAVE });
  assert.deepEqual(n.sesion, { correo: CORREOS[1], usuario: 'gmo', cambiar: false });
  await s.datos(n.token, 2027);
  await assert.rejects(s.datos(r.token, 2027), estado(401));             // la sesión provisional ya no vale
  await assert.rejects(entrar(CORREOS[1], claveDe(CORREOS[1])), estado(401));
  await entrar('gmo', CLAVE);
  await assert.rejects(s.cambiarCuenta(n.token, { usuario: 'gmo', clave: 'otra-clave-larga', actual: 'no' }), estado(400));
});

test('recuperar el acceso no anula la contraseña hasta que se usa la nueva', async () => {
  const { s, token, reloj, buzon, claveDe, entrar } = await montar();
  reloj.t += 700000;
  await s.reenviar({ usuario: 'cesar' });
  assert.equal(buzon.length, 3);
  await entrar('cesar', CLAVE);
  await s.datos(token, 2027);
  const r = await entrar('cesar', claveDe(CORREOS[0]));
  assert.equal(r.sesion.cambiar, true);
  await assert.rejects(s.datos(token, 2027), estado(401));
  await assert.rejects(entrar('cesar', CLAVE), estado(401));
});

test('año nuevo: llegan datos nuevos, se conserva el usuario y hay que elegir contraseña', async () => {
  const { s, token, reloj, buzon, claveDe, usuarioDe, entrar } = await montar();
  reloj.t = Date.UTC(2028, 0, 2);
  await assert.rejects(s.datos(token, 2027), estado(401));
  await assert.rejects(entrar('cesar', CLAVE), estado(401));
  await s.repartir();
  assert.equal(buzon.length, 4);
  assert.match(buzon.at(-1).asunto, /2028/);
  assert.equal(usuarioDe(CORREOS[0]), 'cesar');
  assert.equal((await entrar('cesar', claveDe(CORREOS[0]))).sesion.cambiar, true);
});

test('anular las contraseñas cierra las sesiones', async () => {
  const { s, token, claveDe, entrar } = await montar();
  await s.cambiarClaves(token);
  await assert.rejects(s.datos(token, 2027), estado(401));
  await assert.rejects(entrar('cesar', CLAVE), estado(401));
  await entrar('cesar', claveDe(CORREOS[0]));
});

test('un visitante no puede escribir ni ver lo oculto, y los intentos se frenan', async () => {
  const { s, v } = await montar();
  for (const token of ['', 'abc.def', Buffer.from('{"c":"uno@ejemplo.com","a":2027,"v":1,"exp":9e15}').toString('base64url') + '.firma']) {
    for (const f of [() => s.guardar(token, { anio: 2027, rev: v.rev, datos: vacio() }), () => s.datos(token, 2027), () => s.crearAnio(token, { anio: 2028 }),
      () => s.restaurar(token, {}), () => s.cambiarClaves(token), () => s.cambiarCuenta(token, {}), () => s.subirParte(token, 'a'.repeat(32), 0, PDF), () => s.subirFin(token, {})]) {
      await assert.rejects(f, estado(401));
    }
  }
  for (let i = 0; i < 8; i++) await assert.rejects(s.entrar({ correo: CORREOS[0], clave: 'mala' }, 'atacante'), estado(401));
  await assert.rejects(s.entrar({ correo: CORREOS[0], clave: 'mala' }, 'atacante'), estado(429));
});

const datosDePrueba = (archivo, visible) => ({
  ...vacio(), minimo: 1,
  participantes: [{ id: 'p1', nombre: 'Ana Pérez', provincia: 'Matanzas' }],
  selectivas: [{ id: 's1', nombre: 'Selectiva 1', visible, preguntas: [{ max: 10 }], puntos: { p1: [9] } }],
  materiales: [{ id: 'm1', tipo: 'selectiva', titulo: 'Examen', visible, archivo, bytes: 5 }],
});

test('lo guardado sin publicar solo lo ve el moderador; al publicar lo ve cualquiera', async () => {
  const { s, token, reloj, v } = await montar();
  const subida = 'b'.repeat(32);
  await s.subirParte(token, subida, 0, PDF.subarray(0, 6));
  await s.subirParte(token, subida, 1, PDF.subarray(6));
  const { archivo } = await s.subirFin(token, { subida, partes: 2 });

  let g = await s.guardar(token, { anio: 2027, rev: v.rev, datos: datosDePrueba(archivo, false) });
  assert.ok(!JSON.stringify(await s.publico(2027)).includes('Ana'));
  await assert.rejects(s.archivo(2027, 'm1'), estado(404));
  assert.deepEqual((await s.archivo(2027, 'm1', token)).datos, PDF);

  g = await s.guardar(token, { anio: 2027, rev: g.rev, datos: datosDePrueba(archivo, true) });
  reloj.t += 20000;
  const pub = (await s.publico(2027)).datos;
  assert.equal(pub.selectivas[0].filas[0].porciento, 90);
  assert.equal(pub.general[0].nombre, 'Ana Pérez');
  assert.ok(!JSON.stringify(pub).includes('prese/pdf'));
  assert.deepEqual((await s.archivo(2027, 'm1')).datos, PDF);
  await assert.rejects(s.guardar(token, { anio: 2027, rev: v.rev, datos: vacio() }), estado(409));
  g = await s.restaurar(token, { anio: 2027, rev: g.rev, version: g.versiones[0].id });
  assert.equal(g.datos.selectivas[0].visible, false);
});

test('el servidor rechaza notas fuera de rango, nombres repetidos y archivos que no son PDF', async () => {
  const { s, token } = await montar();
  const mala = datosDePrueba('', false);
  mala.selectivas[0].puntos.p1 = [11];
  assert.throws(() => sanear(mala), /fuera de rango/);
  const doble = datosDePrueba('', false);
  doble.participantes.push({ id: 'p2', nombre: 'ana pérez' });
  assert.throws(() => sanear(doble), /mismo nombre/);
  assert.equal(sanear({ materiales: [{ id: 'z', archivo: 'prese/v2/acceso.json' }] }).materiales[0].archivo, '');
  await s.subirParte(token, 'c'.repeat(32), 0, Buffer.from('<html>'));
  await assert.rejects(s.subirFin(token, { subida: 'c'.repeat(32), partes: 1 }), /no es un PDF/);
  assert.deepEqual(listaCorreos(' Uno@Ejemplo.com; dos@ejemplo.com,basura '), CORREOS);
});

test('con un almacén S3 los PDF van allí y lo demás no; lo antiguo se sigue leyendo', async () => {
  const s3 = new Map();
  const archivos = almacenS3({ base: 'https://ejemplo/deposito', firmar: async (url, o = {}) => {
    if (o.method === 'PUT') { s3.set(url, o.body); return new Response(''); }
    if (o.method === 'DELETE') { s3.delete(url); return new Response(null, { status: 204 }); }
    return s3.has(url) ? new Response(s3.get(url)) : new Response('', { status: 404 });
  } });
  const principal = almacenMemoria(), mixto = almacenMixto(principal, archivos);
  await mixto.escribir('prese/pdf/x.pdf', PDF, { etag: null, tipo: 'application/pdf' });
  await mixto.escribir('prese/v2/indice.json', Buffer.from('{}'), { etag: null });
  await principal.escribir('prese/pdf/viejo.pdf', PDF, { etag: null });
  assert.deepEqual(principal.claves().sort(), ['prese/pdf/viejo.pdf', 'prese/v2/indice.json']);
  assert.deepEqual([...s3.keys()], ['https://ejemplo/deposito/prese/pdf/x.pdf']);
  assert.deepEqual((await mixto.leer('prese/pdf/x.pdf')).datos, PDF);
  assert.deepEqual((await mixto.leer('prese/pdf/viejo.pdf')).datos, PDF);
});

test('S3: subir a un depósito que no existe da error', async () => {
  const a = almacenS3({ base: 'https://ejemplo/mal', firmar: async () => new Response('', { status: 404 }) });
  await assert.rejects(a.escribir('prese/pdf/x.pdf', PDF, { tipo: 'application/pdf' }), /404/);
  assert.equal(await a.leer('prese/pdf/x.pdf'), null);
});

test('el servidor de correo sale de la cuenta que envía', () => {
  assert.equal(servidorDe('tchoquimica@yahoo.com'), 'smtp.mail.yahoo.com');
  assert.equal(servidorDe('a@gmail.com'), 'smtp.gmail.com');
  assert.equal(servidorDe(''), null);
});

test('la sección está visible en el Inicio, el menú y el sitemap', () => {
  assert.match(leer('index.html'), /id="hm-prese">/);
  assert.match(leer('Assets/js/comun/menu.js'), /id: 'preseleccion'/);
  assert.ok(leer('sitemap.xml').includes('/Preseleccion<'));
  const v = JSON.parse(leer('vercel.json'));
  assert.ok(v.rewrites.some((r) => r.source === '/Preseleccion'));
  assert.ok(v.crons.some((c) => c.path === '/api/preseleccion-correo'));
});
