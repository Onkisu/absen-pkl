import test from 'node:test';
import assert from 'node:assert/strict';
import { cekLokasi, jarakMeter } from '../lib/geo.mjs';
import { jenisFoto } from '../lib/foto.mjs';
import { hashPassword, verifyPassword } from '../lib/password.mjs';
import { bacaToken, buatToken } from '../lib/token.mjs';
import { sel } from '../lib/csv.mjs';

const t = { nama: 'X', latitude: -6.175392, longitude: 106.827153, radius_m: 100 };

test('radius', () => {
  assert.ok(Math.abs(jarakMeter(0, 0, 0.001, 0) - 111.2) < 1);
  assert.equal(cekLokasi(t, t.latitude, t.longitude, 10).ok, true);
  assert.equal(cekLokasi(t, t.latitude + 0.002, t.longitude, 10).ok, false);
  assert.equal(cekLokasi(t, t.latitude, t.longitude, 500).ok, false);
  assert.equal(cekLokasi(t, NaN, t.longitude, 10).ok, false);
});
test('password & sesi', () => {
  const h = hashPassword('rahasia');
  assert.ok(verifyPassword('rahasia', h) && !verifyPassword('salah', h));
  const k = 'k'.repeat(32);
  assert.equal(bacaToken(buatToken(7, k, 60), k), 7);
  assert.equal(bacaToken(buatToken(7, k, -1), k), null);
  assert.equal(bacaToken(buatToken(7, k, 60).replace('7.', '1.'), k), null);
});
test('foto & csv', () => {
  assert.equal(jenisFoto(Buffer.from([0xff, 0xd8, 0xff, 0xe0])).ext, 'jpg');
  assert.equal(jenisFoto(Buffer.from('<script></script>')), null);
  assert.equal(sel('=1+1'), `"'=1+1"`);
});
