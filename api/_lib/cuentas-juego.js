// Racha, monedas y pistas en el servidor, con LAS MISMAS reglas que la app (app-juego.js).
import { Fallo, diaCuba, lunes, texto } from './cuentas-base.js';

// app-juego.js es un script de navegador: se carga dándole un «window» propio
export function cargarReglas(codigoFuente) {
  const window = {};
  new Function('window', codigoFuente)(window);
  return window.SitialReglas;
}

export function crearJuego({ db, cuentas, reglas: R, problemas, ahora = Date.now }) {
  const hoy = () => diaCuba(ahora());
  // Cambia el estado sin que dos peticiones a la vez se pisen (versión optimista)
  async function cambiar(id, f) {
    for (let intento = 0; intento < 4; intento++) {
      const u = await db.uno('SELECT juego, version FROM usuarios WHERE id = ?', id);
      const e = R.normaliza(JSON.parse(u.juego));
      const resultado = f(e);
      const r = await db.ejecutar('UPDATE usuarios SET juego = ?, version = version + 1 WHERE id = ? AND version = ?', JSON.stringify(e), id, u.version);
      if (r.cambios) return { resultado, estado: e };
    }
    throw new Fallo(409, 'Inténtalo de nuevo.');
  }

  return {
    async estado(token) {
      const u = await cuentas.confirmado(token);
      const { estado } = await cambiar(u.id, (e) => R.ponerAlDia(e, hoy()));
      return { ...estado, racha: R.racha(estado, hoy()), logros: R.logros(estado) };
    },
    async comprar(token, { id }) {
      const u = await cuentas.confirmado(token);
      const { resultado, estado } = await cambiar(u.id, (e) => R.comprar(e, texto(id, 30), hoy()));
      return { resultado, estado };
    },
    async gastarPista(token, { problema }) {
      const u = await cuentas.confirmado(token);
      const p = await problemas.buscar(texto(problema, 40));
      if (!p) throw new Fallo(404, 'Problema no encontrado.');
      const { resultado, estado } = await cambiar(u.id, (e) => R.usarPista(e, p.dificultad || 1));
      if (!resultado) throw new Fallo(409, 'No te quedan pistas suficientes.');
      return { pistas: estado.pistas };
    },
    // Solo la llama el servidor (api/tutor.js) después de calificar. NUNCA es una acción del navegador.
    async registrarNota(usuarioId, problemaId, nota) {
      const p = await problemas.buscar(String(problemaId));
      if (!p || !(nota >= 0 && nota <= 1)) return null;
      const dia = hoy();
      const { resultado } = await cambiar(usuarioId, (e) =>
        R.calificar(e, { id: String(p.id), titulo: p.titulo || '', dificultad: p.dificultad || 1, nota, vioSolucion: '', delDia: false }, dia));
      if (!resultado.ok) return resultado;
      await db.ejecutar(
        `INSERT INTO resueltos (problema, usuario_id, mejor, dia) VALUES (?, ?, ?, ?)
         ON CONFLICT(problema, usuario_id) DO UPDATE SET mejor = max(mejor, excluded.mejor)`, String(p.id), usuarioId, nota, dia);
      await db.ejecutar(
        `INSERT INTO actividad (usuario_id, dia, xp) VALUES (?, ?, ?)
         ON CONFLICT(usuario_id, dia) DO UPDATE SET xp = xp + excluded.xp`, usuarioId, dia, resultado.monedas);
      return resultado;
    },
    // La racha que ya había en el teléfono: una sola vez y con tope, porque se puede editar a mano
    async importar(token, { estado: traido }) {
      const u = await cuentas.confirmado(token);
      const r = await db.ejecutar('UPDATE usuarios SET importado = 1 WHERE id = ? AND importado = 0', u.id);
      if (!r.cambios) throw new Fallo(409, 'Ya importaste tu progreso.');
      const { estado } = await cambiar(u.id, (e) => {
        const t = R.normaliza(traido);
        e.monedas = Math.min(500, Math.max(0, Number(t.monedas) || 0));
        const dias = Object.keys(t.dias).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d) && d <= hoy()).sort().slice(-60);
        e.dias = Object.fromEntries(dias.map((d) => [d, t.dias[d] === 'salvado' ? 'salvado' : 'hecho']));
        e.mejor = R.racha(e, hoy());
      });
      return { estado, semana: lunes(hoy()) };
    },
  };
}
