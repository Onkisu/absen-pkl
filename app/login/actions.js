'use server';
import { redirect } from 'next/navigation';
import { q } from '@/lib/db';
import { hapusSesi, mulaiSesi } from '@/lib/auth';
import { verifyPassword } from '@/lib/password.mjs';
import { gagal } from '@/lib/pesan';

// Pembatas percobaan login (disimpan di memori, reset saat server restart)
const percobaan = new Map();

export async function masuk(form) {
  const username = String(form.get('username') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  const p = percobaan.get(username);
  if (p && p.n >= 5 && Date.now() - p.t < 5 * 60_000) gagal('/login', 'Terlalu banyak percobaan. Tunggu 5 menit.');
  const [u] = await q('SELECT id, password_hash FROM users WHERE username=$1 AND aktif', [username]);
  if (!u || !verifyPassword(password, u.password_hash)) {
    const lanjut = p && Date.now() - p.t < 5 * 60_000 ? p.n : 0;
    percobaan.set(username, { n: lanjut + 1, t: Date.now() });
    gagal('/login', 'Username atau password salah.');
  }
  percobaan.delete(username);
  await mulaiSesi(u.id);
  redirect('/');
}

export async function keluar() {
  await hapusSesi();
  redirect('/login');
}
