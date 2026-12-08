'use server';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { q } from '@/lib/db';
import { wajib } from '@/lib/auth';
import { cekLokasi } from '@/lib/geo.mjs';
import { jenisFoto } from '@/lib/foto.mjs';
import { gagal, sukses } from '@/lib/pesan';
import { hariIni } from '@/lib/waktu';
import { keMenit, menitSekarang, menitTerlambat } from '@/lib/jam.mjs';

export async function absen(form) {
  const u = await wajib('siswa');
  const jenis = form.get('jenis');
  const angka = (k) => (form.get(k) ? Number(form.get(k)) : NaN);
  const lat = angka('lat'), lng = angka('lng'), akurasi = angka('akurasi');
  const tanggal = hariIni();

  const [ada] = await q('SELECT * FROM absensi WHERE user_id=$1 AND tanggal=$2', [u.id, tanggal]);
  // Check out divalidasi terhadap tempat yang sama dengan check in
  const tempatId = ada?.tempat_id ?? u.tempat_id;
  const [tempat] = await q('SELECT * FROM tempat_pkl WHERE id=$1 AND aktif', [tempatId]);
  if (!tempat) gagal('/siswa', 'Tempat PKL kamu belum diatur / nonaktif. Hubungi admin.');

  const cek = cekLokasi(tempat, lat, lng, akurasi);
  if (!cek.ok) gagal('/siswa', cek.pesan);

  if (!['masuk', 'pulang'].includes(jenis)) gagal('/siswa', 'Aksi tidak dikenal.');

  // Selfie wajib, isinya dicek (bukan cuma nama file)
  const selfie = form.get('selfie');
  if (!selfie || typeof selfie === 'string' || !selfie.size) gagal('/siswa', 'Selfie wajib diambil.');
  if (selfie.size > 3 * 1024 * 1024) gagal('/siswa', 'Ukuran selfie terlalu besar.');
  const buf = Buffer.from(await selfie.arrayBuffer());
  const tipe = jenisFoto(buf);
  if (!tipe) gagal('/siswa', 'Selfie harus berupa foto JPG, PNG, atau WEBP.');
  const dir = path.join(process.cwd(), 'uploads');
  await mkdir(dir, { recursive: true });
  const namaFoto = `${randomUUID()}.${tipe.ext}`;
  await writeFile(path.join(dir, namaFoto), buf);
  // Kalau absen ditolak (mis. sudah check in), foto yang baru ditulis dibuang lagi
  const batalkan = async (pesan) => {
    await unlink(path.join(dir, namaFoto)).catch(() => {});
    gagal('/siswa', pesan);
  };

  if (jenis === 'masuk') {
    const rows = await q(
      `INSERT INTO absensi(user_id,tempat_id,tanggal,masuk_lat,masuk_lng,masuk_jarak_m,terlambat_menit,masuk_foto)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (user_id,tanggal) DO NOTHING RETURNING id`,
      [u.id, tempat.id, tanggal, lat, lng, cek.jarak, menitTerlambat(menitSekarang(), tempat.jam_masuk, tempat.toleransi_menit), namaFoto]
    );
    if (!rows.length) await batalkan('Kamu sudah check in hari ini.');
    sukses('/siswa', 'Check in berhasil.');
  }
  if (jenis === 'pulang') {
    if (menitSekarang() < keMenit(tempat.jam_pulang))
      await batalkan(`Belum jam pulang. Check out mulai ${tempat.jam_pulang.slice(0, 5)}.`);
    const rows = await q(
      `UPDATE absensi SET pulang_at=now(), pulang_lat=$3, pulang_lng=$4, pulang_jarak_m=$5, pulang_foto=$6
       WHERE user_id=$1 AND tanggal=$2 AND pulang_at IS NULL RETURNING id`,
      [u.id, tanggal, lat, lng, cek.jarak, namaFoto]
    );
    if (!rows.length) await batalkan('Belum check in, atau sudah check out.');
    sukses('/siswa', 'Check out berhasil.');
  }
  gagal('/siswa', 'Aksi tidak dikenal.');
}

export async function kirimLaporan(form) {
  const u = await wajib('siswa');
  const hal = '/siswa/laporan';
  const kegiatan = String(form.get('kegiatan') || '').trim();
  const foto = form.get('foto');
  if (kegiatan.length < 10) gagal(hal, 'Tulis kegiatan minimal 10 karakter.');
  if (!foto || typeof foto === 'string' || !foto.size) gagal(hal, 'Foto bukti kegiatan wajib diisi.');
  if (foto.size > 5 * 1024 * 1024) gagal(hal, 'Ukuran foto maksimal 5 MB.');
  const buf = Buffer.from(await foto.arrayBuffer());
  const tipe = jenisFoto(buf);
  if (!tipe) gagal(hal, 'Foto harus berformat JPG, PNG, atau WEBP.');

  const tanggal = hariIni();
  const [absenHariIni] = await q('SELECT 1 FROM absensi WHERE user_id=$1 AND tanggal=$2', [u.id, tanggal]);
  if (!absenHariIni) gagal(hal, 'Check in dulu sebelum kirim laporan.');

  const nama = `${randomUUID()}.${tipe.ext}`;
  const dir = path.join(process.cwd(), 'uploads');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, nama), buf);
  let rows;
  try {
    rows = await q(
      `INSERT INTO laporan(user_id,tanggal,kegiatan,foto) VALUES($1,$2,$3,$4)
       ON CONFLICT (user_id,tanggal) DO NOTHING RETURNING id`,
      [u.id, tanggal, kegiatan, nama]
    );
  } finally {
    if (!rows?.length) await unlink(path.join(dir, nama));
  }
  if (!rows.length) gagal(hal, 'Laporan hari ini sudah dikirim.');
  sukses(hal, 'Laporan terkirim.');
}
