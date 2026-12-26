import { randomInt } from 'node:crypto';
import { q } from './db';
import { hashPassword } from './password.mjs';

const HURUF = 'abcdefghjkmnpqrstuvwxyz23456789'; // tanpa huruf/angka yang mirip (i l o 0 1)
export const passAcak = (n = 8) => Array.from({ length: n }, () => HURUF[randomInt(HURUF.length)]).join('');

// Buatkan akun pembimbing untuk setiap tempat PKL yang belum punya. Aman dipanggil berulang kali.
// Username: pembimbing1, pembimbing2, dst (pakai counter, nomor yang sudah terpakai dilewati).
export async function pastikanAkunIduka(jalan = q) {
  const kosong = await jalan(
    `SELECT t.id, t.nama FROM tempat_pkl t
     WHERE NOT EXISTS (SELECT 1 FROM users u WHERE u.role='iduka' AND u.tempat_id=t.id) ORDER BY t.id`
  );
  for (const t of kosong) {
    for (let coba = 0; coba < 50; coba++) {
      const [{ n }] = await jalan("SELECT nextval('pembimbing_iduka_seq') AS n");
      const pw = passAcak();
      const baru = await jalan(
        `INSERT INTO users(username,nama,password_hash,password_awal,role,tempat_id)
         VALUES($1,$2,$3,$4,'iduka',$5) ON CONFLICT DO NOTHING RETURNING id`,
        [`pembimbing${n}`, `Pembimbing ${t.nama}`.slice(0, 120), hashPassword(pw), pw, t.id]
      );
      if (baru.length) break;
      const [ada] = await jalan("SELECT 1 FROM users WHERE role='iduka' AND tempat_id=$1", [t.id]);
      if (ada) break; // sudah dibuat oleh proses lain
    }
  }
}