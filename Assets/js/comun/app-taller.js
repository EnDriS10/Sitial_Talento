/* ══════════════════════════════════════════════════════════════
   TALLER — herramientas de la app instalada (funcionan sin conexión)
   Masa molar · Elementos · Reto de símbolos · Constantes
   Lo carga app.js cuando se abre. Las masas salen de
   Assets/js/funciones/tabla-periodica.js (una sola lista en el sitio).
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var EN = ('Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon ' +
        'Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton ' +
        'Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon ' +
        'Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium ' +
        'Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium ' +
        'Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium ' +
        'Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson').split(' ');

    var CONSTANTES = [
        ['R', '8.314 462 J·mol⁻¹·K⁻¹', 'Constante de los gases', 'Gas constant'],
        ['R', '0.082 057 L·atm·mol⁻¹·K⁻¹', 'Constante de los gases', 'Gas constant'],
        ['NA', '6.022 140 76·10²³ mol⁻¹', 'Número de Avogadro', 'Avogadro constant'],
        ['F', '96 485.33 C·mol⁻¹', 'Constante de Faraday', 'Faraday constant'],
        ['h', '6.626 070 15·10⁻³⁴ J·s', 'Constante de Planck', 'Planck constant'],
        ['c', '299 792 458 m·s⁻¹', 'Velocidad de la luz', 'Speed of light'],
        ['kB', '1.380 649·10⁻²³ J·K⁻¹', 'Constante de Boltzmann', 'Boltzmann constant'],
        ['e', '1.602 176 634·10⁻¹⁹ C', 'Carga elemental', 'Elementary charge'],
        ['mₑ', '9.109 384·10⁻³¹ kg', 'Masa del electrón', 'Electron mass'],
        ['R∞', '1.097 373·10⁷ m⁻¹', 'Constante de Rydberg', 'Rydberg constant'],
        ['u', '1.660 539·10⁻²⁷ kg', 'Unidad de masa atómica', 'Atomic mass unit'],
        ['1 atm', '101 325 Pa', 'Presión atmosférica', 'Standard atmosphere'],
        ['0 °C', '273.15 K', 'Temperatura', 'Temperature'],
        ['ln 10', '2.302 585', 'Para pasar de ln a log', 'ln to log']
    ];

    // ── Masa molar ──
    // Admite paréntesis y corchetes, hidratos con · . o * (CuSO4·5H2O) y subíndices ₂
    function masaMolar(texto, elementos) {
        var masas = {};
        elementos.forEach(function (e) { masas[e.s] = parseFloat(String(e.m).replace(/[\[\]]/g, '')); });
        var f = String(texto).replace(/[₀-₉]/g, function (c) { return c.charCodeAt(0) - 0x2080; }).replace(/\s+/g, '');
        if (!f) return null;
        var total = {};
        f.split(/[·.*•]/).forEach(function (parte) {
            var m = /^(\d*)(.*)$/.exec(parte), veces = m[1] ? +m[1] : 1, cuerpo = m[2], i = 0;
            if (!cuerpo) throw new Error('formula');
            var pila = [{}], cierres = [];
            function numero() { var n = /^\d*/.exec(cuerpo.slice(i))[0]; i += n.length; return n ? +n : 1; }
            function sumar(destino, origen, por) { for (var k in origen) destino[k] = (destino[k] || 0) + origen[k] * por; }
            while (i < cuerpo.length) {
                var c = cuerpo[i];
                if (c === '(' || c === '[' || c === '{') { pila.push({}); cierres.push({ '(': ')', '[': ']', '{': '}' }[c]); i++; }
                else if (c === ')' || c === ']' || c === '}') {
                    if (cierres.pop() !== c) throw new Error('parentesis');
                    i++; var grupo = pila.pop(); sumar(pila[pila.length - 1], grupo, numero());
                } else {
                    var el = /^[A-Z][a-z]?/.exec(cuerpo.slice(i));
                    if (!el) throw new Error('formula');
                    var simbolo = el[0];
                    if (!(simbolo in masas)) throw new Error('elemento:' + simbolo);
                    i += simbolo.length;
                    var un = {}; un[simbolo] = 1; sumar(pila[pila.length - 1], un, numero());
                }
            }
            if (pila.length !== 1) throw new Error('parentesis');
            sumar(total, pila[0], veces);
        });
        var M = 0, k;
        for (k in total) M += total[k] * masas[k];
        if (!M) throw new Error('formula');
        return { M: M, partes: Object.keys(total).map(function (s) { return { s: s, n: total[s], pct: 100 * total[s] * masas[s] / M }; }) };
    }

    // ── Reto de símbolos: preguntas de cuatro opciones ──
    function preguntas(elementos, maximo, cuantas, azar) {
        azar = azar || Math.random;
        function mezclar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(azar() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
        var base = elementos.filter(function (e) { return e.z <= maximo; });
        return mezclar(base.slice()).slice(0, cuantas).map(function (e, i) {
            var otros = mezclar(base.filter(function (o) { return o !== e; })).slice(0, 3);
            return { el: e, porNombre: i % 2 === 1, opciones: mezclar(otros.concat(e)) };
        });
    }

    var API = window.SitialTaller = { masaMolar: masaMolar, preguntas: preguntas };
    if (typeof document === 'undefined') return;          // pruebas

    function el(tag, cls, texto) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (texto != null) e.textContent = texto;
        return e;
    }
    function boton(cls, texto, alPulsar) {
        var b = el('button', cls, texto); b.type = 'button'; b.addEventListener('click', alPulsar); return b;
    }
    function leer(k, def) { try { var v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } }
    function poner(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function vibrar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

    var estilos = false;
    function css() {
        if (estilos) return; estilos = true;
        var s = document.createElement('style');
        s.textContent =
            '.tl-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:4px;border-radius:14px;background:rgba(128,140,170,.18);position:sticky;top:0;z-index:2;backdrop-filter:blur(10px)}' +
            '.tl-seg button{transition:none;border:0;background:none;color:inherit;font:600 12.5px "DM Sans",system-ui,sans-serif;padding:10px 2px;border-radius:11px;cursor:pointer}' +
            '.tl-seg button[aria-selected="true"]{background:#f0c84a;color:#04122b}' +
            '.tl-campo{width:100%;box-sizing:border-box;font:600 20px "DM Sans",system-ui,sans-serif;padding:14px;margin:14px 0 10px;border-radius:14px;border:1px solid rgba(128,140,170,.4);background:var(--card-bg,#fff);color:inherit}' +
            '.tl-chips{display:flex;flex-wrap:wrap;gap:6px}.tl-chips button{border:1px solid rgba(128,140,170,.35);background:none;color:inherit;border-radius:999px;padding:8px 12px;font:600 13px "DM Sans",system-ui,sans-serif;cursor:pointer}' +
            '.tl-res{margin:18px 0 10px;text-align:center}.tl-res b{display:block;font-size:38px;line-height:1.1}.tl-res span{opacity:.65;font-size:13px}.tl-res.tl-mal{color:#d9434a}' +
            '.tl-fila{display:flex;align-items:center;gap:12px;padding:11px 4px;border-bottom:1px solid rgba(128,140,170,.22)}.tl-fila b{min-width:52px;font-size:16px}.tl-fila span{flex:1;min-width:0}.tl-fila small{display:block;opacity:.6;font-size:12px}.tl-fila i{font-style:normal;font-variant-numeric:tabular-nums;font-size:13.5px;text-align:right}' +
            '.tl-rej{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:6px}' +
            '.tl-rej button{border:1px solid rgba(128,140,170,.3);background:var(--card-bg,#fff);color:inherit;border-radius:12px;padding:7px 2px;cursor:pointer;font-family:"DM Sans",system-ui,sans-serif;min-width:0}' +
            '.tl-rej small{display:block;font-size:10px;opacity:.6}.tl-rej b{display:block;font-size:20px}.tl-rej span{display:block;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
            '.tl-ficha{position:sticky;top:52px;z-index:1;background:#0b2150;color:#fff;border-radius:14px;padding:12px 16px;margin:0 0 10px}.tl-ficha b{font-size:18px}.tl-ficha span{display:block;font-size:13px;color:#f0c84a}' +
            '.tl-preg{text-align:center;margin:26px 0 18px}.tl-preg small{opacity:.6}.tl-preg b{display:block;font-size:52px;line-height:1.2;overflow-wrap:anywhere}' +
            '.tl-op{display:block;width:100%;margin:0 0 9px;padding:15px;border-radius:14px;border:2px solid rgba(128,140,170,.3);background:var(--card-bg,#fff);color:inherit;font:600 17px "DM Sans",system-ui,sans-serif;cursor:pointer}' +
            '.tl-op.tl-bien{border-color:#22a55b;background:rgba(34,165,91,.18)}.tl-op.tl-mal{border-color:#d9434a;background:rgba(217,67,74,.18)}' +
            '.tl-avance{height:7px;border-radius:7px;background:rgba(128,140,170,.25);overflow:hidden;margin-top:14px}.tl-avance i{display:block;height:100%;background:#f0c84a;transition:width .25s}' +
            '.tl-grande{display:block;width:100%;margin:0 0 10px;padding:16px;border:0;border-radius:16px;background:#f0c84a;color:#04122b;font:700 16px "DM Sans",system-ui,sans-serif;cursor:pointer}' +
            '.tl-grande.tl-sec{background:transparent;color:inherit;border:1px solid rgba(128,140,170,.4)}';
        document.head.appendChild(s);
    }

    // caja: donde se dibuja · opciones: { ingles, cual, elementos, alTerminarReto }
    API.montar = function (caja, op) {
        css();
        var t = function (es, en) { return op.ingles ? en : es; };
        var nombre = function (e) { return op.ingles ? EN[e.z - 1] : e.n; };
        var seg = el('div', 'tl-seg'), panel = el('div');
        seg.setAttribute('role', 'tablist');
        caja.textContent = '';
        caja.appendChild(seg); caja.appendChild(panel);

        var VISTAS = {
            masa: [t('Masa molar', 'Molar mass'), function () {
                var campo = el('input', 'tl-campo');
                campo.placeholder = 'CuSO4·5H2O'; campo.autocapitalize = 'off'; campo.autocomplete = 'off'; campo.spellcheck = false;
                campo.setAttribute('autocorrect', 'off');
                campo.setAttribute('aria-label', t('Fórmula', 'Formula'));
                var teclas = el('div', 'tl-chips'), salida = el('div');
                ['(', ')', '·', 'H2O', 'SO4', 'NO3'].forEach(function (x) {
                    teclas.appendChild(boton('', x, function () { campo.value += x; calcular(); campo.focus(); }));
                });
                teclas.appendChild(boton('', '⌫', function () { campo.value = campo.value.slice(0, -1); calcular(); }));
                function calcular() {
                    salida.textContent = '';
                    poner('saFormula', campo.value);
                    var r;
                    try { r = masaMolar(campo.value, op.elementos); } catch (e) {
                        var m = /^elemento:(.+)/.exec(e.message);
                        var aviso = el('div', 'tl-res tl-mal');
                        aviso.appendChild(el('span', '', m ? t('No existe el elemento «' + m[1] + '». Cuida las mayúsculas.', 'There is no element “' + m[1] + '”. Check capitals.')
                            : e.message === 'parentesis' ? t('Falta cerrar un paréntesis.', 'Check the brackets.') : t('No entiendo esa fórmula.', 'That formula is not valid.')));
                        salida.appendChild(aviso); return;
                    }
                    if (!r) return;
                    var res = el('div', 'tl-res');
                    res.appendChild(el('b', '', r.M.toFixed(3))); res.appendChild(el('span', '', 'g/mol'));
                    salida.appendChild(res);
                    r.partes.forEach(function (p) {
                        var f = el('div', 'tl-fila');
                        f.appendChild(el('b', '', p.s));
                        f.appendChild(el('span', '', '× ' + p.n));
                        f.appendChild(el('i', '', p.pct.toFixed(2) + ' %'));
                        salida.appendChild(f);
                    });
                }
                campo.addEventListener('input', calcular);
                campo.value = leer('saFormula', '');
                panel.appendChild(campo); panel.appendChild(teclas); panel.appendChild(salida);
                calcular();
            }],
            elementos: [t('Elementos', 'Elements'), function () {
                var campo = el('input', 'tl-campo'), ficha = el('div', 'tl-ficha'), rej = el('div', 'tl-rej');
                campo.type = 'search'; campo.placeholder = t('Nombre, símbolo o número', 'Name, symbol or number');
                campo.setAttribute('aria-label', campo.placeholder);
                ficha.hidden = true;
                var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
                function pintar() {
                    var q = norm(campo.value.trim());
                    rej.textContent = '';
                    op.elementos.filter(function (e) {
                        return !q || String(e.z) === q || norm(e.s) === q || norm(nombre(e)).indexOf(q) === 0;
                    }).forEach(function (e) {
                        var b = boton('', null, function () {
                            ficha.textContent = '';
                            ficha.appendChild(el('b', '', e.z + ' · ' + e.s + ' · ' + nombre(e)));
                            ficha.appendChild(el('span', '', e.m + ' g/mol'));
                            ficha.hidden = false; vibrar(6);
                        });
                        b.appendChild(el('small', '', e.z)); b.appendChild(el('b', '', e.s)); b.appendChild(el('span', '', nombre(e)));
                        rej.appendChild(b);
                    });
                }
                campo.addEventListener('input', pintar);
                panel.appendChild(campo); panel.appendChild(ficha); panel.appendChild(rej);
                pintar();
            }],
            reto: [t('Reto', 'Quiz'), function () {
                function portada() {
                    panel.textContent = '';
                    var info = el('div', 'tl-preg');
                    info.appendChild(el('b', '', '🧪'));
                    info.appendChild(el('p', '', t('10 preguntas de símbolos y nombres. Termínalo para sumar un día a tu racha.', '10 questions on symbols and names. Finish it to keep your streak.')));
                    panel.appendChild(info);
                    [[36, t('Básico (hasta el Kr)', 'Basic (up to Kr)')], [103, t('Experto (hasta el Lr)', 'Expert (up to Lr)')]].forEach(function (n) {
                        var record = leer('saReto' + n[0], null);
                        panel.appendChild(boton('tl-grande' + (n[0] > 36 ? ' tl-sec' : ''), n[1] + (record !== null ? ' · ' + t('récord ', 'best ') + record + '/10' : ''), function () { jugar(n[0]); }));
                    });
                }
                function jugar(maximo) {
                    var lista = preguntas(op.elementos, maximo, 10), i = 0, aciertos = 0;
                    function una() {
                        panel.textContent = '';
                        var q = lista[i], contestada = false;
                        var barra = el('div', 'tl-avance'), hecho = el('i'); hecho.style.width = (i * 10) + '%'; barra.appendChild(hecho);
                        var cab = el('div', 'tl-preg');
                        cab.appendChild(el('small', '', q.porNombre ? t('¿Cuál es su símbolo?', 'What is its symbol?') : t('¿Qué elemento es?', 'Which element is it?')));
                        cab.appendChild(el('b', '', q.porNombre ? nombre(q.el) : q.el.s));
                        panel.appendChild(barra); panel.appendChild(cab);
                        var botones = q.opciones.map(function (o) {
                            var b = boton('tl-op', q.porNombre ? o.s : nombre(o), function () {
                                if (contestada) return; contestada = true;
                                var bien = o === q.el;
                                if (bien) { aciertos++; vibrar(10); } else vibrar([30, 50, 30]);
                                b.classList.add(bien ? 'tl-bien' : 'tl-mal');
                                botones[q.opciones.indexOf(q.el)].classList.add('tl-bien');
                                setTimeout(function () { if (!panel.contains(b)) return; i++; if (i < lista.length) una(); else fin(); }, bien ? 550 : 1300);
                            });
                            panel.appendChild(b);
                            return b;
                        });
                    }
                    function fin() {
                        var record = +leer('saReto' + maximo, 0);
                        if (aciertos >= record) poner('saReto' + maximo, aciertos);
                        if (op.alTerminarReto) op.alTerminarReto();
                        panel.textContent = '';
                        var r = el('div', 'tl-preg');
                        r.appendChild(el('b', '', aciertos + '/10'));
                        r.appendChild(el('p', '', aciertos === 10 ? t('¡Perfecto!', 'Perfect!') : aciertos > record ? t('¡Nuevo récord!', 'New record!') : t('Día sumado a tu racha.', 'Added to your streak.')));
                        panel.appendChild(r);
                        panel.appendChild(boton('tl-grande', t('Otra ronda', 'Play again'), function () { jugar(maximo); }));
                        panel.appendChild(boton('tl-grande tl-sec', t('Cambiar de nivel', 'Change level'), portada));
                    }
                    una();
                }
                portada();
            }],
            datos: [t('Constantes', 'Constants'), function () {
                CONSTANTES.forEach(function (c) {
                    var f = el('div', 'tl-fila');
                    f.appendChild(el('b', '', c[0]));
                    var s = el('span', '', c[1]); s.appendChild(el('small', '', op.ingles ? c[3] : c[2]));
                    f.appendChild(s);
                    panel.appendChild(f);
                });
            }]
        };

        function ver(id) {
            panel.textContent = '';
            Array.prototype.forEach.call(seg.children, function (b) { b.setAttribute('aria-selected', String(b.dataset.v === id)); });
            VISTAS[id][1]();
        }
        Object.keys(VISTAS).forEach(function (id) {
            var b = boton('', VISTAS[id][0], function () { ver(id); vibrar(6); });
            b.dataset.v = id; b.setAttribute('role', 'tab');
            seg.appendChild(b);
        });
        ver(VISTAS[op.cual] ? op.cual : 'masa');
    };
})();
