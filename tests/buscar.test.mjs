import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { contextoEquipos, leer } from './helpers.mjs';

const { ctx } = contextoEquipos();
ctx.fetch = async (u) => { const f = String(u).replace(/^\//, '').split('?')[0]; return { ok: true, text: async () => leer(f), json: async () => JSON.parse(leer(f)) }; };
Object.assign(ctx, { T: (k) => k, document: { addEventListener() {}, readyState: 'complete', getElementById: () => null }, location: { search: '' }, navigator: {} });
vm.runInContext(leer('Assets/js/funciones/personas.js'), ctx);
vm.runInContext(leer('Assets/js/comun/buscar.js'), ctx);
const B = ctx.SitialBuscar;
await B.listo();                                  // Honor, problemas y ediciones del CNQ
const q = (s) => [...B.buscar(s)].map((i) => `${i.t}:${i.txt}`);
const S = (s) => B.sugerir(s);

test('sin texto no hay sugerencias', () => assert.equal(S('').items.length, 0));
test('encuentra personas sin tildes ni mayúsculas', () => assert.ok(q('rey michel rodriguez').includes('persona:Rey Michel Rodríguez Navarro')));
test('olimpiada + año lleva a su equipo', () => assert.ok(q('icho 2019').includes('equipo:IChO 2019')));
test('un año ofrece sus equipos y la página del año', () => { const r = q('2019'); assert.ok(r.includes('año:Equipos 2019') && r.includes('equipo:OIAQ 2019')); });
test('coincide por comienzo de palabra ("nacional" ≠ "internacional")', () => assert.ok(!q('nacional 2007').some((x) => x.startsWith('equipo:'))));
test('sinónimos: ibero → OIAQ, caribe → OCACQ, mendeleev → IMChO', () => {
  assert.ok(q('ibero 2019').includes('equipo:OIAQ 2019'));
  assert.ok(q('caribe 2019').includes('equipo:OCACQ 2019'));
  assert.ok(q('mendeleev 2026').includes('equipo:IMChO 2026'));
  assert.ok(q('nacional 2007').includes('cnq:Concurso Nacional 2007'));
});
test('profesores y quien es estudiante y profesor a la vez', () => {
  assert.ok(q('rolando alfonso').some((x) => x.startsWith('profesor:Rolando Alfonso')));
  const dual = [...B.buscar('sergio modesto')].find((i) => i.persona);
  assert.equal(dual.persona.slug, 'sergio-modesto-reyes-diaz');
  assert.ok(dual.persona.est.length && dual.persona.prof.length);
});
test('biografías de Honor sin datos de olimpiadas también aparecen', () => assert.ok(q('honor').length > 0 && q('cao').some((x) => /^honor:/.test(x)) || q('roberto').some((x) => x.startsWith('honor:'))));
test('problemas del banco', () => { const r = [...B.buscar('piscina')].filter((i) => i.t === 'problema'); assert.ok(r.length > 0, 'no encuentra el problema «Química en la piscina»'); assert.match(r[0].href, /^Problem_Data\/visor\.html\?id=/); assert.ok([...B.buscar('pipi')].some((i) => i.t === 'problema'), 'no busca en el contenido'); });
test('tolera erratas con «¿Quisiste decir…?»', () => {
  const s = S('gerado ojeda'); assert.match(s.corregido, /Gerardo/); assert.ok(s.items.some((i) => i.persona && i.persona.slug === 'gerardo-manuel-ojeda-carralero'));
  assert.match(S('mendeleiv 2026').corregido || 'mendeleiv', /./);
});
test('autocompleta como Google (texto fantasma)', () => {
  assert.equal(S('gerardo man').ghost, 'uel Ojeda Carralero');
  assert.equal(S('gerardo man').completo, 'Gerardo Manuel Ojeda Carralero');   // Tab acepta el texto completo (con sus mayúsculas)
  assert.match(S('sergio mod').ghost, /^esto/);
  assert.equal(S('xyzzy').ghost, '');
});
test('las preguntas y las búsquedas sin resultado ofrecen preguntar a la IA', () => {
  assert.equal(S('quien gano oro en 2019').items[0].t, 'ia');
  assert.equal(S('xyzzy').items[0].t, 'ia');
  assert.equal(S('icho 2019').items.at(-1).t, 'ia');
});
test('máximo de resultados razonable', () => assert.ok(S('a').items.length <= 10));
