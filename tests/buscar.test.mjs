import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { contextoEquipos, leer } from './helpers.mjs';

const { ctx } = contextoEquipos();
Object.assign(ctx, { T: (k) => k, document: { addEventListener() {}, baseURI: 'https://x.test/' }, sessionStorage: { setItem() {} }, fetch: async () => ({ json: async () => ({ years: {} }) }) });
vm.runInContext(leer('Assets/UI/buscar.js'), ctx);
const q = (s) => [...ctx.SitialBuscar.buscar(s)].map((i) => `${i.t}:${i.txt}`);   // [...] pasa el array al reino principal

test('sin texto, lista las secciones', () => assert.equal(q('').length, 9));
test('encuentra personas aunque falten tildes o mayúsculas', () => assert.ok(q('rey michel rodriguez').includes('persona:Rey Michel Rodríguez Navarro')));
test('olimpiada + año lleva a su equipo', () => assert.deepEqual(q('icho 2019'), ['equipo:IChO 2019']));
test('un año ofrece sus equipos y la página del año', () => { const r = q('2019'); assert.ok(r.includes('año:Equipos 2019') && r.includes('equipo:OIAQ 2019')); });
test('coincide por comienzo de palabra ("nacional" ≠ "internacional")', () => assert.ok(!q('nacional 2007').some((x) => x.startsWith('equipo:'))));
test('sin resultados devuelve lista vacía', () => assert.deepEqual(q('xyzzy'), []));
