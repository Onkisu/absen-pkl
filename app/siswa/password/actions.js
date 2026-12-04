'use server';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/password.mjs';
import { gagal, sukses } from '@/lib/pesan';

export async function gantiPassword(f) {
  const u = await wajib('siswa');
  const hal = '/siswa/password';
  const [lama, baru, ulang] = ['lama', 'baru', 'ulang'].map((k) => String(f.get(k) || ''));
  const [d] = await q('SELECT password_hash, nisn, username FROM users WHERE id=$1', [u.id]);
  if (!verifyPassword(lama, d.password_hash)) gagal(hal, 'Password lama salah.');
  if (baru.length < 8) gagal(hal, 'Password baru minimal 8 karakter.');
  if (baru !== ulang) gagal(hal, 'Ulangi password tidak sama.');
  if (baru === lama || baru === d.nisn || baru.toLowerCase() === d.username)
    gagal(hal, 'Password baru tidak boleh sama dengan password lama, NIS, atau NISN.');
  await q('UPDATE users SET password_hash=$1 WHERE id=$2', [hashPassword(baru), u.id]);
  sukses(hal, 'Password berhasil diubah.');
}