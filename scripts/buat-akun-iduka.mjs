// Membuat akun pembimbing untuk semua IDUKA yang belum punya. Aman dijalankan berulang.
// node --env-file=.env scripts/buat-akun-iduka.mjs
import pg from 'pg';
import { randomInt } from 'node:crypto';
import { hashPassword } from '../lib/password.mjs';

const HURUF = 'abcdefghjkmnpqrstuvwxyz23456789';
const passAcak = (n = 8) => Array.from({ length: n }, () => HURUF[randomInt(HURUF.length)]).join('');
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const jalan = async (sql, p) => (await db.query(sql, p)).rows;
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
       VALUES($1,$2,$3,$4,'iduka',$5) ON CONFLICT DO NOTHING RETURNING username`,
      [`pembimbing${n}`, `Pembimbing ${t.nama}`.slice(0, 120), hashPassword(pw), pw, t.id]
    );
    if (baru.length) { console.log(`${baru[0].username}  ${pw}  ${t.nama}`); break; }
    if ((await jalan("SELECT 1 FROM users WHERE role='iduka' AND tempat_id=$1", [t.id])).length) break;
  }
}
console.log(`Selesai: ${kosong.length} IDUKA diproses. Lihat daftar lengkap di menu Akun IDUKA (admin).`);
await db.end();