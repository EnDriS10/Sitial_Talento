// Servidor local para probar el sitio + el chatbot SIN Vercel.
//   MISTRAL_API_KEY=tu_clave node scripts/chat-dev.mjs
//   → http://localhost:3000
// Sirve los archivos estáticos del repo (con 404.html para rutas bonitas) y
// monta api/chat.js con la misma firma que usa Vercel.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import chat from '../api/chat.js';
import tutor from '../api/tutor.js';
import stats from '../api/stats.js';
import estaciones from '../api/estaciones.js';
import preseleccion from '../api/preseleccion.js';
import preseCorreo from '../api/preseleccion-correo.js';
import avisos from '../api/avisos.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 3000);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.pdf': 'application/pdf', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon' };
// Las mismas reglas de direcciones que usa Vercel
const REGLAS = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')).rewrites
  .filter((r) => !r.destination.startsWith('/api/'))
  .map((r) => [new RegExp('^' + r.source.replace(/\./g, '\\.').replace(/\/:\w+\*/g, '(/.*)?').replace(/:\w+/g, '[^/]+') + '$'), r.destination]);

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/stats') return stats(req, res);
  if (url.pathname === '/api/avisos') return avisos(req, res);
  if (url.pathname === '/api/estaciones') return estaciones(req, res);
  if (url.pathname === '/api/preseleccion') return preseleccion(req, res);
  if (url.pathname === '/api/preseleccion-correo') return preseCorreo(req, res);
  if (url.pathname === '/api/chat' || url.pathname === '/api/tutor') {
    if (req.method === 'POST') {
      const partes = []; for await (const c of req) partes.push(c);
      try { req.body = JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'); } catch (e) { req.body = {}; }
    }
    return (url.pathname === '/api/tutor' ? tutor : chat)(req, res);
  }
  let p = decodeURIComponent(url.pathname);
  if (!fs.existsSync(path.join(ROOT, p)) || p === '/') p = (REGLAS.find(([rx]) => rx.test(p)) || [null, p])[1];
  if (p.endsWith('/')) p += 'index.html';
  let f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    const nf = fs.readFileSync(path.join(ROOT, '404.html'));
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(nf);
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`Sitial en http://localhost:${PORT}  (proveedores: ${Object.keys(process.env).filter((k) => /_API_KEY$/.test(k)).join(', ') || 'ninguno — define MISTRAL_API_KEY'})`));
