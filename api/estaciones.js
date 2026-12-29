// GET /api/estaciones?year=2027 — equinoccios y solsticios según el US Naval Observatory.
// Pasa por aquí (y no desde el navegador) para que la CDN de Vercel guarde la respuesta:
// los instantes de un año no cambian. Sin claves. Ver Assets/js/temporadas/astronomia.js
export const config = { runtime: 'nodejs' };

const USNO = 'https://aa.usno.navy.mil/api/seasons?year=';
const POR_MES = { 3: 'primavera', 6: 'verano', 9: 'otono', 12: 'invierno' };

/** Respuesta del USNO (horas en UT) -> [{ estacion, instante ISO }]. Lanza si no están los cuatro. */
export function normalizar(json) {
  const eventos = (json?.data || [])
    .filter(e => /^(equinox|solstice)$/i.test(e.phenom))
    .map(e => {
      const [h, m] = String(e.time).split(':').map(n => parseInt(n, 10));
      const t = Date.UTC(+e.year, +e.month - 1, +e.day, h, m);
      return { estacion: POR_MES[+e.month], instante: Number.isNaN(t) ? null : new Date(t).toISOString() };
    })
    .filter(e => e.estacion && e.instante);
  if (new Set(eventos.map(e => e.estacion)).size !== 4) throw new Error('faltan acontecimientos');
  return eventos;
}

export default async function handler(req, res) {
  const year = Number(new URL(req.url, 'http://x').searchParams.get('year'));
  const enviar = (estado, cuerpo, cache) => {
    res.statusCode = estado;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', cache);
    res.end(JSON.stringify(cuerpo));
  };
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return enviar(400, { error: 'year' }, 'no-store');
  try {
    const r = await fetch(USNO + year, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('USNO ' + r.status);
    enviar(200, { year, eventos: normalizar(await r.json()) },
      'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=31536000');
  } catch (e) {
    console.warn('estaciones:', e.message);
    enviar(502, { error: 'usno' }, 'no-store');
  }
}
