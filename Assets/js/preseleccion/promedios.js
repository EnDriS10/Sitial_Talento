// Cálculos de la Preselección Nacional (los usan la página, el panel y los tests).
//   Nota de una selectiva = suma de las preguntas / suma de los máximos × 100.
//   Pregunta en blanco = 0. Fila entera en blanco = no se presentó.
//   Resultado general = media de todas las selectivas publicadas (la que falte cuenta 0),
//   y solo aparece cuando hay al menos las que fije el moderador.
//   Empates: misma posición y se salta la siguiente (1, 2, 2, 4).

const dos = (n) => Math.round(n * 100) / 100;

export function notaFila(preguntas, puntos) {
  if (!puntos || !puntos.some((p) => typeof p === 'number')) return null;
  const max = preguntas.reduce((s, q) => s + q.max, 0);
  const total = preguntas.reduce((s, q, i) => s + (typeof puntos[i] === 'number' ? puntos[i] : 0), 0);
  return max > 0 ? { total: dos(total), max: dos(max), porciento: dos(total / max * 100) } : null;
}

function posiciones(filas) {
  filas.sort((a, b) => b.porciento - a.porciento || a.nombre.localeCompare(b.nombre, 'es'));
  filas.forEach((f, i) => { f.posicion = i > 0 && filas[i - 1].porciento === f.porciento ? filas[i - 1].posicion : i + 1; });
  return filas;
}

export function rankingSelectiva(selectiva, participantes) {
  return posiciones(participantes.flatMap((p) => {
    const n = notaFila(selectiva.preguntas, selectiva.puntos[p.id]);
    return n ? [{ nombre: p.nombre, provincia: p.provincia, puntos: selectiva.preguntas.map((q, i) => selectiva.puntos[p.id][i] ?? null), ...n }] : [];
  }));
}

export function rankingGeneral(selectivas, participantes, minimo) {
  if (!selectivas.length || selectivas.length < minimo) return [];
  return posiciones(participantes.flatMap((p) => {
    const notas = selectivas.map((s) => notaFila(s.preguntas, s.puntos[p.id]));
    if (notas.every((n) => !n)) return [];
    return [{ nombre: p.nombre, provincia: p.provincia, notas: notas.map((n) => (n ? n.porciento : null)), porciento: dos(notas.reduce((s, n) => s + (n ? n.porciento : 0), 0) / selectivas.length) }];
  }));
}
