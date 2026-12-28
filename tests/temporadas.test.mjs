import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { eventosActivos, enRango, fechaDeVisita } from '../Assets/js/temporadas/calendario.js';
import { elegir, domingo, claveDelDia, edad, DIAS, ESTACIONES, MOTIVACION } from '../Assets/js/temporadas/mensajes.js';
import { delDia } from '../Assets/js/temporadas/decoraciones/comun.js';
import { perfil } from '../Assets/js/temporadas/lienzo.js';
import { visibles } from '../Assets/js/temporadas/decoraciones/nobel.js';
import { enCurso } from '../Assets/js/temporadas/decoraciones/icho.js';

const dia = s => new Date(s + 'T12:00:00');

test('rangos que cruzan de año y prioridad', () => {
  assert.ok(enRango('01-01', '12-31', '01-02'));
  assert.equal(eventosActivos(dia('2027-12-31'))[0].id, 'anio-nuevo');
});
test('domingos móviles', () => {
  assert.equal(domingo(2027, 5, 2), '05-09');
  assert.equal(claveDelDia(dia('2027-06-20')), 'padres');
});
test('frase del día en todas las visitas', () => {
  const estado = {};
  for (let i = 0; i < 10; i++) assert.equal(elegir({ fecha: dia('2027-12-25'), estado }).tipo, 'dia');
});
test('entrenadores: máximo 3 al año', () => {
  const estado = {}, frases = [{ autor: 'Rolo', frase: 'x' }];
  const salidas = Array.from({ length: 20 }, () => elegir({ fecha: dia('2027-08-10'), estado, frases, azar: () => 0 }));
  assert.equal(salidas.filter(m => m?.tipo === 'entrenador').length, 3);
});
test('ventana de la IChO', () => {
  const ini = dia('2027-07-19'), fin = dia('2027-07-27');
  assert.ok(enCurso(dia('2027-07-28'), ini, fin));
  assert.ok(!enCurso(dia('2027-07-29'), ini, fin));
});

test('las decoraciones nuevas tienen su fecha', () => {
  for (const [f, deco] of [['02-14', 'amor'], ['03-08', 'cristales'], ['10-23', 'mol'], ['03-14', 'pi'], ['11-17', 'cafe'], ['12-03', 'finlay'], ['03-10', 'cumple']]) {
    assert.equal(eventosActivos(dia(`2027-${f}`)).find(e => e.deco).deco, deco);
  }
});

test('la variante del árbol se mantiene todo el día y cambia entre días', () => {
  assert.equal(delDia(new Date(2027, 11, 20, 1), 2), delDia(new Date(2027, 11, 20, 23), 2));
  const variantes = new Set(Array.from({ length: 10 }, (_, i) => delDia(new Date(2027, 11, 15 + i), 2)));
  assert.equal(variantes.size, 2);
});

test('cumpleaños del Sitial: cuenta los años desde 2026, en los dos idiomas', () => {
  const m = elegir({ fecha: dia('2027-03-10'), estado: {}, azar: () => 0 });
  assert.match(m.es, /1 año\b/);
  assert.match(m.en, /1 year\b/);
  assert.equal(edad(2031).es, '5 años');
});
test('todas las frases tienen español e inglés', () => {
  for (const lista of [...Object.values(DIAS), ...Object.values(ESTACIONES), MOTIVACION]) {
    for (const [es, en] of lista) assert.ok(es && en && es !== en, es);
  }
});
test('las citas de entrenadores no se traducen ni se cambian', () => {
  const m = elegir({ fecha: dia('2027-08-10'), estado: {}, frases: [{ autor: 'Rolo', frase: 'La cabeza no es solo para pelos' }], azar: () => 0 });
  assert.equal(m.es, '“La cabeza no es solo para pelos”');
  assert.equal(m.en, m.es);
  assert.equal(m.autor, 'Rolo');
});
test('cada montón sale distinto', () => {
  const dibujo = () => { const p = perfil(300); return Array.from({ length: 75 }, (_, i) => p(i * 4).toFixed(2)).join(); };
  assert.notEqual(dibujo(), dibujo());
});
test('Nobel: oculto sin datos y a partir del 16 de noviembre; Química primero', () => {
  const d = { anio: 2027, desde: '2027-10-04', hasta: '', laureados: [{ categoria: 'Física', nombre: 'A' }, { categoria: 'Química', nombre: 'B' }] };
  assert.equal(visibles(d, dia('2027-10-10'))[0].nombre, 'B');
  assert.equal(visibles(d, dia('2027-11-16')).length, 0);
  assert.equal(visibles({ ...d, desde: '' }, dia('2027-10-10')).length, 0);
});
test('fecha de vista previa inválida: se usa hoy', () => {
  const hoy = dia('2027-05-05');
  assert.equal(fechaDeVisita('https://a.b/?fecha=xx', hoy), hoy);
  assert.equal(fechaDeVisita('https://a.b/?fecha=2027-12-20', hoy).getDate(), 20);
});
test('el Sitial carga las temporadas y el modo offline las guarda', () => {
  const html = fs.readFileSync('index.html', 'utf8'), sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /temporadas\/motor\.js/);
  for (const f of fs.readdirSync('Assets/js/temporadas', { recursive: true }).filter(f => f.endsWith('.js'))) {
    assert.ok(sw.includes('Assets/js/temporadas/' + f.replaceAll('\\', '/')), f);
  }
});
