import { q } from './db';

export const idAngka = (v) => (/^\d{1,9}$/.test(v || '') ? Number(v) : null);

export const daftarJurusan = () => q('SELECT * FROM jurusan ORDER BY nama');

// Kartu IDUKA beserta rekap hari ini; jurusan (opsional) membatasi siswa yang dihitung
export const kartuIduka = ({ jurusan, tanggal }) =>
  q(
    `SELECT t.id, t.nama, t.alamat,
            count(DISTINCT u.id)::int AS siswa,
            count(DISTINCT a.user_id)::int AS hadir,
            count(DISTINCT l.user_id)::int AS laporan
     FROM tempat_pkl t
     LEFT JOIN users u ON u.tempat_id=t.id AND u.role='siswa' AND u.aktif
          AND ($1::int IS NULL OR u.kelas_id IN (SELECT id FROM kelas WHERE jurusan_id=$1))
     LEFT JOIN absensi a ON a.user_id=u.id AND a.tanggal=$2
     LEFT JOIN laporan l ON l.user_id=u.id AND l.tanggal=$2
     WHERE t.aktif
     GROUP BY t.id
     HAVING $1::int IS NULL OR count(DISTINCT u.id)>0
     ORDER BY t.nama`,
    [jurusan, tanggal]
  );

export const dataIduka = async (id) => (await q('SELECT * FROM tempat_pkl WHERE id=$1', [id]))[0];

export const siswaIduka = ({ id, tanggal, jurusan }) =>
  q(
    `SELECT u.id, u.nama, u.username, k.nama AS kelas, j.nama AS jurusan,
      a.masuk_at, a.pulang_at, a.terlambat_menit, l.id AS laporan_id, l.status AS laporan_status laporan_id
     FROM users u
     LEFT JOIN kelas k ON k.id=u.kelas_id
     LEFT JOIN jurusan j ON j.id=k.jurusan_id
     LEFT JOIN absensi a ON a.user_id=u.id AND a.tanggal=$2
     LEFT JOIN laporan l ON l.user_id=u.id AND l.tanggal=$2
     WHERE u.role='siswa' AND u.aktif AND u.tempat_id=$1 AND ($3::int IS NULL OR k.jurusan_id=$3)
     ORDER BY k.nama, u.nama`,
    [id, tanggal, jurusan]
  );

export const dataSiswa = async (id) =>
  (await q(
    `SELECT u.id, u.nama, u.username, u.nisn, u.jk, u.ttl, u.no_hp, u.aktif,
            k.nama AS kelas, j.nama AS jurusan, t.id AS tempat_id, t.nama AS tempat
     FROM users u
     LEFT JOIN kelas k ON k.id=u.kelas_id
     LEFT JOIN jurusan j ON j.id=k.jurusan_id
     LEFT JOIN tempat_pkl t ON t.id=u.tempat_id
     WHERE u.id=$1 AND u.role='siswa'`,
    [id]
  ))[0];

export const ringkasanSiswa = async ({ id, dari, sampai, hariIni }) =>
  (await q(
    `SELECT count(*)::int AS hadir,
            count(*) FILTER (WHERE a.terlambat_menit>0)::int AS telat,
            count(*) FILTER (WHERE a.pulang_at IS NULL AND a.tanggal<$4)::int AS tanpa_pulang,
            count(l.id)::int AS laporan
     FROM absensi a LEFT JOIN laporan l ON l.user_id=a.user_id AND l.tanggal=a.tanggal
     WHERE a.user_id=$1 AND a.tanggal BETWEEN $2 AND $3`,
    [id, dari, sampai, hariIni]
  ))[0];

export const BATAS_RIWAYAT = 62;

export const riwayatSiswa = ({ id, dari, sampai }) =>
  q(
    `SELECT a.id AS absen_id, a.tanggal, a.masuk_at, a.pulang_at, a.masuk_jarak_m, a.pulang_jarak_m, a.terlambat_menit,
            a.masuk_foto IS NOT NULL AS ada_masuk, a.pulang_foto IS NOT NULL AS ada_pulang,
            l.id AS laporan_id, l.kegiatan, l.status
     FROM absensi a LEFT JOIN laporan l ON l.user_id=a.user_id AND l.tanggal=a.tanggal
     WHERE a.user_id=$1 AND a.tanggal BETWEEN $2 AND $3
     ORDER BY a.tanggal DESC LIMIT ${BATAS_RIWAYAT}`,
    [id, dari, sampai]
  );

  export const laporanIduka = ({ tempat, dari, sampai, status }) =>
  q(
    `SELECT l.id, l.tanggal, l.kegiatan, l.status, u.id AS siswa_id, u.nama, k.nama AS kelas
     FROM laporan l
     JOIN users u ON u.id=l.user_id AND u.role='siswa' AND u.tempat_id=$1
     LEFT JOIN kelas k ON k.id=u.kelas_id
     WHERE l.tanggal BETWEEN $2 AND $3 AND ($4::text IS NULL OR l.status=$4)
     ORDER BY l.tanggal DESC, k.nama, u.nama LIMIT 200`,
    [tempat, dari, sampai, status]
  );