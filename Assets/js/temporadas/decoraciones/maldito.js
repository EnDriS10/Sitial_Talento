// "Elemento maldito" de cada día de Halloween (25 al 31 de octubre).
export const MALDITOS = [
  ['Ni', 28, 'Níquel', 'Nickel', 'Los mineros llamaban a su mineral "cobre del diablo".', 'Miners called its ore "devil\'s copper".'],
  ['Co', 27, 'Cobalto', 'Cobalt', 'Su nombre viene de "kobold", un duende de las minas.', 'Named after the "kobold", a goblin of the mines.'],
  ['P', 15, 'Fósforo', 'Phosphorus', 'El fósforo blanco brilla en la oscuridad y arde solo al aire.', 'White phosphorus glows in the dark and ignites in air.'],
  ['Hg', 80, 'Mercurio', 'Mercury', 'Los sombrereros que lo usaban acababan enfermos: el "sombrerero loco".', 'Hatters who used it fell ill: the "mad hatter".'],
  ['As', 33, 'Arsénico', 'Arsenic', 'El veneno favorito de las novelas de misterio.', 'The favourite poison of mystery novels.'],
  ['Po', 84, 'Polonio', 'Polonium', 'Los Curie lo descubrieron: es intensamente radiactivo.', 'Discovered by the Curies: intensely radioactive.'],
  ['Pu', 94, 'Plutonio', 'Plutonium', 'Lleva el nombre de Plutón, como el dios del inframundo.', 'Named after Pluto, like the god of the underworld.']
];

export const malditoDe = fecha => MALDITOS[((fecha.getDate() - 25) % 7 + 7) % 7];

export function crearMaldito(fecha, lang) {
  const [simbolo, z, es, en, datoEs, datoEn] = malditoDe(fecha);
  const caja = document.createElement('div');
  caja.className = 'temp-maldito';
  const ficha = Object.assign(document.createElement('span'), { className: 'temp-elemento' });
  ficha.append(Object.assign(document.createElement('small'), { textContent: z }), simbolo);
  const texto = document.createElement('p');
  texto.append(Object.assign(document.createElement('strong'), { textContent: lang === 'en' ? `Cursed element: ${en}. ` : `Elemento maldito: ${es}. ` }), lang === 'en' ? datoEn : datoEs);
  caja.append(ficha, texto);
  return caja;
}
