import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import middleware from '../middleware.js';
import sitemap from '../api/sitemap.js';
import { seoDeRuta } from '../api/_lib/seo-rutas.js';

const ORIGEN = 'https://sitialtalento.vercel.app';
const leer = (r) => readFileSync(new URL('..' + r, import.meta.url), 'utf8');
const conArchivos = async (f) => {
  const real = globalThis.fetch;
  globalThis.fetch = async (u) => { try { return new Response(leer(decodeURIComponent(new URL(u).pathname))); } catch (e) { return new Response('', { status: 404 }); } };
  try { return await f(); } finally { globalThis.fetch = real; }
};
const pedir = (ruta) => conArchivos(async () => (await middleware(new Request(ORIGEN + ruta)))?.text());

test('cada subsección llega con su título y su dirección canónica', async () => {
  const html = await pedir('/Olimpiada_Cubana/Ranking/2027');
  assert.match(html, /<title>Resultados del Concurso Nacional de Química 2027 — Cuba \| Sitial de Talentos<\/title>/);
  assert.ok(html.includes(`<link rel="canonical" href="${ORIGEN}/Olimpiada_Cubana/Ranking/2027">`));
  assert.equal(seoDeRuta('/Historial_Eventos/constructor'), null);
  assert.equal(seoDeRuta('/Olimpiada_Cubana'), null);
});

test('los problemas del Banco se pueden indexar; el visor suelto, no', async () => {
  const html = await pedir('/Banco_Problemas/q17-azufre-atmosfera-2024/respuesta');
  assert.ok(!/name="robots" content="noindex"/.test(html));
  assert.ok(html.includes(`rel="canonical" href="${ORIGEN}/Banco_Problemas/q17-azufre-atmosfera-2024"`));
  assert.match(leer('/Problem_Data/visor.html'), /content="noindex"/);
});

test('el mapa del sitio incluye los resultados de cada año', async () => {
  const xml = await conArchivos(async () => (await sitemap(new Request(ORIGEN + '/sitemap.xml'))).text());
  assert.ok(xml.includes(`${ORIGEN}/Olimpiada_Cubana/Ranking/2027`));
  assert.ok(xml.includes(`${ORIGEN}/Banco_Problemas/q17-azufre-atmosfera-2024`));
  assert.match(leer('/.vercelignore'), /^\/sitemap\.xml$/m);
});
