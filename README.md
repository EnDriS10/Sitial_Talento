# Sitial de Talentos Cubanos 🇨🇺⚗️

> La historia de Cuba en las **Olimpiadas de Química**: medallas, competidores, profesores, equipos, exámenes, fotos, prensa y un banco de problemas con tutor de IA.
>
> Un sitio pensado para **conexiones lentas**: ligero, instalable en el teléfono y utilizable sin internet.

| | |
|---|---|
| 🌐 **Sitio** | https://sitialtalento.vercel.app/ |
| 🪞 **Espejo** | https://endris10.github.io/Sitial_Talento/ (redirige al sitio; allí no hay `/api`) |
| 📷 **Fotos** | https://imgur.com/a/98WvY48 |

**Contenido**
[Qué incluye](#-qué-incluye) · [En el teléfono](#-en-el-teléfono-pwa) · [Cómo está organizado](#️-cómo-está-organizado) · [Cómo actualizar](#️-cómo-actualizar-el-contenido) · [Noticias](#-noticias) · [Asistente y tutor](#-asistente-y-tutor-con-ia) · [Despliegue](#-despliegue-y-pruebas) · [Notas técnicas](#️-notas-técnicas)

---

## ✨ Qué incluye

| Sección | Qué muestra |
|---|---|
| **Inicio** | Búsqueda destacada, accesos a todas las secciones, el **Problema Preparatorio** del año (portada y visor), los equipos del último año, la cuenta atrás de la IChO (con su web oficial) y las estadísticas: «En números» y las [visitas del sitio](#-estadísticas-del-inicio). |
| **Sitial** | Una tarjeta («cuadrito») por competidor con sus medallas, búsqueda, filtros y enlace para compartir. |
| **Historial por Eventos** | Tablas por olimpiada (IChO, IMChO, OIAQ, OCACQ y otras) y año. |
| **Ranking y Estadísticas** | Clasificaciones y gráficos por provincia, medallas y puntos. |
| **Olimpiada Cubana (CNQ)** | Ranking, **Concurso Nacional** (exámenes, soluciones y resultados desde 1990), estadísticas por provincia y equipos internacionales. |
| **Honor a quien honor merece** | Artículos sobre entrenadores y figuras destacadas (ES/EN). |
| **Equipo** (`/Equipo/IChO/2026`, `/Equipo/2026`) | Un equipo concreto, o todas las olimpiadas de un año, con estudiantes y profesores diferenciados. Exporta a **Word («Anexo»), Excel, CSV y PDF**. |
| **Perfil** (`/Persona/<nombre>`) | Biografía y trayectoria de quien fue estudiante y hoy es profesor. |
| **Media** y **Noticias** | Galería de fotos y recortes de prensa con resumen. |
| **Banco de Problemas** | Problemas de olimpiada con enunciado, tu respuesta, solución, moléculas dibujadas y tutor con IA. |

**En todas partes:** menú común, buscador global (`Ctrl/⌘ + K` o `/`), español e inglés, modo claro y oscuro, navegación con teclado y lector de pantalla, tablas exportables a Excel/CSV e imprimibles, y vistas previas al compartir enlaces.

---

## 🔔 Avisos

Solo se avisa de lo importante: **Problemas Preparatorios** nuevos, **Concurso Nacional** publicado, **resultados** del nacional (provisionales y definitivos), de eventos internacionales y de selectivas de la Preselección. No hay que escribir ningún aviso: salen solos de los datos publicados (`api/_lib/avisos.js`), sin contar lo de años antiguos.

- Al entrar aparece una franja si hay algo que la persona no ha visto; en el menú está **🔔 Avisos**.
- Desde ese panel cada persona puede **activar las notificaciones**, como las de una app. En iPhone hay que instalar antes el Sitial en la pantalla de inicio.
- Se envían al subir cambios en `Data/` o `Assets/docs/` (`.github/workflows/avisos.yml`), al publicar notas en la Preselección y, por si algo falló, en la tarea diaria. Cada aviso sale una sola vez.
- No hay variables nuevas: usa `PRESE_SECRET` y el almacén Blob de la Preselección. **Si cambias `PRESE_SECRET`, cada persona tendrá que volver a activar las notificaciones.**
- La primera vez que alguien las activa, todo lo ya publicado se da por avisado.

## ⏱️ Para entrenar

- **¿Qué medalla sacarías?**: en Ranking del Nacional, la nota más baja que obtuvo cada medalla (y la preselección) en cada año y grado; se escribe una nota y dice qué habría sacado.
- **Problema del día**: botón en el Inicio; el mismo problema para todos cada día.
- **Añadir a mi calendario**: la IChO (Inicio) y el calendario de la Preselección, como archivo `.ics`.
- **Simulacro**: en Concurso Nacional, un cronómetro de 1 a 5 horas que sigue contando al cambiar de página o recargar.
- **Banco de Problemas**: marcar problemas resueltos (se guarda en el dispositivo), ver el avance, filtrar los pendientes y abrir uno al azar.

---

## 🔎 Google

- El mapa del sitio (`/sitemap.xml`) se genera solo desde `Data/` (`api/sitemap.js`). `.vercelignore` impide que el `sitemap.xml` fijo del repositorio lo tape.
- `middleware.js` pone título, descripción y dirección canónica en las direcciones bonitas (problemas, equipos, personas y subsecciones como `/Olimpiada_Cubana/Ranking/2027`).
- Para aparecer antes en Google: en [Search Console](https://search.google.com/search-console) añadir la propiedad `https://sitialtalento.vercel.app/` (verificación por archivo HTML, que se sube a la raíz del repositorio), enviar `sitemap.xml` y pedir la indexación de la portada.

---

## 📲 En el teléfono (PWA)

El sitio se puede **instalar como aplicación** desde el navegador.

### La app instalada

En el navegador, del ordenador o del teléfono, la web no cambia. Lo de aquí solo aparece al **instalarla** en un teléfono o tableta (`Assets/js/comun/app.js`, lo carga `pwa.js`):

- **Inicio propio:** buscador, accesos con icono, Novedades (desplegable), Guardados y «Visto hace poco»; debajo, los Problemas Preparatorios, los equipos, la cuenta atrás y las estadísticas.
- **Barra de pestañas:** Inicio, Medallas, Nacional, Banco y Más (panel desde abajo). Se cambian en `TABS` y `MAS`.
- Sin cabecera grande ni pie de página, con botón «Atrás» y transiciones entre pantallas.
- **La parte de entrenamiento vive en el Banco** (`app-racha.js`; las reglas en `app-juego.js`, se cambian en `REGLAS` y `TIENDA`): racha, Problema del día, Calendario, Tienda, Logros, Historial y «Repasar suspendidos».
  - Suma quien aprueba un problema calificado por la IA (60 % o más). Las monedas dependen de la dificultad y la nota; el Problema del día paga ×1,5.
  - Un aprobado vuelve a contar a los 30 días y un suspendido se puede reintentar a los 7. No cuenta si se vio la solución.
  - Las **pistas** se compran en la tienda (se empieza con 3) y no restan nota: un problema ★ gasta 1, ★★ gasta 2 y ★★★ gasta 3.
  - Premios a los 3, 7, 14, 30, 60 y 100 días, y en cada múltiplo de 25 además monedas, pistas y un salvador. Con pantalla para compartir.
- **Aviso «tu racha peligra»:** quien lo activa recibe una notificación por la tarde de Cuba (tarea `/api/avisos?racha=1` de `vercel.json`, 23 h UTC). El teléfono mira su propia racha: el servidor no la conoce. Vercel gratis puede lanzarla con hasta una hora de retraso.
- **Guardados:** la estrella de las fichas, equipos y problemas los deja en el Inicio.
- **Atajos** al mantener pulsado el icono (`manifest.webmanifest`) y, en el iPhone, tirar hacia abajo para actualizar.
- Racha, monedas y guardados se quedan en el teléfono: no se envían a ningún sitio y se pierden si se borran los datos de la app. Las monedas se guardan en el teléfono y alguien con conocimientos podría modificarlas; da igual mientras no haya premios ni clasificación.
- En la web no salen ventanas para instalar: hay un botón **📲 Instalar app** en el menú cuando el navegador lo permite. El contador de problemas resueltos solo se muestra en la app (y, en el futuro, a quien inicie sesión).
- **Más rápida:** las pantallas se abren desde la copia guardada y se renuevan por detrás (`sw.js`), así que un cambio publicado puede verse en la siguiente apertura.

### Sin conexión y ahorro de datos
- Las páginas y los datos se piden primero a la red; si no responde, se usa la última copia guardada.
- Estilos, scripts, logos y fotos ya vistas salen del teléfono.
- Con «ahorro de datos» o en 2G/3G se omite la precarga pesada y las animaciones de iconos; con «ahorro de datos» o 2G tampoco se cargan las fotos de las noticias.
- El asistente con IA siempre necesita conexión.

### Ver los PDF
- **«Ver aquí»** (Problema Preparatorio) y **«Previsualizar»** (Concurso Nacional) muestran el documento **dentro de la página**, también en el teléfono. Usan un visor propio (PDF.js) que va pidiendo las páginas a medida que se leen.
- Sin conexión aparece un aviso con el botón **Reintentar**.
- El visor se descarga una sola vez.

### Exámenes guardados (solo en la app instalada)
- **«Descargar»** guarda el examen del Concurso Nacional y después **se abre sin gastar datos**.
- La primera vez pregunta dónde guardarlo (por defecto, una carpeta `CNQ`) y lo recuerda.
- Elegir carpeta solo es posible en Chrome para Android 132 o posterior (Android no deja usar la raíz de *Descargas*). En iPhone y iPad se guarda dentro de la app y además se hace la descarga normal.
- Los archivos Word solo se previsualizan con conexión.

### Detalles de uso
- **Cabecera compacta:** se ve grande al abrir y luego se encoge. Si está pequeña, un toque la agranda; si está grande, un toque en un elemento lo selecciona. En Historial por Eventos y por Medallas funciona también en el ordenador. El resto de páginas lleva la misma cabecera, con las cinco franjas.
- **Botón del chat:** pequeño y movible; un toque lo agranda y otro lo abre.

---

## 🗂️ Cómo está organizado

```
├── index.html              Solo el Inicio
├── Pages/                  Todas las demás páginas
│   ├── Historial_Eventos.html · Historial_Medallas.html
│   ├── Olimpiada_Cubana.html · Honor_Merece.html · Contacto.html
│   ├── media.html · noticias.html
│   ├── equipo.html · persona.html
│   ├── Preseleccion.html
│   └── Banco_Problemas.html · offline.html
├── Data/                   Contenido del sitio (lo que se edita)
│   ├── olimpiadas/         medallas, profesores, fecha de la IChO
│   ├── cnq/                Concurso Nacional y datos del PDF de Inicio
│   ├── honor/              biografías y artículo del autor
│   ├── prensa/             noticias, entrevistas y fotos
│   ├── temporadas/         frases de entrenadores y galería Nobel
│   └── asistente/          guía del chatbot y contrato del tutor
├── Problem_Data/           Banco de Problemas: datos y visor
├── Assets/
│   ├── css/                estilos (app.css: Inicio y secciones)
│   ├── js/app/             código del Inicio y las secciones (ver abajo)
│   ├── js/comun/           lo que comparten todas las páginas (menú, buscador, PWA, chat…)
│   ├── js/funciones/       funciones concretas (equipos, descargas, visor PDF…)
│   ├── js/temporadas/      fechas especiales del Inicio
│   ├── docs/               home.pdf y los exámenes en CNQ/<año>/
│   ├── logos/ · icons/
│   └── vendor/             librerías incluidas (xlsx, pdfjs)
├── api/                    funciones de Vercel: chat, tutor, og, sitemap, check-links, stats, estaciones, preseleccion
├── scripts/                tareas de mantenimiento
├── tests/                  pruebas automáticas
└── .github/workflows/      automatizaciones de GitHub
```

**Lo que se queda en la raíz** tiene que estar ahí: `index.html`, `404.html`, `sw.js`, `manifest.webmanifest`, `middleware.js`, `vercel.json`, `package.json`, `robots.txt`, `sitemap.xml` y `.env.example`.

**Las direcciones públicas no cambian.** Las páginas viven en `Pages/`, pero se siguen abriendo como `/Historial_Eventos`, `/Honor_Merece`, `/media` o `/equipo.html`: `vercel.json` hace la traducción.

### El Inicio y las secciones (`Assets/js/app/`)
| Archivo | Qué hace |
|---|---|
| `marco.js` | Ventanas comunes (cuadrito, artículo de Honor, foto) |
| `estadisticas.js` | Tarjetas de visitas del Inicio |
| `arranque.js` | Carga los datos y abre lo que pida la dirección |
| `navegacion.js` | Paso entre páginas, cuadrito y título de cada sección |
| `historial.js` | Tablas por evento, tarjetas de medallas y qué pasa al tocar a una persona |
| `honor.js` · `cnq.js` · `inicio.js` | Lo propio de Honor, del Concurso Nacional y del Inicio |
| `comun.js` · `fotos.js` · `interfaz.js` · `i18n.js` | Utilidades, compartir y ampliar fotos, tema y traducciones |

**Al tocar a un profesor** se abre su artículo de Honor; si no lo tiene, su cuadrito de estudiante y, si tampoco, su página de perfil.

**Cabecera y pie de todas las páginas** están en un solo archivo: `Assets/js/comun/marco.js`. En Media y en Noticias el pie cambia el enlace de la propia página por «Inicio».

### Para añadir código
| Quiero… | Dónde |
|---|---|
| Algo que usen todas las páginas | `Assets/js/comun/` |
| Algo del Inicio o de las secciones | `Assets/js/app/` |
| Una función concreta | `Assets/js/funciones/` |
| Una página nueva | `Pages/`, con su línea en `rewrites` de `vercel.json` |

Cada script nuevo debe añadirse también a la lista de precarga de `sw.js`, y conviene subir su `VERSION`.

---

## ✏️ Cómo actualizar el contenido

Los datos son archivos `.html` con tablas o bloques `<script>`. **Para actualizar el sitio basta con editarlos**:

| Archivo | Contiene |
|---|---|
| `Data/olimpiadas/olympiad_data.html` | Participantes y medallas por olimpiada y año |
| `Data/olimpiadas/professor_data.html` | Profesores y sus roles |
| `Data/olimpiadas/olympiad_date.html` | Fecha de la próxima IChO (cuenta atrás) y su web oficial (`web`) |
| `Data/cnq/CNQ_data.html` | Resultados del Concurso Nacional |
| `Data/prensa/newspapers.html` | Noticias (ver [abajo](#-noticias)) |
| `Data/prensa/media_data.html` | Fotos |
| `Data/prensa/entrevistas_data.html` | Entrevistas (la sección aparece sola cuando haya alguna) |
| `Data/honor/honor_merece_ES.html` · `_EN.html` | Biografías |
| `Data/honor/autor_ES.html` · `_EN.html` | Artículo sobre el creador del Sitial. No es una entrada de Honor y no sale en listas ni buscador |
| `Data/asistente/chatbot_guia.md` | Lo que el asistente debe saber de la web |
| `Problem_Data/problemas_data.html` | Problemas del banco |

**Fotos** (`media_data.html`): `name: "DD_MM_AAAA_evento[_num]"`, con `evento` igual a `icho`, `imcho`, `oiaq`, `ocacq` u `otras`, y `link` con la URL directa de la imagen.

### 📄 Problema Preparatorio (una vez al año)
1. Sustituye `Assets/docs/home.pdf` por el nuevo, **con el mismo nombre**.
2. GitHub lo optimiza, genera la portada y actualiza `Data/cnq/home_docs.json` (workflow `home-preview.yml`). En local: `npm run home` (necesita poppler).

### 🧪 Concurso Nacional (una edición nueva)
Sube los archivos a `Assets/docs/CNQ/<año>/`. GitHub actualiza la lista `Data/cnq/CNQ_files.json` (en local: `npm run manifest`).

**El sitio clasifica cada archivo por su nombre:**

| Nombre | Qué es |
|---|---|
| `Day1_common_exam_ES.pdf`, `Day1_10grade_ES.docx` | Día 1, común o de un grado (10, 11, 12) |
| `Day2_10grade_ES.doc`, `Day2_ES.doc`, `Day2_exam_ES.doc` | Día 2, por grado o para todos |
| `Day1_and_Day2_ES.doc` | Los dos días en un archivo |
| `…(with_Sol).doc` | Examen con las soluciones dentro |
| `Solutions_ES.rar` / `.zip` / `.doc` / `.pdf`, `Results_ES.pdf` | Soluciones y resultados |
| `Preparatory_Problems_ES.pdf`, `Preparatory_Solutions_ES.pdf` | Material preparatorio |

`_ES` o `_EN` indica el idioma. `enlace.txt` (opcional) enlaza la fuente. Un nombre que no encaje se omite, y las pruebas lo señalan.

---

## 📰 Noticias

`Data/prensa/newspapers.html` es una tabla agrupada por año, con un espacio entre noticias para editarla con comodidad. Hoy reúne **56 noticias de prensa** y **21 vídeos**.

| Columna | ¿Obligatoria? |
|---|---|
| Link | Sí |
| Titular | Sí |
| Fecha (`AAAA-MM-DD`) | Sí |
| Imagen (URL) | Sí |
| Resumen | No |
| Palabras clave | No |

El resumen y las palabras clave se usan en tres sitios:
- **La página de Noticias**, que muestra el resumen en la tarjeta (3 líneas).
- **El buscador global**, que encuentra noticias por tema, persona, olimpiada o año.
- **El asistente con IA**, que puede recomendar noticias de la tabla con titular, medio, fecha y enlace.

**Sobre los resúmenes actuales:** son **generados a partir de la información de cada noticia**, con un máximo de 480 caracteres. Las 56 de prensa lo tienen; los vídeos se dejan sin él a propósito. Conviene revisarlos al añadir o corregir noticias.

**Para añadir una noticia:** una fila nueva y, si quieres que se encuentre y se recomiende, un resumen de una o dos frases con hechos (quién, qué olimpiada, año, medallas) y palabras clave separadas por comas.

**Regla de contenido:** solo ciencia, olimpiadas, educación y personas. Nada político (una prueba lo vigila).

---

## 📈 Estadísticas del Inicio

Salen de **Vercel Web Analytics**. `api/stats.js` las pide con un token que solo existe en Vercel y guarda la respuesta una hora.

| Tarjeta | Qué muestra | Aparece a partir de |
|---|---|---|
| **Cinética de visitas** | Visitantes de los últimos 30 días y su línea por día | 50 visitantes |
| **Países que visitan el Sitial** | Anillo con los 5 primeros países en % y el resto junto; los demás se despliegan | 3 visitantes (solo enseña porcentajes) |
| **Reto en ebullición** | El problema del banco más visitado | 10 visitantes en ese problema |

Cada tarjeta va por su cuenta: si a una le faltan datos, las otras salen igual. Sin configuración o sin conexión no aparece ninguna.

**Mostrar u ocultar:** en `Data/estadisticas.json` vienen todas activadas (`true`). Pon `"mostrar": false` para apagarlas todas, o `false` en `cinetica`, `paises` o `reto` para una sola.

**Configurar (una vez):**
1. En Vercel, pestaña **Analytics** del proyecto → **Enable**.
2. Crea un token en https://vercel.com/account/tokens.
3. *Settings → Environment Variables*: `STATS_TOKEN`, `STATS_PROJECT_ID` y, si hace falta, `STATS_TEAM_ID`. Vuelve a desplegar.
4. Abre `/api/stats`: `estado` debe ser `ok` (`parcial` = alguna consulta falló y las demás sí salen). `sin-configurar` = falta una variable; `error-403` o `error-404` = revisa el token, los identificadores o si tu plan permite la API.

Los mínimos se cambian con `STATS_MIN_VISITAS`, `STATS_MIN_VISITAS_PAISES`, `STATS_MIN_PAISES` y `STATS_MIN_RETO`.

---

## 🎉 Fechas especiales y estaciones

Solo cambian el **Inicio**. El código está en `Assets/js/temporadas/`; si se quita su `<script>` de `index.html`, el Inicio queda como antes.

| Cuándo | Qué sale |
|---|---|
| 31 dic – 2 ene | Fuegos con colores de ensayo a la llama |
| 15 – 27 dic | Nieve que se amontona (se barre con el dedo y se hacen bolas) |
| 15 dic – 6 ene | Gorro de Santa y árbol químico |
| Primeros 7 días de primavera, verano y otoño | Pétalos, sol con burbujas y hojas |
| 25 – 31 oct | Halloween de laboratorio, con poción, elemento maldito y un murciélago |
| 14 feb · 8 mar · 10 mar · 14 mar | Enlace de H₂ · cristales · cumpleaños del Sitial · pastel de π |
| 26 – 31 dic y 1 – 7 ene | Cápsula del tiempo: la meta de cada visitante, guardada solo en su navegador |
| 15 ene · 22 dic | Microscopio de la ciencia cubana · catalizador con birrete |
| 8 y 28 feb · 12 may · 25 jul · 26 ago · 7 nov | Retrato dibujado de Mendeléyev, Pauling, Hodgkin, Franklin, Lavoisier o Curie |
| 1 may · 23 oct · 17 nov · 3 dic | Matraz o hierro dormido · el mol · café · mosquito de Finlay |
| Durante la IChO | Ánimo al equipo (fechas de `olympiad_date.html`) |

Además salen frases junto al logo en días señalados, al empezar cada estación y, de vez en cuando, de ánimo.

El 3 de diciembre sale el retrato de Finlay y, durante la IChO, su logo (campo `logo` de `Data/olimpiadas/olympiad_date.html`).

### Música

Suena suave en el Inicio a partir del primer toque (los navegadores no dejan empezar antes) y se quita o se pone con el botón redondo **♪** (abajo a la izquierda); se recuerda la elección. Con «ahorro de datos» o 2G/3G empieza apagada. Cada pista pesa 0,3–1,2 MB, se baja solo cuando suena y queda guardada.

| Cuándo | Pista |
|---|---|
| 15 – 23 dic | Jingle Bells, Deck the Halls, We Wish You a Merry Christmas |
| 24 – 26 dic | Noche de Paz |
| 27 – 30 dic y 3 – 6 ene | We Wish You, Jingle Bells, Deck the Halls |
| 31 dic – 2 ene | Auld Lang Syne |
| 25 – 31 oct | En la gruta del rey de la montaña |
| 10 mar · 14 mar | Cumpleaños feliz · las cifras de π |
| 14 feb · 8 mar | Canon · Minueto |
| 1 may · 17 nov · 22 dic | Himno a la alegría |
| Fechas de científicos | Para Elisa |
| Primavera · verano · otoño · invierno | Canon · Minueto · Gymnopédie n.º 1 · Para Elisa |

#### Días de cambio de estación

Desde el día de cada equinoccio y solsticio (hora local de quien visita), y durante los días que marque `dias`, suena una selección especial. Los instantes vienen del [US Naval Observatory](https://aa.usno.navy.mil/data/api) a través de `/api/estaciones` (sin claves) y se guardan en el navegador: una consulta por año. Si no se puede consultar y no hay copia, suena la música de siempre.

Cada visitante recibe una pista por sorteo y la conserva 3 horas, aunque recargue. Vivaldi tiene la mitad de las probabilidades.

| Estación | Vivaldi (50 %) | Además |
|---|---|---|
| Primavera | RV 269 | Canon · Grieg, La mañana · Bach, Preludio en do |
| Verano | RV 315 | Minueto · Borodín, Estepas · Chopin, Nocturno op. 9/2 |
| Otoño | RV 293 | Gymnopédie · Dvořák, Largo · Schumann, Träumerei |
| Invierno | RV 297 | Para Elisa · Chopin, Gota de lluvia · Beethoven, Claro de luna |

Se cambia en `Data/temporadas/musica.json` (pistas, `peso`, `horas` y `dias` que dura). Para ensayar: `?fecha=` con el día del acontecimiento.

**Grabaciones** (convertidas a MP3 mono, volumen igualado; las largas, recortadas a 5 min):
- Vivaldi: John Harrison (violín), Robert Turizziani (dir.), Wichita State University Chamber Players, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ([intérprete](https://johnharrison.cc/the-four-seasons/), copia usada: [vivaldirt](https://github.com/sloev/vivaldirt)). Los `vivaldi-*.mp3` se comparten con la misma licencia.
- Las demás son de dominio público o CC0 (Musopen y Paul Pitman), tomadas de [LaDoger/music-library](https://github.com/LaDoger/music-library), que enlaza el origen de cada una.

**Derechos:** las composiciones son de dominio público (π es propia), los arreglos son de este proyecto y los instrumentos son muestras [FluidR3_GM](https://github.com/gleitz/midi-js-soundfonts) con licencia [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/us/): hay que mantener el crédito que sale al final del Inicio. Para regenerarlas: `python3 scripts/generar-musica.py`. Para usar otra grabación, sustituye el MP3 en `Assets/audio/` con el mismo nombre, cambia su crédito en `musica.js` y sube la versión de la caché `AUDIO` en `sw.js`.

- **Ver cualquier día:** añade `?fecha=2027-12-20` a la dirección.
- **Frases de entrenadores:** `Data/temporadas/frases.json`. Se muestran tal cual se escriben.
- **Galería Nobel:** `Data/temporadas/nobel.json`. Rellena `desde` (día del primer anuncio), los laureados y la `fuente`; se oculta sola desde el 16 de noviembre. Deja `retrato` vacío: los retratos oficiales necesitan permiso de Nobel Prize Outreach.

---

## 🎯 Preselección Nacional

`/Preseleccion` (tarjeta en el Inicio y entrada en el menú). Se elige un año y dentro hay:

- **Ranking** de cada selectiva (puntos por pregunta y nota sobre 100) y **resultado general**.
- **Exámenes y materiales** en PDF: selectivas, libros, folletos y otros. Las pruebas se hacen presencialmente; aquí solo se cuelgan.
- **Información:** avisos, calendario, profesores y acuerdo (cada bloque aparece si tiene algo).

`/Preseleccion?demo` enseña un año de ejemplo inventado.

### Moderadores
No hay registro. Solo tienen cuenta los correos de la variable `PRESE_CORREOS`. A cada uno le llega **un usuario y una contraseña aleatorios** y, la primera vez que entra, **tiene que cambiar los dos** (el servidor no le deja hacer nada antes). Para añadir o quitar a alguien, se edita `PRESE_CORREOS` y se vuelve a desplegar.

- Botón **🔐 Moderadores** arriba en la página, o `/Preseleccion?moderador`. Se entra con el usuario o con el correo.
- «No me ha llegado / olvidé la contraseña» escribe al correo de esa cuenta (una vez cada 10 minutos). La contraseña propia sigue valiendo hasta que se use la nueva.
- Pestaña *Mi cuenta*: cambiar usuario o contraseña, o anular todas las contraseñas (por si algo se filtra).
- Cada 1 de enero (hora de Cuba) llegan datos nuevos y hay que volver a elegir contraseña; el usuario se conserva.

Las contraseñas propias se guardan cifradas (scrypt); nadie puede leerlas.

### Subir notas
1. «+ Año» → pestaña *Notas* → «+ Nueva selectiva».
2. Pon el máximo de cada pregunta y escribe los puntos. También se puede **pegar desde Excel** o **subir un .xlsx** (columnas `Nombre`, `Provincia` y una por pregunta, con una fila `Máximo`; el panel da la plantilla).
3. «Guardar sin publicar» (solo lo ven los moderadores) o «Guardar y publicar».
4. En la lista de selectivas, fija cuántas hacen falta para que salga el resultado general.

**Cálculo:** nota = puntos / máximo × 100. Pregunta en blanco = 0; fila en blanco = no se presentó. General = media de las selectivas publicadas (la que falte cuenta 0). Empates: 1, 2, 2, 4.

Los archivos (hasta 25 MB) y los avisos también tienen su interruptor público / solo moderadores. Calendario, profesores y acuerdo se ven al guardar. Se publican nombres, provincias y notas: los estudiantes (y sus familias) deben haber dado permiso.

### Configuración en Vercel
1. *Storage → Create → Blob*, acceso **Private**, conectado al proyecto.
2. *Settings → Environment Variables*:

| Variable | Qué es |
|---|---|
| `PRESE_SECRET` | Cadena larga al azar (32 o más). De ella salen las contraseñas provisionales y las sesiones. |
| `PRESE_CORREOS` | Correos de los moderadores, separados por comas. |
| `PRESE_CORREO_ENVIO` | Cuenta que envía los correos (Yahoo o Gmail), p. ej. `tchoquimica@yahoo.com`. |
| `PRESE_CORREO_CLAVE` | «Contraseña de aplicación» de esa cuenta, no la normal. Yahoo: *Seguridad de la cuenta → Conexiones externas → Crear contraseña de aplicación*. Gmail: <https://myaccount.google.com/apppasswords>. |

3. *Redeploy*.
4. Abre `/api/preseleccion?a=estado`: dice qué está bien y qué falta (sin mostrar ningún secreto).

#### Más espacio para los PDF (opcional)
Blob gratis da 1 GB. Con estas variables los PDF van a un almacén compatible con S3 (las notas siguen en Blob):

| Variable | Backblaze B2 (10 GB gratis, sin tarjeta) |
|---|---|
| `PRESE_S3_URL` | El *Endpoint* del bucket, p. ej. `https://s3.eu-central-003.backblazeb2.com` |
| `PRESE_S3_BUCKET` | Nombre del bucket (créalo **Private**) |
| `PRESE_S3_ID` | *keyID* de una *Application Key* limitada a ese bucket, con lectura y escritura |
| `PRESE_S3_CLAVE` | Su *applicationKey* (solo se muestra una vez) |

En Backblaze, en el bucket → *Lifecycle Settings*, elige **Keep only the last version**; si no, los trozos temporales de cada subida siguen ocupando espacio.

Cloudflare R2 funciona con las mismas variables. Después, *Redeploy*. Los PDF subidos antes se siguen viendo.

`PRESE_CODIGO` (versión anterior) ya no se usa: se puede borrar.

### Cómo está hecho
`Pages/Preseleccion.html`, `Assets/js/preseleccion/`, `Assets/css/preseleccion.css`, `api/preseleccion.js`, `api/preseleccion-correo.js`, `api/_lib/preseleccion*.js` y `tests/preseleccion.test.mjs`. Los datos y los PDF viven en el Blob privado, no en GitHub; el plan gratuito tiene cuotas mensuales.

Para probarlo en tu ordenador (los correos salen en la consola):
`PRESE_DIR=.prese PRESE_SECRET=una-cadena-larga-de-prueba PRESE_CORREOS=prueba@ejemplo.com npm run dev` (no subas `.prese`).

---

## 🤖 Asistente y tutor con IA

Todo funciona con **capas gratuitas** de varios proveedores.

### Asistente del Sitial
Botón flotante en todas las páginas. Responde sobre el sitio dando los enlaces correspondientes, y también preguntas generales.

```
navegador (chatbot.js) ──► /api/chat
                              1. valida origen y límites          guard.js
                              2. entiende la pregunta             plan.js
                              3. busca en los datos del sitio     kb.js + vectores.js
                              4. si hace falta, busca en internet web.js
                              5. responde, con relevo entre IA    llm.js + health.js
```

- **Aprende de los mismos archivos que editas** (unos 800 fragmentos) y de `Data/asistente/chatbot_guia.md`. Cada despliegue lo actualiza.
- **Relevo automático:** Mistral → Gemini → Groq → OpenRouter. Si un modelo agota su cuota o falla, responde el siguiente.
- **Búsqueda por significado:** la capa local funciona siempre. La semántica es opcional: `GEMINI_API_KEY=… node scripts/build-vectores.mjs` genera `Data/asistente/vectores.json`, que se sube al repositorio.
- **Internet:** con `TAVILY_API_KEY`; sin ella, Wikipedia.
- **Protección:** solo acepta peticiones del propio sitio y limita mensajes por persona y por día.
- **Privacidad:** el chat no pide datos personales, pero los proveedores gratuitos pueden usar las conversaciones para mejorar sus modelos.

### Tutor del Banco de Problemas
- **Pistas:** aclaraciones (0 %), pistas (−5 %) y pistas fuertes (−12 %).
- **Calificación:** lee fotos o texto, avisa si faltan incisos y dos modelos califican comparando con la solución oficial.
- **Conversación:** después de calificar puedes preguntar *cómo* y *por qué*, o seleccionar un texto y preguntar por él.
- **Dibujos:** puede responder con moléculas y esquemas de reacción (motor de `Problem_Data/mol-graph.html`; la sintaxis está en `api/_lib/dibujo.js`).

### Configuración en Vercel
1. Consigue al menos una clave gratuita (enlaces en `.env.example`).
2. *Settings → Environment Variables*: añade `MISTRAL_API_KEY` y las que quieras, y vuelve a desplegar.
3. Abre `/api/chat`: debe mostrar `proveedores` ≥ 1 y `fragmentos` por encima de 0.
4. Opcional: Upstash Redis (`UPSTASH_REDIS_REST_URL` y `_TOKEN`) para compartir los límites entre instancias.

Todas las variables están explicadas en `.env.example`.

---

## 🚀 Despliegue y pruebas

Sitio estático, **sin paso de compilación**: en Vercel se importa el repositorio (framework «Other»).

- `vercel.json`: direcciones bonitas, cabeceras de caché y seguridad, y la tarea diaria que revisa las imágenes de Imgur (`/api/check-links`).
- `middleware.js` y `api/og.js`: vistas previas al compartir equipos, personas, fotos y problemas.
- `sitemap.xml`: se regenera con `npm run sitemap`.

### Probar en tu ordenador
```bash
npm run dev      # http://localhost:3000, con las mismas direcciones que en Vercel
```
Para probar también el chat: `cp .env.example .env`, pon una clave y ejecuta `node --env-file=.env scripts/chat-dev.mjs`.

Un servidor estático simple (`npx serve`) ya no basta, porque no sabe encontrar las páginas de `Pages/`. Por lo mismo, el espejo de GitHub Pages solo sirve para redirigir.

### Comandos
| Comando | Hace |
|---|---|
| `npm test` | Pruebas (Node 22 o superior) |
| `npm run dev` | Servidor local |
| `npm run manifest` | Lista de archivos del Concurso Nacional |
| `npm run home` | Portada y datos del Problema Preparatorio |
| `npm run sitemap` | Regenera `sitemap.xml` |

Las pruebas comprueban los datos (duplicados, medallas, provincias), los nombres de archivo del CNQ, las exportaciones de equipos, el buscador, las noticias, los perfiles y que cada página conserve su dirección. GitHub las ejecuta en cada cambio.

---

## 🛠️ Notas técnicas

Lecciones aprendidas, para no repetir errores:

- **Cada sección es una página:** `cambiarSeccion()` navega si la sección no está en la página actual. Lo que haya que abrir al llegar va escrito en la dirección (`/Olimpiada_Cubana/Equipos/2025`).
- **Ventanas compartidas:** lo que pueda abrirse desde varias páginas va en `marco.js`, no dentro de una sección.
- **Menú** (`menu.js`): vive en el flujo de la página, no flota sobre el texto. Las secciones se cambian en su lista `ITEMS`.
- **Honor:** sus datos cargan después de la primera pantalla. Quien necesite artículos al arrancar debe esperar `window._honorListo`.
- **No activar `cleanUrls` ni `trailingSlash`** en `vercel.json`: añaden una redirección a cada carga de datos.
- **No crear en la raíz un archivo con el nombre de una ruta reescrita** (por ejemplo, `media.html`): tendría prioridad sobre la versión de `Pages/`.
- `<base id="app-base-href">` permite que las rutas relativas funcionen bajo cualquier dirección.
- El service worker no guarda `Assets/docs/`; los exámenes guardados los gestiona `descargas.js`.

---

## 🆕 Últimos cambios (diciembre 2026)

- Fechas especiales y estaciones en el Inicio.
- Las tarjetas de estadísticas salen cada una por su cuenta.
- Cabecera y pie comunes en todas las páginas.
- Inicio reordenado, con estadísticas de visitas.
- Vista de problema más despejada y botón de tema claro/oscuro arreglado.
- `index.html` queda solo con el Inicio; cada sección tiene su página en `Pages/`.
- Repositorio reorganizado: `Pages/`, `Data/` por temas, `Assets/css` y `Assets/js`.
- Los PDF se ven dentro de la página en el teléfono, con aviso si no hay conexión.
- Cabecera del móvil: selección al tocar y más separación entre «SiTiAl» y «TaLeNThOS».
- Menú común a todas las páginas, exámenes sin conexión en la app, chat movible y cabecera compacta.
- Noticias ordenadas por año y con resumen en cada tarjeta.

---

## 🔭 Futuro: cuentas, amigos y liga (analizado en enero de 2027, sin programar)

### Idea
- Iniciar sesión desde la web o la app (la app instalada lo pide al entrar). Con sesión se abre en la web todo lo del Banco: racha, tienda, logros y contador.
- Cuenta: usuario único, nombre, correo (con código de verificación), contraseña, foto. Recuperación por correo.
- Marca de **verificado** para quien aparece en el Sitial.
- Amigos, rachas conjuntas, liga semanal, comentarios en los problemas, cuánta gente resolvió cada uno y orden por popularidad.
- Los títulos y colores se lucen en el perfil. «Banco de Problemas» quizá cambie de nombre.

### Cuánta gente cabe (planes gratuitos, comprobar antes de empezar)
| Servicio | Gratis | Nota |
|---|---|---|
| [Neon](https://neon.com/pricing) (Postgres) | 1 GB por proyecto, 100 horas de cómputo y 5 GB de salida al mes | Se duerme sin uso, pero no se pausa. **Recomendado.** |
| [Supabase](https://supabase.com/pricing) | 500 MB, 1 GB de archivos, 50 000 usuarios al mes, 5 GB de salida | Se pausa tras una semana sin actividad. |
| [Vercel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) (el actual) | 1 GB, 2 000 escrituras y 10 000 lecturas al mes | **No sirve para cuentas.** Si se supera, se corta 30 días (y con él la Preselección). |
| Correo: [Brevo](https://www.brevo.com/resend/) / Resend | 300 / 100 al día | Para escribir a cualquiera piden dominio propio; [Resend sin él solo envía a tu correo](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain). |

- Estimando 20 KB por persona (datos, unos 100 intentos y algunos comentarios), 1 GB da para unas **50 000 cuentas**. El espacio no es el problema.
- Los primeros límites serían los **correos** (registros por día) y las **claves gratuitas de IA** que califican (3 llamadas por problema).
- Las fotos de perfil, reducidas a ~20 KB, son 20 MB por cada 1 000 personas; van en almacenamiento de archivos, no en la base.

### Cómo se haría
- Una sola función nueva (`api/cuenta.js`; hay 10 de las 12 de Vercel gratis) que habla con la base. El navegador nunca toca la base, así que en Cuba basta con que abra el Sitial.
- Contraseña guardada como **huella de un solo sentido** con sal (`scrypt`, incluido en Node), nunca en claro. Mínimo 10 caracteres.
- **Lo que impide trampas no es la huella sino que las cuentas se hagan en el servidor:** él califica, decide las monedas y descuenta las pistas. El teléfono solo muestra.
- Correos: seguir con el Yahoo de la Preselección. Para un «no responder» de verdad hace falta un dominio propio (de pago anual).
- Las claves de la base y del correo, solo en variables de Vercel.

### Verificado
- En vez de mandar fotos: un **código de un solo uso** por persona del Sitial, que entrega César o un profesor. No se guarda ninguna foto y no hay que comparar caras.
- Si se hace con foto: borrarla nada más revisar, y no guardarla en el repositorio.

### Cuidados
- Puede haber menores: pedir lo mínimo, permitir borrar la cuenta, y comentarios y fotos con botón de denunciar y moderadores. Al principio, mejor avatares que fotos.
- Copia de seguridad de la racha: queda resuelta con las cuentas. Al crearlas, ofrecer subir la racha que había en el teléfono.

### Orden propuesto
1. Registro, correo, sesión y recuperación.
2. Racha, monedas, pistas y problemas resueltos en el servidor (web y app).
3. Perfil (avatar, títulos) y verificado.
4. Amigos y rachas conjuntas.
5. Liga semanal.
6. Comentarios, contador de personas por problema y orden por popularidad (cambia la vista del problema).

---

## 🤝 Créditos

Proyecto de **César Acosta Martínez** ([@EnDriS10](https://github.com/EnDriS10)), con la comunidad de la Olimpiada de Química de Telegram (TChO). Las sugerencias y correcciones de datos son bienvenidas mediante *issues* o *pull requests*.
