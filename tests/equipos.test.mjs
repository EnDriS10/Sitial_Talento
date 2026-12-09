import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { contextoEquipos } from './helpers.mjs';

const { E } = contextoEquipos();

test('hay años con equipos y cada uno tiene al menos una olimpiada', () => {
  const años = E.años();
  assert.ok(años.length > 20);
  for (const a of años) assert.ok(E.grupos(a).length > 0, 'año sin grupos: ' + a);
});

test('títulos como en el Anexo oficial (2016, 2018, 2019)', () => {
  const t = (a) => E.grupos(a).map((g) => E.titulo(g, 'es'));
  assert.ok(t(2019).includes('51 Olimpiada Internacional de Química (IChO)'));
  assert.ok(t(2019).includes('XXIV Olimpiada Iberoamericana de Química (OIAQ)'));
  assert.ok(t(2018).includes('XXIII Olimpiada Iberoamericana de Química (OIAQ)'));
  assert.ok(t(2016).includes('XXI Olimpiada Iberoamericana de Química (OIAQ)'));
});

test('la OCACQ es una sola olimpiada con un solo número (el de la edición)', () => {
  for (const a of E.años()) for (const g of E.grupos(a)) if (g.key === 'ocacq') {
    const es = E.titulo(g, 'es'), en = E.titulo(g, 'en');
    assert.match(es, /^[IVXLC]+ Olimpiada Centroamericana y del Caribe de Química \(OCACQ\)$/, es);
    assert.doesNotMatch(es, /del Caribe.*del Caribe| y [IVXLC]+ del Caribe/);
    assert.match(en, /^\d+(st|nd|rd|th) Central American and Caribbean Chemistry Olympiad \(OCACQ\)$/, en);
  }
});

test('el Word (.docx) se genera para todos los años y es un zip válido', async () => {
  for (const a of E.años()) {
    const buf = Buffer.from(await E.docx(a).arrayBuffer());
    const fin = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    assert.ok(fin > 0, 'sin fin de zip en ' + a);
    const n = buf.readUInt16LE(fin + 10); let p = buf.readUInt32LE(fin + 16); const nombres = [];
    for (let i = 0; i < n; i++) {
      const crc = buf.readUInt32LE(p + 16), tam = buf.readUInt32LE(p + 24), lnom = buf.readUInt16LE(p + 28), off = buf.readUInt32LE(p + 42);
      nombres.push(buf.toString('utf8', p + 46, p + 46 + lnom));
      const datos = buf.subarray(off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28) + tam);
      if (zlib.crc32) assert.equal(zlib.crc32(datos) >>> 0, crc, 'CRC de ' + nombres.at(-1));
      p += 46 + lnom;
    }
    assert.deepEqual(nombres.sort(), ['[Content_Types].xml', '_rels/.rels', 'word/_rels/document.xml.rels', 'word/document.xml', 'word/styles.xml'].sort());
    const xml = buf.toString('utf8').match(/<w:document[\s\S]*<\/w:document>/)[0];
    assert.equal((xml.match(/<w:p>/g) || []).length, (xml.match(/<\/w:p>/g) || []).length);
    assert.ok(xml.includes('Anexo. Resultados obtenidos en las olimpiadas internacionales de Química de ' + a));
  }
});

test('el modelo de Excel/CSV tiene una fila por persona', () => {
  const m = E.modelo(2019);
  assert.equal(m.headers.length, 8);
  const gs = E.grupos(2019);
  assert.equal(m.rows.length, gs.reduce((n, g) => n + g.est.length + g.prof.length, 0));
  assert.ok(m.rows.every((r) => r.length === 8));
});

test('la impresión usa el mismo contenido que el Word', () => {
  const html = E.htmlAnexo(2019);
  for (const g of E.lineas(2019).grupos) assert.ok(html.includes(g.titulo.replace(/&/g, '&amp;')), g.titulo);
  assert.match(html, /Times New Roman/);
});
