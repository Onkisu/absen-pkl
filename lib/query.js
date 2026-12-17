import { q } from './db';
import { hariIni, tanggalValid } from './waktu';

export const PER_HALAMAN = 20;
export const STATUS = [
  ['', 'Semua status'],
  ['belum', 'Belum absen'],
  ['masuk', 'Sudah check in'],
  ['belum_pulang', 'Belum check out'],
  ['belum_laporan', 'Belum kirim laporan'],
];

export function bacaFilter(sp) {
  return {
    tanggal: tanggalValid(sp.tanggal) ? sp.tanggal : hariIni(),
    kelas: /^\d{1,9}$/.test(sp.kelas || '') ? Number(sp.kelas) : null,
    status: STATUS.some(([k]) => k && k === sp.status) ? sp.status : '',
    halaman: /^\d{1,6}$/.test(sp.halaman || '') ? Math.max(1, Number(sp.halaman)) : 1,
  };
}

export const daftarKelas = () => q('SELECT * FROM kelas ORDER BY nama');

const DARI = `FROM users u
     LEFT JOIN kelas k ON k.id=u.kelas_id
     LEFT JOIN absensi a ON a.user_id=u.id AND a.tanggal=$1
     LEFT JOIN tempat_pkl t ON t.id=COALESCE(a.tempat_id,u.tempat_id)
     LEFT JOIN laporan l ON l.user_id=u.id AND l.tanggal=$1
     WHERE u.role='siswa' AND (u.aktif OR a.id IS NOT NULL) AND ($2::int IS NULL OR u.kelas_id=$2)`;

const SARING_STATUS = `AND ($3::text='' OR ($3='belum' AND a.id IS NULL) OR ($3='masuk' AND a.id IS NOT NULL)
     OR ($3='belum_pulang' AND a.id IS NOT NULL AND a.pulang_at IS NULL) OR ($3='belum_laporan' AND l.id IS NULL))`;

// Angka ringkasan untuk seluruh kelas yang dipilih (tidak terpengaruh filter status / halaman)
export const ringkasan = async ({ tanggal, kelas }) =>
  (await q(
    `SELECT count(*)::int AS total, count(a.id)::int AS masuk, (count(*)-count(a.id))::int AS belum,
            count(a.pulang_at)::int AS pulang, count(l.id)::int AS laporan ${DARI}`,
    [tanggal, kelas]
  ))[0];

export const jumlahTersaring = async ({ tanggal, kelas, status }) =>
  (await q(`SELECT count(*)::int AS n ${DARI} ${SARING_STATUS}`, [tanggal, kelas, status]))[0].n;

export const monitoring = ({ tanggal, kelas, status, halaman }) =>
  q(
    `SELECT u.id, u.nama, u.username, k.nama AS kelas, t.nama AS tempat,
            a.id AS absen_id, a.masuk_foto IS NOT NULL AS ada_masuk_foto, a.pulang_foto IS NOT NULL AS ada_pulang_foto,
            a.masuk_at, a.masuk_jarak_m, a.terlambat_menit, a.pulang_at, a.pulang_jarak_m,
            l.id AS laporan_id, l.kegiatan
     ${DARI} ${SARING_STATUS}
     ORDER BY k.nama, u.nama LIMIT ${PER_HALAMAN} OFFSET $4`,
    [tanggal, kelas, status, (halaman - 1) * PER_HALAMAN]
  );