import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { q } from './db';
import { bacaToken, buatToken } from './token.mjs';

const UMUR = 60 * 60 * 12;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET di .env wajib diisi minimal 32 karakter');
  return s;
}

export async function mulaiSesi(uid) {
  (await cookies()).set('sesi', buatToken(uid, secret(), UMUR), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: UMUR,
    path: '/',
  });
}

export async function hapusSesi() {
  (await cookies()).delete('sesi');
}

export async function userSaatIni() {
  const uid = bacaToken((await cookies()).get('sesi')?.value, secret());
  if (!uid) return null;
  const [u] = await q('SELECT id, nama, username, role, tempat_id FROM users WHERE id=$1 AND aktif', [uid]);
  return u ?? null;
}

export async function wajib(role) {
  const u = await userSaatIni();
  if (!u) redirect('/login');
  if (role && ![].concat(role).includes(u.role)) redirect('/');
  return u;
}
