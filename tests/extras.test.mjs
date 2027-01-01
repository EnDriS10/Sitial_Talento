import test from 'node:test';
import assert from 'node:assert/strict';
import '../Assets/js/funciones/cortes.js';
import '../Assets/js/funciones/calendario-ics.js';

const { tabla, medalla } = globalThis.SitialCortes;
const r = (año, pts, m, psn = false, grado = 'décimo') => ({ año, grado, pts, medalla: m, psn });

test('cortes: la nota más baja de cada medalla, del año más reciente al más antiguo', () => {
  const t = tabla([r(2026, 90, 'oro', true), r(2026, 80, 'oro', true), r(2026, 60, 'plata'), r(2026, 30, 'bronce'), r(2026, 5, 'participante'), r(2027, 40, 'bronce'), r(2027, 99, 'oro', false, 'onceno')], 'décimo');
  assert.deepEqual(t.map((f) => f.año), [2027, 2026]);
  assert.deepEqual(t[1], { año: 2026, oro: 80, plata: 60, bronce: 30, psn: 80 });
  assert.equal(medalla(t[1], 80), 'oro');
  assert.equal(medalla(t[1], 59.5), 'bronce');
  assert.equal(medalla(t[1], 10), '');
  assert.equal(medalla(t[0], 100), 'bronce', 'sin oro ese año');
});

test('calendario: días completos y texto escapado', () => {
  const ics = globalThis.SitialCalendario.crear([{ titulo: 'IChO, 2027; Taipéi', desde: '2027-07-19', hasta: '2027-07-27' }, { titulo: 'sin fecha', desde: '' }]);
  assert.match(ics, /DTSTART;VALUE=DATE:20270719\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20270728\r\n/);
  assert.match(ics, /SUMMARY:IChO\\, 2027\\; Taipéi/);
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, 1);
});
