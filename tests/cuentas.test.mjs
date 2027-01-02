import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dbSqlite } from '../api/_lib/cuentas-db.js';
import { crearCuentas } from '../api/_lib/cuentas.js';
import { crearJuego, cargarReglas } from '../api/_lib/cuentas-juego.js';
import { crearSocial } from '../api/_lib/cuentas-social.js';

const reglas = cargarReglas(fs.readFileSync(new URL('../Assets/js/comun/app-juego.js', import.meta.url), 'utf8'));

async function montar() {
  const db = await dbSqlite();
  const buzon = [], reloj = { t: Date.parse('2027-02-01T15:00:00Z') };
  const ahora = () => reloj.t;
  const cuentas = crearCuentas({ db, ahora, admins: ['cesar@ejemplo.com'], enviar: async (para, a, texto) => buzon.push({ para, texto }),
    personas: { existe: async (s) => s === 'ana-perez', foto: () => 'https://ejemplo.com/ana.jpg' } });
  const juego = crearJuego({ db, cuentas, reglas, ahora, problemas: { buscar: async (id) => ({ id, titulo: 'Q' + id, dificultad: 2 }) } });
  const social = crearSocial({ db, cuentas, ahora });
  const codigoDe = (correo) => /código es: (\w+)/.exec(buzon.filter((m) => m.para === correo).at(-1).texto)[1];
  async function alta(usuario) {
    const correo = `${usuario}@ejemplo.com`;
    const { token } = await cuentas.registrar({ usuario, nombre: usuario, correo, clave: 'contraseña-larga' }, '1.1.1.1');
    await cuentas.confirmarCorreo(token, { codigo: codigoDe(correo) });
    return { token, id: (await cuentas.quien(token)).id, correo };
  }
  return { db, cuentas, juego, social, reloj, alta, codigoDe };
}
const falla = (estado) => (e) => e.estado === estado;

test('registro, entrada y contraseña nunca en claro', async () => {
  const { db, cuentas, alta } = await montar();
  await alta('ana');
  assert.ok(!JSON.stringify(await db.todos('SELECT * FROM usuarios')).includes('contraseña-larga'));
  assert.ok((await cuentas.entrar({ usuario: 'ANA', clave: 'contraseña-larga' }, '2')).token);
  await assert.rejects(cuentas.entrar({ usuario: 'ana', clave: 'otra-cosa-distinta' }, '2'), falla(401));
});

test('recuperar cierra las sesiones anteriores', async () => {
  const { cuentas, alta, codigoDe } = await montar();
  const a = await alta('ana');
  await cuentas.olvide({ correo: a.correo }, '1');
  await cuentas.restablecer({ correo: a.correo, codigo: codigoDe(a.correo), clave: 'nueva-contraseña' }, '1');
  await assert.rejects(cuentas.quien(a.token), falla(401));
});

test('el código de verificación es de un solo uso y solo lo crea el admin', async () => {
  const { cuentas, alta } = await montar();
  const cesar = await alta('cesar'), ana = await alta('ana'), otro = await alta('otro');
  await assert.rejects(cuentas.crearVerificacion(ana.token, { persona: 'ana-perez' }), falla(403));
  const { codigo } = await cuentas.crearVerificacion(cesar.token, { persona: 'ana-perez' });
  assert.equal((await cuentas.yo(ana.token)).foto, null); // sin verificar no hay foto
  await cuentas.verificarme(ana.token, { codigo });
  assert.equal((await cuentas.yo(ana.token)).foto, 'https://ejemplo.com/ana.jpg');
  await assert.rejects(cuentas.verificarme(otro.token, { codigo }), falla(400));
});

test('monedas solo por notas del servidor; importar una vez y con tope', async () => {
  const { juego, alta } = await montar();
  const a = await alta('ana');
  assert.equal((await juego.registrarNota(a.id, '1', 1)).ok, true);
  assert.equal((await juego.registrarNota(a.id, '1', 1)).ok, false); // repetido
  assert.ok((await juego.estado(a.token)).monedas > 0);
  await juego.importar(a.token, { estado: { monedas: 999999, dias: {} } });
  assert.equal((await juego.estado(a.token)).monedas, 500);
  await assert.rejects(juego.importar(a.token, { estado: {} }), falla(409));
});

test('amistad, racha conjunta, bloqueo y liga', async () => {
  const { juego, social, reloj, alta } = await montar();
  const a = await alta('ana'), b = await alta('beto');
  await social.pedirAmistad(a.token, { usuario: 'beto' });
  await social.pedirAmistad(b.token, { usuario: 'ana' });
  for (const p of ['1', '2']) {
    await juego.registrarNota(a.id, p, 1);
    await juego.registrarNota(b.id, p, 0.7);
    reloj.t += 864e5;
  }
  assert.equal((await social.amigos(a.token)).amigos[0].racha, 2);
  await social.liga(b.token);
  const l = await social.liga(a.token);
  assert.equal(l.tabla[0].usuario, 'ana');
  reloj.t += 7 * 864e5;
  assert.equal((await social.liga(a.token)).nivel, 1); // sube
  await social.quitarAmistad(a.token, { usuario: 'beto', bloquear: true });
  await social.quitarAmistad(b.token, { usuario: 'ana' }); // el bloqueado no puede deshacerlo
  await assert.rejects(social.pedirAmistad(b.token, { usuario: 'ana' }), falla(404));
});

test('tres denuncias ocultan un comentario y borrar la cuenta lo borra todo', async () => {
  const { db, cuentas, social, alta } = await montar();
  const [a, b, c, d] = [await alta('ana'), await alta('beto'), await alta('carla'), await alta('dani')];
  const { id } = await social.comentar(a.token, { problema: '1', texto: 'hola' });
  for (const x of [b, c, d]) await social.denunciar(x.token, { id });
  assert.equal((await social.comentarios('1')).length, 0);
  await cuentas.borrarCuenta(a.token, { clave: 'contraseña-larga' });
  assert.equal((await db.todos('SELECT * FROM comentarios')).length, 0);
});
