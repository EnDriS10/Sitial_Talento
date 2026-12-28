import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, leer, codigoApp } from './helpers.mjs';

test('Data/cnq/home_docs.json describe el PDF y la portada actuales', () => {
  const d = JSON.parse(leer('Data/cnq/home_docs.json'));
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

test('Inicio: el Problema Preparatorio va antes de los equipos, la cuenta atrás de la IChO y las estadísticas', () => {
  const html = leer('index.html'), pos = (s) => html.indexOf(s);
  assert.ok(pos('class="hm-hero"') > 0);
  assert.ok(pos('id="prep-home"') > pos('class="hm-hero"'), 'el hero va primero');
  assert.ok(pos('id="prep-home"') < pos('id="hm-eq"'), 'problema preparatorio y luego equipos');
  assert.ok(pos('id="hm-eq"') < pos('IChO Countdown Banner'));
  assert.ok(pos('IChO Countdown Banner') < pos('id="hm-stats"'), 'las estadísticas van al final');
  assert.ok(pos('class="en-numeros-outer"') > pos('id="hm-stats"'));
});

test('Inicio: todas las secciones tienen un acceso y el menú lleva el buscador', () => {
  const html = leer('index.html');
  for (const go of ['sec:eventos', 'sec:sitial', 'sec:cnq', 'sec:honor', 'cnq:ranking', 'cnq:concurso', 'cnq:estadisticas', 'cnq:equipos'])
    assert.ok(html.includes(`data-go="${go}"`), 'falta el acceso ' + go);
  for (const href of ['Banco_Problemas.html', 'noticias.html', 'media.html']) assert.ok(html.includes(`class="hm-tt" href="${href}"`), href);
  const menu = leer('Assets/js/comun/menu.js');
  assert.ok(menu.includes('id="mn-input"') && menu.includes('id="mn-res"'), 'el buscador debe estar en el menú');
  assert.ok(!menu.includes('menu-btn-buscar'), 'ya no hay una fila «Buscar» en el menú');
});

test('Inicio: sin los títulos genéricos de grupo; el separador es temático y la tarjeta de la Olimpiada Cubana ocupa todo el ancho en móvil', () => {
  const html = leer('index.html') + leer('Assets/css/app.css');
  assert.ok(!html.includes('class="hm-gtit" data-i18n="home.g.results"') && !html.includes('class="hm-gtit" data-i18n="home.g.learn"'));
  assert.equal((html.match(/class="hm-sep"/g) || []).length, 5);
  assert.match(html, /class="hm-tile hm-tile-wide">\s*<span class="hm-ti">🧪/);
  assert.match(html, /\.hm-tile-wide \{ grid-column: 1 \/ -1; \}/);
});

test('Honor: abrir /Honor_Merece/<categoría>/<id> espera a los datos de Honor (si no, el artículo se «buggea»)', () => {
  const html = codigoApp();
  assert.ok(html.includes('window._honorListo = _pHo'));
  assert.match(html, /Promise\.resolve\(window\._honorListo\)\.then\(\(\) => \{ mostrarCategoriaHonor\(_hSub\)/);
});

test('Menú: lupa entre «sección» y «modo», panel en el flujo de la página y animado, sin overlay ni cierre por scroll', () => {
  const menu = leer('Assets/js/comun/menu.js');
  assert.ok(menu.indexOf('id="search-toggle"') > 0 && menu.indexOf('id="search-toggle"') < menu.indexOf('id="theme-toggle"'));
  assert.ok(menu.indexOf('id="topbar-titulo-seccion"') < menu.indexOf('id="search-toggle"'));
  assert.ok(!menu.includes('menu-overlay') && !leer('index.html').includes('menu-overlay'));
  assert.match(menu, /#menu-panel \{\s*position: relative;/);
  assert.ok(!/dy > 8\) cerrarMenu/.test(menu), 'el menú ya no se cierra al hacer scroll');
  assert.ok(menu.includes("panel.style.height = '0px'") && menu.includes('t.closest(\'#menu-panel\')'));
});

test('Menú: todas las páginas usan el mismo (Assets/js/comun/menu.js) y en español dice «Inicio»', () => {
  for (const p of ['index.html', 'Pages/media.html', 'Pages/noticias.html', 'Pages/Banco_Problemas.html', 'Pages/equipo.html', 'Pages/persona.html', 'Problem_Data/visor.html']) {
    const html = leer(p);
    assert.match(html, /<script src="(\.\.\/)?Assets\/js\/comun\/menu\.js" data-pagina="[a-z]+"/, p);
    assert.ok(!/class="(mp|np)-topbar"/.test(html), p + ' no debe tener una barra propia');
  }
  const menu = leer('Assets/js/comun/menu.js');
  assert.ok(menu.includes("en ? 'Home' : 'Inicio'"));
});

test('Inicio: los sublinks de la tarjeta Olimpiada Cubana esperan a que termine el cambio de sección (si no, ganaba la general)', () => {
  const html = codigoApp();
  assert.match(html, /function irSeccionYLuego\(p, fn\)/);
  assert.match(html, /function irSubseccionCNQ\(sub, año\)/);
  assert.match(html, /else if \(tipo === 'cnq'\) irSubseccionCNQ\(dest\)/);
  assert.match(html, /location\.href = _urlSeccion\('cnq'\) \+ '\/' \+ _cnqSubPath\[sub\]/, 'desde otra página, la subsección va en la dirección');
  assert.ok(leer('Assets/js/comun/buscar.js').includes('irSubseccionCNQ') && leer('Assets/js/comun/buscar.js').includes('irSeccionYLuego'));
});

test('Carpetas: cada página de Pages/ conserva su dirección pública (vercel.json)', () => {
  const reglas = JSON.parse(leer('vercel.json')).rewrites;
  for (const n of ['media', 'noticias', 'equipo', 'persona', 'Banco_Problemas', 'offline']) {
    assert.ok(leer(`Pages/${n}.html`).length > 0, n);
    assert.ok(reglas.some((r) => r.source === `/${n}.html` && r.destination === `/Pages/${n}.html`), n);
  }
});

test('Secciones: index.html es solo el Inicio y cada sección tiene su página, con su dirección de siempre', () => {
  const reglas = JSON.parse(leer('vercel.json')).rewrites;
  assert.deepEqual([...leer('index.html').matchAll(/<div id="(\w+)" class="seccion/g)].map((m) => m[1]), ['inicio']);
  for (const [sec, n] of [['eventos', 'Historial_Eventos'], ['sitial', 'Historial_Medallas'], ['cnq', 'Olimpiada_Cubana'], ['honor', 'Honor_Merece'], ['contacto', 'Contacto']]) {
    const html = leer(`Pages/${n}.html`);
    assert.ok(html.includes(`<body data-seccion="${sec}">`) && html.includes(`<div id="${sec}" class="seccion activa"`), n);
    assert.ok(reglas.some((r) => r.source.startsWith(`/${n}`) && r.destination === `/Pages/${n}.html`), n);
    for (const m of html.matchAll(/<script[^>]* src="(Assets\/[^"]+)"/g)) assert.ok(existsSync(join(RAIZ, m[1])), n + ': falta ' + m[1]);
    assert.ok(leer('sw.js').includes(`'Pages/${n}.html'`), n + ' debe estar en la precarga');
  }
});

test('Las ventanas que se abren desde varias páginas (cuadrito, artículo de Honor, foto) viven en el marco común', () => {
  const marco = leer('Assets/js/app/marco.js');
  for (const id of ['modal-overlay', 'modal-body', 'tarjeta-modal-overlay', 'foto-zoom-overlay']) assert.ok(marco.includes(`id="${id}"`), id);
});
