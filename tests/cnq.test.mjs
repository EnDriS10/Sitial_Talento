import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, leer, funcionDeIndex } from './helpers.mjs';

const clasificar = funcionDeIndex('_cnqClasificar', 'function _cnqArchivosDelAño');
const manifiesto = JSON.parse(leer('Data/cnq/CNQ_files.json')).years;
const BASE = join(RAIZ, 'Assets', 'docs', 'CNQ');

test('clasifica los nombres de archivo del CNQ', () => {
  const c = (n) => clasificar(n, 1);
  assert.deepEqual([c('Day1_common_exam_ES.pdf').rol, c('Day1_common_exam_ES.pdf').grado], ['d1', null]);
  assert.deepEqual([c('Day2_10grade_EN.docx').rol, c('Day2_10grade_EN.docx').grado, c('Day2_10grade_EN.docx').idioma], ['d2', 10, 'EN']);
  assert.equal(c('Day2_ES.pdf.doc').tipo, 'word');                 // "Day2_ES.pdf.doc" es un Word de verdad
  assert.equal(c('Day2_ES.pdf.doc').rol, 'd2');
  assert.equal(c('Day1_and_Day2_ES.doc').rol, 'd12');
  assert.equal(c('Day1_common_exam_ES(with_Sol).doc').conSol, true);
  assert.equal(c('Solutions_ES.rar').tipo, 'archive');
  assert.equal(c('Solutions_ES.zip').tipo, 'archive');
  assert.equal(c('Preparatory_Solutions_ES.pdf').rol, 'prep_sol');
  assert.equal(c('Results_ES.pdf').rol, 'res');
  assert.equal(c('cosa_rara.txt'), null);
});

test('el manifiesto coincide con los archivos reales de Assets/docs/CNQ', () => {
  const años = readdirSync(BASE, { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d{4}$/.test(d.name)).map((d) => d.name).sort();
  assert.deepEqual(Object.keys(manifiesto).sort(), años, 'años del manifiesto ≠ carpetas (ejecuta: npm run manifest)');
  for (const año of años) {
    const reales = readdirSync(join(BASE, año)).filter((n) => !n.startsWith('.') && n.toLowerCase() !== 'enlace.txt').sort();
    assert.deepEqual(Object.keys(manifiesto[año].files).sort(), reales, `archivos de ${año} desactualizados (npm run manifest)`);
    for (const n of reales) assert.equal(manifiesto[año].files[n], statSync(join(BASE, año, n)).size, `tamaño de ${año}/${n}`);
    assert.equal(manifiesto[año].enlace, existsSync(join(BASE, año, 'enlace.txt')));
  }
});

test('todos los archivos del CNQ se reconocen por su nombre (ninguno queda oculto)', () => {
  const raros = [];
  for (const [año, y] of Object.entries(manifiesto)) for (const n of Object.keys(y.files)) if (!clasificar(n, 1)) raros.push(`${año}/${n}`);
  assert.deepEqual(raros, [], 'nombres no reconocidos: renómbralos o amplía _cnqClasificar');
});
