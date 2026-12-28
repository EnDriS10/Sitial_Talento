// Galería Nobel, al final de Inicio. Datos en Data/temporadas/nobel.json
// Se ve desde "desde" hasta "hasta" y nunca después del 15 de noviembre de ese año.
const CATEGORIAS = { 'Química': 'Chemistry', 'Física': 'Physics', 'Medicina': 'Medicine', 'Fisiología o Medicina': 'Physiology or Medicine', 'Literatura': 'Literature', 'Paz': 'Peace', 'Economía': 'Economics' };

export function visibles(d, fecha) {
  const p = n => String(n).padStart(2, '0');
  const hoy = `${fecha.getFullYear()}-${p(fecha.getMonth() + 1)}-${p(fecha.getDate())}`;
  const tope = `${d?.anio}-11-15`;
  const hasta = d?.hasta && d.hasta < tope ? d.hasta : tope;
  if (!d?.desde || hoy < d.desde || hoy > hasta) return [];
  return (d.laureados || []).filter(l => l?.nombre)
    .sort((a, b) => (b.categoria === 'Química') - (a.categoria === 'Química'));
}

export async function montar({ raiz, fecha, lang }) {
  const r = await fetch(new URL('../../../../Data/temporadas/nobel.json', import.meta.url));
  if (!r.ok) return null;
  const d = await r.json();
  const lista = visibles(d, fecha);
  if (!lista.length) return null;
  const en = lang === 'en';
  const nodo = (tag, texto, clase) => Object.assign(document.createElement(tag), { textContent: texto || '', className: clase || '' });
  const seccion = nodo('section', '', 'temp-nobel');
  const fila = nodo('div', '', 'temp-nobel-fila');
  seccion.append(nodo('h2', `Nobel ${d.anio}`), fila);
  for (const l of lista) {
    const ficha = nodo('article');
    // Retratos: solo si NobelPrize.org ha dado permiso (ver README)
    if (l.retrato) {
      const img = Object.assign(document.createElement('img'), { src: l.retrato, alt: l.nombre, loading: 'lazy' });
      ficha.append(img, nodo('small', '© Nobel Prize Outreach. Illustration: Niklas Elmehed'));
    }
    ficha.append(nodo('strong', l.nombre),
      nodo('p', `${en ? CATEGORIAS[l.categoria] || l.categoria : l.categoria}. ${(en && l.logro_en) || l.logro || ''}`));
    if (l.fuente?.startsWith('https://')) {
      ficha.append(Object.assign(nodo('a', en ? 'Source: NobelPrize.org' : 'Fuente: NobelPrize.org'), { href: l.fuente, target: '_blank', rel: 'noopener' }));
    }
    fila.append(ficha);
  }
  const boton = raiz.querySelector('.temp-interruptor');
  raiz.insertBefore(seccion, boton);
  return () => seccion.remove();
}
