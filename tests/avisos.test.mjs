import test from 'node:test';
import assert from 'node:assert/strict';
import { createECDH } from 'node:crypto';
import { calcularAvisos, clavesPush, crearAvisos } from '../api/_lib/avisos.js';
import { Conflicto } from '../api/_lib/preseleccion.js';

const AHORA = Date.parse('2026-12-31T17:00:00Z');

function memoria() {
  const m = new Map(); let n = 0;
  return {
    m,
    async leer(k) { return m.get(k) || null; },
    async escribir(k, datos, { etag }) {
      if ((m.get(k)?.etag ?? null) !== etag) throw new Conflicto();
      m.set(k, { datos, etag: String(++n) });
    },
    async borrar(k) { m.delete(k); },
  };
}
const sub = (i) => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/' + i, keys: { p256dh: 'B'.repeat(87), auth: 'a'.repeat(22) } });
const uno = (id) => ({ id, anio: 2027, url: '', es: { titulo: id, texto: '' }, en: { titulo: id, texto: '' } });

test('los datos publicados dan los avisos importantes, sin lo antiguo', () => {
  const ids = calcularAvisos({ ahora: AHORA }).map((a) => a.id);
  assert.ok(ids.includes('prep:2026-2027'), ids.join());
  assert.ok(ids.includes('nacional:2027'));
  assert.ok(ids.includes('resnac:2027:prov'));
  assert.ok(ids.includes('evento:icho:2026'));
  assert.ok(ids.every((id) => !/:(19|200|201|2020)\d?(:|$)/.test(id)), ids.join());
  assert.equal(new Set(ids).size, ids.length);
});

test('preselección: solo selectivas publicadas con notas', () => {
  const psn = { anio: 2027, datos: { selectivas: [{ id: 's1', nombre: 'Selectiva 1', filas: [{}] }, { id: 's2', nombre: 'Vacía', filas: [] }] } };
  const ids = calcularAvisos({ ahora: AHORA, psn }).map((a) => a.id).filter((i) => i.startsWith('psn'));
  assert.deepEqual(ids, ['psn:2027:s1']);
});

test('las claves de envío salen del secreto y forman un par válido', () => {
  const a = clavesPush('un-secreto-bastante-largo'), b = clavesPush('un-secreto-bastante-largo');
  assert.deepEqual(a, b);
  const e = createECDH('prime256v1'); e.setPrivateKey(Buffer.from(a.privada, 'base64url'));
  assert.equal(e.getPublicKey().toString('base64url'), a.publica);
  assert.equal(clavesPush('corto'), null);
});

test('cada aviso se envía una sola vez y las suscripciones muertas se borran', async () => {
  const almacen = memoria(), enviados = [];
  let lista = [uno('a')];
  const s = crearAvisos({
    almacen, secreto: 'x'.repeat(32), listar: async () => lista,
    enviarPush: async (su, texto) => {
      if (su.endpoint.endsWith('/2')) throw Object.assign(new Error('ida'), { statusCode: 410 });
      enviados.push(JSON.parse(texto).tag);
    },
  });
  await s.suscribir(sub(1), 'es', 'ip');
  await s.suscribir(sub(2), 'en', 'ip');
  assert.equal((await s.enviar()).enviados, 0, 'lo ya publicado no se envía');
  lista = [uno('b'), uno('a')];
  assert.equal((await s.enviar()).enviados, 1);
  assert.equal((await s.enviar()).enviados, 0);
  assert.deepEqual(enviados, ['b']);
  assert.equal(Object.keys(JSON.parse(almacen.m.get('avisos/subs.json').datos)).length, 1);
  await s.baja(sub(1).endpoint);
  assert.deepEqual(JSON.parse(almacen.m.get('avisos/subs.json').datos), {});
});

test('solo se admiten servidores de notificaciones de navegadores', async () => {
  const s = crearAvisos({ almacen: memoria(), secreto: 'x'.repeat(32), listar: async () => [], enviarPush: async () => {} });
  for (const endpoint of ['http://fcm.googleapis.com/x', 'https://ejemplo.com/x', 'https://fcm.googleapis.com.ejemplo.com/x', 'https://fcm.googleapis.com:8443/x', 'nada']) {
    await assert.rejects(s.suscribir({ ...sub(1), endpoint }, 'es', 'ip'), /no válida/, endpoint);
  }
});

test('«tu racha peligra»: solo a quien lo pidió, a su hora y una vez al día', async () => {
  const almacen = memoria(), enviados = [];
  let hora = Date.parse('2027-01-02T23:20:00Z');
  const s = crearAvisos({ almacen, secreto: 'x'.repeat(32), listar: async () => [], ahora: () => hora,
    enviarPush: async (su, texto) => { enviados.push([su.endpoint.slice(-1), JSON.parse(texto).tag]); } });
  await s.suscribir(sub(1), 'es', 'ip', true);
  await s.suscribir(sub(2), 'es', 'ip');
  await s.suscribir(sub(1), 'en', 'ip');                // el panel de avisos re-suscribe: no quita el de racha
  assert.equal((await s.recordarRacha()).enviados, 1);
  assert.deepEqual(enviados, [['1', 'racha']]);
  assert.equal((await s.recordarRacha()).enviados, 0);
  hora = Date.parse('2027-01-03T12:00:00Z');
  assert.equal((await s.recordarRacha()).fueraDeHora, true);
  hora = Date.parse('2027-01-03T23:05:00Z');
  await s.suscribir(sub(1), 'es', 'ip', false);
  assert.equal((await s.recordarRacha()).enviados, 0);
});
