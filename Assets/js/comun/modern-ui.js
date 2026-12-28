/* ══════════════════════════════════════════════════════════════
   MODERN UI — Sitial de Talentos Cubanos
   Módulo ligero que:
   1) Sustituye los emojis de tema (🌙/☀️) por íconos SVG propios
      (sin librerías externas: no gasta datos y funciona sin conexión).
   2) Activa un scroll-reveal sutil en encabezados y tarjetas.
   Cero configuración por página: cada página solo necesita
   <script type="module" src=".../modern-ui.js"></script>
   ══════════════════════════════════════════════════════════════ */

const SUN  = [["circle", { cx: 12, cy: 12, r: 4 }], ["path", { d: "M12 2v2" }], ["path", { d: "M12 20v2" }], ["path", { d: "m4.93 4.93 1.41 1.41" }], ["path", { d: "m17.66 17.66 1.41 1.41" }], ["path", { d: "M2 12h2" }], ["path", { d: "M20 12h2" }], ["path", { d: "m6.34 17.66-1.41 1.41" }], ["path", { d: "m19.07 4.93-1.41 1.41" }]];
const MOON = [["path", { d: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" }]];

function svgWrap(nodes) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    nodes.forEach(([tag, attrs]) => {
        const el = document.createElementNS(ns, tag);
        Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        svg.appendChild(el);
    });
    return svg;
}

function mountIcon(button, initialNodes) {
    if (!button || button.dataset.muMounted) return null;
    button.dataset.muMounted = "1";
    button.textContent = "";
    const wrap = document.createElement("span");
    wrap.className = "morph-icon-wrap";
    wrap.appendChild(svgWrap(initialNodes));
    button.prepend(wrap);
    return wrap;
}

function staticSwap(wrap, nodes) {
    wrap.textContent = "";
    wrap.appendChild(svgWrap(nodes));
}

function wireThemeIcons() {
    const buttons = document.querySelectorAll(
        "#theme-toggle, .mp-icon-btn[id$='-theme-btn'], .np-icon-btn[id$='-theme-btn']"
    );
    buttons.forEach((btn) => {
        const icono = () => document.documentElement.getAttribute("data-theme") === "dark" ? MOON : SUN;
        const wrap = mountIcon(btn, icono());
        if (!wrap) return;
        new MutationObserver(() => staticSwap(wrap, icono())).observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-theme"],
        });
    });
}

function setupScrollReveal() {
    const selectors = [
        "h1", ".mp-heading", ".bp-heading", ".np-header", ".card",
        ".bp-card", ".np-card", ".mp-gallery > *",
        // OJO: ".tabla-wrapper" ya NO se anima. Las tablas son muy altas y, con
        // threshold 0.12, el observador nunca llegaba al 12 % visible: la tabla
        // quedaba con opacity:0 (invisible aunque sus filas existieran y fueran clicables).
    ].join(", ");
    const els = Array.from(document.querySelectorAll(selectors)).slice(0, 60);
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
        els.forEach((el) => el.classList.add("mu-reveal", "mu-in"));
        return;
    }
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("mu-in");
                    io.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.01, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => {
        el.classList.add("mu-reveal");
        io.observe(el);
    });
    // Red de seguridad: nada se queda oculto si el observador no dispara.
    setTimeout(() => els.forEach((el) => el.classList.add("mu-in")), 2500);
}

wireThemeIcons();
setupScrollReveal();
