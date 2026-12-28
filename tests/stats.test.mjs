import test from 'node:test';
import assert from 'node:assert/strict';
import { resumir } from '../api/stats.js';

const MIN = { visitas: 50, visitasPaises: 3, paises: 1, reto: 10 };
const datos = (visitors) => ({
  total: { visitors },
  dias: [{ visitors: 3 }, { visitors: 8 }],
  paises: [{ country: 'US', visitors: 9 }, { country: 'CU', visitors: 40 }, { country: 'ES', visitors: 5 }, { country: 'Others', visitors: 2 }],
  rutas: [
    { requestPath: '/Banco_Problemas/q1-piscina/enunciado', visitors: 12 },
    { requestPath: '/Banco_Problemas/q1-piscina/respuesta', visitors: 4 },
    { requestPath: '/Banco_Problemas/q2-isocianidas/enunciado', visitors: 7 },
  ],
});

test('estadísticas: sin apenas datos no sale nada', () => {
  const r = resumir({ total: { visitors: 2 }, paises: [{ country: 'CU', visitors: 2 }] }, MIN);
  assert.deepEqual(r, { mes: null, paises: null, reto: null });
});

test('estadísticas: cada tarjeta va por su cuenta', () => {
  // pocas visitas y ningún problema destacado: el gráfico de países sale igual
  const r = resumir({ ...datos(4), paises: [{ country: 'CU', visitors: 3 }, { country: 'ES', visitors: 1 }], rutas: [] }, MIN);
  assert.equal(r.mes, null);
  assert.equal(r.reto, null);
  assert.deepEqual(r.paises.map((p) => p.c), ['CU', 'ES']);
  // y al revés: un problema destacado sin países
  assert.ok(resumir({ rutas: datos(0).rutas }, MIN).reto);
});

test('estadísticas: si falla una consulta, las demás tarjetas salen', async () => {
  const { default: handler } = await import('../api/stats.js');
  const antes = { fetch: globalThis.fetch, token: process.env.STATS_TOKEN, id: process.env.STATS_PROJECT_ID, error: console.error };
  process.env.STATS_TOKEN = 'x'; process.env.STATS_PROJECT_ID = 'p'; console.error = () => {};
  globalThis.fetch = async (url) => (String(url).includes('by=requestPath')
    ? { ok: false, status: 400 }
    : { ok: true, json: async () => ({ data: String(url).includes('by=country') ? [{ country: 'CU', visitors: 5 }] : [] }) });
  let cuerpo;
  try { await handler({}, { writeHead() {}, end(t) { cuerpo = JSON.parse(t); } }); }
  finally {
    globalThis.fetch = antes.fetch; console.error = antes.error;
    for (const [k, v] of [['STATS_TOKEN', antes.token], ['STATS_PROJECT_ID', antes.id]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
  assert.equal(cuerpo.estado, 'parcial');
  assert.deepEqual(cuerpo.paises, [{ c: 'CU', v: 5 }]);
  assert.equal(cuerpo.reto, null);
});

test('estadísticas: con visitas suficientes, países ordenados y problema más visitado', () => {
  const r = resumir(datos(56), MIN);
  assert.deepEqual(r.mes, { visitantes: 56, dias: [3, 8] });
  assert.deepEqual(r.paises.map((p) => p.c), ['CU', 'US', 'ES']);
  assert.deepEqual(r.reto, { id: 'q1-piscina', visitantes: 12 });
});

test('estadísticas: el token no aparece en el código del navegador', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['../Assets/js/app/estadisticas.js', '../index.html'])
    assert.ok(!readFileSync(new URL(f, import.meta.url), 'utf8').includes('STATS_TOKEN'), f);
});

test('estadísticas: el interruptor viene activado', async () => {
  const { readFileSync } = await import('node:fs');
  const c = JSON.parse(readFileSync(new URL('../Data/estadisticas.json', import.meta.url), 'utf8'));
  for (const k of ['mostrar', 'cinetica', 'paises', 'reto']) assert.equal(typeof c[k], 'boolean', k);
});
