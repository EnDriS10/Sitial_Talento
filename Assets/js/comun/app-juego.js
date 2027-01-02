/* ══════════════════════════════════════════════════════════════
   RACHA Y MONEDAS de la app instalada
   La racha y las monedas salen de problemas CALIFICADOS por la IA
   con buena nota; abrir un problema no cuenta. Todo se guarda en
   el teléfono (las monedas son ficticias). Lo carga app.js.
   Aquí están las reglas, sin tocar la pantalla (tienen pruebas).
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var REGLAS = {
        minimo: 0.6,                    // nota (sobre el máximo) para sumar día y ganar monedas
        excelente: 0.9, extra: 0.25,    // desde aquí, un 25 % más
        base: { 1: 10, 2: 20, 3: 35 },  // monedas por dificultad con un 100 %
        repetir: 30,                    // días hasta que un problema vuelve a contar (a mitad de monedas)
        delDia: 2,                      // el problema del día paga doble
        hitos: { 3: 15, 7: 40, 14: 80, 30: 200, 60: 400, 100: 800 }
    };

    var TIENDA = [
        { id: 'salvador', precio: 60, max: 2, ico: '🛟', es: 'Salvador de racha', en: 'Streak saver', des: 'Cubre solo un día sin hacer nada. Puedes guardar 2.', den: 'Covers one missed day on its own. Hold up to 2.' },
        { id: 'pista', precio: 30, max: 3, ico: '💡', es: 'Pista sin descuento', en: 'Free hint', des: 'Tu próxima pista del tutor no te resta nota. Puedes guardar 3.', den: 'Your next tutor hint costs no points. Hold up to 3.' },
        { id: 't-catalizador', tipo: 'titulo', precio: 100, ico: '⚗️', es: 'Título «Catalizador»', en: '“Catalyst” title' },
        { id: 't-covalente', tipo: 'titulo', precio: 250, ico: '🔗', es: 'Título «Enlace covalente»', en: '“Covalent bond” title' },
        { id: 't-noble', tipo: 'titulo', precio: 600, ico: '👑', es: 'Título «Gas noble»', en: '“Noble gas” title' },
        { id: 'c-cobre', tipo: 'tema', precio: 150, ico: '🟤', es: 'Color cobre', en: 'Copper colour' },
        { id: 'c-esmeralda', tipo: 'tema', precio: 150, ico: '🟢', es: 'Color esmeralda', en: 'Emerald colour' },
        { id: 'c-violeta', tipo: 'tema', precio: 150, ico: '🟣', es: 'Color violeta', en: 'Violet colour' }
    ];

    var LOGROS = [
        ['🌱', 'Primer problema aprobado', 'First problem passed', function (s) { return s.aprobados >= 1; }],
        ['🧪', '10 problemas aprobados', '10 problems passed', function (s) { return s.aprobados >= 10; }],
        ['🏛️', '30 problemas aprobados', '30 problems passed', function (s) { return s.aprobados >= 30; }],
        ['💯', 'Un 100 %', 'A perfect score', function (s) { return s.perfecto; }],
        ['🧠', 'Aprobado de dificultad ★★★', 'Passed a ★★★ problem', function (s) { return s.dificil; }],
        ['🔥', 'Racha de 7 días', '7-day streak', function (s) { return s.mejor >= 7; }],
        ['🌋', 'Racha de 30 días', '30-day streak', function (s) { return s.mejor >= 30; }]
    ];

    function nuevo() {
        return { monedas: 0, salvadores: 0, pistas: 0, dias: {}, hechos: {}, hitos: [], compras: [], titulo: '', tema: '', mejor: 0, rota: '', historial: [] };
    }
    function normaliza(e) {
        var base = nuevo();
        if (e && typeof e === 'object') for (var k in base) if (typeof e[k] === typeof base[k] && e[k] !== null) base[k] = e[k];
        return base;
    }

    // Los días son texto AAAA-MM-DD; las cuentas se hacen a mediodía UTC para que no falle el cambio de hora
    function mover(dia, n) { var d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
    function entre(a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); }
    function hoyDe(fecha) {
        function dos(n) { return (n < 10 ? '0' : '') + n; }
        return fecha.getFullYear() + '-' + dos(fecha.getMonth() + 1) + '-' + dos(fecha.getDate());
    }

    // Días seguidos; los cubiertos con salvador mantienen la racha pero no suman
    function racha(e, hoy) {
        var d = e.dias[hoy] ? hoy : mover(hoy, -1), n = 0;
        while (e.dias[d]) { if (e.dias[d] === 'hecho') n++; d = mover(d, -1); }
        return n;
    }

    // Gasta los salvadores que hagan falta por los días que faltaron; si no alcanzan, la racha se pierde
    function ponerAlDia(e, hoy) {
        var ultimo = Object.keys(e.dias).sort().pop();
        if (!ultimo || ultimo === e.rota) return { usados: 0, perdida: false };
        var faltan = entre(ultimo, hoy) - 1;
        if (faltan <= 0) return { usados: 0, perdida: false };
        if (faltan > e.salvadores) { e.rota = ultimo; return { usados: 0, perdida: true }; }
        for (var i = 1; i <= faltan; i++) e.dias[mover(ultimo, i)] = 'salvado';
        e.salvadores -= faltan;
        return { usados: faltan, perdida: false };
    }

    function apunta(e, dia, ico, n, texto) {
        e.historial.unshift({ f: dia, i: ico, n: n, t: texto });
        e.historial.length = Math.min(e.historial.length, 30);
    }

    // p: { id, titulo, dificultad, nota (0..1), vioSolucion (AAAA-MM-DD o ''), delDia }
    function calificar(e, p, hoy) {
        ponerAlDia(e, hoy);
        var antes = e.hechos[p.id];
        if (antes && entre(antes.f, hoy) < REGLAS.repetir) return { ok: false, motivo: 'repetido', faltan: REGLAS.repetir - entre(antes.f, hoy) };
        if (p.vioSolucion && entre(p.vioSolucion, hoy) < REGLAS.repetir) return { ok: false, motivo: 'solucion' };
        var dif = REGLAS.base[p.dificultad] ? p.dificultad : 1;
        var aprobado = p.nota >= REGLAS.minimo;
        e.hechos[p.id] = { f: hoy, n: Math.max(p.nota, (antes && antes.n) || 0), d: dif, ok: aprobado || !!(antes && antes.ok) };
        if (!aprobado) return { ok: false, motivo: 'nota' };

        var monedas = REGLAS.base[dif] * p.nota * (p.nota >= REGLAS.excelente ? 1 + REGLAS.extra : 1);
        if (antes && antes.ok) monedas /= 2;
        if (p.delDia) monedas *= REGLAS.delDia;
        monedas = Math.max(1, Math.round(monedas));
        var primeroDeHoy = e.dias[hoy] !== 'hecho';
        e.dias[hoy] = 'hecho';
        e.monedas += monedas;
        apunta(e, hoy, '✅', monedas, p.titulo || p.id);
        var n = racha(e, hoy), premio = 0;
        e.mejor = Math.max(e.mejor, n);
        if (REGLAS.hitos[n] && e.hitos.indexOf(n) < 0) {
            premio = REGLAS.hitos[n]; e.hitos.push(n); e.monedas += premio;
            apunta(e, hoy, '🎁', premio, 'racha ' + n);
        }
        return { ok: true, monedas: monedas, premio: premio, racha: n, sumaDia: primeroDeHoy };
    }

    function comprar(e, id, hoy) {
        var c = TIENDA.filter(function (x) { return x.id === id; })[0];
        if (!c) return 'no';
        ponerAlDia(e, hoy);                 // un salvador comprado hoy no resucita una racha ya perdida
        var campo = id === 'salvador' ? 'salvadores' : id === 'pista' ? 'pistas' : null;
        if (campo && e[campo] >= c.max) return 'lleno';
        if (!campo && e.compras.indexOf(id) >= 0) { usar(e, c); return 'puesto'; }
        if (e.monedas < c.precio) return 'dinero';
        e.monedas -= c.precio;
        if (campo) e[campo]++; else { e.compras.push(id); usar(e, c); }
        apunta(e, hoy, c.ico, -c.precio, c.es);
        return 'ok';
    }
    function usar(e, c) { e[c.tipo] = e[c.tipo] === c.id ? '' : c.id; }   // tocar de nuevo lo quita

    function usarPista(e) { if (e.pistas < 1) return false; e.pistas--; return true; }

    function logros(e) {
        var h = Object.keys(e.hechos).map(function (k) { return e.hechos[k]; }).filter(function (x) { return x.ok; });
        var s = { aprobados: h.length, perfecto: h.some(function (x) { return x.n >= 1; }), dificil: h.some(function (x) { return x.d === 3; }), mejor: e.mejor };
        return LOGROS.map(function (l) { return { ico: l[0], es: l[1], en: l[2], hecho: l[3](s) }; });
    }

    window.SitialReglas = {
        REGLAS: REGLAS, TIENDA: TIENDA, nuevo: nuevo, normaliza: normaliza, hoyDe: hoyDe, mover: mover,
        racha: racha, ponerAlDia: ponerAlDia, calificar: calificar, comprar: comprar, usarPista: usarPista, logros: logros
    };
})();
