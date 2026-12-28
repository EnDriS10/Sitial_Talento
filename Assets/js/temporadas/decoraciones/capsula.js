// Cápsula del tiempo: a fin de año cada visitante guarda su meta y en enero la vuelve a ver.
// La meta se queda solo en su navegador; no se envía a ningún sitio.
import { tarjeta } from './comun.js';
const CLAVE = 'temp-capsula';

export const anioDeLaMeta = fecha => fecha.getFullYear() + (fecha.getMonth() === 11 ? 1 : 0);
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };

export function montar({ raiz, lang, fecha }) {
  const en = lang === 'en';
  const anio = anioDeLaMeta(fecha);
  const guardada = leer()[anio] || '';
  const abrir = fecha.getMonth() === 0;
  if (abrir && !guardada) return () => {}; // en enero solo sale si dejaste una meta

  const t = tarjeta(raiz, 'temp-capsula', abrir
    ? `<p class="temp-titulo">💊 ${en ? `Your goal for ${anio}` : `Tu meta para ${anio}`}</p><p class="temp-meta"></p>`
    : `<form><label class="temp-titulo" for="temp-meta">💊 ${en ? `Time capsule: your goal for ${anio}` : `Cápsula del tiempo: tu meta para ${anio}`}</label>
       <input id="temp-meta" maxlength="120" autocomplete="off" placeholder="${en ? 'Example: solve one problem a week' : 'Ej.: un problema por semana'}">
       <button type="submit" class="temp-boton">${en ? 'Save' : 'Guardar'}</button></form>`);
  if (!t) return () => {};
  if (abrir) {
    t.caja.querySelector('.temp-meta').textContent = guardada;
    return t.quitar;
  }
  const campo = t.caja.querySelector('input');
  campo.value = guardada;
  const avisar = () => { t.dato.textContent = en ? 'Sealed until January. It stays only on this device.' : 'Sellada hasta enero. Se queda solo en este dispositivo.'; };
  if (guardada) avisar();
  t.caja.querySelector('form').addEventListener('submit', e => {
    e.preventDefault();
    const todas = leer(), meta = campo.value.trim();
    if (meta) todas[anio] = meta; else delete todas[anio];
    try {
      localStorage.setItem(CLAVE, JSON.stringify(todas));
      if (meta) avisar(); else t.dato.textContent = '';
    } catch { t.dato.textContent = en ? "This browser can't save it." : 'Este navegador no permite guardarla.'; }
  });
  return t.quitar;
}
