// Base de datos de cuentas. En producción: Turso (libSQL). En tu ordenador y en las pruebas: node:sqlite.
export const ESQUEMA = [
  `CREATE TABLE IF NOT EXISTS usuarios (
     id INTEGER PRIMARY KEY, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL,
     correo TEXT NOT NULL UNIQUE COLLATE NOCASE, sal TEXT NOT NULL, hash TEXT NOT NULL,
     correo_ok INTEGER NOT NULL DEFAULT 0, persona TEXT UNIQUE, juego TEXT NOT NULL DEFAULT '{}',
     version INTEGER NOT NULL DEFAULT 0, importado INTEGER NOT NULL DEFAULT 0, creado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sesiones (huella TEXT PRIMARY KEY, usuario_id INTEGER NOT NULL, expira INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS codigos (tipo TEXT NOT NULL, usuario_id INTEGER NOT NULL, huella TEXT NOT NULL,
     expira INTEGER NOT NULL, intentos INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (tipo, usuario_id))`,
  `CREATE TABLE IF NOT EXISTS verificaciones (huella TEXT PRIMARY KEY, persona TEXT NOT NULL, expira INTEGER NOT NULL,
     usado_por INTEGER, creado INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS amistades (a INTEGER NOT NULL, b INTEGER NOT NULL, estado TEXT NOT NULL,
     pide INTEGER NOT NULL, creado INTEGER NOT NULL, PRIMARY KEY (a, b))`,
  `CREATE INDEX IF NOT EXISTS amistades_b ON amistades (b)`,
  `CREATE TABLE IF NOT EXISTS actividad (usuario_id INTEGER NOT NULL, dia TEXT NOT NULL, xp INTEGER NOT NULL, PRIMARY KEY (usuario_id, dia))`,
  `CREATE TABLE IF NOT EXISTS liga (semana TEXT NOT NULL, usuario_id INTEGER NOT NULL, nivel INTEGER NOT NULL,
     grupo INTEGER NOT NULL, PRIMARY KEY (semana, usuario_id))`,
  `CREATE INDEX IF NOT EXISTS liga_grupo ON liga (semana, nivel, grupo)`,
  `CREATE TABLE IF NOT EXISTS resueltos (problema TEXT NOT NULL, usuario_id INTEGER NOT NULL, mejor REAL NOT NULL,
     dia TEXT NOT NULL, PRIMARY KEY (problema, usuario_id))`,
  `CREATE TABLE IF NOT EXISTS comentarios (id INTEGER PRIMARY KEY, problema TEXT NOT NULL, usuario_id INTEGER NOT NULL,
     texto TEXT NOT NULL, creado INTEGER NOT NULL, oculto INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS comentarios_problema ON comentarios (problema, creado)`,
  `CREATE TABLE IF NOT EXISTS denuncias (comentario_id INTEGER NOT NULL, usuario_id INTEGER NOT NULL, PRIMARY KEY (comentario_id, usuario_id))`,
  `CREATE TABLE IF NOT EXISTS limites (clave TEXT PRIMARY KEY, n INTEGER NOT NULL, hasta INTEGER NOT NULL)`,
];

// Las dos implementaciones exponen lo mismo: uno(), todos() y ejecutar()
export async function dbSqlite(ruta = ':memory:') {
  const { DatabaseSync } = await import('node:sqlite');
  const db = new DatabaseSync(ruta);
  for (const sql of ESQUEMA) db.exec(sql);
  return {
    uno: async (sql, ...p) => db.prepare(sql).get(...p) ?? null,
    todos: async (sql, ...p) => db.prepare(sql).all(...p),
    ejecutar: async (sql, ...p) => { const r = db.prepare(sql).run(...p); return { cambios: Number(r.changes), id: Number(r.lastInsertRowid) }; },
  };
}

export async function dbTurso(url, authToken) {
  // la variante «web» es ligera para Vercel; la completa sirve además para archivos locales
  const { createClient } = await import(/^(file:|:memory:)/.test(url) ? '@libsql/client' : '@libsql/client/web');
  const c = createClient({ url, authToken });
  const correr = (sql, args) => c.execute({ sql, args });
  return {
    uno: async (sql, ...p) => (await correr(sql, p)).rows[0] ?? null,
    todos: async (sql, ...p) => (await correr(sql, p)).rows,
    ejecutar: async (sql, ...p) => { const r = await correr(sql, p); return { cambios: r.rowsAffected, id: Number(r.lastInsertRowid ?? 0) }; },
    migrar: async () => { await c.batch(ESQUEMA, 'write'); },
  };
}
