// Truco o trato químico, dentro del bloque de Halloween.
export const PREGUNTAS = {
  es: [
    ['¿Qué gas noble brilla rojo anaranjado en los letreros?', ['Neón', 'Argón', 'Kriptón'], 0],
    ['¿Qué elemento debe su nombre a "portador de luz"?', ['Plomo', 'Fósforo', 'Azufre'], 1],
    ['¿Qué metal es líquido a 25 °C?', ['Galio', 'Sodio', 'Mercurio'], 2],
    ['¿Qué gas desprende el hielo seco?', ['CO₂', 'N₂', 'O₂'], 0]
  ],
  en: [
    ['Which noble gas glows orange-red in signs?', ['Neon', 'Argon', 'Krypton'], 0],
    ['Which element is named "bearer of light"?', ['Lead', 'Phosphorus', 'Sulfur'], 1],
    ['Which metal is liquid at 25 °C?', ['Gallium', 'Sodium', 'Mercury'], 2],
    ['Which gas does dry ice give off?', ['CO₂', 'N₂', 'O₂'], 0]
  ]
};
const TEXTOS = {
  es: { titulo: 'Truco o trato', bien: '¡Trato! 🍬', mal: '¡Truco! Prueba otra.' },
  en: { titulo: 'Trick or treat', bien: 'Treat! 🍬', mal: 'Trick! Try another.' }
};

export function crearAcertijo(lang = 'es', azar = Math.random) {
  const t = TEXTOS[lang];
  const [pregunta, opciones, buena] = PREGUNTAS[lang][Math.floor(azar() * PREGUNTAS[lang].length)];
  const caja = document.createElement('div');
  caja.className = 'temp-acertijo';
  const texto = Object.assign(document.createElement('p'), { textContent: `🎃 ${t.titulo}: ${pregunta}` });
  const salida = document.createElement('p');
  salida.setAttribute('aria-live', 'polite');
  caja.append(texto);
  opciones.forEach((op, i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: op, className: 'temp-boton' });
    b.addEventListener('click', () => { salida.textContent = i === buena ? t.bien : t.mal; });
    caja.append(b);
  });
  caja.append(salida);
  return caja;
}
