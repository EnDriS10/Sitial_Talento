// Única puerta del navegador al servidor. La sesión va en una cookie que el código no puede leer.
export async function pedir(accion, datos, consulta = {}) {
  const url = '/api/cuenta?' + new URLSearchParams({ a: accion, ...consulta });
  const r = await fetch(url, datos === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos),
  });
  const j = await r.json().catch(() => ({ error: 'No hay conexión con el Sitial.' }));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Algo falló.'), { estado: r.status });
  return j;
}
