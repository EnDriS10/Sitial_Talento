/* ══════════════════════════════════════════════════════════════
   RACHA, MONEDAS Y PISTAS de la app instalada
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
        repetir: 30,                    // días hasta que un problema aprobado vuelve a contar (a mitad de monedas)
        repasar: 7,                     // días hasta que uno suspendido se puede reintentar
        delDia: 1.5,                    // el problema del día paga un 50 % más
        hitos: { 3: 15, 7: 40, 14: 80, 30: 200, 60: 400, 100: 800 },
        cada25: { monedas: 100, pistas: 5, salvadores: 1 }   // además, en cada múltiplo de 25 días
    };

    var TIENDA = [
        { id: 'salvador', precio: 150, max: 2, ico: '🛟', es: 'Salvador de racha', en: 'Streak saver', des: 'Cubre solo un día sin hacer nada.', den: 'Covers one missed day on its own.' },
        { id: 'pista', precio: 10, max: 20, ico: '💡', es: 'Pista', en: 'Hint', des: 'Un problema ★ gasta 1, ★★ gasta 2 y ★★★ gasta 3.', den: 'A ★ problem uses 1, ★★ uses 2 and ★★★ uses 3.' },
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
        ['🧠', 'Aprobado de dificultad ★★★', 'Passed a ★★★ problem', function (s) { return s.dificil; }]
    ];

    function nuevo() {
        return { monedas: 0, salvadores: 0, pistas: 3, dias: {}, hechos: {}, hitos: [], compras: [], titulo: '', tema: '', mejor: 0, rota: '', historial: [] };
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

    // Premios de racha: una sola vez cada uno. Devuelve null si ese día no toca
    function premiar(e, n, hoy) {
        var fijo = REGLAS.hitos[n] || 0, extra = n > 0 && n % 25 === 0;
        if ((!fijo && !extra) || e.hitos.indexOf(n) >= 0) return null;
        var p = { dias: n, monedas: fijo, pistas: 0, salvadores: 0 };
        if (extra) {
            p.monedas += REGLAS.cada25.monedas;
            p.pistas = Math.max(0, Math.min(REGLAS.cada25.pistas, TIENDA[1].max - e.pistas));
            p.salvadores = Math.max(0, Math.min(REGLAS.cada25.salvadores, TIENDA[0].max - e.salvadores));
        }
        e.hitos.push(n); e.monedas += p.monedas; e.pistas += p.pistas; e.salvadores += p.salvadores;
        apunta(e, hoy, '🎁', p.monedas, 'racha ' + n);
        return p;
    }

    // p: { id, titulo, dificultad, nota (0..1), vioSolucion (AAAA-MM-DD o ''), delDia }
    function calificar(e, p, hoy) {
        ponerAlDia(e, hoy);
        var antes = e.hechos[p.id];
        var espera = antes && !antes.ok ? REGLAS.repasar : REGLAS.repetir;
        if (antes && entre(antes.f, hoy) < espera) return { ok: false, motivo: 'repetido', faltan: espera - entre(antes.f, hoy) };
        if (p.vioSolucion && entre(p.vioSolucion, hoy) < REGLAS.repetir) return { ok: false, motivo: 'solucion' };
        var dif = REGLAS.base[p.dificultad] ? p.dificultad : 1;
        var aprobado = p.nota >= REGLAS.minimo;
        e.hechos[p.id] = { f: hoy, n: Math.max(p.nota, (antes && antes.n) || 0), d: dif, ok: aprobado || !!(antes && antes.ok), t: p.titulo || '' };
        if (!aprobado) return { ok: false, motivo: 'nota' };

        var monedas = REGLAS.base[dif] * p.nota * (p.nota >= REGLAS.excelente ? 1 + REGLAS.extra : 1);
        if (antes && antes.ok) monedas /= 2;
        if (p.delDia) monedas *= REGLAS.delDia;
        monedas = Math.max(1, Math.round(monedas));
        var primeroDeHoy = e.dias[hoy] !== 'hecho';
        e.dias[hoy] = 'hecho';
        e.monedas += monedas;
        apunta(e, hoy, '✅', monedas, p.titulo || p.id);
        var n = racha(e, hoy);
        e.mejor = Math.max(e.mejor, n);
        return { ok: true, monedas: monedas, premio: premiar(e, n, hoy), racha: n, sumaDia: primeroDeHoy };
    }

    // Los suspendidos, para repasar: los que ya se pueden reintentar primero
    function suspendidos(e, hoy) {
        return Object.keys(e.hechos).filter(function (id) { return !e.hechos[id].ok; }).map(function (id) {
            var x = e.hechos[id];
            return { id: id, titulo: x.t || id, nota: x.n, faltan: Math.max(0, REGLAS.repasar - entre(x.f, hoy)) };
        }).sort(function (a, b) { return a.faltan - b.faltan; });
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

    // un problema de dificultad 1, 2 o 3 gasta 1, 2 o 3 pistas
    function costePista(dificultad) { return REGLAS.base[dificultad] ? dificultad : 1; }
    function usarPista(e, dificultad) { var c = costePista(dificultad); if (e.pistas < c) return false; e.pistas -= c; return true; }

    function logros(e) {
        var h = Object.keys(e.hechos).map(function (k) { return e.hechos[k]; }).filter(function (x) { return x.ok; });
        var s = { aprobados: h.length, perfecto: h.some(function (x) { return x.n >= 1; }), dificil: h.some(function (x) { return x.d === 3; }), mejor: e.mejor };
        return LOGROS.map(function (l) { return { ico: l[0], es: l[1], en: l[2], hecho: l[3](s) }; });
    }

    window.SitialReglas = {
        REGLAS: REGLAS, TIENDA: TIENDA, nuevo: nuevo, normaliza: normaliza, hoyDe: hoyDe, mover: mover,
        racha: racha, ponerAlDia: ponerAlDia, calificar: calificar, comprar: comprar, usarPista: usarPista, costePista: costePista, suspendidos: suspendidos, logros: logros
    };
})();
