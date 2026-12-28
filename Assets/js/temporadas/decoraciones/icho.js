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

export async function elegirAnimo({ fecha }) {
  try {
    const r = await fetch(new URL('../../../../Data/olimpiadas/olympiad_date.html', import.meta.url));
    if (!r.ok) return null;
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    const d = JSON.parse(doc.getElementById('olympiad-date-data').textContent);
    // _parseHoraMadrid es una función global de inicio.js
    const hora = s => (s ? window._parseHoraMadrid(s) : null);
    if (!enCurso(fecha, hora(d.fecha), hora(d.closingCeremonyFecha))) return null;
    return ANIMOS[Math.floor(Math.random() * ANIMOS.length)];
  } catch (e) {
    console.warn('Temporadas (IChO):', e);
    return null;
  }
}
