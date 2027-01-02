import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const leer = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const paginas = ['index.html', 'Problem_Data/visor.html',
    ...readdirSync(new URL('../Pages', import.meta.url)).filter((f) => f !== 'offline.html').map((f) => 'Pages/' + f)];

const taller = () => {
    const ventana = {};
    vm.runInNewContext(leer('Assets/js/comun/app-taller.js'), { window: ventana });
    const tp = leer('Assets/js/funciones/tabla-periodica.js');
    const elementos = vm.runInNewContext(tp.slice(tp.indexOf('var RAW'), tp.indexOf('window.SitialElementos')) + ';RAW');
    return { ...ventana.SitialTaller, elementos };
};

test('Taller: masa molar con paréntesis, hidratos y errores', () => {
    const { masaMolar, elementos } = taller();
    const M = (f) => masaMolar(f, elementos).M;
    assert.equal(elementos.length, 118);
    assert.ok(Math.abs(M('H2O') - 18.015) < 0.001);
    assert.ok(Math.abs(M('CuSO4·5H2O') - 249.677) < 0.001);
    assert.equal(M('CuSO4.5H2O'), M('CuSO4·5H2O'));
    assert.ok(Math.abs(M('Ca(OH)2') - 74.092) < 0.001);
    assert.ok(Math.abs(M('K4[Fe(CN)6]') - 368.345) < 0.01);
    assert.equal(M('H₂O'), M('H2O'));
    assert.equal(masaMolar('  ', elementos), null);
    for (const mala of ['Xx2', 'h2o', 'Ca(OH2', 'Ca)OH(', '2', 'H2O+']) assert.throws(() => masaMolar(mala, elementos), mala);
});

test('Taller: el reto hace preguntas distintas con la respuesta entre cuatro opciones', () => {
    const { preguntas, elementos } = taller();
    const lista = preguntas(elementos, 36, 10);
    assert.equal(new Set(lista.map((q) => q.el.z)).size, 10);
    for (const q of lista) {
        assert.ok(q.el.z <= 36);
        assert.equal(new Set(q.opciones.map((o) => o.z)).size, 4);
        assert.ok(q.opciones.includes(q.el));
    }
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
