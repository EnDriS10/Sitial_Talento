import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const leer = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const paginas = ['index.html', 'Problem_Data/visor.html',
    ...readdirSync(new URL('../Pages', import.meta.url)).filter((f) => f !== 'offline.html').map((f) => 'Pages/' + f)];

const juego = () => {
    const ventana = {};
    vm.runInNewContext(leer('Assets/js/comun/app-juego.js'), { window: ventana });
    return ventana.SitialReglas;
};
const problema = (extra) => ({ id: 'q1', dificultad: 2, nota: 0.8, vioSolucion: '', delDia: false, ...extra });

test('racha: solo un problema aprobado suma día y monedas según dificultad y nota', () => {
    const J = juego(), e = J.nuevo();
    assert.equal(J.calificar(e, problema({ nota: 0.59 }), '2027-01-01').motivo, 'nota');
    assert.equal(J.racha(e, '2027-01-01'), 0);
    assert.equal(e.monedas, 0);
    assert.equal(J.calificar(e, problema({ id: 'q2' }), '2027-01-01').monedas, 16);          // 20 × 0,8
    assert.equal(J.calificar(e, problema({ id: 'q3', dificultad: 3, nota: 1 }), '2027-01-01').monedas, 44);   // 35 + 25 %
    assert.equal(J.calificar(e, problema({ id: 'q4', delDia: true }), '2027-01-01').monedas, 24);   // ×1,5
    assert.equal(J.racha(e, '2027-01-01'), 1);
    assert.equal(J.racha(e, '2027-01-02'), 1);      // todavía se puede seguir hoy
    assert.equal(J.racha(e, '2027-01-03'), 0);
});

test('racha: no se puede repetir el mismo problema ni copiar la solución', () => {
    const J = juego(), e = J.nuevo();
    J.calificar(e, problema({ nota: 0.2 }), '2027-01-01');
    const otra = J.calificar(e, problema({ nota: 1 }), '2027-01-02');
    assert.equal(otra.motivo, 'repetido');
    assert.equal(otra.faltan, 6);                   // los suspendidos se repasan a los 7 días
    assert.equal(J.suspendidos(e, '2027-01-02')[0].faltan, 6);
    assert.equal(J.calificar(e, problema({ id: 'q2', vioSolucion: '2027-01-02' }), '2027-01-02').motivo, 'solucion');
    assert.equal(J.calificar(e, problema({ nota: 0.8 }), '2027-01-08').monedas, 16);     // suspendido antes: paga entero
    assert.equal(J.calificar(e, problema({ nota: 0.8 }), '2027-03-05').monedas, 8);      // ya aprobado: la mitad
});

test('salvadores: cubren días perdidos, no suman y no resucitan una racha ya rota', () => {
    const J = juego(), e = J.nuevo();
    J.calificar(e, problema(), '2027-03-27');                       // con cambio de hora por medio
    e.salvadores = 2;
    assert.equal(J.ponerAlDia(e, '2027-03-30').usados, 2);
    assert.equal(e.salvadores, 0);
    assert.equal(J.calificar(e, problema({ id: 'q2' }), '2027-03-30').racha, 2);

    assert.equal(J.ponerAlDia(e, '2027-04-05').perdida, true);
    e.monedas = 500;
    assert.equal(J.comprar(e, 'salvador', '2027-04-05'), 'ok');
    assert.equal(J.comprar(e, 'salvador', '2027-04-05'), 'ok');
    assert.equal(J.comprar(e, 'salvador', '2027-04-05'), 'lleno');
    assert.equal(J.ponerAlDia(e, '2027-04-06').usados, 0);
    assert.equal(J.racha(e, '2027-04-06'), 0);
});

test('tienda, pistas, premios de racha y datos dañados', () => {
    const J = juego(), e = J.nuevo();
    assert.equal(e.pistas, 3);                      // de regalo para empezar
    assert.equal(J.usarPista(e, 3), true);          // ★★★ gasta 3
    assert.equal(J.usarPista(e, 1), false);
    assert.equal(J.comprar(e, 'pista', '2027-01-01'), 'dinero');
    let premio = 0;
    for (let d = 1; d <= 7; d++) premio += J.calificar(e, problema({ id: 'p' + d }), `2027-01-0${d}`).premio?.monedas || 0;
    assert.equal(premio, 55);                       // 3 días (15) + 7 días (40)
    assert.equal(e.monedas, 7 * 16 + 55);
    assert.equal(J.comprar(e, 'pista', '2027-01-07'), 'ok');
    assert.equal(J.usarPista(e, 2), false);
    assert.equal(J.usarPista(e, 1), true);
    assert.ok(J.TIENDA[0].precio >= 10 * J.TIENDA[1].precio);   // el salvador cuesta mucho más que la pista
    assert.equal(J.comprar(e, 't-catalizador', '2027-01-07'), 'ok');
    assert.equal(e.titulo, 't-catalizador');
    assert.equal(J.comprar(e, 't-catalizador', '2027-01-07'), 'puesto');     // se quita, sin volver a pagar
    assert.equal(e.titulo, '');
    assert.equal(J.normaliza({ monedas: 'muchas', dias: null }).monedas, 0);
});

test('en cada múltiplo de 25 días de racha se regalan monedas, pistas y salvador', () => {
    const J = juego(), e = J.nuevo();
    for (let d = 1; d <= 24; d++) e.dias[J.mover('2027-01-01', d - 1)] = 'hecho';
    const r = J.calificar(e, problema(), J.mover('2027-01-01', 24));
    assert.equal(r.racha, 25);
    assert.deepEqual({ ...r.premio }, { dias: 25, monedas: 100, pistas: 5, salvadores: 1 });
    assert.equal(J.calificar(e, problema({ id: 'q2' }), J.mover('2027-01-01', 24)).premio, null);   // una sola vez
});

test('la barra de pestañas se carga y funciona sin conexión', () => {
    assert.match(leer('Assets/js/comun/pwa.js'), /Assets\/js\/comun\/app\.js/);
    assert.match(leer('sw.js'), /'Assets\/js\/comun\/app\.js'/);
});

test('cada pestaña y cada botón de «Más» lleva a una página que existe', () => {
    const app = leer('Assets/js/comun/app.js');
    const reescrituras = JSON.parse(leer('vercel.json')).rewrites;
    const rutas = [...app.matchAll(/ruta: '([^']+)'/g)].map((m) => m[1]);
    assert.ok(rutas.length >= 16);
    for (const ruta of rutas) {
        const base = ruta.split('/')[0];        // «Olimpiada_Cubana/Ranking» → la sección
        const r = reescrituras.find((x) => x.source === '/' + base || x.source === `/${base}/:path*`);
        assert.ok(r && existsSync(new URL('..' + r.destination, import.meta.url)), ruta);
    }
});

test('todas las páginas activan las transiciones en su <head>', () => {
    for (const p of paginas) assert.match(leer(p), /@media \(display-mode:standalone\)\{@view-transition\{navigation:auto\}\}/, p);
});
