// Pantallas: entrar, crear cuenta, confirmar correo, perfil, verificación, amigos y liga.
import { pedir } from './api.js';

const vista = document.getElementById('cu-vista');
const aviso = document.getElementById('cu-aviso');
const decir = (t) => { aviso.textContent = t || ''; };

// Crea nodos sin innerHTML: lo que escriben los usuarios nunca se interpreta como HTML
function el(tag, props = {}, ...hijos) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...hijos.filter((h) => h !== null && h !== undefined && h !== false));
  return n;
}
const boton = (texto, alTocar, clase = '') => el('button', { type: 'button', textContent: texto, className: clase, onclick: () => hacer(alTocar) });
async function hacer(f) {
  decir('');
  try { await f(); } catch (e) { decir(e.message); }
}
function formulario(titulo, campos, textoBoton, enviar) {
  const f = el('form', { className: 'cu-caja' }, el('h2', { textContent: titulo }));
  for (const [nombre, etiqueta, tipo = 'text', auto = 'off'] of campos) {
    f.append(el('label', {}, etiqueta, el('input', { name: nombre, type: tipo, required: true, autocomplete: auto })));
  }
  const b = el('button', { type: 'submit', textContent: textoBoton });
  f.append(b);
  f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    b.disabled = true;
    hacer(() => enviar(Object.fromEntries(new FormData(f)))).finally(() => { b.disabled = false; });
  });
  return f;
}

// Sin fotos de perfil: ficha de elemento con las iniciales. Solo los verificados muestran su foto del Sitial.
function avatar(p) {
  const ficha = el('span', { className: 'cu-avatar cu-ficha', textContent: p.usuario.slice(0, 2).replace(/^./, (c) => c.toUpperCase()) });
  ficha.style.setProperty('--tono', [...p.usuario].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);
  if (!p.foto) return ficha;
  // si la foto no carga, queda la ficha
  const foto = el('img', { className: 'cu-avatar', src: p.foto, alt: p.nombre, loading: 'lazy' });
  foto.onerror = () => foto.replaceWith(ficha);
  return foto;
}
const fila = (p, ...extra) => el('li', {}, avatar(p),
  el('span', { className: 'cu-nombre' }, el('b', { textContent: p.nombre }), el('small', { textContent: '@' + p.usuario + (p.verificado ? ' · ✔ verificado' : '') })), ...extra);

function sinSesion() {
  vista.replaceChildren(
    formulario('Entrar', [['usuario', 'Usuario o correo', 'text', 'username'], ['clave', 'Contraseña', 'password', 'current-password']], 'Entrar',
      async (d) => { await pedir('entrar', d); await pintar(); }),
    formulario('Crear cuenta', [['usuario', 'Usuario', 'text', 'username'], ['nombre', 'Nombre', 'text', 'name'], ['correo', 'Correo', 'email', 'email'],
      ['clave', 'Contraseña (10 o más)', 'password', 'new-password']], 'Crear cuenta', async (d) => { await pedir('registrar', d); await pintar(); }),
    boton('Olvidé mi contraseña', recuperar, 'cu-enlace'),
    el('p', { className: 'cu-nota', textContent: 'Guardamos tu nombre, usuario, correo y progreso. Puedes borrar la cuenta cuando quieras. Si eres menor, pide permiso a tu familia.' }),
  );
}
function recuperar() {
  vista.replaceChildren(formulario('Recuperar cuenta', [['correo', 'Tu correo', 'email', 'email']], 'Enviar código', async ({ correo }) => {
    await pedir('olvide', { correo });
    vista.replaceChildren(formulario('Nueva contraseña', [['codigo', 'Código del correo'], ['clave', 'Contraseña nueva', 'password', 'new-password']], 'Cambiar',
      async (d) => { await pedir('restablecer', { correo, ...d }); await pintar(); }));
    decir('Si ese correo tiene cuenta, le hemos enviado un código.');
  }));
}
function confirmarCorreo(yo) {
  vista.replaceChildren(
    formulario(`Confirma ${yo.correo}`, [['codigo', 'Código de 8 caracteres', 'text', 'one-time-code']], 'Confirmar', async (d) => { await pedir('confirmar', d); await pintar(); }),
    boton('Enviar otro código', async () => { await pedir('reenviar', {}); decir('Enviado. Mira también el correo no deseado.'); }, 'cu-enlace'),
  );
}

// Verificación: la persona escribe a César, él la contacta y le da un código
function verificacion(yo) {
  if (yo.verificado) return el('p', { className: 'cu-caja', textContent: '✔ Tu cuenta está verificada: se muestra tu foto del Sitial.' });
  const asunto = `Verificación en el Sitial: @${yo.usuario}`;
  const texto = 'Hola. Quiero verificar mi cuenta.\n\nMi nombre en el Sitial:\nMi número de teléfono (o WhatsApp/Telegram):\n';
  return el('div', {},
    el('div', { className: 'cu-caja' }, el('h2', { textContent: '¿Apareces en el Sitial?' }),
      el('p', { textContent: 'Escríbenos, te contactamos y te damos un código personal. No hace falta enviar fotos.' }),
      yo.contacto ? el('a', { className: 'cu-boton', textContent: 'Pedir mi código', href: `mailto:${yo.contacto}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}` }) : null),
    formulario('Ya tengo código', [['codigo', 'Código']], 'Verificarme', async (d) => { await pedir('verificarme', d); await pintar(); }));
}
function panelAdmin() {
  return el('div', {}, formulario('Crear código de verificación', [['persona', 'Nombre en la dirección (ej. leticia-maria-merlo-alfonso)']], 'Crear', async (d) => {
    const r = await pedir('crear-verificacion', d);
    decir(`Código para ${r.persona}: ${r.codigo} (un solo uso, 30 días). Cópialo ahora: no se vuelve a mostrar.`);
  }));
}

async function pintarAmigos(caja) {
  const a = await pedir('amigos');
  const lista = (titulo, gente, extra) => (gente.length ? [el('h3', { textContent: titulo }), el('ul', { className: 'cu-lista' }, ...gente.map((p) => fila(p, ...extra(p))))] : []);
  const recargar = () => pintarAmigos(caja);
  caja.replaceChildren(el('h2', { textContent: 'Amigos' }),
    formulario('Añadir', [['usuario', 'Su usuario']], 'Enviar solicitud', async (d) => { await pedir('amistad', d); await recargar(); decir('Hecho.'); }),
    ...lista('Te quieren añadir', a.recibidas, (p) => [boton('Aceptar', async () => { await pedir('amistad', { usuario: p.usuario }); await recargar(); }),
      boton('Bloquear', async () => { await pedir('quitar-amistad', { usuario: p.usuario, bloquear: true }); await recargar(); }, 'cu-enlace')]),
    ...lista('Tus amigos', a.amigos, (p) => [el('span', { textContent: `🔥 ${p.racha}`, title: 'Racha conjunta' }),
      boton('Quitar', async () => { await pedir('quitar-amistad', { usuario: p.usuario }); await recargar(); }, 'cu-enlace')]),
    ...lista('Pendientes', a.enviadas, () => []));
}
async function pintarLiga(caja) {
  const l = await pedir('liga');
  caja.replaceChildren(el('h2', { textContent: `Liga ${l.liga}` }),
    el('p', { className: 'cu-nota', textContent: `Termina el ${l.termina}. Suben ${l.suben}; bajan ${l.bajan}.` }),
    el('ol', { className: 'cu-lista' }, ...l.tabla.map((p) => { const li = fila(p, el('b', { textContent: `${p.xp} XP` })); li.classList.toggle('cu-yo', p.yo); return li; })));
}

async function perfil(yo) {
  const j = await pedir('juego');
  const amigos = el('section', { className: 'cu-caja' }), liga = el('section', { className: 'cu-caja' });
  let local = null;
  try { local = JSON.parse(localStorage.getItem('saJuego')); } catch {}
  vista.replaceChildren(...[
    el('ul', { className: 'cu-lista cu-caja' }, fila(yo)),
    el('p', { className: 'cu-cifras', textContent: `🔥 ${j.racha}   🪙 ${j.monedas}   💡 ${j.pistas}   🛟 ${j.salvadores}` }),
    local && boton('Subir la racha de este teléfono', async () => { await pedir('importar', { estado: local }); await pintar(); }),
    verificacion(yo), yo.admin ? panelAdmin() : '', amigos, liga,
    boton('Cerrar sesión', async () => { await pedir('salir', {}); await pintar(); }, 'cu-enlace'),
    formulario('Borrar mi cuenta', [['clave', 'Contraseña', 'password', 'current-password']], 'Borrar para siempre', async (d) => { await pedir('borrar', d); await pintar(); }),
  ].filter(Boolean)); // replaceChildren escribiría «null» si no se filtra
  await Promise.all([pintarAmigos(amigos), pintarLiga(liga)]);
}

async function pintar() {
  try {
    const yo = await pedir('yo');
    if (!yo.correoConfirmado) return confirmarCorreo(yo);
    await perfil(yo);
  } catch (e) {
    if (e.estado !== 401) decir(e.message);
    sinSesion();
  }
}
pintar();
