// Qué estación empieza hoy (según la hora local de cada visitante) y qué suena ese día.
// Los instantes vienen de /api/estaciones (USNO) y se guardan en el navegador.
const CLAVE = 'temp-astro';
const REINTENTO = 6 * 3600e3;   // si falla, no insistir en cada recarga

/** AAAA-MM-DD en la zona horaria del dispositivo. */
export function diaLocal(f) {
  const d = n => String(n).padStart(2, '0');
  return `${f.getFullYear()}-${d(f.getMonth() + 1)}-${d(f.getDate())}`;
}

/** Estación cuyo comienzo cae en el día local de `ahora` (o en los `dias` que empiezan ahí). */
export function estacionDeHoy(eventos, ahora, dias = 1) {
  const hoy = diaLocal(ahora);
  for (const e of eventos) {
    const d = new Date(e.instante);
    for (let i = 0; i < dias; i++) {
      if (diaLocal(new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)) === hoy) return e.estacion;
    }
  }
  return null;
}

function leer(almacen) {
  try { return JSON.parse(almacen.getItem(CLAVE)) || {}; } catch { return {}; }
}

/** Acontecimientos del año de `ahora` (y del siguiente si ya pasaron todos). */
export async function acontecimientos(ahora, { pedir = fetch, almacen = globalThis.localStorage, reloj = Date.now() } = {}) {
  const guardado = leer(almacen);
  const anio = async y => {
    if (guardado[y]) return guardado[y];
    if (reloj - (guardado.fallo || 0) < REINTENTO) return [];
    try {
      const r = await pedir(new URL(`../../../api/estaciones?year=${y}`, import.meta.url), { signal: AbortSignal.timeout(5000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const { eventos } = await r.json();
      if (eventos?.length !== 4) throw new Error('incompleto');
      guardado[y] = eventos;
      delete guardado.fallo;
    } catch (e) {
      console.warn('Temporadas (astronomía):', e.message);
      guardado.fallo = reloj;
    }
    try { almacen.setItem(CLAVE, JSON.stringify(guardado)); } catch {}
    return guardado[y] || [];
  };
  const y = ahora.getFullYear();
  const lista = await anio(y);
  const quedan = lista.some(e => new Date(e.instante) > ahora);
  return lista.length && !quedan ? [...lista, ...await anio(y + 1)] : lista;
}

// ── Qué pista le toca a cada visitante ──────────────────────────
const ELECCION = 'temp-musica-eleccion';

/** Sorteo con pesos. No repite dos veces seguidas una pista que no sea la principal. */
export function sortear(opciones, anterior, azar = Math.random) {
  const posibles = opciones.filter((o, i) => i === 0 || o.id !== anterior);
  let n = azar() * posibles.reduce((s, o) => s + o.peso, 0);
  return posibles.find(o => (n -= o.peso) < 0) || posibles[0];
}

/** Mantiene la misma pista durante `horas`, aunque se recargue o haya varias pestañas. */
export function elegirPista(opciones, ahora, horas, { almacen = globalThis.localStorage, azar = Math.random } = {}) {
  let previa = null;
  try { previa = JSON.parse(almacen.getItem(ELECCION)); } catch {}
  const t = ahora.getTime();
  const vigente = previa && previa.dia === diaLocal(ahora) && t < previa.hasta && opciones.find(o => o.id === previa.id);
  if (vigente) return vigente;
  const nueva = sortear(opciones, previa?.id, azar);
  try { almacen.setItem(ELECCION, JSON.stringify({ id: nueva.id, dia: diaLocal(ahora), hasta: t + horas * 3600e3 })); } catch {}
  return nueva;
}
