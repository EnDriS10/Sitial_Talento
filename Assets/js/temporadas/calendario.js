export const EVENTOS = [
  // id, desde, hasta (MM-DD), prioridad, efecto, decoración
  { id: 'anio-nuevo',   desde: '12-31', hasta: '01-02', p: 100, efecto: 'fuegos' },
  { id: 'nieve-navidad',desde: '12-15', hasta: '12-26', p: 90,  efecto: 'nieve', deco: 'navidad' },
  { id: 'navidad',      desde: '12-27', hasta: '01-06', p: 80,  deco: 'navidad' },
  { id: 'halloween',    desde: '10-25', hasta: '10-31', p: 70,  deco: 'halloween' },
  { id: 'trabajadores', desde: '05-01', hasta: '05-01', p: 70,  deco: 'trabajo' },
  { id: 'amor',         desde: '02-14', hasta: '02-14', p: 60, deco: 'amor' },
  { id: 'mujer',        desde: '03-08', hasta: '03-08', p: 60, deco: 'cristales' },
  { id: 'cumple',       desde: '03-10', hasta: '03-10', p: 60, deco: 'cumple' }, // nació en 2026
  { id: 'mol',          desde: '10-23', hasta: '10-23', p: 60, deco: 'mol' },
  { id: 'pi',           desde: '03-14', hasta: '03-14', p: 60, deco: 'pi' },
  { id: 'estudiante',   desde: '11-17', hasta: '11-17', p: 60, deco: 'cafe' },
  { id: 'finlay',       desde: '12-03', hasta: '12-03', p: 60, deco: 'finlay' },
  { id: 'capsula',      desde: '12-26', hasta: '12-31', p: 50, deco: 'capsula' },
  { id: 'capsula-abre', desde: '01-01', hasta: '01-07', p: 50, deco: 'capsula' },
  { id: 'ciencia-cuba', desde: '01-15', hasta: '01-15', p: 60, deco: 'microscopio' },
  { id: 'educador',     desde: '12-22', hasta: '12-22', p: 50, deco: 'birrete' },
  ...['02-08', '02-28', '05-12', '07-25', '08-26', '11-07'].map(d => ({ id: 'quimico-' + d, desde: d, hasta: d, p: 55, deco: 'quimico' })),
  { id: 'primavera',    desde: '03-20', hasta: '03-26', p: 10,  efecto: 'petalos' },
  { id: 'verano',       desde: '06-21', hasta: '06-27', p: 10,  efecto: 'sol' },
  { id: 'otonio',       desde: '09-22', hasta: '09-28', p: 10,  efecto: 'hojas' },
  { id: 'invierno',     desde: '12-21', hasta: '12-27', p: 10,  efecto: 'nieve' }
];

export function mmdd(f) {
  const d = n => String(n).padStart(2, '0');
  return `${d(f.getMonth() + 1)}-${d(f.getDate())}`;
}

export function enRango(hoy, desde, hasta) {
  return desde <= hasta ? hoy >= desde && hoy <= hasta
                        : hoy >= desde || hoy <= hasta; // cruza de año
}

export function eventosActivos(fecha, lista = EVENTOS) {
  return lista.filter(e => enRango(mmdd(fecha), e.desde, e.hasta))
              .sort((a, b) => b.p - a.p);
}

// Fecha de la visita. ?fecha=AAAA-MM-DD sirve para ver cualquier día; si no es válida, se usa hoy.
export function fechaDeVisita(url, ahora = new Date()) {
  const q = new URL(url, 'https://x.invalid').searchParams.get('fecha');
  if (!q || !/^\d{4}-\d{2}-\d{2}$/.test(q)) return ahora;
  const f = new Date(q + 'T12:00:00');
  return isNaN(f) ? ahora : f;
}
