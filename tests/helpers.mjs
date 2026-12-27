// Utilidades comunes de las pruebas: cargar los datos del sitio tal como los ve el navegador.
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
export const leer = (f) => readFileSync(join(RAIZ, f), 'utf8');

const script = (f, id) => new RegExp('<script[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</script>').exec(leer(f))[1];

// Contexto con los datos de olimpiadas y profesores cargados (igual que en el navegador)
export function contextoDatos() {
  const ctx = { console, TextEncoder, Blob, URL, setTimeout, alert() {} };
  ctx.window = ctx; ctx.localStorage = { getItem: () => 'es' }; ctx.navigator = {}; ctx.document = { baseURI: 'https://x.test/' };
  vm.createContext(ctx);
  vm.runInContext(script('Data/olimpiadas/olympiad_data.html', 'olympiad-data'), ctx);
  vm.runInContext(script('Data/olimpiadas/professor_data.html', 'professor-data'), ctx);
  return ctx;
}
export const valor = (ctx, nombre) => vm.runInContext(nombre, ctx);

// Contexto con el módulo Assets/js/funciones/equipos.js ya cargado
export function contextoEquipos() {
  const ctx = contextoDatos();
  vm.runInContext(leer('Assets/js/funciones/equipos.js'), ctx);
  return { ctx, E: ctx.SitialEquipos };
}

// Todo el código del inicio y las secciones: index.html + Pages/ + Assets/js/app/ + su hoja de estilos
export const codigoApp = () => ['index.html', ...['Historial_Eventos', 'Historial_Medallas', 'Olimpiada_Cubana', 'Honor_Merece', 'Contacto'].map((n) => 'Pages/' + n + '.html'),
  ...readdirSync(join(RAIZ, 'Assets/js/app')).map((n) => 'Assets/js/app/' + n), 'Assets/css/app.css'].map(leer).join('\n');

// Extrae una función de la app por su nombre (hasta la siguiente función dada)
export function funcionDeIndex(nombre, hasta) {
  const html = codigoApp();
  const a = html.indexOf('function ' + nombre), b = html.indexOf(hasta, a);
  if (a < 0 || b < 0) throw new Error('No se encontró ' + nombre);
  return new Function(html.slice(a, b) + '\nreturn ' + nombre + ';')();
}
