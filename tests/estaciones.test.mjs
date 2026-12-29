import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import handler, { normalizar } from '../api/estaciones.js';
import { estacionDeHoy, acontecimientos, sortear, elegirPista, diaLocal } from '../Assets/js/temporadas/astronomia.js';
import { programaDelDia } from '../Assets/js/temporadas/musica.js';

// Respuesta con la forma del USNO (horas en UT); las horas son de ejemplo
const usno = { data: [
  { phenom: 'Perihelion', year: 2027, month: 1, day: 3, time: '02:33' },
  { phenom: 'Equinox', year: 2027, month: 3, day: 20, time: '20:25' },
  { phenom: 'Solstice', year: 2027, month: 6, day: 21, time: '14:11' },
  { phenom: 'Aphelion', year: 2027, month: 7, day: 5, time: '05:05' },
  { phenom: 'Equinox', year: 2027, month: 9, day: 23, time: '06:02' },
  { phenom: 'Solstice', year: 2027, month: 12, day: 22, time: '02:42' }
] };
const eventos = normalizar(usno);
const cfg = JSON.parse(fs.readFileSync(new URL('../Data/temporadas/musica.json', import.meta.url)));
const memoria = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const enZona = (tz, f) => { const antes = process.env.TZ; process.env.TZ = tz; try { return f(); } finally { if (antes === undefined) delete process.env.TZ; else process.env.TZ = antes; } };

test('cuatro acontecimientos en UT; si falta uno, error', () => {
  assert.deepEqual(eventos.map(e => e.estacion), ['primavera', 'verano', 'otono', 'invierno']);
  assert.equal(eventos[0].instante, '2027-03-20T20:25:00.000Z');
  assert.throws(() => normalizar({ data: usno.data.slice(0, 3) }));
});

test('solo el día local del acontecimiento, en varias zonas', () => {
  const casos = {
    'America/Havana': ['2027-03-20', '2027-06-21', '2027-09-23', '2027-12-21'],
    'Europe/Madrid': ['2027-03-20', '2027-06-21', '2027-09-23', '2027-12-22'],
    'Asia/Tokyo': ['2027-03-21', '2027-06-21', '2027-09-23', '2027-12-22']
  };
  for (const [tz, dias] of Object.entries(casos)) enZona(tz, () => dias.forEach((d, i) => {
    const antes = new Date(d + 'T00:00:00'), despues = new Date(d + 'T23:59:00');
    for (const t of [antes, despues]) assert.equal(estacionDeHoy(eventos, t), eventos[i].estacion, `${tz} ${d}`);
    assert.equal(estacionDeHoy(eventos, new Date(antes - 60e3)), null);
    assert.equal(estacionDeHoy(eventos, new Date(+despues + 2 * 60e3)), null);
  }));
});

test('se pueden pedir más días desde la configuración', () => {
  assert.equal(estacionDeHoy(eventos, new Date('2027-03-22T12:00:00'), 3), 'primavera');
  assert.ok(Number.isInteger(cfg.dias) && cfg.dias >= 1, 'dias en musica.json: un entero desde 1');
});

test('caché: una consulta por año, y sin red sirve lo guardado', async () => {
  const almacen = memoria();
  let n = 0;
  const pedir = async () => { n++; return { ok: true, json: async () => ({ eventos }) }; };
  const ahora = new Date('2027-05-01T12:00:00Z');
  await acontecimientos(ahora, { pedir, almacen });
  const sinRed = await acontecimientos(ahora, { pedir: () => { throw new Error('sin red'); }, almacen });
  assert.equal(n, 1);
  assert.equal(sinRed.length, 4);
});

test('tras un fallo no insiste en seguida', async () => {
  const almacen = memoria();
  let n = 0;
  const pedir = async () => { n++; throw new Error('sin red'); };
  const ahora = new Date('2027-05-01T12:00:00Z');
  assert.deepEqual(await acontecimientos(ahora, { pedir, almacen, reloj: 1e12 }), []);
  await acontecimientos(ahora, { pedir, almacen, reloj: 1e12 + 1000 });
  assert.equal(n, 1);
});

test('Vivaldi es la que más suena', () => {
  let semilla = 1;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const lista = cfg.estaciones.otono, veces = {};
  let previa;
  for (let i = 0; i < 6000; i++) { previa = sortear(lista, previa, azar).id; veces[previa] = (veces[previa] || 0) + 1; }
  assert.equal(Object.keys(veces).length, lista.length);
  for (const [id, v] of Object.entries(veces)) if (id !== lista[0].id) assert.ok(veces[lista[0].id] > 2 * v, id);
});

test('la misma pista durante 3 horas; después puede cambiar', () => {
  const almacen = memoria(), lista = cfg.estaciones.verano;
  const t = new Date('2027-06-21T09:00:00');
  const primera = elegirPista(lista, t, 3, { almacen, azar: () => 0.99 });
  assert.equal(elegirPista(lista, new Date(+t + 2.9 * 3600e3), 3, { almacen, azar: () => 0 }), primera);
  assert.notEqual(elegirPista(lista, new Date(+t + 3.1 * 3600e3), 3, { almacen, azar: () => 0 }), primera);
  assert.equal(diaLocal(t), '2027-06-21');
});

test('programa del día: estación ese día, lo habitual antes y después; archivos presentes', async () => {
  const pedir = async u => ({ ok: true, json: async () => String(u).includes('musica.json') ? cfg : { eventos } });
  const programa = d => programaDelDia(new Date(d + 'T12:00:00'), { pedir, almacen: memoria(), azar: () => 0 });
  for (const e of eventos) {
    const d = diaLocal(new Date(e.instante));
    assert.deepEqual((await programa(d)).map(p => p.archivo), [1, 2, 3].map(i => `vivaldi-${e.estacion}-${i}`));
    // el día anterior y el siguiente al último que dura, según musica.json
    for (const delta of [-1, cfg.dias]) {
      const otro = new Date(d + 'T12:00:00'); otro.setDate(otro.getDate() + delta);
      assert.ok(!(await programa(diaLocal(otro))).some(p => p.archivo.startsWith('vivaldi')));
    }
  }
  for (const p of Object.values(cfg.estaciones).flat()) for (const a of p.archivos || []) {
    assert.ok(fs.statSync(new URL(`../Assets/audio/${a}.mp3`, import.meta.url)).size > 1000, a);
  }
});

test('la función rechaza años raros y no guarda errores', async () => {
  const pedir = async url => { const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, end(b) { this.body = JSON.parse(b); } }; await handler({ url }, res); return res; };
  assert.equal((await pedir('/api/estaciones?year=abc')).statusCode, 400);
  const original = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => usno });
  try { assert.equal((await pedir('/api/estaciones?year=2027')).body.eventos.length, 4); }
  finally { globalThis.fetch = async () => { throw new Error('caído'); }; }
  const mal = await pedir('/api/estaciones?year=2027');
  globalThis.fetch = original;
  assert.equal(mal.statusCode, 502);
  assert.equal(mal.h['Cache-Control'], 'no-store');
});
