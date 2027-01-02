// Amigos, rachas conjuntas, liga semanal, comentarios y popularidad.
import { Fallo, diaCuba, moverDia, lunes, texto } from './cuentas-base.js';

export const LIGAS = ['Carbono', 'Cobre', 'Plata', 'Oro', 'Platino', 'Gas noble'];
const GRUPO = 30, SUBEN = 7, BAJAN = 5;

export function crearSocial({ db, cuentas, ahora = Date.now }) {
  const hoy = () => diaCuba(ahora());
  const par = (x, y) => (x < y ? [x, y] : [y, x]);
  async function otro(u, nombre) {
    const o = await db.uno('SELECT * FROM usuarios WHERE usuario = ? AND correo_ok = 1', texto(nombre, 20));
    if (!o || o.id === u.id) throw new Fallo(404, 'No encuentro ese usuario.');
    return o;
  }

  // Días seguidos en que LOS DOS hicieron algo
  async function rachaConjunta(x, y) {
    const filas = await db.todos(
      `SELECT p.dia FROM actividad p JOIN actividad q ON q.dia = p.dia AND q.usuario_id = ?
       WHERE p.usuario_id = ? ORDER BY p.dia DESC LIMIT 400`, y, x);
    const dias = new Set(filas.map((f) => f.dia));
    let d = dias.has(hoy()) ? hoy() : moverDia(hoy(), -1), n = 0;
    while (dias.has(d)) { n++; d = moverDia(d, -1); }
    return n;
  }

  const clasificacion = (semana, nivel, grupo) => db.todos(
    `SELECT u.id, u.usuario, u.nombre, u.persona, COALESCE(SUM(a.xp), 0) AS xp
     FROM liga l JOIN usuarios u ON u.id = l.usuario_id
     LEFT JOIN actividad a ON a.usuario_id = l.usuario_id AND a.dia >= ? AND a.dia < ?
     WHERE l.semana = ? AND l.nivel = ? AND l.grupo = ?
     GROUP BY u.id ORDER BY xp DESC, u.id`, semana, moverDia(semana, 7), semana, nivel, grupo);

  // Sin tareas programadas: el ascenso se calcula la primera vez que alguien mira en la semana nueva
  async function inscribir(id) {
    const semana = lunes(hoy());
    const ya = await db.uno('SELECT * FROM liga WHERE semana = ? AND usuario_id = ?', semana, id);
    if (ya) return ya;
    const antes = await db.uno('SELECT * FROM liga WHERE usuario_id = ? AND semana < ? ORDER BY semana DESC LIMIT 1', id, semana);
    let nivel = 0;
    if (antes) {
      const tabla = await clasificacion(antes.semana, antes.nivel, antes.grupo);
      const puesto = tabla.findIndex((f) => f.id === id);
      nivel = antes.nivel;
      if (puesto < SUBEN && tabla[puesto]?.xp > 0) nivel++;
      else if (tabla.length > SUBEN + BAJAN && puesto >= tabla.length - BAJAN) nivel--;
      nivel = Math.max(0, Math.min(LIGAS.length - 1, nivel));
    }
    const libre = await db.uno('SELECT grupo FROM liga WHERE semana = ? AND nivel = ? GROUP BY grupo HAVING COUNT(*) < ? LIMIT 1', semana, nivel, GRUPO);
    const grupo = libre ? libre.grupo : (await db.uno('SELECT COALESCE(MAX(grupo), 0) + 1 AS g FROM liga WHERE semana = ? AND nivel = ?', semana, nivel)).g;
    await db.ejecutar('INSERT OR IGNORE INTO liga (semana, usuario_id, nivel, grupo) VALUES (?, ?, ?, ?)', semana, id, nivel, grupo);
    return { semana, usuario_id: id, nivel, grupo };
  }

  return {
    async pedirAmistad(token, { usuario }) {
      const u = await cuentas.confirmado(token);
      await cuentas.limitar(`amistad:${u.id}`, 40, 864e5);
      const o = await otro(u, usuario);
      const [a, b] = par(u.id, o.id);
      const f = await db.uno('SELECT * FROM amistades WHERE a = ? AND b = ?', a, b);
      if (f?.estado === 'bloqueado') throw new Fallo(404, 'No encuentro ese usuario.');
      if (f?.estado === 'pendiente' && f.pide !== u.id) {
        await db.ejecutar(`UPDATE amistades SET estado = 'amigos' WHERE a = ? AND b = ?`, a, b);
        return { estado: 'amigos' };
      }
      if (!f) await db.ejecutar(`INSERT INTO amistades (a, b, estado, pide, creado) VALUES (?, ?, 'pendiente', ?, ?)`, a, b, u.id, ahora());
      return { estado: f?.estado || 'pendiente' };
    },
    async quitarAmistad(token, { usuario, bloquear }) {
      const u = await cuentas.confirmado(token);
      const o = await otro(u, usuario);
      const [a, b] = par(u.id, o.id);
      // quien fue bloqueado no puede deshacer el bloqueo
      await db.ejecutar(`DELETE FROM amistades WHERE a = ? AND b = ? AND NOT (estado = 'bloqueado' AND pide <> ?)`, a, b, u.id);
      if (bloquear) await db.ejecutar(`INSERT OR IGNORE INTO amistades (a, b, estado, pide, creado) VALUES (?, ?, 'bloqueado', ?, ?)`, a, b, u.id, ahora());
      return {};
    },
    async amigos(token) {
      const u = await cuentas.confirmado(token);
      const filas = await db.todos(
        `SELECT u.id, u.usuario, u.nombre, u.persona, f.estado, f.pide FROM amistades f
         JOIN usuarios u ON u.id = CASE WHEN f.a = ? THEN f.b ELSE f.a END
         WHERE (f.a = ? OR f.b = ?) AND f.estado <> 'bloqueado' ORDER BY u.usuario LIMIT 200`, u.id, u.id, u.id);
      const amigos = [], recibidas = [], enviadas = [];
      for (const f of filas) {
        const p = cuentas.publico(f);
        if (f.estado === 'amigos') amigos.push({ ...p, racha: await rachaConjunta(u.id, f.id) });
        else (f.pide === u.id ? enviadas : recibidas).push(p);
      }
      return { amigos, recibidas, enviadas };
    },
    async liga(token) {
      const u = await cuentas.confirmado(token);
      const l = await inscribir(u.id);
      const tabla = await clasificacion(l.semana, l.nivel, l.grupo);
      return { liga: LIGAS[l.nivel], nivel: l.nivel, termina: moverDia(l.semana, 7), suben: SUBEN, bajan: BAJAN,
        tabla: tabla.map((f, i) => ({ puesto: i + 1, ...cuentas.publico(f), xp: f.xp, yo: f.id === u.id })) };
    },
    async comentar(token, { problema, texto: t }) {
      const u = await cuentas.confirmado(token);
      await cuentas.limitar(`comentar:${u.id}`, 20, 60 * 60e3);
      const p = texto(problema, 40), cuerpo = texto(t, 1000);
      if (!p || !cuerpo) throw new Fallo(400, 'Escribe algo.');
      const { id } = await db.ejecutar('INSERT INTO comentarios (problema, usuario_id, texto, creado) VALUES (?, ?, ?, ?)', p, u.id, cuerpo, ahora());
      return { id };
    },
    async comentarios(problema) {
      const filas = await db.todos(
        `SELECT c.id, c.texto, c.creado, u.usuario, u.nombre, u.persona FROM comentarios c JOIN usuarios u ON u.id = c.usuario_id
         WHERE c.problema = ? AND c.oculto = 0 ORDER BY c.creado DESC LIMIT 50`, texto(problema, 40));
      return filas.map((f) => ({ id: f.id, texto: f.texto, creado: f.creado, ...cuentas.publico(f) }));
    },
    async denunciar(token, { id }) {
      const u = await cuentas.confirmado(token);
      await db.ejecutar('INSERT OR IGNORE INTO denuncias (comentario_id, usuario_id) VALUES (?, ?)', Number(id), u.id);
      const { n } = await db.uno('SELECT COUNT(*) AS n FROM denuncias WHERE comentario_id = ?', Number(id));
      if (n >= 3) await db.ejecutar('UPDATE comentarios SET oculto = 1 WHERE id = ?', Number(id));
      return {};
    },
    async moderar(token, { id, oculto }) {
      const u = await cuentas.confirmado(token);
      if (!cuentas.esAdmin(u)) throw new Fallo(403, 'Solo moderadores.');
      await db.ejecutar('UPDATE comentarios SET oculto = ? WHERE id = ?', oculto ? 1 : 0, Number(id));
      return {};
    },
    // Cuánta gente resolvió cada problema (para ordenar por popularidad)
    async popularidad() {
      const filas = await db.todos('SELECT problema, COUNT(*) AS n FROM resueltos GROUP BY problema');
      return Object.fromEntries(filas.map((f) => [f.problema, f.n]));
    },
  };
}
