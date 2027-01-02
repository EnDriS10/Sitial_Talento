// Crea las tablas en Turso:  node --env-file=.env scripts/cuentas-migrar.mjs
import { dbTurso } from '../api/_lib/cuentas-db.js';
const { TURSO_URL, TURSO_TOKEN } = process.env;
if (!TURSO_URL) throw new Error('Falta TURSO_URL en .env');
await (await dbTurso(TURSO_URL, TURSO_TOKEN)).migrar();
console.log('Tablas creadas.');
