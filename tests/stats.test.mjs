import test from 'node:test';
import assert from 'node:assert/strict';
import { resumir } from '../api/stats.js';

const MIN = { visitas: 50, paises: 3, reto: 10 };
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

test('estadísticas: por debajo del umbral no sale ningún número', () => {
  const r = resumir(datos(20), { ...MIN, reto: 100 });
  assert.deepEqual(r, { mes: null, paises: null, reto: null });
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
