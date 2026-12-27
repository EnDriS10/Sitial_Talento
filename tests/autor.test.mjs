import test from 'node:test';
import assert from 'node:assert/strict';
import { leer, contextoDatos, valor } from './helpers.mjs';
import { readdirSync } from 'node:fs';

const cargar = (l) => JSON.parse(/<script[^>]*id="autor-data"[^>]*>([\s\S]*?)<\/script>/.exec(leer(`Data/honor/autor_${l}.html`))[1]);
const ES = cargar('ES'), EN = cargar('EN');

test('el artículo del creador existe en ES y EN con los mismos campos y está vinculado a un cuadrito real', () => {
  assert.deepEqual(Object.keys(ES).sort(), Object.keys(EN).sort());
  for (const d of [ES, EN]) {
    assert.ok(d.paragrafos.length >= 4 && d.nombreArticulo && d.role && d.descripcionCorta && d.etiqueta);
    assert.equal(d.vinculo, 'cesar-endris-acosta-martinez');
  }
  const ctx = contextoDatos(), OL = valor(ctx, 'todasLasOlimpiadas');
  const slug = (n) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const filas = Object.values(OL).flat().filter((r) => slug(r.nombre) === ES.vinculo);
  assert.ok(filas.some((r) => r.medalla !== 'participante'), 'debe tener cuadrito (medalla) para que «Ver también» tenga dónde aparecer');
  assert.equal(ES.nombre, filas[0].nombre);
});

test('el artículo NO contiene datos de contacto ni identificadores personales', () => {
  for (const d of [ES, EN]) {
    const todo = JSON.stringify(d);
    const sinPermitidos = todo.replace(/https:\/\/t\.me\/(Concursantes_Quimica|TChO_Quimica)/g, '').replace(/https:\/\/i\.imgur\.com\/1PPBW5i\.jpeg/g, '');
    assert.doesNotMatch(sinPermitidos, /@|\+\d{6,}|\b\d{9}\b|https?:\/\/|gmail|hotmail|orcid|researchgate/i, 'solo se permiten los dos enlaces de Telegram acordados y la foto');
  }
});

test('solo se ve desde el cuadrito: no está en Honor, ni en el servidor (sitemap/OG/chatbot), ni en el buscador', () => {
  for (const f of ['Data/honor/honor_merece_ES.html', 'Data/honor/honor_merece_EN.html']) {
    const lista = JSON.parse(/id="honor-data">([\s\S]*?)<\/script>/.exec(leer(f))[1]);
    assert.ok(!lista.some((h) => /^(creador|autor)/.test(h.id) || /acosta mart/i.test(h.nombre + h.nombreArticulo)), 'el artículo del creador no debe estar en ' + f);
  }
  for (const f of readdirSync(new URL('../api', import.meta.url))) if (f.endsWith('.js')) assert.ok(!/autor_(ES|EN)/.test(leer('api/' + f)), 'api/' + f);
  assert.ok(!/autor_(ES|EN)/.test(leer('middleware.js') + leer('scripts/generate-sitemap.mjs') + leer('Assets/js/comun/buscar.js') + leer('Assets/js/funciones/personas.js')));
  assert.ok(!/\/(creador|autor)/i.test(leer('sitemap.xml')));
  const html = leer('index.html');
  assert.ok(html.includes('id="tarjeta-modal-vermas"') && html.includes("_tarjetaVerTambien(nombre)"));
});

test('el artículo solo publica lo acordado con el autor (nada de otros trabajos, clases ni aficiones del CV)', () => {
  for (const d of [ES, EN]) {
    const todo = JSON.stringify(d).toLowerCase();
    assert.doesNotMatch(todo, /particular|private|ajedrez|chess|pódcast|podcast|filosof|anthropolog|antropolog|matlab|python|c\+\+/);
    assert.match(todo, /tchO|telegram/i); assert.match(todo, /f[ií]sica|physics/); assert.match(todo, /camag/);
  }
});

test('enlaces de Telegram, foto propia del artículo y barra superior sin «Honor a quien Honor Merece»', () => {
  for (const d of [ES, EN]) {
    const todo = d.paragrafos.join(' ');
    assert.match(todo, /href="https:\/\/t\.me\/Concursantes_Quimica"/); assert.match(todo, /href="https:\/\/t\.me\/TChO_Quimica"/);
    assert.equal(d.foto, 'https://i.imgur.com/1PPBW5i.jpeg');
    assert.ok(d.tituloBarra && !/honor|hall of fame/i.test(d.tituloBarra));
  }
  const html = leer('index.html');
  assert.ok(html.includes("window._modalTitulo || T('honor.modal.title')"));
  const card = html.slice(html.indexOf('box.innerHTML = `<p class="vt-titulo">'), html.indexOf("box.style.display = '';\n}"));
  assert.ok(!/<img|honor-desc|honor-avatar/.test(card), 'la tarjeta de «Ver también» no lleva foto ni texto largo');
});
