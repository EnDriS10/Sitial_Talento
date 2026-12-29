import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RAIZ, leer } from './helpers.mjs';
import { promedio, tablaEtapa, cubaAUtc } from '../Assets/js/preseleccion/promedios.js';
import { validarFilas, leerLibro, crearPlantilla, HOJAS } from '../Assets/js/preseleccion/excel.js';
import { crearServicio, almacenMemoria, sanear, vacio } from '../api/_lib/preseleccion.js';

const EVS = [{ id: 't', nota_maxima: 100, peso: 3 }, { id: 'p', nota_maxima: 50, peso: 1 }];
const notas = (o) => (id) => o[id];

test('promedio ponderado: NP cuenta 0 y lo pendiente no cuenta', () => {
  assert.equal(promedio(EVS, notas({ t: 80, p: 50 })).promedio, 85);
  assert.equal(promedio(EVS, notas({ t: 80, p: 'NP' })).promedio, 60);
  assert.deepEqual(promedio(EVS, notas({ t: 80 })), { promedio: 80, pendientes: 1 });
  assert.deepEqual(promedio(EVS, notas({ t: 'PEND' })), { promedio: null, pendientes: 2 });
});

test('posiciones con empate: 1, 2, 2, 4', () => {
  const d = { evaluaciones: [{ id: 't', etapa: 'e', nota_maxima: 10, peso: 1 }], participantes: ['a', 'b', 'c', 'd'].map((id) => ({ id })), notas: { 'a|t': 9, 'b|t': 8, 'c|t': 8, 'd|t': 5 } };
  assert.deepEqual(tablaEtapa(d, 'e').map((f) => f.posicion), [1, 2, 2, 4]);
});

// Fechas de 2025: las reglas de Cuba cambiaron a finales de 2026 y no todas las versiones de Node las traen igual
test('hora de Cuba → hora real, en invierno y en verano', () => {
  assert.equal(cubaAUtc('2025-01-15T09:00'), Date.UTC(2025, 0, 15, 14));
  assert.equal(cubaAUtc('2025-04-05T09:00'), Date.UTC(2025, 3, 5, 13));
});

const ETAPAS = [{ id: 'e1', nombre_es: 'Primera etapa' }];
const BUENAS = () => ({
  Participantes: [HOJAS.Participantes, ['1', 'Ana', 'Matanzas', '12'], ['2', 'Luis', 'Holguín', '11']],
  Evaluaciones: [HOJAS.Evaluaciones, ['T1', 'primera etapa', 'Teórico', '2027-02-15', 100, 1]],
  Notas: [HOJAS.Notas, ['1', 'T1', 90], ['2', 'T1', 'np']],
});

test('Excel: un libro correcto se importa', () => {
  const r = validarFilas(BUENAS(), ETAPAS);
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.notas, { '1|T1': 90, '2|T1': 'NP' });
  assert.equal(r.evaluaciones[0].etapa, 'e1');
});

test('Excel: cada error señala su fila y no se importa nada', () => {
  const h = BUENAS();
  h.Participantes.push(['1', 'Eva', 'Habana', '12'], ['3', '', 'Habana', '12']);
  h.Notas.push(['9', 'T1', 50], ['1', 'X', 50], ['2', 'T1', 101], ['1', 'T1', '']);
  const r = validarFilas(h, ETAPAS);
  assert.equal(r.participantes, undefined);
  const todo = r.errores.map((e) => `${e.hoja}:${e.fila}:${e.msg}`).join('\n');
  for (const x of [/Participantes:4:.*repetido/, /Participantes:5:.*vacías/, /Notas:4:.*no existe/, /Notas:5:.*evaluación «X»/, /Notas:6:.*fuera de rango/, /Notas:7:.*vacía/]) assert.match(todo, x);
});

test('Excel: la plantilla se escribe y se vuelve a leer igual (librería del repo)', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'x-'));
  copyFileSync(join(RAIZ, 'Assets/vendor/xlsx.mini.min.js'), join(carpeta, 'x.cjs'));
  const XLSX = createRequire(import.meta.url)(join(carpeta, 'x.cjs'));
  const d = validarFilas(BUENAS(), ETAPAS);
  const r = leerLibro(XLSX, crearPlantilla(XLSX, { ...d, etapas: ETAPAS }), ETAPAS);
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.notas, d.notas);
  assert.deepEqual(r.participantes, d.participantes);
  rmSync(carpeta, { recursive: true, force: true });
});

// ── Permisos, privacidad y publicación ──────────────────────────
const PDF = Buffer.from('%PDF-1.4 ejemplo');
const ORIGEN = 'preseleccion-pruebas';
async function montar() {
  const reloj = { t: Date.UTC(2027, 1, 1) };
  const s = crearServicio({ almacen: almacenMemoria(), secreto: 's'.repeat(32), codigo: 'codigo-instalacion', ahora: () => reloj.t });
  const { token } = await s.titular({ codigo: 'codigo-instalacion', usuario: 'jefa', nombre: 'Jefa', clave: 'contraseña-larga' }, ORIGEN);
  const v = await s.crearAnio(token, { anio: 2027 });
  return { s, token, reloj, v };
}
const estado = (codigo) => (e) => e.estado === codigo;

function datosDePrueba(archivo) {
  return {
    ...vacio(),
    etapas: [{ id: 'e1', nombre_es: 'Primera', resultados: true }],
    documentos: [{ id: 'ex', tipo: 'examen', titulo: 'Examen', etapa: 'e1', publicar: '2027-02-15T09:00', archivo, bytes: PDF.length }],
    participantes: [
      { id: 'ci-secreto-1', nombre: 'Con Permiso', provincia: 'Matanzas', grado: '12', consentimiento: true },
      { id: 'ci-secreto-2', nombre: 'Sin Permiso', provincia: 'Holguín', grado: '11', consentimiento: false },
    ],
    evaluaciones: [{ id: 't', etapa: 'e1', nombre: 'Teórico', nota_maxima: 100, peso: 1 }],
    notas: { 'ci-secreto-1|t': 70, 'ci-secreto-2|t': 95 },
  };
}

test('un visitante no puede escribir, ni leer borradores, ni usar una sesión falsa', async () => {
  const { s, v } = await montar();
  for (const token of ['', 'abc.def', Buffer.from('{"u":"x","sv":1,"exp":9e15}').toString('base64url') + '.firma']) {
    for (const f of [() => s.guardar(token, { anio: 2027, rev: v.rev, datos: vacio() }), () => s.publicar(token, { anio: 2027, rev: v.rev }), () => s.borrador(token, 2027),
      () => s.crearAnio(token, { anio: 2028 }), () => s.subir(token, PDF), () => s.restaurar(token, {}), () => s.moderadores(token), () => s.gestionar(token, { op: 'crear' }), () => s.archivo(2027, 'ex', token, true)]) {
      await assert.rejects(f, estado(401));
    }
  }
  await assert.rejects(s.titular({ codigo: 'otro', usuario: 'intruso', clave: 'x'.repeat(12) }, 'intruso'), estado(403));
});

test('máximo 3 moderadores, solo la titular los gestiona y quitar uno le corta el acceso', async () => {
  const { s, token } = await montar();
  for (const usuario of ['dos', 'tres']) await s.gestionar(token, { op: 'crear', usuario, clave: 'contraseña-larga' });
  await assert.rejects(s.gestionar(token, { op: 'crear', usuario: 'cuatro', clave: 'contraseña-larga' }), /3 moderadores/);
  const dos = await s.entrar({ usuario: 'dos', clave: 'contraseña-larga' }, 'ip2');
  await assert.rejects(s.gestionar(dos.token, { op: 'crear', usuario: 'otro', clave: 'contraseña-larga' }), estado(403));
  await s.gestionar(token, { op: 'quitar', id: dos.sesion.id });
  await assert.rejects(s.borrador(dos.token, 2027), estado(401));
});

test('la sesión caduca y los intentos fallidos se frenan', async () => {
  const { s, token, reloj } = await montar();
  for (let i = 0; i < 8; i++) await assert.rejects(s.entrar({ usuario: 'jefa', clave: 'mala' }, 'atacante'), estado(401));
  await assert.rejects(s.entrar({ usuario: 'jefa', clave: 'contraseña-larga' }, 'atacante'), estado(429));
  reloj.t += 13 * 3600000;
  await assert.rejects(s.borrador(token, 2027), estado(401));
});

test('nada se ve hasta publicar; el examen no se abre antes de su hora; los nombres sin permiso no salen', async () => {
  const { s, token, reloj, v } = await montar();
  const { archivo } = await s.subir(token, PDF);
  const g = await s.guardar(token, { anio: 2027, rev: v.rev, datos: datosDePrueba(archivo) });
  assert.equal((await s.publico()).datos, null);
  await assert.rejects(s.archivo(2027, 'ex'), estado(404));
  await s.publicar(token, { anio: 2027, rev: g.rev });

  const publico = JSON.stringify(await s.publico(2027));
  for (const oculto of ['Sin Permiso', 'Holguín', 'ci-secreto', 'prese/pdf', 'consentimiento']) assert.ok(!publico.includes(oculto), 'se filtró ' + oculto);
  assert.ok(publico.includes('Con Permiso'));
  const filas = (await s.publico(2027)).datos.resultados[0].filas;
  assert.equal(filas[0].promedio, 95);
  assert.match(filas[0].codigo, /^P-\d{4}$/);

  reloj.t = cubaAUtc('2027-02-15T09:00') - 1000;
  await assert.rejects(s.archivo(2027, 'ex'), estado(404));
  reloj.t += 1000;
  assert.deepEqual((await s.archivo(2027, 'ex')).datos, PDF);
});

test('retirar un permiso oculta el nombre al instante y restaurar no lo devuelve', async () => {
  const { s, token, reloj, v } = await montar();
  let g = await s.guardar(token, { anio: 2027, rev: v.rev, datos: datosDePrueba('') });
  g = await s.publicar(token, { anio: 2027, rev: g.rev });
  const sin = structuredClone(g.borrador);
  sin.participantes[0].consentimiento = false;
  reloj.t += 20000;
  g = await s.guardar(token, { anio: 2027, rev: g.rev, datos: sin });
  assert.ok(!JSON.stringify(await s.publico(2027)).includes('Con Permiso'));
  g = await s.restaurar(token, { anio: 2027, rev: g.rev, version: g.versiones[0].id });
  assert.equal(g.borrador.participantes[0].consentimiento, false);
});

test('dos personas editando a la vez: la segunda no pisa a la primera', async () => {
  const { s, token, v } = await montar();
  await s.guardar(token, { anio: 2027, rev: v.rev, datos: datosDePrueba('') });
  await assert.rejects(s.guardar(token, { anio: 2027, rev: v.rev, datos: vacio() }), estado(409));
});

test('el servidor rechaza datos malos y archivos que no son PDF', async () => {
  const { s, token } = await montar();
  await assert.rejects(s.subir(token, Buffer.from('<html>')), /no es un PDF/);
  await assert.rejects(s.subir(token, Buffer.alloc(5 * 1024 * 1024, '%PDF-')), estado(413));
  const mala = datosDePrueba('');
  mala.notas['ci-secreto-1|t'] = 200;
  assert.throws(() => sanear(mala, vacio(), 'x', 0), /fuera de rango/);
  assert.equal(sanear({ documentos: [{ id: 'z', archivo: 'prese/cuentas.json' }] }, vacio(), 'x', 0).documentos[0].archivo, '');
});

test('la sección está oculta en el menú y en el Inicio, fuera del sitemap y con noindex', () => {
  assert.match(leer('Assets/js/comun/menu.js'), /var VER_PRESELECCION = false;/);
  assert.match(leer('index.html'), /id="hm-prese" hidden>/);
  assert.ok(!leer('sitemap.xml').includes('Preseleccion'));
  assert.match(leer('Pages/Preseleccion.html'), /name="robots" content="noindex"/);
  assert.ok(JSON.parse(leer('vercel.json')).rewrites.some((r) => r.source === '/Preseleccion'));
});
