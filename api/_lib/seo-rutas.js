// Título y descripción de las direcciones de subsección, para que Google y las
// vistas previas los reciban ya en el HTML (sin esperar al JavaScript).
const EVENTOS = {
  IChO: ['IChO Cuba — Medallistas cubanos en la Olimpiada Internacional de Química', 'Historial completo de la participación y las medallas de Cuba en la Olimpiada Internacional de Química (IChO), año por año.'],
  IMChO: ['IMChO Cuba — Olimpiada Internacional Mendeléiev de Química', 'Resultados y medallistas cubanos en la Olimpiada Internacional Mendeléiev de Química.'],
  OIAQ: ['OIAQ Cuba — Olimpiada Iberoamericana de Química', 'Resultados y medallistas cubanos en la Olimpiada Iberoamericana de Química.'],
  OCACQ: ['OCACQ Cuba — Olimpiada Centroamericana y del Caribe de Química', 'Resultados y medallistas cubanos en la Olimpiada Centroamericana y del Caribe de Química.'],
  Otros: ['Otras olimpiadas de química — Cuba', 'Resultados de Cuba en otras olimpiadas y concursos internacionales de química.'],
};
const CNQ = {
  Ranking: ['Ranking del Concurso Nacional de Química — Cuba', 'Resultados y medallas del Concurso Nacional de Química de Cuba, año por año.'],
  Concursos: ['Exámenes del Concurso Nacional de Química de Cuba', 'Exámenes, soluciones y problemas preparatorios del Concurso Nacional de Química de Cuba desde 1990.'],
  Equipos: ['Equipos cubanos en las olimpiadas de química, por año', 'Los equipos de Cuba de cada año: participantes, medallas y profesores.'],
  Estadisticas: ['Estadísticas del Concurso Nacional de Química por provincia', 'Medallas y preselecciones de cada provincia de Cuba en el Concurso Nacional de Química.'],
};
const HONOR = {
  Entrenadores: ['Entrenadores cubanos de química — Honor a Quien Honor Merece', 'Los entrenadores detrás de los resultados de Cuba en las olimpiadas de química.'],
  Proceres: ['Próceres de la química cubana — Honor a Quien Honor Merece', 'Perfiles de científicos y próceres de la química en Cuba.'],
};

// Devuelve { pagina, ruta, title, description } o null
export function seoDeRuta(pathname) {
  const [seccion, sub, extra, ...resto] = pathname.split('/').filter(Boolean);
  if (resto.length) return null;
  const ver = (tabla) => (Object.hasOwn(tabla, sub || '') ? tabla[sub] : null);
  let pagina, t;
  if (seccion === 'Historial_Eventos' && !extra) { pagina = seccion; t = ver(EVENTOS); }
  else if (seccion === 'Honor_Merece' && !extra) { pagina = seccion; t = ver(HONOR); }
  else if (seccion === 'Olimpiada_Cubana') {
    pagina = seccion; t = ver(CNQ);
    if (t && sub === 'Ranking' && /^(19|20)\d\d$/.test(extra || '')) {
      t = [`Resultados del Concurso Nacional de Química ${extra} — Cuba`, `Medallas, notas y ranking del Concurso Nacional de Química de Cuba ${extra}, por grado.`];
    }
  }
  if (!t) return null;
  return { pagina, ruta: '/' + [seccion, sub, extra].filter(Boolean).join('/'), title: `${t[0]} | Sitial de Talentos`, description: t[1] };
}
