'use server';
import ExcelJS from 'exceljs';
import { wajib } from '@/lib/auth';
import { transaksi } from '@/lib/db';
import { bacaCsv, olahBaris, teksSel } from '@/lib/impor.mjs';
import { hashPassword } from '@/lib/password.mjs';
import { gagal, sukses } from '@/lib/pesan';

const HAL = '/admin/siswa';

class Batal extends Error {}

async function bacaFile(file) {
  const buf = Buffer.from(await file.arrayBuffer());
  if (/\.csv$/i.test(file.name)) return bacaCsv(buf.toString('utf8'));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const baris = [];
  wb.worksheets[0].eachRow({ includeEmpty: true }, (row, n) => {
    const isi = [];
    row.eachCell({ includeEmpty: true }, (cell, k) => { isi[k - 1] = teksSel(cell.value); });
    baris[n - 1] = isi;
  });
  return Array.from(baris, (b) => Array.from(b ?? [], (x) => x ?? ''));
}

async function cariJurusan(q, nama) {
  const [ada] = await q('SELECT id FROM jurusan WHERE lower(nama)=lower($1)', [nama]);
  return ada?.id ?? (await q('INSERT INTO jurusan(nama) VALUES($1) RETURNING id', [nama]))[0].id;
}

async function cariKelas(q, jurusanId, kelas, jurusan) {
  const gabung = `${kelas} ${jurusan}`;
  const [ada] = await q('SELECT id FROM kelas WHERE jurusan_id=$1 AND lower(nama) IN (lower($2),lower($3))', [jurusanId, kelas, gabung]);
  if (ada) return ada.id;
  // Nama kelas harus unik; kalau sudah dipakai jurusan lain, tambahkan nama jurusan
  const [dipakai] = await q('SELECT 1 FROM kelas WHERE lower(nama)=lower($1)', [kelas]);
  return (await q('INSERT INTO kelas(jurusan_id,nama) VALUES($1,$2) RETURNING id', [jurusanId, dipakai ? gabung : kelas]))[0].id;
}

async function cariTempat(q, r) {
  // Tempat yang sudah ada tidak ditimpa, supaya koreksi di menu Tempat PKL tetap aman
  const [ada] = await q('SELECT id FROM tempat_pkl WHERE lower(nama)=lower($1) ORDER BY aktif DESC, id LIMIT 1', [r.iduka]);
  if (ada) return ada.id;
  if (r.lat === null) throw new Batal(`Baris ${r.no}: IDUKA baru "${r.iduka}" butuh LATITUDE dan LONGITUDE`);
  return (await q('INSERT INTO tempat_pkl(nama,alamat,latitude,longitude) VALUES($1,$2,$3,$4) RETURNING id', [r.iduka, r.alamat, r.lat, r.lng]))[0].id;
}

export async function imporSiswa(f) {
  await wajib('admin');
  const file = f.get('file');
  if (!file || typeof file === 'string' || !file.size) gagal(HAL, 'Pilih file dulu.');
  if (!/\.(csv|xlsx)$/i.test(file.name)) gagal(HAL, 'File harus .xlsx atau .csv');
  if (file.size > 2 * 1024 * 1024) gagal(HAL, 'Ukuran file maksimal 2 MB.');

  let matriks;
  try {
    matriks = await bacaFile(file);
  } catch {
    gagal(HAL, 'File tidak bisa dibaca. Simpan ulang sebagai .xlsx atau .csv');
  }
  const { data, salah } = olahBaris(matriks);
  if (salah.length) gagal(HAL, `Tidak ada yang diimpor. ${salah.slice(0, 5).join(' | ')}${salah.length > 5 ? ` | +${salah.length - 5} lainnya` : ''}`);

  let baru = 0, diperbarui = 0;
  try {
    await transaksi(async (q) => {
      for (const r of data) {
        const jurusanId = await cariJurusan(q, r.jurusan);
        const kelasId = await cariKelas(q, jurusanId, r.kelas, r.jurusan);
        const tempatId = await cariTempat(q, r);
        const nilai = [r.nis, r.nama, kelasId, tempatId, r.nisn, r.jk, r.ttl, r.hp];
        const [ada] = await q('SELECT id, role FROM users WHERE username=$1', [r.nis]);
        if (ada && ada.role !== 'siswa') throw new Batal(`Baris ${r.no}: NIS bentrok dengan akun admin`);
        if (ada) {
          await q('UPDATE users SET nama=$2,kelas_id=$3,tempat_id=$4,nisn=$5,jk=$6,ttl=$7,no_hp=$8 WHERE username=$1', nilai);
          diperbarui++;
        } else {
          await q(
            `INSERT INTO users(username,nama,kelas_id,tempat_id,nisn,jk,ttl,no_hp,password_hash,role)
             VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'siswa')`,
            [...nilai, hashPassword(r.nisn)]
          );
          baru++;
        }
      }
    });
  } catch (e) {
    if (e instanceof Batal) gagal(HAL, `Tidak ada yang diimpor. ${e.message}`);
    console.error(e);
    gagal(HAL, 'Impor gagal, tidak ada data yang berubah. Cek log server.');
  }
  sukses(HAL, `Impor selesai: ${baru} siswa baru, ${diperbarui} diperbarui.`);
}