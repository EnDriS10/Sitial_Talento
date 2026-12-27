let ordenActual    = { campo: 'año', dir: -1 };
let filtroSitial   = 'todos';
let busquedaSitial = '';

const PROVINCIAS = {
    AR:'Artemisa', CA:'Ciego de Ávila', CM:'Camagüey',
    CF:'Cienfuegos', GR:'Granma', GU:'Guantánamo',
    LH:'La Habana', HO:'Holguín', LT:'Las Tunas',
    MT:'Matanzas', MA:'Mayabeque', PR:'Pinar del Río',
    SC:'Santiago de Cuba', SS:'Sancti Spíritus', VC:'Villa Clara'
};

const medallaOrden = { oro:1, plata:2, bronce:3, mencion:4, participante:5 };
const medallaLabel = { oro:'Medalla de Oro', plata:'Medalla de Plata', bronce:'Medalla de Bronce', mencion:'Mención Honorífica', participante:'Participante' };
const medallaEmoji = { oro:'🥇', plata:'🥈', bronce:'🥉', mencion:'🎖', participante:'—' };
function getIniciales(n) { return n.split(' ').slice(0,2).map(p=>p[0]).join('').toUpperCase(); }

// Tocar a un profesor SIEMPRE abre algo, en este orden: su artículo de «Honor a quien Honor Merece»,
// su cuadrito de estudiante, su página de perfil o, como último recurso, su foto.
function abrirClickProfesor(nombre) {
    const id = (window.articulosPorNombre || {})[nombre.trim()];
    if (id) { abrirArticulo(id); return; }
    if (_enSitial(nombre)) { abrirTarjetaModal(nombre); return; }
    const per = window.SitialPersonas && SitialPersonas.perfil(nombre);
    if (per) {
        try { SitialEquipos.recordarOrigen(); } catch (e) {}
        location.href = SitialPersonas.hrefPersona(per);
        return;
    }
    const foto = (window.fotosPorNombreProfesor || {})[nombre] || (fotosPorNombre || {})[nombre];
    if (foto) abrirFotoDirecta(foto, nombre);
}

// Abre según el contexto: estudiante → su cuadrito; profesor o mentor → abrirClickProfesor
function abrirClickPersona(nombre, rolActivo, esMentor) {
    if (rolActivo === 'estudiante') { abrirTarjetaModal(nombre); return; }
    if (rolActivo === 'profesor' || esMentor) { abrirClickProfesor(nombre); return; }
    if (_enSitial(nombre)) { abrirTarjetaModal(nombre); return; }
    const fotoEst = (fotosPorNombre || {})[nombre];
    if (fotoEst) abrirFotoDirecta(fotoEst, nombre);
}

function avatarHTML(nombre, mini = false, mode = 'modal') {
    // mode='profesor'   → foto profesor; click → artículo honor si existe, sino zoom foto
    // mode='modal'      → foto estudiante; click → tarjeta sitial de honor
    // mode='foto'       → foto estudiante; click → zoom foto directa
    // mode='delProf'    → en vista Delegación, fila de profesor/mentor:
    //                     si tiene artículo honor → abrir artículo; sino → zoom foto
    // mode='delEstud'   → en vista Delegación, fila de estudiante:
    //                     si está en sitial → tarjeta sitial; sino → zoom foto estudiante
    const fotoProfesor = (window.fotosPorNombreProfesor || {})[nombre] || null;
    const fotoEstudiante = (fotosPorNombre || {})[nombre] || null;
    const foto = (mode === 'profesor' || mode === 'delProf')
        ? (fotoProfesor || fotoEstudiante)
        : fotoEstudiante;

    if (mini) {
        const nombreEsc = nombre.replace(/'/g, "\\'");

        if (mode === 'profesor' || mode === 'delProf') {
            return `<span class="tabla-avatar" style="cursor:pointer;" onclick="abrirClickProfesor('${nombreEsc}')">${foto
                ? `<img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${nombre}" onerror="this.parentElement.innerHTML='<span class=\\\'tabla-avatar-initials\\\'>${getIniciales(nombre)}</span>';">`
                : `<span class="tabla-avatar-initials">${getIniciales(nombre)}</span>`
            }</span>`;
        }

        if (mode === 'delEstud') {
            // Estudiante en vista Delegación: tarjeta sitial si existe, sino zoom foto
            const enSitial = !!_enSitial(nombre);
            if (enSitial) {
                return `<span class="tabla-avatar" style="cursor:pointer;" onclick="abrirTarjetaModal('${nombreEsc}')">${foto
                    ? `<img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${nombre}" onerror="this.parentElement.innerHTML='<span class=\\\'tabla-avatar-initials\\\'>${getIniciales(nombre)}</span>'">`
                    : `<span class="tabla-avatar-initials">${getIniciales(nombre)}</span>`
                }</span>`;
            } else if (foto) {
                const fotoEsc = foto.replace(/'/g, "\\'");
                return `<span class="tabla-avatar" style="cursor:zoom-in;" onclick="abrirFotoDirecta('${fotoEsc}','${nombreEsc}')"><img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${nombre}" onerror="this.parentElement.style.cursor='default';this.parentElement.onclick=null;this.parentElement.innerHTML='<span class=\\\'tabla-avatar-initials\\\'>${getIniciales(nombre)}</span>';"></span>`;
            } else {
                return `<span class="tabla-avatar"><span class="tabla-avatar-initials">${getIniciales(nombre)}</span></span>`;
            }
        }

        if (mode === 'foto') {
            if (foto) {
                const fotoEsc = foto.replace(/'/g, "\\'");
                return `<span class="tabla-avatar" style="cursor:zoom-in;" onclick="abrirFotoDirecta('${fotoEsc}','${nombreEsc}')"><img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${nombre}" onerror="this.parentElement.style.cursor='default';this.parentElement.onclick=null;this.parentElement.innerHTML='<span class=\\\'tabla-avatar-initials\\\'>${getIniciales(nombre)}</span>';"></span>`;
            } else {
                return `<span class="tabla-avatar"><span class="tabla-avatar-initials">${getIniciales(nombre)}</span></span>`;
            }
        }

        // mode === 'modal'
        return `<span class="tabla-avatar" style="cursor:pointer;" onclick="abrirTarjetaModal('${nombreEsc}')">${foto
            ? `<img loading="lazy" decoding="async" src="${_thumb(foto)}" alt="${nombre}" onerror="this.parentElement.innerHTML='<span class=\\\'tabla-avatar-initials\\\'>${getIniciales(nombre)}</span>'">`
            : `<span class="tabla-avatar-initials">${getIniciales(nombre)}</span>`
        }</span>`;
    }
    return foto
        ? `<img src="${foto}" alt="${nombre}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><span class="avatar-initials" style="display:none">${getIniciales(nombre)}</span>`
        : `<span class="avatar-initials">${getIniciales(nombre)}</span>`;
}

function animarNumero(el, destino) {
    const inicio = parseInt(el.textContent) || 0;
    if (inicio === destino) return;
    const dur = 280, pasos = 14, intervalo = dur / pasos;
    let paso = 0;
    const timer = setInterval(() => {
        paso++;
        const ease = 1 - Math.pow(1 - paso / pasos, 3);
        el.textContent = Math.round(inicio + (destino - inicio) * ease);
        if (paso >= pasos) { el.textContent = destino; clearInterval(timer); }
    }, intervalo);
}

function calcularStats(datos, contexto, extraParticipaciones) {
    const t = { total: datos.length + (extraParticipaciones || 0), estudiantes:0, oro:0, plata:0, bronce:0, mencion:0 };
    const nombresUnicos = new Set();
    datos.forEach(r => {
        if (r.nombre) nombresUnicos.add(r.nombre.trim());
        if (r.medalla==='oro')     t.oro++;
        if (r.medalla==='plata')   t.plata++;
        if (r.medalla==='bronce')  t.bronce++;
        if (r.medalla==='mencion') t.mencion++;
    });
    t.estudiantes = nombresUnicos.size;
    ['total','estudiantes','oro','plata','bronce','mencion'].forEach(k =>
        animarNumero(document.getElementById('stat-'+k), t[k])
    );
    document.getElementById('stats-context').textContent = contexto;
}
function statsParaSitial() {
    // Incluir datosOtras (estudiantes nuevos que no aparecen en las olimpiadas principales)
    const estudBase = Object.values(todasLasOlimpiadas).flat();
    const otrasEstud = (typeof datosOtras !== 'undefined') ? datosOtras : [];
    const nombresBase = new Set(estudBase.map(r => r.nombre?.trim()));
    // Estudiantes nuevos = los de otras que no están ya en las principales
    const estudNuevos = otrasEstud.filter(r => r.nombre && !nombresBase.has(r.nombre.trim()));
    calcularStats([...estudBase, ...estudNuevos], T('stats.context.all'), otrasEstud.length - estudNuevos.length);
}
function statsParaEvento() {
    const ol = document.getElementById('selector-olimpiada').value;
    if (ol === 'otras') {
        const estudOtras = (typeof datosOtras !== 'undefined') ? datosOtras : [];
        const profOtras  = (window.todasLosProfesores || {}).otras || [];
        calcularStats(estudOtras, T('stats.context.otras'), profOtras.length);
    } else {
        calcularStats(todasLasOlimpiadas[ol]||[], T('stats.context.evento') + (nombreOlimpiada[ol]||ol));
    }
}

function calcularEnNumeros() {
    // Reunir todos los datos de todas las olimpiadas
    const todasEntradas = Object.values(todasLasOlimpiadas).flat();
    const extras        = (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) ? datosOtras : [];
    const todas         = [...todasEntradas, ...extras];

    // ── Medalas totales (oro + plata + bronce + mencion): M - (M mod 10)
    const M = todas.filter(r => r.medalla && ['oro','plata','bronce','mencion'].includes(r.medalla)).length;
    const medallasMostrar = M - (M % 10);

    // ── Años de impacto: año actual - año mínimo en todos los registros
    const añoActual = new Date().getFullYear();
    const allAños   = todas.map(r => Number(r.año)).filter(a => !isNaN(a) && a > 1900);
    const añoMin    = allAños.length ? Math.min(...allAños) : añoActual;
    const añosImpacto = añoActual - añoMin;

    // ── Países anfitriones únicos (campo pais o sede)
    const paisesSet = new Set();
    todas.forEach(r => {
        if (r.pais && r.pais.trim()) paisesSet.add(r.pais.trim());
    });
    const paisesCount = paisesSet.size;

    // ── Animar contadores con easing
    function animarContador(id, destino) {
        const el = document.getElementById(id);
        if (!el) return;
        if (destino === 0 || isNaN(destino)) { el.textContent = '—'; return; }
        const dur = 1200, pasos = 40, intervalo = dur / pasos;
        let paso = 0;
        const timer = setInterval(() => {
            paso++;
            const ease = 1 - Math.pow(1 - paso / pasos, 4);
            el.textContent = Math.round(destino * ease);
            if (paso >= pasos) { el.textContent = destino; clearInterval(timer); }
        }, intervalo);
    }

    // Usar IntersectionObserver para animar al entrar en viewport
    const section = document.querySelector('.en-numeros-outer');
    if (!section) return;
    let animated = false;
    const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting || animated) return;
        animated = true;
        animarContador('en-medallas', medallasMostrar);
        animarContador('en-años',     añosImpacto);
        animarContador('en-paises',   paisesCount);
        observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(section);
}

function construirSitial() {
    const mapa = {};
    Object.entries(todasLasOlimpiadas).forEach(([key, arr]) => {
        const ol = nombreOlimpiada[key];
        arr.forEach(r => {
            if (!mapa[r.nombre]) mapa[r.nombre] = { nombre:r.nombre, medallas:[], años:[] };
            mapa[r.nombre].medallas.push({ olimpiada:ol, tipo:r.medalla, año:r.año, sede:r.sede, pais:r.pais });
            if (!mapa[r.nombre].años.includes(r.año)) mapa[r.nombre].años.push(r.año);
        });
    });
    // ── datosOtras: olimpiadas adicionales (ej. OEQ, ...) ──
    if (typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) {
        datosOtras.forEach(r => {
            if (!r.nombre || !r.medalla || r.medalla === 'participante') return;
            if (!mapa[r.nombre]) mapa[r.nombre] = { nombre:r.nombre, medallas:[], años:[] };
            mapa[r.nombre].medallas.push({
                olimpiada:     r.Olimp,
                olimpiadaFull: r.Olimpiada,
                tipo:          r.medalla,
                año:           r.año,
                sede:          r.sede,
                pais:          r.pais
            });
            if (!mapa[r.nombre].años.includes(r.año)) mapa[r.nombre].años.push(r.año);
        });
    }
    const olimpiadaOrden = { IChO:0, IMChO:1, OIAQ:2, OCACQ:3 };
    const nivelMedalla   = { oro:0, plata:1, bronce:2, mencion:3, participante:4 };
    function mejorRango(e) {
        return Math.min(...e.medallas
            .filter(m => m.tipo !== 'participante')
            .map(m => (olimpiadaOrden[m.olimpiada] ?? 9) * 5 + (nivelMedalla[m.tipo] ?? 4)));
    }
    window._estudiantesTodos = Object.values(mapa)
        .filter(e => e.medallas.some(m => m.tipo !== 'participante'))
        .sort((a,b) => {
            const yA = Math.max(...a.años), yB = Math.max(...b.años);
            if (yB !== yA) return yB - yA;
            return mejorRango(a) - mejorRango(b);
        });

    // Asignar provincia a cada estudiante (buscando su primera fila con
    // provincia registrada entre las olimpiadas internacionales y "otras"),
    // para poder ofrecer el filtro "Filtrar por Provincia" en el Sitial.
    const _todasFilasProv = Object.values(todasLasOlimpiadas).flat()
        .concat((typeof datosOtras !== 'undefined' && Array.isArray(datosOtras)) ? datosOtras : []);
    window._estudiantesTodos.forEach(e => {
        const fila = _todasFilasProv.find(r => r.nombre === e.nombre && r.prov);
        e.prov = fila ? fila.prov : null;
    });
    _poblarFiltroProvinciaSitial();

    renderizarSitial(window._estudiantesTodos);
}

const SITIAL_PAGINA = 12;
let sitialPagina = 1;
let _listaActual = [];
let _sitialObserver = null;   // IntersectionObserver activo

function tarjetaHTML(est) {
    const sinP  = est.medallas.filter(m => m.tipo !== 'participante');
    const mejor = sinP.reduce((a,b) => medallaOrden[a.tipo] <= medallaOrden[b.tipo] ? a : b);
    const trofeo = mejor.tipo==='oro'?'🏆': mejor.tipo==='plata'?'⭐': mejor.tipo==='bronce'?'🌟':'';
    const chips  = sinP.map(m =>
        `<span class="medalla-chip chip-${m.tipo}">${medallaEmoji[m.tipo]} ${m.olimpiada} ${m.año}</span>`
    ).join('');
    const añoRange = est.años.length>1
        ? `${Math.min(...est.años)} – ${Math.max(...est.años)}`
        : `${est.años[0]}`;
    const nombreEsc = est.nombre.replace(/'/g, "\\'");
    return `
    <div class="tarjeta" data-nombre="${est.nombre}" data-mejor="${mejor.tipo}" onclick="abrirTarjetaModal('${nombreEsc}')">
        ${trofeo ? `<div class="tarjeta-top">${trofeo}</div>` : ''}
        <div class="tarjeta-avatar">${avatarHTML(est.nombre)}</div>
        <h3>${est.nombre}</h3>
        <p class="tarjeta-years">${añoRange}</p>
        <div class="medallas-tarjeta">${chips}</div>
    </div>`;
}

function renderizarSitial(lista) {
    if (!document.getElementById('cuadricula-sitial')) return;
    _listaActual = lista;
    sitialPagina = 1;
    const grid = document.getElementById('cuadricula-sitial');
    const wrap = document.getElementById('ver-mas-wrap');

    // Desconectar observer anterior si existe
    if (_sitialObserver) { _sitialObserver.disconnect(); _sitialObserver = null; }

    if (!lista.length) {
        grid.innerHTML = `<div class="no-results">${T('sitial.noresults')}</div>`;
        wrap.innerHTML = ''; return;
    }

    const inicial = Math.min(SITIAL_PAGINA, lista.length);
    grid.innerHTML = lista.slice(0, inicial).map(tarjetaHTML).join('');

    if (lista.length <= inicial) { wrap.innerHTML = ''; return; }

    // Crear sentinel invisible que dispara la carga al entrar en viewport
    wrap.innerHTML = '<div id="sitial-sentinel" style="height:1px;"></div>';
    const sentinel = document.getElementById('sitial-sentinel');

    _sitialObserver = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) return;
        sitialPagina++;
        const desde = (sitialPagina - 1) * SITIAL_PAGINA;
        const hasta = Math.min(sitialPagina * SITIAL_PAGINA, lista.length);
        lista.slice(desde, hasta).forEach(est => {
            const tmp = document.createElement('div');
            tmp.innerHTML = tarjetaHTML(est);
            const card = tmp.firstElementChild;
            // Animación de aparición suave
            card.style.opacity = '0';
            card.style.transform = 'translateY(18px)';
            grid.appendChild(card);
            requestAnimationFrame(() => requestAnimationFrame(() => {
                card.style.transition = 'opacity .38s ease, transform .38s ease';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }));
        });
        if (hasta >= lista.length) {
            _sitialObserver.disconnect();
            _sitialObserver = null;
            wrap.innerHTML = '';
        }
    }, { rootMargin: '220px' });

    _sitialObserver.observe(sentinel);
}

function verMasSitial() { /* legacy — carga automática por scroll */ }

function filtrarSitial(filtro, btn) {
    filtroSitial = filtro;
    sitialPagina = 1;
    document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('activo'));
    btn.classList.add('activo');
    aplicarFiltros();
}
function buscarSitial(txt) {
    busquedaSitial = txt.toLowerCase();
    sitialPagina = txt ? 999 : 1;
    aplicarFiltros();
}

// ── Filtro por provincia (pequeño, opcional, junto a "Buscar estudiante") ──
let filtroProvinciaSitial = '';

// Rellena el <select> con las provincias realmente presentes entre los
// estudiantes del Sitial, mostrando siempre su nombre completo (nunca el
// diminutivo/código a secas), ordenadas alfabéticamente.
function _poblarFiltroProvinciaSitial() {
    if (!document.getElementById('prov-filter-select')) return;
    const sel = document.getElementById('prov-filter-select');
    if (!sel) return;
    const lista = window._estudiantesTodos || [];
    const codigos = [...new Set(lista.map(e => e.prov).filter(Boolean))];
    const opciones = codigos
        .map(cod => ({ cod, nombre: PROVINCIAS[cod] || cod }))
        .sort((a, b) => a.nombre.localeCompare(b.nombre));

    const valorPrevio = sel.value;
    sel.innerHTML = `<option value="" id="prov-filter-placeholder-opt">${T('sitial.prov.placeholder')}</option>` +
        opciones.map(o => `<option value="${o.cod}">${o.nombre}</option>`).join('');
    // Conservar la selección si sigue siendo válida (p.ej. al recargar datos).
    if (valorPrevio && codigos.includes(valorPrevio)) sel.value = valorPrevio;
}

// Al elegir una provincia se filtra el Sitial de inmediato; se puede quitar
// el filtro tocando la "✕" o volviendo a elegir la opción vacía.
function filtrarProvinciaSitial(cod) {
    filtroProvinciaSitial = cod || '';
    sitialPagina = filtroProvinciaSitial ? 999 : 1;
    const sel = document.getElementById('prov-filter-select');
    if (sel) sel.value = filtroProvinciaSitial;
    const clearBtn = document.getElementById('prov-filter-clear-btn');
    if (clearBtn) clearBtn.style.display = filtroProvinciaSitial ? '' : 'none';
    aplicarFiltros();
}

function aplicarFiltros() {
    if (!document.getElementById('cuadricula-sitial')) return;
    let lista = window._estudiantesTodos || [];
    if (filtroSitial !== 'todos') lista = lista.filter(e => e.medallas.some(m => m.tipo===filtroSitial));
    if (busquedaSitial) lista = lista.filter(e => e.nombre.toLowerCase().includes(busquedaSitial));
    if (filtroProvinciaSitial) lista = lista.filter(e => e.prov === filtroProvinciaSitial);
    renderizarSitial(lista);
}

function cargarTabla() {
    if (!document.getElementById('selector-olimpiada')) return;
    const ol  = document.getElementById('selector-olimpiada').value;
    const rol = document.getElementById('selector-rol').value;

    // Para "otras", usar datosOtras + professor_data.otras
    if (ol === 'otras') {
        const estudDatosOtras = (typeof datosOtras !== 'undefined') ? datosOtras : [];
        const profDatosOtras  = (window.todasLosProfesores || {}).otras || [];

        const btnMedalla = document.getElementById('sort-medalla');
        if (btnMedalla) btnMedalla.style.display = (rol === 'profesor') ? 'none' : '';

        const thead = document.getElementById('tabla-thead-row');
        if (rol === 'profesor') {
            thead.innerHTML = `
                <th onclick="ordenarTabla('año', document.getElementById('sort-año'))">${T('th.year')} <span class="sort-arrow">↓</span></th>
                <th>${T('th.num')}</th>
                <th onclick="ordenarTabla('nombre', document.getElementById('sort-nombre'))">${T('th.teacher')} <span class="sort-arrow">↕</span></th>
                <th>${T('th.role')}</th>
                <th>${T('th.olympiad')}</th>
                <th>${T('th.venue')}</th>`;
        } else {
            const etiqueta = (rol === 'todos') ? T('th.participant') : T('th.student');
            thead.innerHTML = `
                <th onclick="ordenarTabla('año', document.getElementById('sort-año'))">${T('th.year')} <span class="sort-arrow">↓</span></th>
                <th>${T('th.num')}</th>
                <th onclick="ordenarTabla('nombre', document.getElementById('sort-nombre'))">${etiqueta} <span class="sort-arrow">↕</span></th>
                <th>${T('th.province')}</th>
                <th onclick="ordenarTabla('medalla', document.getElementById('sort-medalla'))">${T('th.medal')} <span class="sort-arrow">↕</span></th>
                <th>${T('th.rank')}</th>
                <th>${T('th.olympiad')}</th>
                <th>${T('th.venue')}</th>`;
        }

        renderizarTablaOtras(rol, estudDatosOtras, profDatosOtras);
        document.getElementById('tabla-fuente').textContent = '';
        if (document.getElementById('eventos').classList.contains('activa')) statsParaEvento();
        return;
    }

    const estudDatos = todasLasOlimpiadas[ol] || [];
    const profDatos  = (window.todasLosProfesores || {})[ol] || [];

    // Mostrar/ocultar botón de ordenar por medalla
    const btnMedalla = document.getElementById('sort-medalla');
    if (btnMedalla) btnMedalla.style.display = (rol === 'profesor') ? 'none' : '';

    // Ajustar encabezado de la tabla según el rol
    const thead = document.getElementById('tabla-thead-row');
    if (rol === 'profesor') {
        thead.innerHTML = `
            <th onclick="ordenarTabla('año', document.getElementById('sort-año'))">${T('th.year')} <span class="sort-arrow">↓</span></th>
            <th>${T('th.num')}</th>
            <th onclick="ordenarTabla('nombre', document.getElementById('sort-nombre'))">${T('th.teacher')} <span class="sort-arrow">↕</span></th>
            <th>${T('th.role')}</th>
            <th>${T('th.venue')}</th>`;
    } else {
        const etiqueta = (rol === 'todos') ? T('th.participant') : T('th.student');
        thead.innerHTML = `
            <th onclick="ordenarTabla('año', document.getElementById('sort-año'))">${T('th.year')} <span class="sort-arrow">↓</span></th>
            <th>${T('th.num')}</th>
            <th onclick="ordenarTabla('nombre', document.getElementById('sort-nombre'))">${etiqueta} <span class="sort-arrow">↕</span></th>
            <th>${T('th.province')}</th>
            <th onclick="ordenarTabla('medalla', document.getElementById('sort-medalla'))">${T('th.medal')} <span class="sort-arrow">↕</span></th>
            <th>${T('th.rank')}</th>
            <th>${T('th.venue')}</th>`;
    }

    if (rol === 'estudiante') {
        renderizarTablaEstudiante(estudDatos);
    } else if (rol === 'profesor') {
        renderizarTablaProfesor(profDatos);
    } else {
        renderizarTablaTodos(estudDatos, profDatos);
    }

    document.getElementById('tabla-fuente').textContent = fuenteOlimpiada[ol] || '';
    if (document.getElementById('eventos').classList.contains('activa')) statsParaEvento();
}

function ordenarTabla(campo, btn) {
    ordenActual.dir = ordenActual.campo===campo ? ordenActual.dir*-1 : (campo==='año'?-1:1);
    ordenActual.campo = campo;
    document.querySelectorAll('.sort-btn').forEach(b => { b.classList.remove('activo'); b.querySelector('.sort-icon').textContent='↕'; });
    btn.classList.add('activo');
    btn.querySelector('.sort-icon').textContent = ordenActual.dir===-1?'↓':'↑';
    cargarTabla();
}

// Calcula clase de color de fila según paridad de edición (para modo único)
function _claseEdicion(ed, edOrdinal) {
    return edOrdinal % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';
}

function _sortDatos(datos) {
    return [...datos].sort((a, b) => {
        if (ordenActual.campo === 'año')     return (a.año - b.año) * ordenActual.dir;
        if (ordenActual.campo === 'nombre')  return a.nombre.localeCompare(b.nombre) * ordenActual.dir;
        if (ordenActual.campo === 'medalla') return (medallaOrden[a.medalla] - medallaOrden[b.medalla]) * ordenActual.dir;
        return 0;
    });
}

function renderizarTablaEstudiante(datos) {
    const tbody   = document.getElementById('cuerpo-tabla');
    const countEl = document.getElementById('tabla-count');
    if (!datos.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="no-results">${T('tabla.nodata')}</td></tr>`;
        countEl.textContent = '0' + T('tabla.results.many'); return;
    }
    const ord = _sortDatos(datos);

    // Calcular ordinal de edición para el color alternante
    const edOrden = {};
    let edIdx = 0;
    ord.forEach(r => { if (!(r.ed in edOrden)) edOrden[r.ed] = edIdx++; });

    let cnt = {};
    tbody.innerHTML = ord.map(r => {
        cnt[r.año] = (cnt[r.año] || 0) + 1;
        const clase = edOrden[r.ed] % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';
        return `<tr class="${clase}">
            <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed}</small></td>
            <td style="color:var(--text-muted);font-size:13px;">${cnt[r.año]}</td>
            <td><div class="estudiante-cell">${avatarHTML(r.nombre, true,
                r.medalla === 'participante' && !_enSitial(r.nombre)
                    ? 'foto' : 'modal'
            )}<strong>${r.nombre}</strong></div></td>
            <td><span class="prov-badge" data-prov="${PROVINCIAS[r.prov] || ''}">${r.prov || '—'}</span></td>
            <td><span class="badge badge-${r.medalla}"><span class="badge-dot dot-${r.medalla}"></span>${medallaLabel[r.medalla]}</span></td>
            <td style="color:var(--text-muted);font-size:13px;text-align:center;">${r.rank ?? '—'}</td>
            <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
        </tr>`;
    }).join('');
    countEl.textContent = datos.length + (datos.length !== 1 ? T('tabla.results.many') : T('tabla.results.one'));
}

function renderizarTablaOtras(rol, estudDatos, profDatos) {
    const tbody   = document.getElementById('cuerpo-tabla');
    const countEl = document.getElementById('tabla-count');

    // Helper: clave de grupo para color alternante
    const grupoKey = r => (r.Olimp || r.olimp || '?') + '|' + r.año;

    // ── SOLO ESTUDIANTES ──────────────────────────────────────────────────
    if (rol === 'estudiante') {
        if (!estudDatos.length) {
            tbody.innerHTML = `<tr><td colspan="8" class="no-results">${T('tabla.nodata')}</td></tr>`;
            countEl.textContent = '0' + T('tabla.results.many'); return;
        }
        const ord = [...estudDatos].sort((a, b) => {
            if (ordenActual.campo === 'año')     return (a.año - b.año) * ordenActual.dir;
            if (ordenActual.campo === 'nombre')  return a.nombre.localeCompare(b.nombre) * ordenActual.dir;
            if (ordenActual.campo === 'medalla') return (medallaOrden[a.medalla] - medallaOrden[b.medalla]) * ordenActual.dir;
            return 0;
        });
        const grupoOrden = {}; let gIdx = 0;
        ord.forEach(r => { const k = grupoKey(r); if (!(k in grupoOrden)) grupoOrden[k] = gIdx++; });
        let cnt = {};
        tbody.innerHTML = ord.map(r => {
            const k = grupoKey(r); cnt[k] = (cnt[k] || 0) + 1;
            const clase = grupoOrden[k] % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';
            return `<tr class="${clase}">
                <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed ?? '—'}</small></td>
                <td style="color:var(--text-muted);font-size:13px;">${cnt[k]}</td>
                <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'modal')}<strong>${r.nombre}</strong></div></td>
                <td><span class="prov-badge" data-prov="${PROVINCIAS[r.prov] || ''}">${r.prov || '—'}</span></td>
                <td><span class="badge badge-${r.medalla}"><span class="badge-dot dot-${r.medalla}"></span>${medallaLabel[r.medalla]}</span></td>
                <td style="color:var(--text-muted);font-size:13px;text-align:center;">${r.rank ?? '—'}</td>
                <td style="font-size:12px;color:var(--text-muted);">${r.Olimp}<br><small>${r.Olimpiada}</small></td>
                <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
            </tr>`;
        }).join('');
        countEl.textContent = estudDatos.length + (estudDatos.length !== 1 ? T('tabla.results.many') : T('tabla.results.one'));
        return;
    }

    // ── SOLO PROFESORES ───────────────────────────────────────────────────
    if (rol === 'profesor') {
        if (!profDatos.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="no-results">${T('tabla.noteachers')}</td></tr>`;
            countEl.textContent = '0' + T('tabla.results.many'); return;
        }
        const ord = [...profDatos].sort((a, b) => {
            if (ordenActual.campo === 'año')    return (a.año - b.año) * ordenActual.dir;
            if (ordenActual.campo === 'nombre') return a.nombre.localeCompare(b.nombre) * ordenActual.dir;
            return 0;
        });
        const grupoOrden = {}; let gIdx = 0;
        ord.forEach(r => { const k = grupoKey(r); if (!(k in grupoOrden)) grupoOrden[k] = gIdx++; });
        let cnt = {};
        tbody.innerHTML = ord.map(r => {
            const k = grupoKey(r); cnt[k] = (cnt[k] || 0) + 1;
            const clase = grupoOrden[k] % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';
            return `<tr class="${clase}">
                <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed ?? '—'}</small></td>
                <td style="color:var(--text-muted);font-size:13px;">${cnt[k]}</td>
                <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'profesor')}<strong>${r.nombre}</strong></div></td>
                <td><span class="rol-tag">${r.rol || '—'}</span></td>
                <td style="font-size:12px;color:var(--text-muted);">${r.Olimp}<br><small>${r.Olimpiada}</small></td>
                <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
            </tr>`;
        }).join('');
        countEl.textContent = profDatos.length + (profDatos.length !== 1 ? T('tabla.results.many') : T('tabla.results.one'));
        return;
    }

    // ── TODOS (estudiantes + profesores) ─────────────────────────────────
    if (!estudDatos.length && !profDatos.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="no-results">${T('tabla.nodata')}</td></tr>`;
        countEl.textContent = '0' + T('tabla.results.many'); return;
    }

    // Agrupar por evento (Olimp + año), respetando orden
    const añosSet = new Set([...estudDatos.map(r=>r.año), ...profDatos.map(r=>r.año)]);
    const años = [...añosSet].sort((a,b) => (a-b) * ordenActual.dir);

    // Color alternante de delegación
    const delegOrden = {}; let dIdx = 0;
    años.forEach(a => { delegOrden[a] = dIdx++; });

    // Ordenar estudiantes
    const ordEstud = [...estudDatos].sort((a,b) => {
        if (ordenActual.campo === 'medalla') return (medallaOrden[a.medalla] - medallaOrden[b.medalla]) * ordenActual.dir;
        if (ordenActual.campo === 'nombre')  return a.nombre.localeCompare(b.nombre) * ordenActual.dir;
        return 0;
    });

    let rows = '';
    let totalFilas = 0;
    años.forEach(año => {
        const eAño = ordEstud.filter(r => r.año === año);
        const pAño = [...profDatos].filter(r => r.año === año).sort((a,b) => a.nombre.localeCompare(b.nombre));
        if (!eAño.length && !pAño.length) return;

        const clase = delegOrden[año] % 2 === 0 ? 'fila-del-par' : 'fila-del-impar';

        // Cabecera de delegación — obtener olimp del primer elemento
        const olimpNombre = (eAño[0] || pAño[0]).Olimpiada || '';
        const olimpSigla  = (eAño[0] || pAño[0]).Olimp || '';
        rows += `<tr style="background:rgba(4,18,43,.06);">
            <td colspan="8" style="padding:7px 18px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--navy-light);border-top:2px solid rgba(4,18,43,.14);">
                🏛️ ${olimpSigla} ${año}${olimpNombre ? ' · ' + olimpNombre : ''}
            </td>
        </tr>`;

        let cnt = 0;
        eAño.forEach(r => {
            cnt++;
            rows += `<tr class="${clase}">
                <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed ?? '—'}</small></td>
                <td style="color:var(--text-muted);font-size:13px;">${cnt}</td>
                <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'delEstud')}<strong>${r.nombre}</strong></div></td>
                <td><span class="prov-badge" data-prov="${PROVINCIAS[r.prov] || ''}">${r.prov || '—'}</span></td>
                <td><span class="badge badge-${r.medalla}"><span class="badge-dot dot-${r.medalla}"></span>${medallaLabel[r.medalla]}</span></td>
                <td style="color:var(--text-muted);font-size:13px;text-align:center;">${r.rank ?? '—'}</td>
                <td style="font-size:12px;color:var(--text-muted);">${r.Olimp}<br><small>${r.Olimpiada}</small></td>
                <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
            </tr>`;
            totalFilas++;
        });

        pAño.forEach(r => {
            cnt++;
            rows += `<tr class="${clase}" style="opacity:.88;">
                <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed ?? '—'}</small></td>
                <td style="color:var(--text-muted);font-size:13px;">${cnt}</td>
                <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'delProf')}<strong>${r.nombre}</strong></div></td>
                <td></td>
                <td><span class="rol-tag">${r.rol || '—'}</span></td>
                <td style="color:var(--text-muted);font-size:13px;text-align:center;">—</td>
                <td style="font-size:12px;color:var(--text-muted);">${r.Olimp}<br><small>${r.Olimpiada}</small></td>
                <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
            </tr>`;
            totalFilas++;
        });
    });

    tbody.innerHTML = rows;
    countEl.textContent = totalFilas + (totalFilas !== 1 ? T('tabla.results.many') : T('tabla.results.one'));
}

function renderizarTablaProfesor(datos) {
    const tbody   = document.getElementById('cuerpo-tabla');
    const countEl = document.getElementById('tabla-count');
    if (!datos.length) {
        tbody.innerHTML = `<tr><td colspan="5" class="no-results">${T('tabla.noteachers')}</td></tr>`;
        countEl.textContent = '0' + T('tabla.results.many'); return;
    }
    const ord = _sortDatos(datos);

    // Ordinal de edición para color alternante
    const edOrden = {};
    let edIdx = 0;
    ord.forEach(r => { if (!(r.ed in edOrden)) edOrden[r.ed] = edIdx++; });

    let cnt = {};
    tbody.innerHTML = ord.map(r => {
        cnt[r.año] = (cnt[r.año] || 0) + 1;
        const clase = edOrden[r.ed] % 2 === 0 ? 'fila-ed-par' : 'fila-ed-impar';
        return `<tr class="${clase}">
            <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed}</small></td>
            <td style="color:var(--text-muted);font-size:13px;">${cnt[r.año]}</td>
            <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'profesor')}<strong>${r.nombre}</strong></div></td>
            <td><span class="rol-tag">${r.rol || '—'}</span></td>
            <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
        </tr>`;
    }).join('');
    countEl.textContent = datos.length + (datos.length !== 1 ? T('tabla.results.many') : T('tabla.results.one'));
}

function renderizarTablaTodos(estudDatos, profDatos) {
    const tbody   = document.getElementById('cuerpo-tabla');
    const countEl = document.getElementById('tabla-count');

    if (!estudDatos.length && !profDatos.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="no-results">${T('tabla.nodata')}</td></tr>`;
        countEl.textContent = '0' + T('tabla.results.many'); return;
    }

    // Ordenar estudiantes globalmente (para color alternante por edición)
    const ordEstudAll = _sortDatos(estudDatos);
    const edOrden = {};
    let edIdx = 0;
    ordEstudAll.forEach(r => { if (!(r.ed in edOrden)) edOrden[r.ed] = edIdx++; });

    // Años presentes (en ambos conjuntos), respetando dirección de ordenamiento
    const añosSet = new Set([...estudDatos.map(r => r.año), ...profDatos.map(r => r.año)]);
    const años = [...añosSet].sort((a, b) => (a - b) * ordenActual.dir);

    let rows = '';
    let numEstud = 0, numProf = 0;
    let delIdx = 0;  // índice de delegación para color alternante

    años.forEach(año => {
        const estudAño = ordEstudAll.filter(r => r.año === año);
        const profAño  = [...profDatos]
            .filter(r => r.año === año)
            .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));

        const hayAlgo = estudAño.length || profAño.length;
        if (!hayAlgo) return;

        // Color de la delegación: alterna par/impar por año, independiente de edición o rol
        const claseDeleg = delIdx % 2 === 0 ? 'fila-del-par' : 'fila-del-impar';
        delIdx++;

        // ── Encabezado único de delegación para este año ──
        rows += `<tr style="background:rgba(4,18,43,.06);">
            <td colspan="7" style="padding:7px 18px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.9px;color:var(--navy-light);border-top:2px solid rgba(4,18,43,.14);">
                ${T('tabla.delegation')}${año}
            </td>
        </tr>`;

        // ── Filas de estudiantes para este año ──
        let cnt = 0;
        estudAño.forEach(r => {
            cnt++;
            rows += `<tr class="${claseDeleg}">
                    <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed}</small></td>
                    <td style="color:var(--text-muted);font-size:13px;">${cnt}</td>
                    <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'delEstud')}<strong>${r.nombre}</strong></div></td>
                    <td><span class="prov-badge" data-prov="${PROVINCIAS[r.prov] || ''}">${r.prov || '—'}</span></td>
                    <td><span class="badge badge-${r.medalla}"><span class="badge-dot dot-${r.medalla}"></span>${medallaLabel[r.medalla]}</span></td>
                    <td style="color:var(--text-muted);font-size:13px;text-align:center;">${r.rank ?? '—'}</td>
                    <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
                </tr>`;
            numEstud++;
        });

        // ── Filas de profesores para este año ──
        let cntP = 0;
        profAño.forEach(r => {
            cntP++;
            rows += `<tr class="${claseDeleg}">
                    <td><strong>${r.año}</strong><br><small style="color:var(--text-muted);font-size:11px;">Ed.${r.ed}</small></td>
                    <td style="color:var(--text-muted);font-size:13px;">${cntP}</td>
                    <td><div class="estudiante-cell">${avatarHTML(r.nombre, true, 'delProf')}<strong>${r.nombre}</strong></div></td>
                    <td></td>
                    <td><span class="rol-tag">${r.rol || '—'}</span></td>
                    <td></td>
                    <td><span class="sede-flag">${r.pais}</span>${r.sede}</td>
                </tr>`;
            numProf++;
        });
    });

    tbody.innerHTML = rows;
    countEl.textContent = numEstud + (numEstud !== 1 ? T('tabla.students.many') : T('tabla.students.one')) + ' · ' + numProf + (numProf !== 1 ? T('tabla.teachers.many') : T('tabla.teachers.one'));
}

// Alias legacy (usado en otros lugares)
function renderizarTabla(datos) { renderizarTablaEstudiante(datos); }
