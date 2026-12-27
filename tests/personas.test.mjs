import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { RAIZ, leer, contextoDatos, funcionDeIndex } from './helpers.mjs';

const ctx = contextoDatos();
ctx.fetch = async (u) => ({ ok: true, text: async () => leer(String(u).replace(/^\//, '')) });
vm.runInContext(leer('Assets/js/funciones/personas.js'), ctx);
const P = ctx.SitialPersonas;
const lista = () => [...P.todas()];

test('hay personas y sus slugs son únicos', () => {
  const slugs = lista().map((p) => p.slug);
  assert.ok(slugs.length > 100);
  assert.equal(new Set(slugs).size, slugs.length);
});

test('los slugs de personas coinciden con los del cuadrito del Sitial (el enlace funciona)', () => {
  const slugTarjeta = funcionDeIndex('_slugTarjeta', '\nfunction ');
  for (const p of lista().filter((x) => x.est.length)) assert.equal(p.slug, slugTarjeta(p.nombre), p.nombre);
});

test('quien es estudiante y profesor a la vez tiene página conjunta', () => {
  const d = [...P.dobles()];
  assert.ok(d.length >= 4);
  for (const p of d) assert.ok(p.est.length && p.prof.length);
  assert.ok(d.some((p) => p.slug === 'gerardo-manuel-ojeda-carralero'));
});

test('la biografía de Honor se enlaza por nombre (ignorando títulos como MSc.)', async () => {
  const honor = await P.cargarHonor('es');
  assert.ok(honor.length >= 17);
  assert.equal(P.honorDe(P.perfil('gerardo-manuel-ojeda-carralero'), honor).id, 'gerardo');
  assert.equal(P.honorDe(P.perfil('jose-rafael-rodriguez-rodriguez'), honor).id, 'jose-rafael');
  assert.equal(P.honorDe(P.perfil('sergio-modesto-reyes-diaz'), honor), null);
  assert.equal(P.clave('MSc. Rolando Alfonso Valdés'), 'rolando alfonso valdes');
  assert.equal(P.honorDe(P.perfil('rolando-alfonso-valdes'), honor).id, 'rolando');
});

test('la reseña automática existe en ES y EN para todas las personas', () => {
  for (const p of lista()) { assert.ok(P.textoAuto(p, 'es').length > 20, p.nombre); assert.ok(P.textoAuto(p, 'en').length > 20, p.nombre); }
});

test('el servidor (middleware/sitemap) y el sitio coinciden en quién tiene página conjunta', async () => {
  globalThis.fetch = async (u) => ({ ok: true, status: 200, text: async () => leer(String(u).replace(/^https?:\/\/[^/]+\//, '')), json: async () => JSON.parse(leer(String(u).replace(/^https?:\/\/[^/]+\//, ''))) });
  const srv = await import('../api/_lib/sitial-data.js');
  const del_servidor = (await srv.listaPersonasDobles('https://x.test')).sort();
  assert.deepEqual(del_servidor, [...P.dobles()].map((p) => p.slug).sort());
  const dp = await srv.datosPersona('https://x.test', 'sergio-modesto-reyes-diaz');
  assert.match(dp.descripcion, /estudiante en OIAQ 2018 y profesor en OHQ 2026/);
  assert.equal(await srv.datosPersona('https://x.test', 'no-existe'), null);
});

test('persona.html existe, carga los módulos y está en el sitemap y las rutas', () => {
  const html = leer('paginas/persona.html');
  assert.ok(html.includes('Assets/js/funciones/personas.js') && html.includes('eq-root'));
  assert.ok(leer('sitemap.xml').includes('/Persona/gerardo-manuel-ojeda-carralero'));
  assert.ok(leer('vercel.json').includes('/Persona/:slug'));
  assert.ok(leer('sw.js').includes("seg[0] === 'Persona'"));
});
