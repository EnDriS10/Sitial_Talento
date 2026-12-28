// Ánimo al equipo durante la IChO. Devuelve la frase, o null fuera de la IChO.
const ANIMOS = [
  { es: '¡Suerte, Cuba! 🇨🇺', en: 'Good luck, Cuba! 🇨🇺' },
  { es: '¡A por el oro! 🇨🇺', en: 'Go for gold! 🇨🇺' },
  { es: '¡Calma y enlaces! 🇨🇺', en: 'Keep calm and bond on! 🇨🇺' }
];

export function enCurso(ahora, inicio, clausura) {
  if (!inicio) return false;
  const fin = clausura ? +clausura + 864e5 : +inicio + 10 * 864e5;
  return ahora >= inicio && ahora <= fin;
}

// Datos de la IChO si está en curso en esa fecha; si no, null.
async function ichoEnCurso(fecha) {
  try {
    const r = await fetch(new URL('../../../../Data/olimpiadas/olympiad_date.html', import.meta.url));
    if (!r.ok) return null;
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    const d = JSON.parse(doc.getElementById('olympiad-date-data').textContent);
    // _parseHoraMadrid es una función global de inicio.js
    const hora = s => (s ? window._parseHoraMadrid(s) : null);
    return enCurso(fecha, hora(d.fecha), hora(d.closingCeremonyFecha)) ? d : null;
  } catch (e) {
    console.warn('Temporadas (IChO):', e);
    return null;
  }
}

export async function elegirAnimo({ fecha }) {
  return (await ichoEnCurso(fecha)) ? ANIMOS[Math.floor(Math.random() * ANIMOS.length)] : null;
}

// Logo oficial de esa edición (campo "logo" de olympiad_date.html), con enlace a su web
export async function montar({ raiz, fecha, lang }) {
  const d = await ichoEnCurso(fecha);
  const hero = raiz.querySelector('.hm-hero');
  if (!d?.logo || !hero) return null;
  const nombre = `IChO ${d.anio}`;
  const img = Object.assign(document.createElement('img'), { src: d.logo, alt: `${nombre} · ${d.lugar}` });
  const caja = Object.assign(document.createElement(d.web?.startsWith('https://') ? 'a' : 'div'), { className: 'temp-logo-icho' });
  if (caja.tagName === 'A') Object.assign(caja, { href: d.web, target: '_blank', rel: 'noopener', title: lang === 'en' ? `${nombre} official website` : `Web oficial de la ${nombre}` });
  caja.appendChild(img);
  hero.after(caja);
  return () => caja.remove();
}
