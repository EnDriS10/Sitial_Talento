// Genera Data/cnq/home_docs.json y la portada Assets/docs/home-preview.jpg a partir
// del PDF que se muestra en Inicio (Assets/docs/home.pdf: el Problema
// Preparatorio anual del Concurso Nacional).
//
// Cada año basta con reemplazar Assets/docs/home.pdf y subirlo: el workflow
// .github/workflows/home-preview.yml ejecuta esto solo. En local:
//
//     node scripts/build-home-preview.mjs        (necesita poppler: pdfinfo, pdftotext, pdftoppm)
//
// El sitio lee Data/cnq/home_docs.json: título, edición (p. ej. 2026-2027), páginas
// y tamaño salen del propio PDF; la portada se muestra al instante y el PDF
// (pesado) solo se descarga cuando el visitante pulsa "Ver aquí".
import { existsSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pdf = 'Assets/docs/home.pdf';
const poster = 'Assets/docs/home-preview.jpg';
const salida = join(raiz, 'Data', 'cnq', 'home_docs.json');

if (!existsSync(join(raiz, pdf))) {
  console.log(`No existe ${pdf}: no hay nada que generar.`);
  process.exit(0);
}
const run = (cmd, args) => { try { return execFileSync(cmd, args, { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };

const info = run('pdfinfo', [pdf]);
const texto = run('pdftotext', ['-f', '1', '-l', '1', pdf, '-']);
const paginas = info && /Pages:\s+(\d+)/.exec(info);
const titulo = info && /Title:\s+(.+)/.exec(info);
const edicion = texto && /(\d{4})\s*[-–]\s*(\d{4})/.exec(texto);

let tienePortada = existsSync(join(raiz, poster));
if (run('pdftoppm', ['-jpeg', '-jpegopt', 'quality=82', '-f', '1', '-l', '1', '-scale-to', '900', '-singlefile', pdf, poster.replace(/\.jpg$/, '')]) !== null) tienePortada = true;
else if (!tienePortada) console.warn('Aviso: sin poppler no se pudo generar la portada.');

const datos = {
  pdf,
  poster: tienePortada ? poster : null,
  pages: paginas ? +paginas[1] : null,
  bytes: statSync(join(raiz, pdf)).size,
  titulo: titulo ? titulo[1].trim() : 'Problemas Preparatorios',
  edicion: edicion ? `${edicion[1]}-${edicion[2]}` : null,
};
const nuevo = JSON.stringify(datos, null, 1) + '\n';
let viejo = ''; try { viejo = readFileSync(salida, 'utf8'); } catch {}
if (nuevo !== viejo) writeFileSync(salida, nuevo);
console.log('home_docs.json:', JSON.stringify(datos));
