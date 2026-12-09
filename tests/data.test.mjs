import test from 'node:test';
import assert from 'node:assert/strict';
import { contextoDatos, valor } from './helpers.mjs';

const ctx = contextoDatos();
const OL = valor(ctx, 'todasLasOlimpiadas'), PR = valor(ctx, 'todasLosProfesores'), OTRAS = valor(ctx, 'datosOtras');
const PROV = new Set(['AR', 'CA', 'CM', 'CF', 'GR', 'GU', 'LH', 'HO', 'LT', 'MT', 'MA', 'PR', 'SC', 'SS', 'VC', 'IJ']);
const MED = new Set(['oro', 'plata', 'bronce', 'mencion', 'participante']);
const todas = () => [...Object.entries(OL).flatMap(([k, v]) => v.map((r) => [k, r])), ...OTRAS.map((r) => ['otras', r])];

test('medallas y provincias válidas', () => {
  for (const [k, r] of todas()) {
    assert.ok(MED.has(r.medalla), `${k} ${r.año} ${r.nombre}: medalla "${r.medalla}"`);
    if (r.prov) assert.ok(PROV.has(r.prov), `${k} ${r.año} ${r.nombre}: provincia "${r.prov}"`);
  }
});

test('sin provincia solo en registros antiguos (≤ 1995) conocidos', () => {
  const sin = todas().filter(([, r]) => !r.prov);
  assert.ok(sin.length <= 12, `hay ${sin.length} registros sin provincia`);
  for (const [k, r] of sin) assert.ok(r.año <= 1995, `${k} ${r.año} ${r.nombre} sin provincia`);
});

test('nombres limpios y sin duplicados por olimpiada y año', () => {
  const vistos = new Set();
  for (const [k, r] of todas()) {
    assert.equal(r.nombre, r.nombre.trim(), `espacios en "${r.nombre}"`);
    assert.doesNotMatch(r.nombre, /\s{2,}/, `espacios dobles en "${r.nombre}"`);
    const clave = [k, r.Olimp || '', r.año, r.nombre.toLowerCase()].join('|');
    assert.ok(!vistos.has(clave), 'duplicado: ' + clave);
    vistos.add(clave);
  }
});

test('un mismo año y olimpiada tiene una sola edición', () => {
  const mapa = {};
  for (const [k, r] of todas()) (mapa[(r.Olimp || k) + '|' + r.año] ||= new Set()).add(r.ed);
  for (const [clave, s] of Object.entries(mapa)) assert.equal(s.size, 1, `${clave}: ediciones ${[...s]}`);
});

test('el número de edición crece con el año en cada olimpiada', () => {
  for (const k of ['icho', 'oiaq', 'ocacq', 'imcho']) {
    const pares = [...new Map(OL[k].map((r) => [r.año, r.ed])).entries()].sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < pares.length; i++) assert.ok(pares[i][1] > pares[i - 1][1], `${k}: ${pares[i - 1]} → ${pares[i]}`);
  }
});

test('todo profesor pertenece a un equipo de ese año', () => {
  for (const k of ['icho', 'oiaq', 'ocacq', 'imcho']) for (const p of PR[k] || [])
    assert.ok(OL[k].some((r) => r.año === p.año), `${k} ${p.año}: profesor ${p.nombre} sin estudiantes`);
});
