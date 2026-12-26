'use server';
import { revalidatePath } from 'next/cache';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { passAcak } from '@/lib/akun-iduka';
import { hashPassword } from '@/lib/password.mjs';

export async function resetAkunIduka(f) {
  await wajib('admin');
  const id = Number(f.get('id'));
  if (!Number.isInteger(id) || id < 1) return;
  const pw = passAcak();
  await q("UPDATE users SET password_hash=$1, password_awal=$2 WHERE id=$3 AND role='iduka'", [hashPassword(pw), pw, id]);
  revalidatePath('/admin/akun-iduka');
}