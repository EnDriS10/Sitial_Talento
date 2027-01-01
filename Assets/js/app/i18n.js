
// ════════════════════════════════════════════════════════════════════
// INTERNACIONALIZACIÓN COMPLETA  (ES ↔ EN)
// ════════════════════════════════════════════════════════════════════
window._lang = (function() {
    try {
        const guardado = localStorage.getItem('lang');
        if (guardado) return guardado;
        const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || 'es').toLowerCase();
        return navLang.startsWith('en') ? 'en' : 'es';
    } catch(e) { return 'es'; }
})();

// T() — función global de traducción usada en toda la app
function T(key) {
    return (_i18n[window._lang] || _i18n.es)[key] || (_i18n.es)[key] || key;
}

const _i18n = {
    // ─────────────────────────────────────────
    es: {
        // Metadata
        'page.title':               'Talentos Cubanos — Olimpiadas de Química',
        'page.lang':                'es',
        // Header
        'header.eyebrow':           'Olimpiadas de Química · Cuba',
        'header.subtitle':          'Reconociendo la excelencia de estudiantes cubanos en <strong>Olimpiadas de Química</strong>',
        // Nav / secciones
        'nav.home':                 'Inicio',
        'nav.eventos':              'Historial por Eventos',
        'nav.sitial':               'Historial por Medallas',
        'nav.honor':                'Honor a quien Honor Merece',
        'nav.banco':                'Banco de Problemas',
        'nav.noticias':             'Noticias y Entrevistas',
        'nav.media':                'Media',
        'nav.contacto':             'Enlaces y Contacto',
        'nav.buscar':               'Buscar',
        // Compartir foto
        'share.title':              'Compartir',
        'share.copyLink':           'Copiar enlace',
        'share.more':               'Más',
        'equipo.ver':               'Ver equipo →',
        // CNQ
        'nav.cnq':                  'Olimpiada Cubana de Química',
        'nav.preseleccion':         'Preselección Nacional',
        'home.t.preseleccion':      'Selectivas, ranking, exámenes y materiales',
        'cnq.title':                'Olimpiada Cubana de Química',
        'cnq.sub':                  'Concurso Nacional de Química · Cuba — décimo, onceno y duodécimo grado',
        'cnq.note':                 '¹ Resultados de las últimas ediciones del Concurso Nacional de Química (CNQ) disponibles a partir de 2017.',
        'cnq.btn.ranking':          'Ranking de Resultados',
        'cnq.btn.ranking.desc':     'Tabla completa de medallistas y puntajes por grado y año',
        'cnq.btn.concurso':         'Concurso Nacional',
        'cnq.btn.concurso.desc':    'Exámenes, soluciones y resultados oficiales por edición',
        'cnq.btn.estadisticas':     'Estadísticas por Provincias',
        'cnq.btn.estadisticas.desc':'Resultados y medallas por provincia, en histogramas y tablas',
        'cnq.btn.equipos':'Equipos Internacionales',
        'cnq.btn.equipos.desc':'Los equipos cubanos de cada año: IChO, OIAQ, OCACQ y más',
        'cnq.equipos.title':'Equipos Internacionales',
        'home.prep.eyebrow':'Concurso Nacional de Química',
        'home.prep.title':'Problemas Preparatorios',
        'home.prep.text':'Aquí está el Problema Preparatorio anual.',
        'home.prep.view':'👁 Ver aquí',
        'home.prep.download':'⬇ Descargar',
        'home.prep.open':'↗ Abrir',
        'stats.title':              'Estadísticas por Provincias',
        'stats.modo.cnq':           'Concurso Nacional (CNQ)',
        'stats.modo.intl':          'Olimpiadas Internacionales',
        'stats.label.olimpiada':    'Olimpiada:',
        'stats.label.periodo':      'Periodo:',
        'stats.ol.general':         '🌐 General (todas)',
        'stats.ol.otras':           '🌐 Otras',
        'stats.chart1.title':       'Resultados por Provincia',
        'stats.chart1.sub':         'Cantidad total de participantes registrados y de medallas obtenidas (incluye menciones) por provincia',
        'stats.chart1.sub.cnq':     'Cantidad de medallas obtenidas (incluye menciones) por provincia en el Concurso Nacional',
        'stats.chart.medallas.title':'Medallas por Provincia',
        'stats.chart.medallas.sub': 'Cantidad de medallas obtenidas (incluye menciones) por provincia',
        'stats.chart2.title':       'Puntuación Ponderada por Provincia',
        'stats.chart2.sub':         'Oro = 3 pts · Plata = 2 pts · Bronce = 1 pt · Mención = 0.5 pts',
        'stats.chart3.title':       'Puntuación por Tipo de Olimpiada',
        'stats.chart3.sub':         'Cada olimpiada pesa distinto según su nivel de exigencia — por eso una medalla en una y en otra no valen igual. La escala usada, de menor a mayor:',
        'stats.ponderado.nombre.ocacq': 'Centroamericana',
        'stats.ponderado.nombre.otras': 'Otras Olimpiadas',
        'stats.ponderado.nombre.oiaq':  'Iberoamericana',
        'stats.ponderado.nombre.imcho': 'IMChO',
        'stats.ponderado.nombre.icho':  'IChO',
        'stats.axis.cantidad':      'Cantidad',
        'stats.axis.puntos':        'Puntos',
        'stats.axis.provincia':     'Provincia',
        'stats.serie.total':        'Participaciones totales',
        'stats.serie.medallas':     'Medallas totales',
        'stats.serie.oro':          'Oro',
        'stats.serie.plata':        'Plata',
        'stats.serie.bronce':       'Bronce',
        'stats.serie.mencion':      'Mención',
        'stats.serie.puntos':       'Puntos ponderados',
        'stats.serie.ponderado':    'Puntuación ponderada',
        'stats.th.prov':            'Provincia',
        'stats.th.total':           'Participaciones',
        'stats.th.medallas':        'Medallas',
        'stats.th.mencion':         'Mención',
        'stats.th.puntos':          'Puntos',
        'stats.toggle.tabla':       'Ver como tabla',
        'stats.toggle.chart':       'Ver como histograma',
        'stats.nota.desde':         'Datos del Concurso Nacional de Química disponibles a partir de',
        'cnq.ranking.title':        'Ranking — Concurso Nacional de Química',
        'cnq.concurso.title':       'Concurso Nacional — Exámenes y Soluciones',
        'cnq.label.grade':          'Grado:',
        'cnq.label.year':           'Año:',
        'cnq.label.edition':        'Edición:',
        'cnq.simulacro':            'Hacer un simulacro con cronómetro',
        'cnq.grade.all':            'Todos',
        'cnq.grade.9':            'Noveno',
        'cnq.grade.10':             'Décimo',
        'cnq.grade.11':             'Onceno',
        'cnq.grade.12':             'Duodécimo',
        'cnq.year.all':             'Todos',
        'cnq.sort.rank':            'Rank',
        'cnq.sort.pts':             'Puntaje',
        'cnq.cat.prep':             'Problemas Preparatorios',
        'cnq.cat.10':               '10° Grado',
        'cnq.cat.11':               '11° Grado',
        'cnq.cat.12':               '12° Grado',
        'cnq.cat.sol':              'Soluciones y Resultados',
        'cnq.source.link':          '🔗 Ver fuente original →',
        'cnq.pdf.prep.prob':        'Problemas Preparatorios',
        'cnq.pdf.prep.sol':         'Soluciones Preparatorias',
        'cnq.pdf.day1':             'Examen Día 1 (Común)',
        'cnq.pdf.day2':             'Examen Día 2',
        'cnq.pdf.solutions':        'Soluciones Generales',
        'cnq.pdf.results':          'Resultados',
        'cnq.pdf.download':         '⬇ Descargar',
        'cnq.pdf.preview':          '👁 Previsualizar',
        'cnq.pdf.nofile':           'Archivo no disponible para esta edición.',
        'cnq.pdf.both.all':         'Exámenes Día 1 y Día 2 — Todos los grados',
        'cnq.pdf.withsol':          'Incluye soluciones',
        'cnq.pdf.archive.hint':     'Archivo comprimido: descárgalo y descomprímelo para ver su contenido (no se puede previsualizar).',
        'cnq.pdf.altviewer':        '¿No carga? Probar con otro visor',
        'cnq.pdf.local.note':       'La previsualización de Word solo funciona en el sitio publicado (el visor necesita acceder al archivo por internet). Usa el botón de descarga.',
        'cnq.pdf.listerr':          'No se pudo cargar el listado de ediciones.',
        'cnq.pdf.retry':            'Reintentar',
        'cnq.psn':                  'Preselección',
        'cnq.th.grade':             'Grado',
        'cnq.th.school':            'Escuela',
        'cnq.th.pts':               'Puntos',
        'cnq.th.psn':               'PSN',
        'home.card.cnq':            'Rankings y exámenes del Concurso Nacional de Química — décimo, onceno y duodécimo grado',
        'honor.back2':              'Volver',
        // Stats bar
        'stats.participations':     'Participaciones',
        'stats.students':           'Estudiantes',
        'stats.gold':               'Oro 🥇',
        'stats.silver':             'Plata 🥈',
        'stats.bronze':             'Bronce 🥉',
        'stats.mention':            'Menciones 🎖',
        'stats.medals':             'Medallas',
        'stats.context.all':        'Totales en todas las olimpiadas',
        'stats.context.otras':      'Resultados en Otras Olimpiadas',
        'stats.context.evento':     'Resultados de ',
        // Inicio
        'home.welcome':             'Bienvenido al registro oficial de estudiantes cubanos que han representado a Cuba en las principales <strong>olimpiadas internacionales de química</strong>. Explora medallas, historias y legados de décadas de excelencia científica.',
        'home.card.eventos':        'Resultados detallados por olimpiada: IChO, IMChO, OIAQ y OCACQ',
        'home.card.sitial':         'Todos los estudiantes cubanos medallistas y mencionados en olimpiadas internacionales de química',
        'home.card.honor':          'Los entrenadores y profesores que forjaron la excelencia química cubana durante décadas',
        'home.card.banco':          'Problemas de química para entrenar por tu cuenta, organizados por dificultad y tema, con sus respuestas',
        'home.card.noticias':       'Crónicas, entrevistas y videos sobre las olimpiadas de química cubanas',
        'home.card.media':          'Fotos de eventos, equipos y momentos de las olimpiadas de química cubanas',
        'home.search':'Busca personas, equipos, años, problemas…',
        'home.chip.ranking':'Ranking del Nacional',
        'home.chip.concurso':'Exámenes del Nacional',
        'home.chip.problemas':'Banco de problemas',
        'home.chip.prep':'Problemas preparatorios',
        'home.chip.dia':'Problema del día',
        'home.icho.cal':'Añadir a mi calendario',
        'home.g.results':'Resultados y competidores',
        'home.g.learn':'Aprende y recuerda',
        'home.t.eventos':'Resultados por olimpiada y por año',
        'home.t.sitial':'Cada medallista y su cuadrito',
        'home.t.cnq':'Ranking, exámenes, estadísticas y equipos',
        'home.t.banco':'Problemas para entrenar, con solución',
        'home.t.honor':'Quienes forjaron la excelencia',
        'home.t.noticias':'Crónicas, entrevistas y videos',
        'home.t.media':'Fotos de equipos y eventos',
        'home.s.ranking':'Ranking',
        'home.s.concurso':'Concurso Nacional',
        'home.s.stats':'Estadísticas',
        'home.s.equipos':'Equipos',
        'home.innumbers':           'En <em>Números</em>',
        'home.yearsimpact':         'Años de impacto',
        'home.countries':           'Países visitados',
        // Countdown
        'countdown.days':           'Días',
        'countdown.hours':          'Horas',
        'countdown.minutes':        'Minutos',
        'countdown.seconds':        'Segundos',
        // Sitial
        'sitial.title':             'Sitial de Honor',
        'sitial.sub':               'Estudiantes cubanos y sus logros históricos en olimpiadas de química',
        'sitial.filter.all':        'Todos',
        'sitial.search.placeholder':'🔎 Buscar estudiante…',
        'sitial.prov.placeholder':  '📍 Filtrar por provincia…',
        'sitial.prov.clear':        'Quitar filtro de provincia',
        'sitial.noresults':         'No se encontraron estudiantes.',
        // Tabla eventos
        'eventos.title':            'Resultados por Evento',
        'eventos.sub':              'Historial completo de participaciones y medallas por olimpiada',
        'eventos.label.olimpiada':  'Olimpiada:',
        'eventos.label.rol':        'Rol:',
        'eventos.sort':             'Ordenar:',
        'eventos.sort.year':        'Año',
        'eventos.sort.name':        'Nombre',
        'eventos.sort.medal':       'Medalla',
        'eventos.rol.estudiante':   '👨‍🎓 Estudiante',
        'eventos.rol.profesor':     '👨‍🏫 Profesor',
        'eventos.rol.todos':        '🏛️ Delegación',
        // Tabla encabezados
        'th.year':                  'Año',
        'th.num':                   'N°',
        'th.student':               'Estudiante',
        'th.participant':           'Participante',
        'th.teacher':               'Profesor',
        'th.province':              'Provincia',
        'th.medal':                 'Medalla',
        'th.rank':                  'Rank',
        'th.venue':                 'Sede',
        'th.role':                  'Rol',
        'th.olympiad':              'Olimpiada',
        // Tabla contenido
        'medal.gold':               'Medalla de Oro',
        'medal.silver':             'Medalla de Plata',
        'medal.bronze':             'Medalla de Bronce',
        'medal.mention':            'Mención Honorífica',
        'medal.participant':        'Participante',
        'tabla.nodata':             '⚗️ Datos próximamente disponibles',
        'tabla.noteachers':         '📋 Sin datos de profesores para esta olimpiada',
        'tabla.results.one':        ' resultado',
        'tabla.results.many':       ' resultados',
        'tabla.delegation':         '🏛️ Delegación ',
        'tabla.students.one':       ' estudiante',
        'tabla.students.many':      ' estudiantes',
        'tabla.teachers.one':       ' profesor',
        'tabla.teachers.many':      ' profesores',
        // Honor
        'honor.coaches.title':      'Entrenadores Nacionales',
        'honor.coaches.desc':       'Los maestros que, olimpiada tras olimpiada, forjaron campeones y pusieron el nombre de Cuba en el podio de la química mundial.',
        'honor.coaches.cta':        'Conocer sus historias →',
        'honor.coaches.badge':      'Entrenadores',
        'honor.scientists.title':   'Próceres de la Ciencia',
        'honor.scientists.desc':    'Figuras cimeras cuyo trabajo científico y legado intelectual han iluminado el desarrollo de la química en Cuba y más allá de sus fronteras.',
        'honor.scientists.cta':     'Descubrir su legado →',
        'honor.scientists.badge':   'Científicos',
        'honor.loading':            'cargando…',
        'honor.profiles.one':       ' perfil',
        'honor.profiles.many':      ' perfiles',
        'honor.readmore':           'Leer más →',
        'honor.back':               '← Volver',
        'honor.modal.title':        'Honor a quien Honor Merece',
        'honor.years.active':       'Años en activo',
        'honor.events.as.coach':    'Eventos como entrenador',
        'honor.events.as.student':  'Eventos como estudiante',
        'honor.honorlabel':         'Honor a quien Honor Merece',
        // Noticias
        'noticias.title':           'Noticias y Entrevistas',
        'noticias.sub':             'Lo último del mundo de la química olímpica cubana: crónicas, entrevistas y momentos que hacen historia.',
        'noticias.press':           'Prensa y Crónicas',
        'noticias.videos':          'Videos',
        'noticias.more.news':       'Ver más noticias',
        'noticias.more.videos':     'Ver más videos',
        'noticias.empty':           'Esta sección albergará noticias, crónicas y entrevistas con los concursantes.',
        'noticias.contribute':      '¿Tienes una historia que contar? Escríbenos a ',
        // Media
        'media.title':               '📸 Media',
        'media.sub':                 'Fotos de eventos y equipos',
        'media.empty':               'Aún no hay fotos publicadas en esta sección.',
        // Contacto
        'contacto.title':           '📌 Enlaces y Contacto',
        'contacto.sub':             'Recursos de interés y vías de comunicación',
        'contacto.contact':         'Contacto',
        'contacto.email.label':     'Correo electrónico',
        'contacto.links':           'Enlaces de Interés',
        'contacto.colabs':          'Colaboradores',
        // Filtros año
        'filtro.year.placeholder':  'Año',
        'filtro.year.label':        'Año:',
        // Footer
        'footer.news':              '📰 Noticias y Entrevistas',
        'footer.media':             '📸 Media',
        'footer.contact':           '📌 Enlaces y Contacto',
        'footer.copy':              '© 2026 · Sitial de Talentos Cubanos en Olimpiadas de Química',
        // Breadcrumb
        'bc.home':                  'Inicio',
        // Topbar
        'topbar.title':             'Talentos Cubanos · Química',
        // Utility
        'lang.btn':                 'EN',
        'lang.flag':                '🇬🇧',
        'theme.dark':               'Oscuro',
        'theme.light':              'Claro',
    },
    // ─────────────────────────────────────────
    en: {
        'page.title':               'Cuban Talents — Chemistry Olympiads',
        'page.lang':                'en',
        'header.eyebrow':           'Chemistry Olympiads · Cuba',
        'header.subtitle':          'Recognising the excellence of Cuban students in <strong>International Chemistry Olympiads</strong>',
        'nav.home':                 'Home',
        'nav.eventos':              'Results by Event',
        'nav.sitial':               'Hall of Medals',
        'nav.honor':                'Hall of Fame',
        'nav.banco':                'Problem Bank',
        'nav.noticias':             'News & Interviews',
        'nav.media':                'Media',
        'nav.contacto':             'Links & Contact',
        'nav.buscar':               'Search',
        // Share photo
        'share.title':              'Share',
        'share.copyLink':           'Copy link',
        'share.more':               'More',
        'equipo.ver':               'View team →',
        // CNQ
        'nav.cnq':                  'Cuban Chemistry Olympiad',
        'nav.preseleccion':         'National Pre-selection',
        'home.t.preseleccion':      'Selection exams, ranking and material',
        'cnq.title':                'Cuban Chemistry Olympiad',
        'cnq.sub':                  'National Chemistry Contest · Cuba — 10th, 11th and 12th grade',
        'cnq.note':                 '¹ Results from the most recent editions of the Cuban National Chemistry Contest (CNQ) available from 2017 onward.',
        'cnq.btn.ranking':          'Results Ranking',
        'cnq.btn.ranking.desc':     'Full table of medal winners and scores by grade and year',
        'cnq.btn.concurso':         'National Contest',
        'cnq.btn.concurso.desc':    'Exams, solutions and official results by edition',
        'cnq.btn.estadisticas':     'Statistics by Province',
        'cnq.btn.estadisticas.desc':'Results and medals by province, in histograms and tables',
        'cnq.btn.equipos':'International Teams',
        'cnq.btn.equipos.desc':'Cuba\'s teams each year: IChO, OIAQ, OCACQ and more',
        'cnq.equipos.title':'International Teams',
        'home.prep.eyebrow':'Cuban National Chemistry Contest',
        'home.prep.title':'Preparatory Problems',
        'home.prep.text':'Here is the annual Preparatory Problem set.',
        'home.prep.view':'👁 View here',
        'home.prep.download':'⬇ Download',
        'home.prep.open':'↗ Open',
        'stats.title':              'Statistics by Province',
        'stats.modo.cnq':           'National Contest (CNQ)',
        'stats.modo.intl':          'International Olympiads',
        'stats.label.olimpiada':    'Olympiad:',
        'stats.label.periodo':      'Period:',
        'stats.ol.general':         '🌐 General (all)',
        'stats.ol.otras':           '🌐 Other',
        'stats.chart1.title':       'Results by Province',
        'stats.chart1.sub':         'Total number of recorded participants and medals earned (mentions included) by province',
        'stats.chart1.sub.cnq':     'Number of medals earned (mentions included) by province in the National Contest',
        'stats.chart.medallas.title':'Medals by Province',
        'stats.chart.medallas.sub': 'Number of medals earned (mentions included) by province',
        'stats.chart2.title':       'Weighted Score by Province',
        'stats.chart2.sub':         'Gold = 3 pts · Silver = 2 pts · Bronze = 1 pt · Mention = 0.5 pts',
        'stats.chart3.title':       'Score by Olympiad Type',
        'stats.chart3.sub':         'Each olympiad carries a different weight based on its level of difficulty — a medal from one isn\'t equal to a medal from another. The scale used, from lowest to highest:',
        'stats.ponderado.nombre.ocacq': 'Central American',
        'stats.ponderado.nombre.otras': 'Other Olympiads',
        'stats.ponderado.nombre.oiaq':  'Ibero-American',
        'stats.ponderado.nombre.imcho': 'IMChO',
        'stats.ponderado.nombre.icho':  'IChO',
        'stats.axis.cantidad':      'Count',
        'stats.axis.puntos':        'Points',
        'stats.axis.provincia':     'Province',
        'stats.serie.total':        'Total participations',
        'stats.serie.medallas':     'Total medals',
        'stats.serie.oro':          'Gold',
        'stats.serie.plata':        'Silver',
        'stats.serie.bronce':       'Bronze',
        'stats.serie.mencion':      'Mention',
        'stats.serie.puntos':       'Weighted points',
        'stats.serie.ponderado':    'Weighted score',
        'stats.th.prov':            'Province',
        'stats.th.total':           'Participations',
        'stats.th.medallas':        'Medals',
        'stats.th.mencion':         'Mention',
        'stats.th.puntos':          'Points',
        'stats.toggle.tabla':       'View as table',
        'stats.toggle.chart':       'View as histogram',
        'stats.nota.desde':         'National Chemistry Contest data available from',
        'cnq.ranking.title':        'Ranking — Cuban National Chemistry Contest',
        'cnq.concurso.title':       'National Contest — Exams & Solutions',
        'cnq.label.grade':          'Grade:',
        'cnq.label.year':           'Year:',
        'cnq.label.edition':        'Edition:',
        'cnq.simulacro':            'Practise with a timer',
        'cnq.grade.all':            'All',
        'cnq.grade.9':            '9th',
        'cnq.grade.10':             '10th',
        'cnq.grade.11':             '11th',
        'cnq.grade.12':             '12th',
        'cnq.year.all':             'All',
        'cnq.sort.rank':            'Rank',
        'cnq.sort.pts':             'Score',
        'cnq.cat.prep':             'Preparatory Problems',
        'cnq.cat.10':               '10th Grade',
        'cnq.cat.11':               '11th Grade',
        'cnq.cat.12':               '12th Grade',
        'cnq.cat.sol':              'Solutions & Results',
        'cnq.source.link':          '🔗 View original source →',
        'cnq.pdf.prep.prob':        'Preparatory Problems',
        'cnq.pdf.prep.sol':         'Preparatory Solutions',
        'cnq.pdf.day1':             'Day 1 Exam (Common)',
        'cnq.pdf.day2':             'Day 2 Exam',
        'cnq.pdf.solutions':        'General Solutions',
        'cnq.pdf.results':          'Results',
        'cnq.pdf.download':         '⬇ Download',
        'cnq.pdf.preview':          '👁 Preview',
        'cnq.pdf.nofile':           'File not available for this edition.',
        'cnq.pdf.both.all':         'Day 1 & Day 2 Exams — All grades',
        'cnq.pdf.withsol':          'Includes solutions',
        'cnq.pdf.archive.hint':     'Compressed archive: download and extract it to see its contents (it cannot be previewed).',
        'cnq.pdf.altviewer':        'Not loading? Try another viewer',
        'cnq.pdf.local.note':       'Word preview only works on the published site (the viewer needs to reach the file over the internet). Use the download button.',
        'cnq.pdf.listerr':          'Could not load the editions list.',
        'cnq.pdf.retry':            'Retry',
        'cnq.psn':                  'National Pre-selection',
        'cnq.th.grade':             'Grade',
        'cnq.th.school':            'School',
        'cnq.th.pts':               'Score',
        'cnq.th.psn':               'PSN',
        'home.card.cnq':            'Rankings and exams from the Cuban National Chemistry Contest — 10th, 11th and 12th grade',
        'honor.back2':              'Back',
        'stats.participations':     'Participations',
        'stats.students':           'Students',
        'stats.gold':               'Gold 🥇',
        'stats.silver':             'Silver 🥈',
        'stats.bronze':             'Bronze 🥉',
        'stats.mention':            'Mentions 🎖',
        'stats.medals':             'Medals',
        'stats.context.all':        'Totals across all olympiads',
        'stats.context.otras':      'Results in Other Olympiads',
        'stats.context.evento':     'Results for ',
        'home.welcome':             'Welcome to the official record of Cuban students who have represented Cuba at the leading <strong>international chemistry olympiads</strong>. Explore medals, stories and legacies from decades of scientific excellence.',
        'home.card.eventos':        'Detailed results by olympiad: IChO, IMChO, OIAQ and OCACQ',
        'home.card.sitial':         'All Cuban medal-winning and commended students at international chemistry olympiads',
        'home.card.honor':          'The coaches and teachers who forged Cuban chemistry excellence across decades',
        'home.card.banco':          'Chemistry problems to train on your own, organized by difficulty and topic, with their answers',
        'home.card.noticias':       'Chronicles, interviews and videos about Cuban chemistry olympiads',
        'home.card.media':          'Photos of events, teams and moments from Cuban chemistry olympiads',
        'home.search':'Search people, teams, years, problems…',
        'home.chip.ranking':'National Contest ranking',
        'home.chip.concurso':'National Contest exams',
        'home.chip.problemas':'Problem bank',
        'home.chip.prep':'Preparatory problems',
        'home.chip.dia':'Problem of the day',
        'home.icho.cal':'Add to my calendar',
        'home.g.results':'Results and competitors',
        'home.g.learn':'Learn and remember',
        'home.t.eventos':'Results by olympiad and year',
        'home.t.sitial':'Every medallist and their card',
        'home.t.cnq':'Ranking, exams, statistics and teams',
        'home.t.banco':'Problems to train, with solutions',
        'home.t.honor':'Those who forged excellence',
        'home.t.noticias':'Chronicles, interviews and videos',
        'home.t.media':'Photos of teams and events',
        'home.s.ranking':'Ranking',
        'home.s.concurso':'National Contest',
        'home.s.stats':'Statistics',
        'home.s.equipos':'Teams',
        'home.innumbers':           'By the <em>Numbers</em>',
        'home.yearsimpact':         'Years of impact',
        'home.countries':           'Countries visited',
        'countdown.days':           'Days',
        'countdown.hours':          'Hours',
        'countdown.minutes':        'Minutes',
        'countdown.seconds':        'Seconds',
        'sitial.title':             'Hall of Fame',
        'sitial.sub':               'Cuban students and their historic achievements at chemistry olympiads',
        'sitial.filter.all':        'All',
        'sitial.search.placeholder':'🔎 Search student…',
        'sitial.prov.placeholder':  '📍 Filter by province…',
        'sitial.prov.clear':        'Clear province filter',
        'sitial.noresults':         'No students found.',
        'eventos.title':            'Results by Event',
        'eventos.sub':              'Complete history of participations and medals by olympiad',
        'eventos.label.olimpiada':  'Olympiad:',
        'eventos.label.rol':        'Role:',
        'eventos.sort':             'Sort:',
        'eventos.sort.year':        'Year',
        'eventos.sort.name':        'Name',
        'eventos.sort.medal':       'Medal',
        'eventos.rol.estudiante':   '👨‍🎓 Student',
        'eventos.rol.profesor':     '👨‍🏫 Teacher',
        'eventos.rol.todos':        '🏛️ Delegation',
        'th.year':                  'Year',
        'th.num':                   'N°',
        'th.student':               'Student',
        'th.participant':           'Participant',
        'th.teacher':               'Teacher',
        'th.province':              'Province',
        'th.medal':                 'Medal',
        'th.rank':                  'Rank',
        'th.venue':                 'Venue',
        'th.role':                  'Role',
        'th.olympiad':              'Olympiad',
        'medal.gold':               'Gold Medal',
        'medal.silver':             'Silver Medal',
        'medal.bronze':             'Bronze Medal',
        'medal.mention':            'Honourable Mention',
        'medal.participant':        'Participant',
        'tabla.nodata':             '⚗️ Data coming soon',
        'tabla.noteachers':         '📋 No teacher data for this olympiad',
        'tabla.results.one':        ' result',
        'tabla.results.many':       ' results',
        'tabla.delegation':         '🏛️ Delegation ',
        'tabla.students.one':       ' student',
        'tabla.students.many':      ' students',
        'tabla.teachers.one':       ' teacher',
        'tabla.teachers.many':      ' teachers',
        'honor.coaches.title':      'National Coaches',
        'honor.coaches.desc':       'The mentors who, olympiad after olympiad, forged champions and put Cuba on the podium of world chemistry.',
        'honor.coaches.cta':        'Discover their stories →',
        'honor.coaches.badge':      'Coaches',
        'honor.scientists.title':   'Pillars of Science',
        'honor.scientists.desc':    'Towering figures whose scientific work and intellectual legacy have illuminated the development of chemistry in Cuba and beyond its borders.',
        'honor.scientists.cta':     'Explore their legacy →',
        'honor.scientists.badge':   'Scientists',
        'honor.loading':            'loading…',
        'honor.profiles.one':       ' profile',
        'honor.profiles.many':      ' profiles',
        'honor.readmore':           'Read more →',
        'honor.back':               '← Back',
        'honor.modal.title':        'Hall of Fame',
        'honor.years.active':       'Years active',
        'honor.events.as.coach':    'Events as coach',
        'honor.events.as.student':  'Events as student',
        'honor.honorlabel':         'Hall of Fame',
        'noticias.title':           'News & Interviews',
        'noticias.sub':             'The latest from Cuban chemistry olympiad world: chronicles, interviews and history-making moments.',
        'noticias.press':           'Press & Chronicles',
        'noticias.videos':          'Videos',
        'noticias.more.news':       'Load more news',
        'noticias.more.videos':     'Load more videos',
        'noticias.empty':           'This section will host news, chronicles and interviews with competitors.',
        'noticias.contribute':      'Have a story to share? Write to us at ',
        'media.title':               '📸 Media',
        'media.sub':                 'Photos from events and teams',
        'media.empty':               'No photos have been published in this section yet.',
        'contacto.title':           '📌 Links & Contact',
        'contacto.sub':             'Useful resources and ways to get in touch',
        'contacto.contact':         'Contact',
        'contacto.email.label':     'Email address',
        'contacto.links':           'Links of Interest',
        'contacto.colabs':          'Collaborators',
        'filtro.year.placeholder':  'Year',
        'filtro.year.label':        'Year:',
        'footer.news':              '📰 News & Interviews',
        'footer.media':             '📸 Media',
        'footer.contact':           '📌 Links & Contact',
        'footer.copy':              '© 2026 · Cuban Talent Olympiad Registry',
        'bc.home':                  'Home',
        'topbar.title':             'Cuban Talents · Chemistry',
        'lang.btn':                 'ES',
        'lang.flag':                '🇨🇺',
        'theme.dark':               'Dark',
        'theme.light':              'Light',
    }
};

// ─── Apply i18n to static HTML elements (data-i18n) ─────────────────
function _applyStaticI18n() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const val = T(key);
        if (val !== undefined) el.innerHTML = val;
    });
}

// ─── Re-render all dynamic sections ──────────────────────────────────
function _refreshDynamic() {
    // medallaLabel is used in table rendering — refresh it
    medallaLabel.oro         = T('medal.gold');
    medallaLabel.plata       = T('medal.silver');
    medallaLabel.bronce      = T('medal.bronze');
    medallaLabel.mencion     = T('medal.mention');
    medallaLabel.participante= T('medal.participant');

    // Section titles & subtitles
    _setTextById('section-title-sitial',  T('sitial.title'));
    _setTextById('section-sub-sitial',    T('sitial.sub'));
    _setTextById('section-title-eventos', T('eventos.title'));
    _setTextById('section-sub-eventos',   T('eventos.sub'));

    // Sitial search placeholder
    const searchInput = document.querySelector('.search-input');
    if (searchInput) searchInput.placeholder = T('sitial.search.placeholder');

    // Sitial "Filtrar por provincia" — placeholder y tooltip del botón "✕"
    const provPlaceholderOpt = document.getElementById('prov-filter-placeholder-opt');
    if (provPlaceholderOpt) provPlaceholderOpt.textContent = T('sitial.prov.placeholder');
    const provClearBtn = document.getElementById('prov-filter-clear-btn');
    if (provClearBtn) provClearBtn.title = T('sitial.prov.clear');

    // Sitial "Todos" filter button
    const todosBtn = document.querySelector('.filtro-btn[data-filter="todos"]');
    if (todosBtn) todosBtn.textContent = T('sitial.filter.all');

    // Sort controls
    _setTextById('sort-año-label',    T('eventos.sort.year'));
    _setTextById('sort-nombre-label', T('eventos.sort.name'));
    _setTextById('sort-medalla-label',T('eventos.sort.medal'));
    const sortLabelEl = document.getElementById('sort-label-el');
    if (sortLabelEl) sortLabelEl.textContent = T('eventos.sort');

    // Eventos dropdowns labels
    const lblOlimp = document.getElementById('lbl-olimpiada');
    if (lblOlimp) lblOlimp.textContent = T('eventos.label.olimpiada');
    const lblRol = document.getElementById('lbl-rol');
    if (lblRol) lblRol.textContent = T('eventos.label.rol');

    // Role selector options
    _setOptionText('selector-rol', 'estudiante', T('eventos.rol.estudiante'));
    _setOptionText('selector-rol', 'profesor',   T('eventos.rol.profesor'));
    _setOptionText('selector-rol', 'todos',      T('eventos.rol.todos'));

    // Honor gateway texts
    _setTextById('honor-gate-coaches-title',    T('honor.coaches.title'));
    _setTextById('honor-gate-coaches-desc',     T('honor.coaches.desc'));
    _setTextById('honor-gate-coaches-cta',      T('honor.coaches.cta'));
    _setTextById('honor-gate-scientists-title', T('honor.scientists.title'));
    _setTextById('honor-gate-scientists-desc',  T('honor.scientists.desc'));
    _setTextById('honor-gate-scientists-cta',   T('honor.scientists.cta'));

    // Honor list title (only if visible)
    const honorListTitle = document.getElementById('honor-list-title');
    if (honorListTitle && window._honorCategoriaActual) {
        honorListTitle.textContent = window._honorCategoriaActual === 'entrenadores'
            ? T('honor.coaches.title') : T('honor.scientists.title');
    }
    const honorBadge = document.getElementById('honor-cat-badge');
    if (honorBadge && window._honorCategoriaActual) {
        honorBadge.textContent = window._honorCategoriaActual === 'entrenadores'
            ? T('honor.coaches.badge') : T('honor.scientists.badge');
    }

    // Honor back button + modal title
    const backBtn = document.getElementById('honor-back-btn-el');
    if (backBtn) backBtn.textContent = T('honor.back');
    const modalTitle = document.getElementById('modal-topbar-title');
    if (modalTitle) modalTitle.textContent = window._modalTitulo || T('honor.modal.title');
    const modalBack = document.getElementById('modal-back-btn');
    if (modalBack) modalBack.textContent = T('honor.back');

    // Noticias
    _setTextById('noticias-title-el',   T('noticias.title'));
    _setTextById('noticias-sub-el',     T('noticias.sub'));
    _setTextById('noticias-press-el',   T('noticias.press'));
    _setTextById('noticias-videos-el',  T('noticias.videos'));
    const morNews = document.getElementById('btn-mas-noticias');
    if (morNews) morNews.textContent = T('noticias.more.news');
    const morVid = document.getElementById('btn-mas-videos');
    if (morVid) morVid.textContent = T('noticias.more.videos');
    _setInnerById('noticias-contrib-el',T('noticias.contribute') + '<a href="mailto:tchoquimica@yahoo.com">tchoquimica@yahoo.com</a>');

    // Media
    _setTextById('media-title-el', T('media.title'));
    _setTextById('media-sub-el',   T('media.sub'));
    _setTextById('media-empty-el', T('media.empty'));

    // Contacto
    _setInnerById('contacto-title-el',  T('contacto.title'));
    _setTextById('contacto-sub-el',     T('contacto.sub'));
    _setTextById('contacto-contact-el', T('contacto.contact'));
    _setTextById('contacto-email-label-el', T('contacto.email.label'));
    _setTextById('contacto-links-el',   T('contacto.links'));
    _setTextById('contacto-colabs-el',  T('contacto.colabs'));


    // Page title & lang
    document.title = T('page.title');
    document.documentElement.lang = T('page.lang');

    // Topbar title (when on inicio)
    const topbarTitle = document.getElementById('topbar-titulo-seccion');
    if (topbarTitle && (window._seccionActual === 'inicio' || !window._seccionActual)) {
        topbarTitle.textContent = T('topbar.title');
    }

    // Honor gate count text (re-apply if already loaded)
    if (window._honorCountEntrenadores !== undefined) {
        const n = window._honorCountEntrenadores;
        const ce = document.getElementById('gate-count-entrenadores');
        if (ce) ce.textContent = n + (n === 1 ? T('honor.profiles.one') : T('honor.profiles.many'));
    }
    if (window._honorCountCientificos !== undefined) {
        const n = window._honorCountCientificos;
        const cc = document.getElementById('gate-count-cientificos');
        if (cc) cc.textContent = n + (n === 1 ? T('honor.profiles.one') : T('honor.profiles.many'));
    }

    // Re-render sitial grid (chips use medallaLabel)
    if (window._appReady && window._estudiantesTodos && window._estudiantesTodos.length) {
        aplicarFiltros();
    }

    // Re-render table headers + badge labels — only when data is loaded
    if (window._appReady && typeof todasLasOlimpiadas !== 'undefined') {
        cargarTabla();
    }

    // Re-render honor grid if visible
    if (window._appReady && window._honorCategoriaActual && window._honorDataGlobal && window._honorDataGlobal.length) {
        const esE = window._honorCategoriaActual === 'entrenadores';
        const filtered = window._honorDataGlobal.filter(d => esE
            ? String(d.Entrenador) === '1' : String(d.Entrenador) === '0');
        renderHonorGrid(filtered);
    }

    if (typeof _prepRender === 'function') _prepRender();
    if (typeof _inicioEquipos === 'function') _inicioEquipos();

    // CNQ section refresh
    if (typeof _refreshCNQ === 'function') _refreshCNQ();
}

function _setTextById(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
}
function _setInnerById(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}
function _setOptionText(selectId, value, text) {
    const sel = document.getElementById(selectId);
    if (!sel) return;
    const opt = sel.querySelector('option[value="' + value + '"]');
    if (opt) opt.textContent = text;
}

function _actualizarBotonesUtilidad() {
    const labelEl = document.getElementById('lang-label');
    if (labelEl) labelEl.textContent = (window._lang === 'es') ? 'ES' : 'EN';
}

function applyI18n(lang) {
    window._lang = lang;
    _applyStaticI18n();
    _actualizarBotonesUtilidad();
    actualizarBreadcrumb(window._seccionActual || 'inicio');
    _refreshDynamic();
    if (window._appReady) _sincronizarURL();   // recupera el título propio de la sección
}

function toggleLang() {
    const next = (window._lang === 'es') ? 'en' : 'es';
    try { localStorage.setItem('lang', next); } catch(e) {}
    applyI18n(next);
    // Recargar datos de honor en el nuevo idioma
    if (window._appReady) {
        if (typeof cargarHonorData === 'function') {
        articulos = {};
        window.articulosPorNombre = {};
        _honorDataGlobal = [];
        cargarHonorData().then(() => {
            // Si la cuadrícula de honor está visible, re-renderizarla
            if (window._honorCategoriaActual && window._honorDataGlobal && window._honorDataGlobal.length) {
                const esE = window._honorCategoriaActual === 'entrenadores';
                const filtered = window._honorDataGlobal.filter(d => esE
                    ? String(d.Entrenador) === '1' : String(d.Entrenador) === '0');
                renderHonorGrid(filtered);
            }
        });
        }
        // Refresh CNQ section if open
        if (typeof _refreshCNQ === 'function') _refreshCNQ();
    }
}
