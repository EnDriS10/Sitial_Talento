// ════════════════════════════════════════════════════════════════════
// GET /api/stats — visitas del sitio para el Inicio (Vercel Web Analytics)
// ════════════════════════════════════════════════════════════════════
// El token vive SOLO aquí, como variable de entorno (ver .env.example).
// Los umbrales se aplican en el servidor: lo que no llega al mínimo ni
// siquiera sale de aquí (la página esconde esa tarjeta).
// Salida: { estado, mes:{visitantes,dias[]}|null, paises:[{c,v}]|null,
//           reto:{id,visitantes}|null }
// «estado» sirve para diagnosticar: ok | sin-configurar | error-<código>
// ════════════════════════════════════════════════════════════════════
export const config = { runtime: 'nodejs' };

const API = 'https://api.vercel.com/v1/query/web-analytics/visits/';
const DIA = 86400000;
const num = (v, def) => (Number.isFinite(Number(v)) && v !== '' && v != null ? Number(v) : def);

async function pedir(ruta, params, token) {
  const r = await fetch(API + ruta + '?' + new URLSearchParams(params), {
    headers: { Authorization: 'Bearer ' + token },
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) throw Object.assign(new Error('Web Analytics ' + r.status), { status: r.status });
  return (await r.json()).data;
}

/** Aplica los umbrales a las respuestas de la API (función pura, ver tests). */
export function resumir({ total, dias, paises, rutas }, min) {
  const visitantes = (total && total.visitors) || 0;
  const suficiente = visitantes >= min.visitas;

  const lista = (paises || [])
    .filter((p) => /^[A-Z]{2}$/.test(p.country || '') && p.visitors > 0)
    .map((p) => ({ c: p.country, v: p.visitors }))
    .sort((a, b) => b.v - a.v);

  // Cada problema tiene 3 pestañas (3 direcciones): se toma la más visitada
  const problemas = new Map();
  for (const f of rutas || []) {
    const m = /^\/Banco_Problemas\/([\w-]+)(?:\/[\w-]+)?\/?$/.exec(f.requestPath || '');
    if (m) problemas.set(m[1], Math.max(problemas.get(m[1]) || 0, f.visitors || 0));
  }
  const [reto] = [...problemas].sort((a, b) => b[1] - a[1]);

  return {
    mes: suficiente
      ? { visitantes, dias: (dias || []).map((d) => d.visitors || 0) }
      : null,
    paises: suficiente && lista.length >= min.paises ? lista : null,
    reto: reto && reto[1] >= min.reto ? { id: reto[0], visitantes: reto[1] } : null,
  };
}

function responder(res, cuerpo, segundos) {
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': `public, max-age=0, s-maxage=${segundos}, stale-while-revalidate=86400`,
  });
  res.end(JSON.stringify(cuerpo));
}

export default async function handler(req, res) {
  const env = process.env;
  const token = env.STATS_TOKEN;
  const projectId = env.STATS_PROJECT_ID || env.VERCEL_PROJECT_ID;
  const vacio = { mes: null, paises: null, reto: null };
  if (!token || !projectId) return responder(res, { estado: 'sin-configurar', ...vacio }, 300);

  // El plan gratuito guarda un mes: se piden los últimos 30 días
  const hasta = Date.now();
  const base = { projectId, since: new Date(hasta - 29 * DIA).toISOString().slice(0, 10), until: new Date(hasta).toISOString() };
  if (env.STATS_TEAM_ID) base.teamId = env.STATS_TEAM_ID;

  try {
    const [total, dias, paises, rutas] = await Promise.all([
      pedir('count', base, token),
      pedir('aggregate', { ...base, by: 'day', limit: '100' }, token),
      pedir('aggregate', { ...base, by: 'country', limit: '100' }, token),
      pedir('aggregate', { ...base, by: 'requestPath', limit: '100', filter: "startswith(requestPath,'/Banco_Problemas/')" }, token),
    ]);
    const min = {
      visitas: num(env.STATS_MIN_VISITAS, 50),
      paises: num(env.STATS_MIN_PAISES, 3),
      reto: num(env.STATS_MIN_RETO, 10),
    };
    return responder(res, { estado: 'ok', ...resumir({ total, dias, paises, rutas }, min) }, 3600);
  } catch (e) {
    console.error('[stats]', e.message);
    return responder(res, { estado: 'error-' + (e.status || 'red'), ...vacio }, 300);
  }
}
