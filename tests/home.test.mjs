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

test('Inicio: sin los títulos genéricos de grupo; el separador es temático y la tarjeta de la Olimpiada Cubana ocupa todo el ancho en móvil', () => {
  const html = leer('index.html');
  assert.ok(!html.includes('class="hm-gtit" data-i18n="home.g.results"') && !html.includes('class="hm-gtit" data-i18n="home.g.learn"'));
  assert.equal((html.match(/class="hm-sep"/g) || []).length, 2);
  assert.match(html, /class="hm-tile hm-tile-wide">\s*<span class="hm-ti">🧪/);
  assert.match(html, /\.hm-tile-wide \{ grid-column: 1 \/ -1; \}/);
});

test('Honor: abrir /Honor_Merece/<categoría>/<id> espera a los datos de Honor (si no, el artículo se «buggea»)', () => {
  const html = leer('index.html');
  assert.ok(html.includes('window._honorListo = _pHo'));
  assert.match(html, /Promise\.resolve\(window\._honorListo\)\.then\(\(\) => \{ mostrarCategoriaHonor\(_hSub\)/);
});

test('Menú: lupa entre «sección» y «modo», panel en el flujo de la página y animado, sin overlay ni cierre por scroll', () => {
  const html = leer('index.html');
  assert.ok(html.indexOf('id="search-toggle"') > 0 && html.indexOf('id="search-toggle"') < html.indexOf('id="theme-toggle"'));
  assert.ok(html.indexOf('id="topbar-titulo-seccion"') < html.indexOf('id="search-toggle"'));
  assert.ok(!html.includes('id="menu-overlay"') && !html.includes("getElementById('menu-overlay')"));
  assert.match(html, /#menu-panel \{\s*position: relative;/);
  assert.ok(!/dy > 8\) cerrarMenu/.test(html), 'el menú ya no se cierra al hacer scroll');
  assert.ok(html.includes("panel.style.height = '0px'") && html.includes('t.closest(\'#menu-panel\')'));
});

test('Inicio: los sublinks de la tarjeta Olimpiada Cubana esperan a que termine el cambio de sección (si no, ganaba la general)', () => {
  const html = leer('index.html');
  assert.match(html, /function irSeccionYLuego\(p, fn\)/);
  assert.match(html, /function irSubseccionCNQ\(sub, año\)/);
  assert.match(html, /else if \(tipo === 'cnq'\) irSubseccionCNQ\(dest\)/);
  assert.match(html, /window\.cambiarSeccion = function\(p, alTerminar\) \{\s*actualizarBreadcrumb\(p\);\s*_orig\(p, alTerminar\);/, 'el envoltorio debe reenviar el 2.º argumento');
  assert.ok(leer('Assets/UI/buscar.js').includes('irSubseccionCNQ') && leer('Assets/UI/buscar.js').includes('irSeccionYLuego'));
});
