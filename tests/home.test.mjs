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

test('Inicio: el Problema Preparatorio va encima de «En números» y antes de la cuenta atrás de la IChO', () => {
  const html = leer('index.html'), pos = (s) => html.indexOf(s);
  assert.ok(pos('class="hm-hero"') > 0);
  assert.ok(pos('id="prep-home"') > pos('class="hm-hero"'), 'el hero va primero');
  assert.ok(pos('id="prep-home"') < pos('class="en-numeros-outer"'), 'el PDF debe estar encima de «En números»');
  assert.ok(pos('class="en-numeros-outer"') < pos('IChO Countdown Banner'));
});

test('Inicio: todas las secciones tienen un acceso y el menú lleva el buscador', () => {
  const html = leer('index.html');
  for (const go of ['sec:eventos', 'sec:sitial', 'sec:cnq', 'sec:honor', 'cnq:ranking', 'cnq:concurso', 'cnq:estadisticas', 'cnq:equipos'])
    assert.ok(html.includes(`data-go="${go}"`), 'falta el acceso ' + go);
  for (const href of ['Banco_Problemas.html', 'noticias.html', 'media.html']) assert.ok(html.includes(`class="hm-tt" href="${href}"`), href);
  assert.ok(html.includes('id="mn-input"') && html.includes('id="mn-res"'), 'el buscador debe estar en el menú');
  assert.ok(!html.includes('id="menu-btn-buscar"'), 'ya no hay una fila «Buscar» en el menú');
});
