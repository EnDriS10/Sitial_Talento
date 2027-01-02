// Cuentas: registro, correo, sesión, recuperación, perfil, verificación y borrado.
import { Fallo, DIA, huella, ficha, cifrar, iguales, codigo, limpiarCodigo, texto, validarRegistro, validarClave, crearLimite } from './cuentas-base.js';

export const DIAS_SESION = 60;

export function crearCuentas({ db, enviar, personas, admins = [], ahora = Date.now }) {
  const limitar = crearLimite(db, ahora);
  const esAdmin = (u) => !!u.correo_ok && admins.includes(String(u.correo).toLowerCase());
  // Lo que ven los demás. La foto sale del Sitial y SOLO si la persona está verificada.
  const publico = (u) => ({ usuario: u.usuario, nombre: u.nombre, verificado: !!u.persona, persona: u.persona || null,
    foto: u.persona ? personas.foto?.(u.persona) || null : null });

  async function nuevaSesion(id) {
    const token = ficha();
    await db.ejecutar('DELETE FROM sesiones WHERE usuario_id = ? AND expira < ?', id, ahora());
    await db.ejecutar('INSERT INTO sesiones (huella, usuario_id, expira) VALUES (?, ?, ?)', huella(token), id, ahora() + DIAS_SESION * DIA);
    return token;
  }
  async function quien(token) {
    if (!token) throw new Fallo(401, 'Inicia sesión.');
    const u = await db.uno('SELECT u.* FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id WHERE s.huella = ? AND s.expira > ?', huella(token), ahora());
    if (!u) throw new Fallo(401, 'La sesión ha caducado. Vuelve a entrar.');
    return u;
  }
  async function confirmado(token) {
    const u = await quien(token);
    if (!u.correo_ok) throw new Fallo(403, 'Confirma primero tu correo.');
    return u;
  }

  async function mandarCodigo(u, tipo) {
    await limitar(`correo:${u.id}`, 5, 60 * 60e3);
    await limitar('correo:total', 400, DIA); // cupo diario de la cuenta que envía
    const c = codigo(8);
    await db.ejecutar(
      `INSERT INTO codigos (tipo, usuario_id, huella, expira, intentos) VALUES (?, ?, ?, ?, 0)
       ON CONFLICT(tipo, usuario_id) DO UPDATE SET huella = excluded.huella, expira = excluded.expira, intentos = 0`,
      tipo, u.id, huella(c), ahora() + 30 * 60e3);
    const asunto = tipo === 'correo' ? 'Tu código del Sitial' : 'Recuperar tu cuenta del Sitial';
    await enviar(u.correo, asunto, `Hola, ${u.nombre}.\n\nTu código es: ${c}\n\nCaduca en 30 minutos. Si no lo pediste, ignora este correo.`);
  }
  async function usarCodigo(id, tipo, dado) {
    const f = await db.uno('SELECT * FROM codigos WHERE tipo = ? AND usuario_id = ?', tipo, id);
    if (!f || f.expira < ahora() || f.intentos >= 5) throw new Fallo(400, 'El código no vale o ha caducado. Pide otro.');
    if (!iguales(huella(limpiarCodigo(dado)), f.huella)) {
      await db.ejecutar('UPDATE codigos SET intentos = intentos + 1 WHERE tipo = ? AND usuario_id = ?', tipo, id);
      throw new Fallo(400, 'Código incorrecto.');
    }
    await db.ejecutar('DELETE FROM codigos WHERE tipo = ? AND usuario_id = ?', tipo, id);
  }

  return {
    quien, confirmado, publico, limitar, esAdmin,

    async registrar(datos, ip) {
      await limitar(`registro:${ip}`, 30, DIA); // alto: en una escuela muchos comparten IP
      const d = validarRegistro(datos);
      if (await db.uno('SELECT 1 AS x FROM usuarios WHERE usuario = ?', d.usuario)) throw new Fallo(409, 'Ese usuario ya existe.');
      if (await db.uno('SELECT 1 AS x FROM usuarios WHERE correo = ?', d.correo)) throw new Fallo(409, 'Ese correo ya tiene cuenta. Usa «Olvidé mi contraseña».');
      const sal = ficha();
      const { id } = await db.ejecutar('INSERT INTO usuarios (usuario, nombre, correo, sal, hash, creado) VALUES (?, ?, ?, ?, ?, ?)',
        d.usuario, d.nombre, d.correo, sal, cifrar(d.clave, sal), ahora());
      await mandarCodigo({ id, nombre: d.nombre, correo: d.correo }, 'correo');
      return { token: await nuevaSesion(id) };
    },
    async reenviar(token) { const u = await quien(token); if (!u.correo_ok) await mandarCodigo(u, 'correo'); return {}; },
    async confirmarCorreo(token, { codigo: c }) {
      const u = await quien(token);
      await usarCodigo(u.id, 'correo', c);
      await db.ejecutar('UPDATE usuarios SET correo_ok = 1 WHERE id = ?', u.id);
      return {};
    },
    async entrar({ usuario, clave }, ip) {
      const quienEs = texto(usuario, 120).toLowerCase();
      await limitar(`entrar:${ip}`, 60, 15 * 60e3);
      await limitar(`entrar:${quienEs}`, 10, 15 * 60e3);
      const u = await db.uno('SELECT * FROM usuarios WHERE usuario = ? OR correo = ?', quienEs, quienEs);
      // se cifra siempre, exista o no, para no revelar qué usuarios hay por el tiempo de respuesta
      const h = cifrar(String(clave || '').slice(0, 200), u?.sal || 'sin-cuenta');
      if (!u || !iguales(h, u.hash)) throw new Fallo(401, 'Usuario o contraseña incorrectos.');
      return { token: await nuevaSesion(u.id) };
    },
    async salir(token) { if (token) await db.ejecutar('DELETE FROM sesiones WHERE huella = ?', huella(token)); return {}; },
    async olvide({ correo }, ip) {
      await limitar(`olvide:${ip}`, 10, DIA);
      const u = await db.uno('SELECT * FROM usuarios WHERE correo = ?', texto(correo, 120).toLowerCase());
      if (u) await mandarCodigo(u, 'recuperar');
      return {}; // la respuesta es igual exista o no la cuenta
    },
    async restablecer({ correo, codigo: c, clave }, ip) {
      await limitar(`restablecer:${ip}`, 20, 60 * 60e3);
      validarClave(clave);
      const u = await db.uno('SELECT * FROM usuarios WHERE correo = ?', texto(correo, 120).toLowerCase());
      if (!u) throw new Fallo(400, 'El código no vale o ha caducado. Pide otro.');
      await usarCodigo(u.id, 'recuperar', c);
      const sal = ficha();
      await db.ejecutar('UPDATE usuarios SET sal = ?, hash = ?, correo_ok = 1 WHERE id = ?', sal, cifrar(clave, sal), u.id);
      await db.ejecutar('DELETE FROM sesiones WHERE usuario_id = ?', u.id); // cierra todas las sesiones
      return { token: await nuevaSesion(u.id) };
    },
    async yo(token) {
      const u = await quien(token);
      return { ...publico(u), correo: u.correo, correoConfirmado: !!u.correo_ok, admin: esAdmin(u) };
    },
    async borrarCuenta(token, { clave }) {
      const u = await quien(token);
      await limitar(`borrar:${u.id}`, 5, 60 * 60e3);
      if (!iguales(cifrar(String(clave || ''), u.sal), u.hash)) throw new Fallo(401, 'Contraseña incorrecta.');
      for (const t of ['sesiones', 'codigos', 'actividad', 'liga', 'resueltos', 'comentarios', 'denuncias']) {
        await db.ejecutar(`DELETE FROM ${t} WHERE usuario_id = ?`, u.id);
      }
      await db.ejecutar('DELETE FROM amistades WHERE a = ? OR b = ?', u.id, u.id);
      await db.ejecutar('DELETE FROM usuarios WHERE id = ?', u.id);
      return {};
    },

    // ── Verificación: César genera un código para una persona del Sitial y se lo entrega ──
    async crearVerificacion(token, { persona }) {
      const u = await confirmado(token);
      if (!esAdmin(u)) throw new Fallo(403, 'Solo el administrador.');
      const p = texto(persona, 80);
      if (!(await personas.existe(p))) throw new Fallo(404, 'Esa persona no está en el Sitial.');
      if (await db.uno('SELECT 1 AS x FROM usuarios WHERE persona = ?', p)) throw new Fallo(409, 'Esa persona ya está verificada.');
      await db.ejecutar('DELETE FROM verificaciones WHERE persona = ? AND usado_por IS NULL', p); // anula el anterior
      const c = codigo(12);
      await db.ejecutar('INSERT INTO verificaciones (huella, persona, expira, creado) VALUES (?, ?, ?, ?)', huella(c), p, ahora() + 30 * DIA, ahora());
      return { codigo: c.replace(/(.{4})(?=.)/g, '$1-'), persona: p };
    },
    async verificarme(token, { codigo: c }) {
      const u = await confirmado(token);
      await limitar(`verificar:${u.id}`, 5, DIA);
      if (u.persona) throw new Fallo(409, 'Tu cuenta ya está verificada.');
      const h = huella(limpiarCodigo(c));
      // marca y comprueba en un solo paso: el código no puede usarse dos veces
      const r = await db.ejecutar('UPDATE verificaciones SET usado_por = ? WHERE huella = ? AND usado_por IS NULL AND expira > ?', u.id, h, ahora());
      if (!r.cambios) throw new Fallo(400, 'Ese código no vale, ya se usó o ha caducado.');
      const v = await db.uno('SELECT persona FROM verificaciones WHERE huella = ?', h);
      await db.ejecutar('UPDATE usuarios SET persona = ? WHERE id = ?', v.persona, u.id);
      return { persona: v.persona };
    },
    async quitarVerificacion(token, { usuario }) {
      if (!esAdmin(await confirmado(token))) throw new Fallo(403, 'Solo el administrador.');
      await db.ejecutar('UPDATE usuarios SET persona = NULL WHERE usuario = ?', texto(usuario, 20));
      return {};
    },
  };
}
