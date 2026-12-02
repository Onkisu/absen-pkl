import pg from 'pg';
import { hashPassword } from '../lib/password.mjs';

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const one = async (sql, p) => (await db.query(sql, p)).rows[0];

if (await one("SELECT 1 FROM users WHERE role='admin'")) {
  console.log('Sudah pernah di-seed, dilewati.');
} else {
  await db.query('BEGIN');
  const kelasId = [];
  // Nama jurusan & kelas contoh. Bisa diubah di menu Kelas.
  for (const j of ['RPL', 'TKJ']) {
    const { id } = await one('INSERT INTO jurusan(nama) VALUES($1) RETURNING id', [j]);
    for (const n of [1, 2]) {
      kelasId.push((await one('INSERT INTO kelas(jurusan_id,nama) VALUES($1,$2) RETURNING id', [id, `XII ${j} ${n}`])).id);
    }
  }
  // Koordinat contoh. Ganti di menu Tempat PKL.
  const tempat = await one(
    "INSERT INTO tempat_pkl(nama,alamat,latitude,longitude,radius_m) VALUES('Contoh Tempat PKL','Ganti alamatnya',-6.175392,106.827153,100) RETURNING id"
  );
  await db.query("INSERT INTO users(username,nama,password_hash,role) VALUES('admin','Administrator',$1,'admin')", [
    hashPassword(process.env.ADMIN_PASSWORD || 'admin123'),
  ]);
  await db.query(
    "INSERT INTO users(username,nama,password_hash,role,kelas_id,tempat_id) VALUES('siswa1','Siswa Contoh',$1,'siswa',$2,$3)",
    [hashPassword('siswa123'), kelasId[0], tempat.id]
  );
  await db.query('COMMIT');
  console.log('Seed selesai. Login admin: admin | siswa: siswa1 / siswa123');
}
await db.end();
