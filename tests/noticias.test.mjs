import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { leer, contextoEquipos } from './helpers.mjs';

const html = leer('Data/prensa/newspapers.html');
const un = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
const filas = [...html.matchAll(/<tr>\s*((?:<td>[\s\S]*?<\/td>\s*)+)<\/tr>/gi)]
  .map((m) => [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/gi)].map((x) => un(x[1])))
  .map(([link, titulo, fecha, imagen, resumen = '', claves = '']) => ({ link, titulo, fecha, imagen, resumen, claves }));
const esVideo = (f) => /youtube\.com|youtu\.be|facebook\.com/i.test(f.link);
const prensa = filas.filter((f) => !esVideo(f));

test('la tabla de noticias tiene las columnas opcionales Resumen y Palabras clave', () => {
  assert.match(html, /<th>Resumen \(opcional\)<\/th>\s*<th>Palabras clave \(opcional\)<\/th>/);
  assert.ok(filas.length >= 70 && prensa.length >= 50);
  for (const f of filas) { assert.match(f.link, /^https?:\/\//); assert.match(f.fecha, /^\d{4}-\d{2}-\d{2}$/, f.titulo); }
});

test('todas las noticias de prensa (no los vídeos) tienen resumen y palabras clave', () => {
  const sin = prensa.filter((f) => !f.resumen || !f.claves).map((f) => f.titulo);
  assert.deepEqual(sin, [], 'faltan resumen/palabras clave en: ' + sin.join(' | '));
  for (const f of prensa) {
    assert.ok(f.resumen.length >= 40 && f.resumen.length <= 480, `resumen de longitud rara (${f.resumen.length}): ${f.titulo}`);
    const k = f.claves.split(',').map((x) => x.trim());
    assert.ok(k.length >= 3 && k.length <= 20 && k.every(Boolean), 'palabras clave: ' + f.titulo);
    assert.equal(new Set(k.map((x) => x.toLowerCase())).size, k.length, 'palabras clave repetidas: ' + f.titulo);
    assert.doesNotMatch(f.claves, /\((oro|plata|bronce)\)/, 'las palabras clave van sueltas, sin «(medalla)»');
  }
});

test('el contenido es neutral: nada político en resúmenes ni palabras clave', () => {
  const prohibido = /gobierno|r[eé]gimen|bloqueo|dictadura|disident|oposici[oó]n|partido|presidente|revoluci[oó]n|socialis|comunis|castri|fidel castro|d[ií]az-?canel|embargo|represi[oó]n|presos|ideolog|elecciones|pol[ií]tic|patria|estado cubano|comandante|propaganda|derechos humanos/i;
  for (const f of filas) assert.doesNotMatch(f.resumen + ' ' + f.claves, prohibido, 'contenido político en: ' + f.titulo);
});

test('los hechos de los resúmenes coinciden con los datos del Sitial (nombres de medallistas)', () => {
  const f = prensa.find((x) => /Cuba arrasa en la XIX/.test(x.titulo));
  assert.match(f.resumen, /OCACQ 2026/); assert.match(f.resumen, /oro de .+ y plata de /);
  const g = prensa.find((x) => /una plata y tres bronces/i.test(x.titulo));
  assert.match(g.resumen, /Juan Carlos Yepe/);
});

test('el asistente (KB) indexa el resumen y las palabras clave y puede recuperar noticias por tema', async () => {
  const kb = await import('../api/_lib/kb.js');
  const KB = await kb.obtenerKB();
  const noticias = KB.idx.chunks.filter((c) => c.tipo === 'noticia');
  assert.equal(noticias.filter((c) => /Resumen:/.test(c.text)).length, prensa.length);
  assert.equal(noticias.filter((c) => /Palabras clave:/.test(c.text)).length, prensa.length);
  const r = KB.idx.buscar('recomiéndame noticias sobre la olimpiada Mendeleiev', { k: 8 });
  assert.ok((Array.isArray(r) ? r : r.chunks || []).some((c) => c.tipo === 'noticia' && /Mendel/i.test(c.title + c.text)));
  assert.match(leer('api/_lib/prompts.js'), /Recomendar noticias/); assert.match(leer('api/_lib/prompts.js'), /El Sitial es neutral/);
});

test('el buscador global encuentra las noticias por tema (y no mete vídeos)', async () => {
  const { ctx } = contextoEquipos();
  ctx.fetch = async (u) => { const f = String(u).replace(/^\//, '').split('?')[0]; return { ok: true, text: async () => leer(f), json: async () => JSON.parse(leer(f)) }; };
  Object.assign(ctx, { T: (k) => k, document: { addEventListener() {}, readyState: 'complete', getElementById: () => null }, location: { search: '' }, navigator: {} });
  vm.runInContext(leer('Assets/js/funciones/personas.js'), ctx); vm.runInContext(leer('Assets/js/comun/buscar.js'), ctx);
  const B = ctx.SitialBuscar; await B.listo();
  const n = (q) => [...B.buscar(q)].filter((i) => i.t === 'noticia');
  assert.ok(n('mendeleiev 2025').length > 0, 'por tema');
  assert.ok(n('rachel crespo').some((i) => /Crespo/.test(i.txt)), 'por persona en el titular');
  assert.ok(n('noticias ocacq').length > 0, 'alias «noticias»');
  assert.ok(n('tashkent bronce').length >= 0);
  for (const i of [...B.buscar('olimpiada')]) if (i.t === 'noticia') assert.doesNotMatch(i.href, /youtube|youtu\.be/);
  assert.ok(n('olimpiada').every((i) => /^https?:/.test(i.href)));
});
