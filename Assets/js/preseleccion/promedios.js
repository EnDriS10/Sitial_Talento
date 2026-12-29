// Cálculos de la Preselección Nacional. Lo usan el servidor (api/) y los datos de ejemplo.
//   promedio = Σ(peso × nota / nota_maxima × 100) / Σ(peso)
//   'NP' (no se presentó) cuenta 0 · 'PEND' o sin nota (pendiente de calificar) no cuenta.
//   Empates: misma posición y se salta la siguiente (1, 2, 2, 4).

export const claveNota = (participante, evaluacion) => participante + '|' + evaluacion;

export function promedio(evaluaciones, nota) {
  let suma = 0, pesos = 0, pendientes = 0;
  for (const e of evaluaciones) {
    const n = nota(e.id);
    if (n === 'NP') pesos += e.peso;
    else if (typeof n === 'number') { suma += e.peso * n / e.nota_maxima * 100; pesos += e.peso; }
    else pendientes++;
  }
  return { promedio: pesos > 0 ? Math.round(suma / pesos * 100) / 100 : null, pendientes };
}

// Tabla de una etapa: solo quienes tienen algo anotado en ella (nota, NP o PEND)
export function tablaEtapa(datos, etapaId) {
  const evs = datos.evaluaciones.filter((e) => e.etapa === etapaId);
  const filas = [];
  for (const p of datos.participantes) {
    const nota = (eid) => datos.notas[claveNota(p.id, eid)];
    if (!evs.some((e) => nota(e.id) !== undefined)) continue;
    const r = promedio(evs, nota);
    filas.push({
      pid: p.id,
      notas: Object.fromEntries(evs.map((e) => [e.id, nota(e.id) === undefined ? 'PEND' : nota(e.id)])),
      asistio: evs.some((e) => { const n = nota(e.id); return n !== undefined && n !== 'NP'; }),
      promedio: r.promedio,
      provisional: r.pendientes > 0,
      posicion: null,
    });
  }
  filas.sort((a, b) => (b.promedio ?? -1) - (a.promedio ?? -1));
  filas.forEach((f, i) => {
    if (f.promedio === null) return;
    f.posicion = i > 0 && filas[i - 1].promedio === f.promedio ? filas[i - 1].posicion : i + 1;
  });
  return filas;
}

// «2027-03-10T09:00» en hora de Cuba → instante real (ms). Tiene en cuenta el horario de verano.
export function cubaAUtc(local) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/.exec(local || '');
  if (!m) return NaN;
  const comoUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Havana', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  const desfase = (t) => {
    const p = Object.fromEntries(f.formatToParts(t).map((x) => [x.type, x.value]));
    return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  const t = comoUtc - desfase(comoUtc);
  return comoUtc - desfase(t);
}
