import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { eventosActivos, enRango, fechaDeVisita } from '../Assets/js/temporadas/calendario.js';
import { PISTAS, listaDelDia } from '../Assets/js/temporadas/musica.js';
import { elegir, domingo, claveDelDia, edad, DIAS, ESTACIONES, MOTIVACION } from '../Assets/js/temporadas/mensajes.js';
import { delDia } from '../Assets/js/temporadas/decoraciones/comun.js';
import { perfil } from '../Assets/js/temporadas/lienzo.js';
import { explosion } from '../Assets/js/temporadas/efectos/fuegos.js';
import { QUIMICOS } from '../Assets/js/temporadas/decoraciones/quimico.js';
import { anioDeLaMeta } from '../Assets/js/temporadas/decoraciones/capsula.js';
import { malditoDe } from '../Assets/js/temporadas/decoraciones/maldito.js';
import { SUSTANCIAS, PUESTOS, VIDRIOS } from '../Assets/js/temporadas/decoraciones/frascos.js';
import { punteria, GRAVEDAD } from '../Assets/js/temporadas/decoraciones/confeti.js';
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

test('fuegos: cada explosión sale de su punto y con chispas en todas direcciones', () => {
  for (const tipo of ['esfera', 'anillo', 'sauce', 'doble', 'palmera']) {
    const c = explosion(100, 200, tipo, '#fff', 30, 80);
    assert.ok(c.length >= 28 && c.every(p => p.x === 100 && p.y === 200));
    assert.ok(c.some(p => p.vx > 0) && c.some(p => p.vx < 0) && c.some(p => p.vy > 0) && c.some(p => p.vy < 0), tipo);
  }
});
test('ideas: cada una tiene su fecha y su retrato', () => {
  const decos = f => eventosActivos(dia(f)).map(e => e.deco).filter(Boolean);
  assert.ok(decos('2027-12-22').includes('navidad') && decos('2027-12-22').includes('birrete'));
  assert.ok(decos('2027-12-28').includes('capsula'));
  assert.deepEqual(decos('2027-01-15'), ['microscopio']);
  for (const k of Object.keys(QUIMICOS)) { assert.ok(decos(`2027-${k}`).includes('quimico'), k); assert.ok(DIAS[k], k); }
});
test('cápsula: en diciembre la meta es para el año siguiente y en enero para ese año', () => {
  assert.equal(anioDeLaMeta(dia('2027-12-30')), 2028);
  assert.equal(anioDeLaMeta(dia('2028-01-03')), 2028);
});
test('elemento maldito: uno distinto cada día de Halloween', () => {
  const vistos = new Set([25, 26, 27, 28, 29, 30, 31].map(d => malditoDe(dia(`2027-10-${d}`))[0]));
  assert.equal(vistos.size, 7);
});

test('árbol: sustancias de sobra y sin repetir colores', () => {
  assert.ok(SUSTANCIAS.length >= 18);
  assert.equal(new Set(SUSTANCIAS.map(s => s[0])).size, SUSTANCIAS.length);
  for (const [, , , vidrio, que] of PUESTOS) assert.ok(VIDRIOS[vidrio] && (typeof que === 'object' || SUSTANCIAS[que]));
});
test('confeti: la puntería llega a la vela', () => {
  const { vx, vy } = punteria(0, 100, 80, 10, 0.6);
  assert.ok(Math.abs(vx * 0.6 - 80) < 1e-9);
  assert.ok(Math.abs(100 + vy * 0.6 + 0.5 * GRAVEDAD * 0.36 - 10) < 1e-9);
});
test('IChO: el logo indicado existe', () => {
  const d = JSON.parse(fs.readFileSync('Data/olimpiadas/olympiad_date.html', 'utf8').split('type="application/json">')[1].split('</script>')[0]);
  assert.ok(!d.logo || fs.existsSync(d.logo), d.logo);
});

test('cada día del año tiene música y sus archivos existen', () => {
  const usadas = new Set();
  for (let i = 0; i < 366; i++) {
    const lista = listaDelDia(new Date(2028, 0, 1 + i, 12));
    assert.ok(lista.length);
    lista.forEach(p => usadas.add(p));
  }
  assert.deepEqual([...usadas].sort(), Object.keys(PISTAS).sort());
  for (const p of usadas) assert.ok(fs.statSync(new URL(`../Assets/audio/${p}.mp3`, import.meta.url)).size > 1000, p);
});

test('música de fechas señaladas', () => {
  assert.deepEqual(listaDelDia(dia('2027-12-25')), ['noche-de-paz']);
  assert.deepEqual(listaDelDia(dia('2027-12-31')), ['auld-lang-syne']);
  assert.deepEqual(listaDelDia(dia('2027-03-10')), ['cumpleanos']);
  assert.ok(listaDelDia(dia('2026-12-28')).includes('jingle-bells'));
});
