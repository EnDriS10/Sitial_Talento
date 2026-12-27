// Genera Data/cnq/CNQ_files.json a partir del contenido real de Assets/docs/CNQ/<año>/.
//
// El sitio ya no "adivina" nombres de archivo con peticiones HEAD: lee este
// manifiesto (una sola petición) y clasifica cada archivo por su nombre.
// Ejecuta esto cada vez que añadas/quites archivos en Assets/docs/CNQ:
//
//     node scripts/build-cnq-manifest.mjs
//
// (el workflow .github/workflows/cnq-manifest.yml lo hace solo en cada push).
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = join(raiz, 'Assets', 'docs', 'CNQ');
const salida = join(raiz, 'Data', 'cnq', 'CNQ_files.json');

const years = {};
const años = readdirSync(base, { withFileTypes: true })
    .filter(d => d.isDirectory() && /^\d{4}$/.test(d.name))
    .map(d => d.name)
    .sort();

for (const año of años) {
    const dir = join(base, año);
    const files = {};
    let enlace = false;
    for (const nombre of readdirSync(dir).sort()) {
        if (nombre.startsWith('.')) continue;
        if (nombre.toLowerCase() === 'enlace.txt') { enlace = true; continue; }
        const st = statSync(join(dir, nombre));
        if (st.isFile()) files[nombre] = st.size;
    }
    if (Object.keys(files).length) years[año] = { enlace, files };
}

// Sin fecha de generación a propósito: así el archivo solo cambia en git
// cuando cambian de verdad los archivos del CNQ.
writeFileSync(salida, JSON.stringify({ years }, null, 1) + '\n');
console.log(`CNQ_files.json: ${Object.keys(years).length} ediciones, `
    + `${Object.values(years).reduce((n, y) => n + Object.keys(y.files).length, 0)} archivos`);
