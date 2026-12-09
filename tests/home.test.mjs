import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, leer } from './helpers.mjs';

test('Data/home_docs.json describe el PDF y la portada actuales', () => {
  const d = JSON.parse(leer('Data/home_docs.json'));
  assert.ok(existsSync(join(RAIZ, d.pdf)), 'falta ' + d.pdf);
  assert.equal(d.bytes, statSync(join(RAIZ, d.pdf)).size, 'el PDF cambió: ejecuta npm run home');
  if (d.poster) assert.ok(existsSync(join(RAIZ, d.poster)), 'falta ' + d.poster);
  assert.match(d.edicion || '', /^\d{4}-\d{4}$/);
  assert.ok(d.pages > 0);
});

test('el sitemap estático incluye cada año de equipos y la sección Equipos', async () => {
  const { contextoEquipos } = await import('./helpers.mjs');
  const { E } = contextoEquipos();
  const sm = leer('sitemap.xml');
  assert.ok(sm.includes('/Olimpiada_Cubana/Equipos'));
  for (const a of E.años()) assert.ok(sm.includes(`/Equipo/${a}<`), 'falta /Equipo/' + a + ' (npm run sitemap)');
});
