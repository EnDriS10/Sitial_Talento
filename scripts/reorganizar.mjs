#!/usr/bin/env node
// Coloca cada archivo en su carpeta nueva. Se ejecuta UNA vez, después de subir la actualización:
//     node scripts/reorganizar.mjs            (añade --simular para ver qué haría sin tocar nada)
// Se puede ejecutar más de una vez sin problema: lo que ya está en su sitio se deja como está.
// Si un archivo aparece en el sitio viejo y en el nuevo, manda el del sitio viejo (es el último que subiste).
import { existsSync, mkdirSync, renameSync, rmSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SIMULAR = process.argv.includes('--simular');

const CARPETAS = {
  'paginas': ['media.html', 'noticias.html', 'equipo.html', 'persona.html', 'Banco_Problemas.html', 'offline.html'],
  'Data/olimpiadas': ['Data/olympiad_data.html', 'Data/professor_data.html', 'Data/olympiad_date.html'],
  'Data/cnq': ['Data/CNQ_data.html', 'Data/CNQ_files.json', 'Data/home_docs.json'],
  'Data/honor': ['Data/honor_merece_ES.html', 'Data/honor_merece_EN.html', 'Data/autor_ES.html', 'Data/autor_EN.html'],
  'Data/prensa': ['Data/newspapers.html', 'Data/entrevistas_data.html', 'Data/media_data.html'],
  'Data/asistente': ['Data/chatbot_guia.md', 'Data/tutor_contrato.md'],
};
// Restos de la organización anterior: ya tienen sustituto en Assets/js, Assets/css y scripts/
const SOBRAN = ['Assets/UI', 'generate-sitemap.mjs'];

let hechos = 0;
for (const [carpeta, archivos] of Object.entries(CARPETAS)) {
  for (const origen of archivos) {
    const destino = carpeta + '/' + origen.split('/').pop();
    if (!existsSync(join(RAIZ, origen))) {
      if (!existsSync(join(RAIZ, destino))) console.log('⚠ No encuentro ' + origen + ' ni ' + destino);
      continue;
    }
    console.log('mover  ' + origen + ' → ' + destino);
    hechos++;
    if (SIMULAR) continue;
    mkdirSync(join(RAIZ, carpeta), { recursive: true });
    rmSync(join(RAIZ, destino), { force: true });
    renameSync(join(RAIZ, origen), join(RAIZ, destino));
  }
}
for (const resto of SOBRAN) {
  if (!existsSync(join(RAIZ, resto))) continue;
  console.log('borrar ' + resto);
  hechos++;
  if (!SIMULAR) rmSync(join(RAIZ, resto), { recursive: true, force: true });
}
console.log(hechos ? (SIMULAR ? 'Simulación: ' : 'Listo: ') + hechos + ' cambios.' : 'Todo está ya en su sitio.');
