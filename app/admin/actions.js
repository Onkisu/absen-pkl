'use server';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { q, transaksi } from '@/lib/db';
import { wajib } from '@/lib/auth';
import { pastikanAkunIduka } from '@/lib/akun-iduka';
import { hashPassword } from '@/lib/password.mjs';
import { gagal, sukses } from '@/lib/pesan';

const teks = (f, k) => String(f.get(k) || '').trim();

async function jalankan(hal, sql, params, sesudah) {
  try {
    await q(sql, params);
    if (sesudah) await sesudah();
  } catch (e) {
    if (e.code === '23505') gagal(hal, 'Data dengan nama/username itu sudah ada.');
    if (['23502', '23503', '23514', '22P02'].includes(e.code)) gagal(hal, 'Data tidak valid, cek lagi isiannya.');
    throw e;
  }
  sukses(hal, 'Tersimpan.');
}

export async function simpanTempat(f) {
  await wajib('admin');
  const hal = '/admin/tempat';
  const nama = teks(f, 'nama');
  const lat = Number(teks(f, 'latitude') || NaN);
  const lng = Number(teks(f, 'longitude') || NaN);
  const radius = Number(teks(f, 'radius'));
  if (!nama || !Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isInteger(radius))
    gagal(hal, 'Nama, koordinat, dan radius wajib diisi dengan benar (pakai titik untuk desimal).');
  const masuk = teks(f, 'jam_masuk');
  const pulang = teks(f, 'jam_pulang');
  const toleransi = Number(teks(f, 'toleransi'));
  const formatJam = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!formatJam.test(masuk) || !formatJam.test(pulang) || pulang <= masuk || !Number.isInteger(toleransi))
    gagal(hal, 'Jam tidak valid. Jam pulang harus setelah jam masuk.');
  const data = [nama, teks(f, 'alamat'), lat, lng, radius, masuk, pulang, toleransi];
  const id = teks(f, 'id');
  if (id)
    await jalankan(hal, 'UPDATE tempat_pkl SET nama=$1,alamat=$2,latitude=$3,longitude=$4,radius_m=$5,jam_masuk=$6,jam_pulang=$7,toleransi_menit=$8,aktif=$9 WHERE id=$10', [...data, f.get('aktif') === 'on', id]);
    await jalankan(hal, 'INSERT INTO tempat_pkl(nama,alamat,latitude,longitude,radius_m,jam_masuk,jam_pulang,toleransi_menit) VALUES($1,$2,$3,$4,$5,$6,$7,$8)', data, pastikanAkunIduka);
}


export async function simpanSiswa(f) {
  await wajib('admin');
  const hal = '/admin/siswa';
  const username = teks(f, 'username').toLowerCase();
  const nama = teks(f, 'nama');
  const password = String(f.get('password') || '');
  const id = teks(f, 'id');
  const kelas = teks(f, 'kelas_id');
  const tempat = teks(f, 'tempat_id');
  if (!username || !nama || !kelas || !tempat) gagal(hal, 'Semua data siswa wajib diisi.');
  if ((!id || password) && password.length < 6) gagal(hal, 'Password minimal 6 karakter.');
    const hash = password ? hashPassword(password) : null;
  const biodata = ['nisn', 'jk', 'ttl', 'no_hp'].map((k) => teks(f, k) || null);
  if (id)
    await jalankan(hal,
      `UPDATE users SET username=$1,nama=$2,kelas_id=$3,tempat_id=$4,aktif=$5,password_hash=COALESCE($6,password_hash),
       nisn=$7,jk=$8,ttl=$9,no_hp=$10 WHERE id=$11 AND role='siswa'`,
      [username, nama, kelas, tempat, f.get('aktif') === 'on', hash, ...biodata, id]);
  await jalankan(hal,
    "INSERT INTO users(username,nama,kelas_id,tempat_id,password_hash,nisn,jk,ttl,no_hp,role) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'siswa')",
    [username, nama, kelas, tempat, hash, ...biodata]);
}


export async function tambahJurusan(f) {
  await wajib('admin');
  const nama = teks(f, 'nama');
  if (!nama) gagal('/admin/kelas', 'Nama jurusan wajib diisi.');
  await jalankan('/admin/kelas', 'INSERT INTO jurusan(nama) VALUES($1)', [nama]);
}

export async function simpanKelas(f) {
  await wajib('admin');
  const nama = teks(f, 'nama');
  const id = teks(f, 'id');
  if (!nama) gagal('/admin/kelas', 'Nama kelas wajib diisi.');
  if (id) await jalankan('/admin/kelas', 'UPDATE kelas SET nama=$1 WHERE id=$2', [nama, id]);
  await jalankan('/admin/kelas', 'INSERT INTO kelas(nama,jurusan_id) VALUES($1,$2)', [nama, teks(f, 'jurusan_id')]);
}

export async function ubahJurusan(f) {
  await wajib('admin');
  const nama = teks(f, 'nama');
  if (!nama) gagal('/admin/kelas', 'Nama jurusan wajib diisi.');
  await jalankan('/admin/kelas', 'UPDATE jurusan SET nama=$1 WHERE id=$2', [nama, teks(f, 'id')]);
}


export async function hapusTempat(f) {
  await wajib('admin');
  const hal = '/admin/tempat';
  const id = Number(teks(f, 'id'));
  if (!Number.isInteger(id) || id < 1) gagal(hal, 'Tempat tidak valid.');
  let alasan = null;
  try {
    alasan = await transaksi(async (t) => {
      const [x] = await t(
        `SELECT (SELECT count(*) FROM users WHERE role='siswa' AND tempat_id=$1)::int AS siswa,
                (SELECT count(*) FROM absensi WHERE tempat_id=$1)::int AS absen`,
        [id]
      );
      if (x.siswa) return `Masih ada ${x.siswa} siswa di tempat ini. Pindahkan dulu siswanya lewat menu Siswa.`;
      if (x.absen) return 'Tempat ini sudah punya riwayat absen, jadi tidak bisa dihapus. Hilangkan centang Aktif saja.';
      await t("DELETE FROM users WHERE role='iduka' AND tempat_id=$1", [id]);
      await t('DELETE FROM tempat_pkl WHERE id=$1', [id]);
      return null;
    });
  } catch (e) {
    console.error(e);
    gagal(hal, 'Gagal menghapus, tidak ada data yang berubah.');
  }
  if (alasan) gagal(hal, alasan);
  sukses(hal, 'Tempat PKL dihapus.');
}

// Hapus permanen: absen, laporan, dan fotonya ikut terhapus
export async function hapusSiswa(f) {
  await wajib('admin');
  const hal = '/admin/siswa';
  const id = Number(teks(f, 'id'));
  if (!Number.isInteger(id) || id < 1) gagal(hal, 'Siswa tidak valid.');
  let file = null;
  try {
    file = await transaksi(async (t) => {
      const [u] = await t("SELECT id FROM users WHERE id=$1 AND role='siswa'", [id]);
      if (!u) return null;
      const foto = [
        ...(await t('SELECT foto AS f FROM laporan WHERE user_id=$1', [id])),
        ...(await t('SELECT masuk_foto AS f FROM absensi WHERE user_id=$1', [id])),
        ...(await t('SELECT pulang_foto AS f FROM absensi WHERE user_id=$1', [id])),
      ].map((r) => r.f).filter(Boolean);
      await t('DELETE FROM laporan WHERE user_id=$1', [id]);
      await t('DELETE FROM absensi WHERE user_id=$1', [id]);
      await t('DELETE FROM users WHERE id=$1', [id]);
      return foto;
    });
  } catch (e) {
    console.error(e);
    gagal(hal, 'Gagal menghapus, tidak ada data yang berubah.');
  }
  if (!file) gagal(hal, 'Siswa tidak ditemukan.');
  // File dihapus setelah data berhasil terhapus; kalau ada yang gagal, cuma jadi file yatim
  await Promise.all(file.map((n) => unlink(path.join(process.cwd(), 'uploads', path.basename(n))).catch(() => {})));
  sukses(hal, 'Siswa dihapus.');
}