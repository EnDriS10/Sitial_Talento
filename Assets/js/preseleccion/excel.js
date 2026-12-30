// Excel de una selectiva: columnas «Nombre», «Provincia» y una por pregunta.
// La primera fila de datos, «Máximo», dice cuánto vale cada pregunta.
// Con un solo error no se importa nada. La misma lectura sirve para pegar desde Excel.

const texto = (v) => String(v ?? '').trim();
export const sinTildes = (v) => texto(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
export const numero = (v) => (typeof v === 'number' ? v : /^\d+([.,]\d+)?$/.test(texto(v)) ? Number(texto(v).replace(',', '.')) : NaN);

export function validarHoja(filas) {
  const errores = [];
  const fallo = (fila, msg) => errores.push({ fila, msg });
  const cab = (filas[0] || []).map(sinTildes);
  const cNombre = cab.indexOf('nombre'), cProv = cab.indexOf('provincia');
  if (cNombre < 0) return { errores: [{ fila: 1, msg: 'falta la columna «Nombre»' }] };
  const cols = cab.map((c, i) => i).filter((i) => i !== cNombre && i !== cProv && cab[i] !== '');
  if (!cols.length) return { errores: [{ fila: 1, msg: 'no hay columnas de preguntas' }] };

  const datos = filas.slice(1).map((f, i) => ({ fila: i + 2, f })).filter((x) => x.f.some((v) => texto(v) !== ''));
  const filaMax = datos.find((x) => sinTildes(x.f[cNombre]) === 'maximo');
  if (!filaMax) return { errores: [{ fila: 2, msg: 'falta la fila «Máximo» con el valor de cada pregunta' }] };
  const preguntas = cols.map((c) => ({ max: numero(filaMax.f[c]) }));
  preguntas.forEach((q, i) => { if (!(q.max > 0)) fallo(filaMax.fila, `el máximo de «${texto(filas[0][cols[i]])}» debe ser mayor que 0`); });

  const lista = [], vistos = new Set();
  for (const { fila, f } of datos) {
    if (f === filaMax.f) continue;
    const nombre = texto(f[cNombre]);
    if (!nombre) { fallo(fila, 'hay notas sin nombre'); continue; }
    if (vistos.has(sinTildes(nombre))) fallo(fila, `«${nombre}» está repetido`);
    vistos.add(sinTildes(nombre));
    const puntos = cols.map((c, i) => {
      if (texto(f[c]) === '') return null;
      const n = numero(f[c]);
      if (!(n >= 0) || n > preguntas[i].max) fallo(fila, `nota «${texto(f[c])}» fuera de rango en «${texto(filas[0][c])}» (0–${preguntas[i].max})`);
      return n;
    });
    lista.push({ nombre, provincia: cProv < 0 ? '' : texto(f[cProv]), puntos });
  }
  if (!lista.length) fallo(2, 'no hay estudiantes');
  return errores.length ? { errores } : { errores, preguntas, filas: lista };
}

export function leerLibro(XLSX, buffer) {
  const libro = XLSX.read(new Uint8Array(buffer), { type: 'array' });
  return validarHoja(XLSX.utils.sheet_to_json(libro.Sheets[libro.SheetNames[0]], { header: 1, raw: true, defval: '', blankrows: true }));
}

export function crearPlantilla(XLSX, preguntas, filas) {
  const hoja = XLSX.utils.aoa_to_sheet([
    ['Nombre', 'Provincia', ...preguntas.map((q, i) => 'P' + (i + 1))],
    ['Máximo', '', ...preguntas.map((q) => q.max)],
    ...filas.map((f) => [f.nombre, f.provincia, ...preguntas.map((q, i) => f.puntos[i] ?? '')]),
  ]);
  hoja['!cols'] = [{ wch: 32 }, { wch: 18 }];
  const libro = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(libro, hoja, 'Notas');
  return XLSX.write(libro, { type: 'array', bookType: 'xlsx' });
}
