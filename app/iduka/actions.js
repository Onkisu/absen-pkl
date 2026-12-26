'use server';
import { revalidatePath } from 'next/cache';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';

// Hanya laporan siswa di IDUKA pembimbing itu sendiri yang bisa diubah statusnya
export async function setujui(f) {
  const u = await wajib('iduka');
  const id = Number(f.get('id'));
  const ke = f.get('ke') === 'disetujui' ? 'disetujui' : 'belum';
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return;
  await q(
    `UPDATE laporan l SET status=$2, disetujui_at=CASE WHEN $2='disetujui' THEN now() END, disetujui_oleh=CASE WHEN $2='disetujui' THEN $3::int END
     FROM users s WHERE l.id=$1 AND s.id=l.user_id AND s.role='siswa' AND s.tempat_id=$4`,
    [id, ke, u.id, u.tempat_id]
  );
  revalidatePath('/iduka', 'layout');
}