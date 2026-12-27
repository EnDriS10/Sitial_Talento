# Sitial de Talentos Cubanos 🇨🇺⚗️

Sitio web estático que recoge la historia de la participación cubana en las **Olimpiadas de Química**: medallas, competidores, equipos, profesores, fotos, prensa y un banco de problemas.

- 🌐 Sitio (Vercel): https://sitialtalento.vercel.app/
- 📄 Espejo estático (GitHub Pages): https://endris10.github.io/Sitial_Talento/ — **redirige a Vercel** (allí viven `/api`: chatbot, tutor, vistas previas). Es la app oficial y la que se instala como PWA. Para abrir el espejo sin redirección, añade `?mirror=1` a la URL.
- 📷 Fotos: https://imgur.com/a/98WvY48

---

## 🆕 Novedades (diciembre 2026)

**Noticias**
- `Data/newspapers.html` reorganizado por año, con espacio entre noticias para que sea fácil de editar.
- **Los resúmenes de las noticias son generados, a partir de la información de cada noticia.** Se condensaron 33 para que no pasen de 480 caracteres y se redactó el que faltaba (a partir de su titular y de un artículo relacionado). Conviene revisarlos al añadir o corregir noticias.
- En la tarjeta el resumen ocupa 3 líneas; con «ahorro de datos» no se cargan las fotos.
- La sección de entrevistas, aún vacía, se oculta hasta que haya alguna en `Data/entrevistas_data.html`.

**Velocidad, datos y modo sin conexión**
- Logos reducidos (≈427 KB → 31 KB) y con carga diferida.
- El service worker guarda lo descargado aunque la red tarde, no se rinde si no tiene copia y omite la precarga pesada con «ahorro de datos» o en 2G/3G.
- Con conexión lenta no se descargan las animaciones de iconos.

**App instalada en el teléfono (PWA)**
- «Descargar» guarda el examen del Concurso Nacional y «Ver aquí» lo abre después **sin gastar datos**. La primera vez pregunta dónde guardarlo (por defecto, una carpeta `CNQ`) y lo recuerda.
  - Elegir carpeta solo es posible en Chrome para Android (132 o posterior). Android no deja escoger la raíz de *Descargas*: hay que elegir o crear una subcarpeta.
  - En iPhone/iPad se guarda dentro de la app y además se hace la descarga normal.
  - Los archivos Word no se pueden previsualizar sin conexión. El visor de PDF (PDF.js, ≈500 KB) se descarga una sola vez.
- En la web normal la descarga funciona como siempre.

**Móvil**
- La cabecera se ve grande al abrir y luego se encoge; al tocarla vuelve a su tamaño.
- El botón del chat es pequeño y se puede arrastrar: un toque lo agranda y otro lo abre.

**Menú común**
- Todas las páginas usan la misma barra y el mismo menú (`Assets/js/comun/menu.js`): se abre tocando cualquier parte de la barra, dice «Inicio» en español y trae el mismo buscador.

**Otros**
- La página de equipos de un año distingue a estudiantes y profesores (estos al final); las exportaciones no cambian.
- Arreglos en el visor de problemas, la traducción del pie y las estadísticas.
- Carpetas reorganizadas: `Assets/UI/` pasó a `Assets/css/` y `Assets/js/`, y `generate-sitemap.mjs` a `scripts/`.

---

## ✨ Qué incluye

| Sección | Qué muestra |
|---|---|
| **Inicio** | Rediseño minimalista: **búsqueda** destacada con accesos rápidos (último equipo, Ranking, exámenes del Nacional…), **mosaico de accesos** en dos bloques separados por un anillo de benceno entre dos hilos con los colores de la bandera (sin títulos genéricos; en móvil la tarjeta de la Olimpiada Cubana ocupa todo el ancho; la tarjeta de la Olimpiada Cubana lleva enlaces directos a Ranking, Concurso Nacional, Estadísticas y Equipos), el **Problema Preparatorio anual** (portada + visor del PDF; no descarga los ~10 MB hasta pulsar «Ver aquí») *encima* de «En números», los **equipos del último año**, «En números» y la cuenta atrás de la IChO. Todos los accesos son enlaces reales (se pueden abrir en pestaña nueva). |
| **Sitial** (`index.html`) | Tarjetas ("cuadritos") por competidor con sus medallas, búsqueda, filtros y enlace compartible por persona. |
| **Historial por Eventos** | Tablas por olimpiada (IChO, IMChO, OIAQ, OCACQ y otras) y año, con filtros y orden. |
| **Historial por Medallas / Ranking / Estadísticas** | Rankings y gráficos (SVG propios) por provincia, medallas y puntos. |
| **Olimpiada Cubana (CNQ)** | Cuatro apartados: **Ranking**; **Concurso Nacional** (exámenes, soluciones y resultados por edición desde 1990, con vista previa de PDF/Word, descarga de .rar/.zip, buscador de año, filtro *Desde/Hasta*, décadas y contador); **Estadísticas** por provincia; y **Equipos Internacionales** (lista de años; cada año se despliega con todos sus equipos). |
| **Honor a quien honor merece** | Artículos sobre entrenadores y figuras destacadas (ES/EN). |
| **Perfil** (`persona.html`) | Página conjunta de una persona que fue **estudiante y es profesor** (o tiene biografía): **biografía como contenido principal** (la de *Honor a quien Honor Merece*; si no existe, una reseña generada con los datos), trayectoria por año y **su cuadrito**. URL: `/Persona/<nombre-apellidos>`. El buscador y el cuadrito del Sitial enlazan a ella. |
| **Equipo** (`equipo.html`) | Página compartible de un equipo concreto (olimpiada + año): participantes con medallas, profesores y fotos. URL: `/Equipo/IChO/2026`. Desde ahí, **«Todas las olimpiadas de 2026»** abre la página del año (`/Equipo/2026`) con IChO, IMChO, OIAQ, OCACQ y las demás, y un botón **← Volver** que regresa al mismo lugar de donde se entró. |
| **Media** (`media.html`) | Galería de fotos con visor ampliado y enlace por foto. |
| **Noticias** (`noticias.html`) | Recortes de prensa. |
| **Banco de Problemas** | Problemas de olimpiada con visor (`Problem_Data/visor.html`), enunciado/solución y moléculas dibujadas con SVG. |

Extras: **buscador global (Ctrl/⌘ + K o «/»)**, **funciona sin conexión (PWA instalable)**, **exportar tablas a Excel/CSV e imprimirlas**, **Word «Anexo» de los equipos de cada año**, accesibilidad con teclado, español/inglés, modo claro/oscuro, tablas pintadas por tandas, vistas previas (Open Graph) dinámicas al compartir enlaces.

---

## 🗂️ Estructura del repositorio

```
├── index.html              Aplicación principal (SPA con secciones)
├── equipo.html             Página de equipo por olimpiada+año (y de todos los equipos de un año)
├── persona.html            Perfil conjunto estudiante + profesor (biografía + cuadrito)
├── media.html              Galería de fotos
├── noticias.html           Prensa
├── Banco_Problemas.html    Listado del banco de problemas
├── 404.html · offline.html Enrutador de URLs bonitas y pantalla sin conexión
├── sw.js                   Service Worker (modo offline)
├── manifest.webmanifest    Manifiesto PWA (instalable)
├── middleware.js           Edge Middleware: meta tags OG por cuadrito/foto/problema
├── vercel.json             Rewrites, cabeceras de caché y cron
├── robots.txt / sitemap.xml
├── package.json            Scripts (test, manifest, home, sitemap, dev) y dependencia @vercel/og
├── .env.example            Variables de entorno del chatbot (plantilla)
├── Assets/
│   ├── css/                typography.css, modern-ui.css
│   ├── js/
│   │   ├── comun/          Lo que comparten las páginas: menu, buscar, pwa, a11y, chatbot, cabecera, modern-ui
│   │   └── funciones/      Funciones concretas: personas, equipos, descargas, tools (exportar), tabla-periodica
│   ├── docs/               home.pdf (Problema Preparatorio anual), home-preview.jpg (portada) y CNQ/<año>/
│   ├── vendor/             Librerías incluidas (xlsx, pdfjs)
│   └── logos/ · icons/
├── Data/                   Datos del sitio (ver abajo)
├── Problem_Data/           Datos y visor del Banco de Problemas
├── api/                    Funciones de Vercel: chat, tutor, og, sitemap, check-links (+ _lib/)
├── scripts/                build-cnq-manifest, build-home-preview, build-vectores, generate-sitemap, chat-dev
├── tests/                  Pruebas automáticas (`npm test`)
└── .github/workflows/      cnq-manifest.yml · home-preview.yml · tests.yml
```

Las páginas `.html`, `sw.js`, el manifiesto y `middleware.js` se quedan en la raíz a propósito: su ubicación forma parte de las direcciones públicas y de la configuración de Vercel. **Dónde poner código nuevo:** si lo usan varias páginas, en `Assets/js/comun/`; si es una función concreta, en `Assets/js/funciones/`. Cada script nuevo debe añadirse también a la lista de `sw.js`.

### Datos (`Data/`)
Los datos son archivos `.html` con un `<script id="…">` que la página descarga con `fetch` y ejecuta. **Para actualizar contenido solo se editan estos archivos:**

- `olympiad_data.html` — participantes y medallas por olimpiada/año.
- `professor_data.html` — profesores y roles.
- `media_data.html` — fotos. Formato de cada entrada:
  - `name: "DD_MM_AAAA_evento[_num]"` (entre comillas). `evento` ∈ `icho, imcho, oiaq, ocacq, otras`; `_num` es opcional para varias fotos del mismo día/evento (`_1`, `_2`…).
  - `link: "URL directa de la imagen"` (entre comillas).
- `CNQ_files.json`: listado de archivos de `Assets/docs/CNQ/<año>/` (lo genera `npm run manifest`, o el workflow `cnq-manifest.yml` en cada push). Ver *Mantenimiento anual*.
- `autor_ES.html` / `autor_EN.html`: el artículo del creador del Sitial («Ver también»). **No es una entrada de Honor**: vive aparte y solo se abre desde su cuadrito (campo `vinculo` = slug del cuadrito). No aparece en las listas de Honor, ni en el buscador, ni en el sitemap, ni en el chatbot; un test lo vigila (y que no lleve datos de contacto). Para cambiar el texto, edita los `paragrafos` de esos dos archivos.
- `home_docs.json`: título, edición, páginas y tamaño del PDF de Inicio (lo genera `npm run home`, o el workflow `home-preview.yml`).
- `CNQ_data.html`, `honor_merece_ES/EN.html`, `newspapers.html`, `entrevistas_data.html`, `olympiad_date.html`.

---

## 🚀 Despliegue

Es un sitio 100 % estático: no hay build. En **Vercel** basta con importar el repositorio (framework "Other").

- **URLs bonitas** (`/Historial_Eventos/IChO`, `/Equipo/IChO/2026`, `/Banco_Problemas/<id>/<tab>`): al no existir archivo real, Vercel/GitHub Pages sirven `404.html`, que redirige al archivo correcto.
- **Vistas previas al compartir**: `middleware.js` intercepta `/Equipo/<olimpiada>/<año>`, `/Historial_Medallas/cuadrito=<slug>`, `/media?foto=<name>` y `/Banco_Problemas/<id>/<tab>` y devuelve el HTML con meta tags Open Graph propios; la imagen sale de `api/og.js`.
- **Sitemap**: `/sitemap.xml` se sirve desde `api/sitemap.js`, que lo genera a partir de `Data/` (equipos, cuadritos, problemas); `scripts/generate-sitemap.mjs` crea la copia estática.
- **Cron** (`vercel.json`): `/api/check-links` corre a diario y reporta imágenes de Imgur caídas en los logs (opcional: variable `WEBHOOK_URL` para recibir el aviso).
- **Caché**: `Assets/` con caché larga (`Assets/docs/CNQ` 1 semana; `home.pdf`/portada 1 h en el CDN); el service worker **no** toca `Assets/docs/` (PDF pesados y peticiones parciales); cabecera CSP segura (`object-src 'none'; base-uri 'self'; frame-ancestors 'self'`); `Data/` con `s-maxage=300` + `stale-while-revalidate`, de modo que los cambios en los datos se ven en pocos minutos.

### Probar en local
```bash
npx serve .        # o: python3 -m http.server
```
(No abrir con `file://`: los datos se cargan con `fetch`.)

---

## 📲 PWA, impresión y exportación

**Modo offline / app instalable**
- `sw.js` (raíz) + `manifest.webmanifest` + `Assets/js/comun/pwa.js` (registro, botón *Instalar app*, aviso de "Sin conexión" y de "Nueva versión").
- Estrategias: páginas y `Data/` → **red primero** (siempre lo último publicado) con copia guardada si no hay red (4 s / 3 s); `Assets/`, fuentes y CDN → caché primero con actualización en segundo plano; fotos de Imgur → caché (máx. 250); `/api/` nunca se cachea.
- Las rutas bonitas (`/Historial_Eventos/IChO`, `/Equipo/IChO/2026`, `/Banco_Problemas/<id>/<tab>`) también abren sin conexión.
- Tras instalar, el sitio descarga la carcasa y todos los `Data/` y `Problem_Data/`. Si algún día cambias algo grande en la carcasa, sube `VERSION` en `sw.js`.
- En Vercel: `vercel.json` sirve `sw.js` sin caché (con `Service-Worker-Allowed: /`), el manifiesto con su `Content-Type` y caché larga para iconos y `vendor/`. No requiere build.

**Exportar e imprimir** (`Assets/js/funciones/tools.js`)
- Cada tabla (Historial por eventos, ranking CNQ, estadísticas por provincia) y la lista del Sitial muestran una barra con **⬇ Excel · ⬇ CSV · 🖨 Imprimir**.
- Exporta lo que estás viendo (filtros y orden incluidos): año y edición en columnas separadas, provincia completa, autofiltro y anchos de columna. Excel usa SheetJS incluido en `Assets/vendor/` (funciona sin conexión).
- Imprimir genera un documento A4 limpio con cabecera repetida en cada hoja (horizontal si la tabla es ancha).

---

## 🤖 Chatbot (Asistente del Sitial)

Botón flotante en todas las páginas que abre un chat con IA. Responde sobre el sitio —medallas, equipos, personas, profesores, CNQ, noticias, fotos, problemas, cómo usar cada sección— **dando los enlaces correspondientes**, y también contesta preguntas generales. Todo gratis.

**Arquitectura**
```
navegador (Assets/js/comun/chatbot.js) ──POST──► /api/chat (Vercel, Node, streaming SSE)
                                              │ 1. valida + origen + límite por IP        (guard.js)
                                              │ 2. busca fragmentos relevantes             (kb.js)
                                              │ 3. arma el prompt con ese contexto         (prompts.js)
                                              └ 4. llama a la IA, con relevo automático    (llm.js + health.js)
```
- **Conocimiento (RAG sin base de datos):** `kb.js` lee los mismos archivos que ya editas (`Data/*.html`, `Problem_Data/problemas_data.html`) y los convierte en ~800 fragmentos (personas, equipos, resúmenes y rankings, CNQ, biografías, noticias, fotos, problemas…). Busca por palabras (sin acentos, ES/EN) y manda al modelo solo lo relevante. Cada deploy lo actualiza solo.
- **Guía del sitio:** `Data/chatbot_guia.md` es texto normal con lo que el bot debe saber de la web (secciones, contacto, preguntas frecuentes). Cada bloque empieza con `## Título` y, opcionalmente, `url: /ruta`. Edítalo cuando quieras.
- **IA gratuita con relevo automático:** orden por defecto Mistral → Gemini → Groq → OpenRouter, con varios modelos por proveedor (cada modelo gratuito tiene su propia cuota). Si un modelo se queda sin cuota (429), falla (5xx/timeout), devuelve vacío o tiene la clave mal, **esa misma petición pasa al siguiente sin esperar** y el modelo queda "enfriado" (30 s–6 h según el error; 30 min si es cuota diaria) para que las siguientes preguntas ni lo intenten hasta que se recupere. Todos usan el protocolo OpenAI-compatible, igual que DeepSeek.
- **Por qué Mistral primero:** su capa gratuita es la más generosa (1 petición/s y ~1.000 millones de tokens/mes, sin tope diario práctico) y responde bien en español. Groq (~1.000 peticiones y 200 K tokens/día por modelo) y Gemini son el respaldo. Los límites gratuitos cambian: compruébalos en cada consola.
- **Anti-abuso:** solo acepta peticiones del propio sitio (mismo origen), máx. 1.000 caracteres por mensaje y 10 de historial, límite por IP (8/min y 80/día por defecto) y tope global diario. Con Upstash Redis (gratis) los contadores y el estado de salud se comparten entre instancias; sin él funcionan en memoria.
- **Privacidad:** en las capas gratuitas los proveedores pueden usar las conversaciones para mejorar sus modelos (Mistral lo exige en su plan gratuito; Google también). El widget no pide ni guarda datos personales; la conversación solo vive en `sessionStorage` de la pestaña.

**Puesta en marcha en Vercel**
1. Consigue al menos una clave gratuita (Mistral recomendada; añade Gemini y Groq para respaldo): enlaces en `.env.example`.
2. Vercel → tu proyecto → *Settings → Environment Variables*: añade `MISTRAL_API_KEY` (y las demás) para *Production* y *Preview*. Redespliega.
3. Comprueba `https://sitialtalento.vercel.app/api/chat` (GET): debe mostrar `"proveedores"` ≥ 1 y `"fragmentos"` ≈ 800. Si `fragmentos` es 0, los datos no viajan con la función: revisa `functions → includeFiles` en `vercel.json`.
4. Opcional: crea una base gratuita en Upstash y añade `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`; y `CHAT_DEBUG_TOKEN` para ver la salud de cada modelo.

**Probar en local:** `cp .env.example .env`, rellena una clave y `node --env-file=.env scripts/chat-dev.mjs` → http://localhost:3000.


---

### Cómo entiende y responde las preguntas
1. **Entender** (`api/_lib/plan.js`): un modelo rápido reformula la pregunta (sinónimos, «última» → edición concreta, seguimientos) y decide si es del Sitial, general o de actualidad. No hay listas de preguntas; `CHAT_PLAN=0` lo desactiva.
2. **Sitial primero**: se buscan los datos del sitio con esa consulta.
3. **Internet después** (`api/_lib/web.js`): si es de actualidad, o si el asistente responde `[[BUSCAR: …]]` porque el Sitial no tiene el dato. Usa Tavily con `TAVILY_API_KEY` (plan gratuito) o Wikipedia sin clave.
4. **Guidelines** en `api/_lib/prompts.js` y `Data/chatbot_guia.md`.

### Conocimiento precargado
Al arrancar, `kb.js` construye una **ficha base** del Sitial (olimpiadas y alias —«ibero» = OIAQ—, última edición de cada una con su delegación, otras olimpiadas, fecha de hoy) que acompaña SIEMPRE al asistente, además de los fragmentos que recupera por pregunta. Para añadir conocimiento permanente edita `Data/chatbot_guia.md`.

### Campo vectorial (chatbot y tutor)
Cada fragmento de contenido del Sitial es un **vector** y cada pregunta también; así se sabe *hacia dónde apunta* aunque no repita las palabras del contenido (`api/_lib/vectores.js`).
- **Capa local** (siempre activa, sin API ni cuota): vectores de palabras, bigramas y trigramas de letras con pesos idf; tolera erratas y alias («ibero» ≈ OIAQ).
- **Capa semántica** (opcional): embeddings de Gemini (`gemini-embedding-001`, 256 dim.) o Mistral. Se generan **una vez** en tu ordenador con `GEMINI_API_KEY=… node scripts/build-vectores.mjs`, que crea `Data/vectores.json` (≈1 MB); súbelo al repo. Después, cada pregunta solo calcula su propio vector. Si cambias mucho los datos, vuelve a ejecutarlo (los fragmentos cambiados se detectan por hash y usan solo la capa local hasta entonces). `CHAT_VECTORS=0` la desactiva.
- **Dirección («brújula»)**: cada grupo (equipo·IChO, equipo·OIAQ, noticia, honor, problema…) tiene un centroide; la pregunta se proyecta sobre ellos y la dirección resultante refuerza esos fragmentos y se pasa al modelo (`BRÚJULA VECTORIAL`).
- Puntuación final = BM25 + similitud local + similitud semántica, × refuerzo por dirección.
- **Tutor**: cada problema se trocea por incisos (enunciado y solución) y la pregunta, o el texto seleccionado, se proyecta sobre esos trozos para saber a qué inciso apunta (`enfoqueProblema` en `api/_lib/problemas.js`).

### Banco de Problemas — tutor con IA (gratuito, con visión)
Pestañas: Enunciado · ✍️ Tu respuesta · 🔑 Respuesta (pide confirmación).
- **Preguntar al tutor** (`api/tutor.js`, acción `hint`): aclaraciones (0 %), pistas (−5 %) y pistas fuertes (−12 %) restan puntos; las preguntas obvias o que piden la respuesta se rechazan. Acepta texto o una foto de la duda.
- **Calificar** (acción `grade`), 3 pasos rápidos: 1) un modelo con **visión** (Gemini / Mistral / Groq) transcribe las fotos o el texto y detecta qué incisos hay, cuáles faltan y si quedó cortada; 2) si solo enviaste una parte, el tutor pregunta si continúas o calificas solo lo enviado; 3) **dos modelos distintos califican en paralelo** (revisión cruzada) comparando con la solución oficial; los puntos se promedian y se acotan al baremo.
- Sin DeepSeek ni modelos de pago: `TUTOR_VISION`, `TUTOR_GRADERS`, `TUTOR_FAST` fijan los modelos; `TUTOR_DUAL=0` desactiva la revisión cruzada. Límites: `TUTOR_HINT_DAY`, `TUTOR_GRADE_DAY`, `TUTOR_GLOBAL_DAY`.
- **Conversar sobre la solución** (acción `discuss`, sin penalización): tras calificar aparece un chat para preguntar *cómo* y *por qué* (botones «¿Cómo se hace?» / «¿Por qué?» en cada inciso), y se puede **seleccionar cualquier texto** de la solución, de la corrección o del enunciado y pulsar «Preguntar al tutor» (en el enunciado cuenta como pista y resta puntos). La corrección y la conversación se guardan en el navegador.
- Los problemas se cargan en memoria una vez (`api/_lib/problemas.js`), incluido el baremo por inciso (de las etiquetas «N puntos» de la solución).

### Menú hamburguesa
`Assets/js/comun/menu.js` crea la barra superior y el menú de **todas** las páginas, el inicio incluido; no muestra la sección donde ya estás. Cada página lo llama sin `defer`, donde va la barra: `<script src="Assets/js/comun/menu.js" data-pagina="media" …></script>` (los atributos están explicados al principio del archivo). Para añadir o cambiar una sección del menú basta editar su lista `ITEMS`.

## ⚗️ Esquemas libres y dibujo por IA (MolGraph)

`Problem_Data/mol-graph.html` incluye un motor de **esquemas libres**: nodos en rejilla `@columna,fila`, flechas en cualquier dirección (→ ← ↓ ↑, en escuadra `ruta=hv`, equilibrio `<=>`, resonancia `<->`, punteada `-->`), reactivos arriba (azul) y abajo (rojo), nota gris entre corchetes, cajas de resalte (`caja amarillo: a, b | Stobbe`), átomos resaltados (`resaltar=3,4`) y flechas curvas de mecanismo (`curva: a:3 -> a:5`). La sintaxis completa está en `api/_lib/dibujo.js`; es la misma que se le da al tutor, que puede responder con `[[MOL: SMILES | nombre]]` o con bloques ```esquema``` y el visor los dibuja (todo se escapa; la IA nunca inyecta HTML). El cajón del tutor se puede mover (arrastrando la cabecera), redimensionar, maximizar (⤢ o doble clic) y siempre hay un botón flotante «Habla con el tutor».

## 📰 Noticias: resumen y palabras clave (buscador + asistente con IA)

`Data/newspapers.html` tiene ahora dos columnas **opcionales** al final: **Resumen** y **Palabras clave** (una noticia se publica igual sin ellas). Sirven para dos cosas:
- **Buscador global**: las noticias de prensa (no los vídeos) salen por tema, persona, olimpiada o año («mendeleiev 2025», «agustín plasencia», «noticias medallas IChO 2025»…); el clic abre la noticia en pestaña nueva.
- **Asistente con IA**: el resumen y las palabras clave entran en su contexto; ante «recomiéndame noticias sobre…» puede recomendar 1–3 con titular, medio, fecha y enlace (regla en `api/_lib/prompts.js`; solo recomienda noticias que estén en la tabla).

**Cómo añadir una noticia**: una fila nueva con enlace, titular, fecha e imagen, y —si quieres que salga en el buscador y la recomiende la IA— resumen de 1–2 frases con hechos (quién, qué olimpiada, año, medallas) y palabras clave separadas por coma (acrónimo de la olimpiada, año, personas, lugares). **Regla de contenido: solo ciencia, olimpiadas, educación y personas; nada político** (un test lo vigila).

**Estado y pendientes**
- Rellenadas las **57 noticias de prensa**; los **21 vídeos** de YouTube se dejan sin resumen a propósito.
- **Los resúmenes se escribieron a partir del titular y de los datos del propio Sitial** (nombres, medallas y sedes se toman de `olympiad_data.html`, así que coinciden), porque no se pudieron abrir los artículos originales. Son conservadores, pero conviene **sustituir por lo que diga el artículo** los más genéricos: «¡Cuatro cubanos: cuatro medallas!», «Reacción de oro con la Química», la entrevista del CIGB, «Oro parece…», «Un camino difícil que se disfruta», «Cubanos arrasan en olimpiada de Química» (2019), «Ser químico "no es hacer explosiones"», «Olimpiada Iberoamericana» (SCQ 2025), «Cuando se lleva la Química en vena…», el reportaje de TV Camagüey, «La felicidad de sentirse medallista» y «Concurso nacional de DÉCIMO».
- *Posible incoherencia en los datos*: una noticia de marzo de 2025 dice que Cuba participa **por primera vez** en la Olimpiada Mendeléiev, pero `olympiad_data.html` registra la IMChO 2024. Conviene revisarlo.
- Pendiente (no hecho): mostrar el resumen en las tarjetas de `noticias.html` (hoy solo se usa en el buscador y la IA) y rellenar los vídeos si se quiere.

## 🗓️ Mantenimiento anual

**Problema Preparatorio (Inicio)** — cada año:
1. Reemplaza `Assets/docs/home.pdf` por el nuevo PDF (mismo nombre) y sube el cambio.
2. El workflow `home-preview.yml` lo optimiza (linealizado, sin pérdida: la primera página se ve antes de bajar todo), genera la portada `Assets/docs/home-preview.jpg` y `Data/home_docs.json` (título, edición `2026-2027` leída de la primera página, páginas y tamaño). En local: `npm run home` (necesita poppler: `pdfinfo`, `pdftotext`, `pdftoppm`).
3. La URL lleva `?v=<tamaño>` para saltarse cachés antiguas, y `vercel.json` cachea `home*` solo 1 h en el CDN.

**Concurso Nacional (CNQ)** — para añadir una edición, sube los archivos a `Assets/docs/CNQ/<año>/` y ejecuta `npm run manifest` (o deja que lo haga `cnq-manifest.yml`). El sitio **clasifica cada archivo por su nombre**, así que no hay que tocar código:

| Nombre | Qué es |
|---|---|
| `Day1_common_exam_ES.pdf` / `Day1_10grade_ES.docx` | Día 1 común / de un grado (10, 11 o 12) |
| `Day2_10grade_ES.doc`, `Day2_ES.doc`, `Day2_exam_ES.doc`, `Day2_ES.pdf.doc` | Día 2 por grado o para todos |
| `Day1_and_Day2_ES.doc` | Días 1 y 2 en un solo archivo |
| `…(with_Sol).doc` | El examen trae las soluciones integradas (aparece también en «Soluciones y Resultados») |
| `Solutions_ES.rar` / `.zip` / `.doc` / `.pdf`, `Results_ES.pdf` | Soluciones y resultados (los comprimidos solo se descargan) |
| `Preparatory_Problems_ES.pdf`, `Preparatory_Solutions_ES.pdf` | Material preparatorio |

Sufijo `_ES` / `_EN` = idioma (si falta el del idioma activo se muestra el otro). `enlace.txt` (opcional) = enlace a la fuente. Un nombre que no encaje **se omite y avisa en la consola del navegador**, y `npm test` falla.

## ✅ Pruebas y CI

`npm test` (Node ≥ 22, sin dependencias) ejecuta `tests/`: clasificación de nombres del CNQ y coherencia del manifiesto con los archivos reales; títulos de los equipos (p. ej. la OCACQ lleva un solo número), validez del `.docx` (zip, CRC, XML) para todos los años y modelo de Excel/CSV; integridad de `Data/` (medallas, provincias, duplicados, ediciones coherentes, profesores sin equipo); coherencia de `home_docs.json` y del sitemap; el buscador (sinónimos, erratas, autocompletado, problemas, noticias), las noticias (estructura, resumen y palabras clave, neutralidad, hechos, KB del asistente), las personas (estudiante+profesor, biografías, coherencia cliente/servidor) y el orden del Inicio. El workflow `tests.yml` las corre en cada push y pull request.

Scripts: `npm run manifest` · `npm run home` · `npm run sitemap` (regenera `sitemap.xml`) · `npm run dev` (servidor local con chatbot).

## 🔎 Buscador global, equipos y accesibilidad

- **Buscador global** (`Assets/js/comun/buscar.js`): vive **dentro del menú hamburguesa** (barra arriba del menú, que además ahora es compacto: 2 columnas). Se abre con la **lupa de la barra superior** (entre la sección y el modo claro/oscuro), `Ctrl/⌘ + K`, `/` o la barra del Inicio. Busca en secciones y subsecciones, **personas (estudiantes y profesores)**, biografías de *Honor*, equipos (olimpiada + año), años, ediciones del Concurso Nacional y **problemas del banco** (también por su contenido). Cómo «piensa»: **autocompletado tipo Google** (texto fantasma; `Tab`/`→` lo acepta; lo sugerido en negrita), **sinónimos** (ibero → OIAQ, caribe → OCACQ, mendeleev → IMChO, nacional → Concurso Nacional, entrenador → profesor…), **tolerancia a erratas** («¿Quisiste decir…?»), orden por relevancia (medallas, años recientes), búsquedas **recientes**, y **«Preguntar al asistente»** (el chatbot con IA) cuando la consulta es una pregunta o no hay resultados. El autocompletado es local y predictivo: no llama a ningún modelo por cada tecla (rapidez y sin coste); la IA se usa al pulsar «Preguntar al asistente». Funciona igual en todas las páginas; fuera del Inicio sus archivos y datos se descargan solo al empezar a usarlo.
- **Perfil conjunto** (`Assets/js/funciones/personas.js` + `persona.html`): une por nombre lo que se sabe de cada persona (estudiante, profesor, biografía de Honor). Cuando alguien es **estudiante y profesor** —hoy 4 personas, se detecta solo— el buscador y el cuadrito del Sitial llevan a `/Persona/<slug>`: biografía (principal), trayectoria y su cuadrito. Si no hay biografía escrita se genera una reseña con los datos y se avisa. Para añadir una biografía, créala en `Data/honor_merece_*.html` (el enlace se hace por nombre, ignorando títulos como «MSc.»).
- **Equipos por año** (`Assets/js/funciones/equipos.js`): agrupa los datos de todas las olimpiadas de un año y genera, sin librerías y sin conexión, **Excel, CSV, PDF impreso y Word (.docx)**. El Word y la impresión replican el formato del «Anexo»: Times New Roman, título centrado *Anexo. Resultados obtenidos en las olimpiadas internacionales de Química de <año>*, cada olimpiada con su número en negrita y subrayada y, debajo, los nombres con su medalla a la derecha (los datos solo traen la provincia, no colegio ni grado).
- **Accesibilidad** (`Assets/js/comun/a11y.js`, cargado en todas las páginas): las tarjetas y chips con `onclick` pasan a ser operables con teclado y lectores de pantalla (`role`, `tabindex`, Enter/Espacio, también en contenido que se pinta después), enlace «Saltar al contenido» y landmark principal. Foco visible y movimiento reducido están en `modern-ui.css`.
- **Tipografía**: una sola familia, DM Sans (`Assets/css/typography.css`); pesos 400–700.

## 🛠️ Notas técnicas (lecciones aprendidas)

- **Cambiar de sección y abrir una subsección**: `cambiarSeccion()` es asíncrona (anima la salida, espera datos) y **al terminar siempre muestra el gateway** de CNQ/Honor. Llamar a `mostrarSubseccionCNQ()` «a la vez» dejaba la general a la vista según quién acabara último (fallaban los sublinks del Inicio y el buscador). Usa `irSeccionYLuego(sección, fn)` / `irSubseccionCNQ(sub, año)`, que esperan a que la sección esté lista; `cambiarSeccion(p, alTerminar)` acepta un callback (y el envoltorio de las migas de pan debe reenviarlo).
- **Menú hamburguesa** (`Assets/js/comun/menu.js`): el panel vive **en el flujo de la página, justo bajo la barra** (`position: relative`, no `fixed`): no flota ni tapa el texto, y al hacer scroll se mueve con el contenido y pasa por debajo de la barra fija (se «scrollea por el menú»). Se abre y se cierra **animando la altura** (de 0 a su contenido y luego `auto`, para que crezca con los resultados de búsqueda). Cierra el botón, `Esc` o **tocar fuera** (ese toque no activa lo que haya debajo); el scroll ya no lo cierra. Si se abre con la barra «pegada» por el scroll, se sube hasta dejarlo justo bajo ella. Antes era un panel `fixed` con *overlay* que se cerraba al hacer scroll: de ahí el «volar» sobre el texto.
- **Rutas de Honor (`/Honor_Merece/<categoría>/<id>`)**: los datos de Honor **no bloquean la primera pantalla** (se cargan después). Quien necesite artículos al arrancar debe esperar `window._honorListo`; si no, la categoría salía vacía y el artículo no se abría (el fallo de «Ver artículo en Honor» desde el buscador o desde un perfil). Un test lo vigila.
- `<base id="app-base-href">` se fija a `/` fuera de GitHub Pages para que `fetch('Data/…')` y las imágenes relativas funcionen bajo cualquier URL bonita.
- **No activar `cleanUrls`/`trailingSlash` en `vercel.json`**: cada `fetch('Data/x.html')` pasaba por un redirect 308 extra, ralentizando la carga de tablas y gráficos.
- Si el prefetch temprano de un dataset falla, el cargador reintenta contra la raíz del sitio en lugar de dar el error por definitivo.
- Las tablas grandes se renderizan por tandas (`_instalarTablasPorTandas`).

---

## 📋 Funcionalidades por añadir

- [x] Buscador global (secciones, personas, profesores, biografías, equipos, años, Concurso Nacional y problemas del banco), con autocompletado y corrección de erratas.
- [ ] Biografías escritas para quienes hoy solo tienen reseña automática (Fidel Ernesto Morales Vicente, Sergio Modesto Reyes Díaz).
- [ ] Autocompletado con modelo de lenguaje en el servidor (sugerencias semánticas) si el coste lo permite.
- [ ] Página de perfil por profesor/entrenador compartible.
- [ ] Comparador de equipos entre años y países.
- [ ] Más fotos/vídeos por equipo y descarga de la ficha del equipo como imagen (para redes).
- [ ] Mirror/subida propia de imágenes (menos dependencia de Imgur) y aviso del cron por Telegram.
- [ ] Panel de edición de datos (formulario que genere las entradas de `Data/`).
- [ ] Traducción completa al inglés de todas las secciones.
- [ ] Alojar DM Sans en el propio sitio (sin Google Fonts: más privacidad y arranque sin conexión).
- [ ] CSP completa (hoy solo directivas seguras): requiere sacar los `<script>` en línea a archivos.
- [ ] Datos estructurados (schema.org `Person`/`Event`) en tarjetas y equipos, y `hreflang` ES/EN.
- [ ] Colegio y grado por estudiante en `olympiad_data.html` (para completar el Word «Anexo» como el original).
- [ ] Comprimir más `home.pdf` (≈ 9,4 MB) y servir las fotos del Sitial en WebP.
- [ ] Notificación/aviso cuando se publique un nuevo Problema Preparatorio.

---

## 🤝 Créditos

Proyecto de **César Acosta Martínez** ([@EnDriS10](https://github.com/EnDriS10)), con la comunidad de la Olimpiada de Química de Telegram (TChO). Las sugerencias y correcciones de datos son bienvenidas vía issues o pull requests.
