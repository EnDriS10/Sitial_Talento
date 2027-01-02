import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const leer = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const paginas = ['index.html', 'Problem_Data/visor.html',
    ...readdirSync(new URL('../Pages', import.meta.url)).filter((f) => f !== 'offline.html').map((f) => 'Pages/' + f)];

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
