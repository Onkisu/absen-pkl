import { q } from './db';
import { hariIni, tanggalValid } from './waktu';

export function rentang(sp) {
  const now = hariIni();
  return {
    dari: tanggalValid(sp.dari) ? sp.dari : `${now.slice(0, 8)}01`,
    sampai: tanggalValid(sp.sampai) ? sp.sampai : now,
  };
}

export const rekap = ({ dari, sampai }) =>
  q(
    `SELECT u.id, u.nama, u.username, k.nama AS kelas,
       (SELECT count(*) FROM absensi a WHERE a.user_id=u.id AND a.tanggal BETWEEN $1 AND $2)::int AS hadir,
       (SELECT count(*) FROM absensi a WHERE a.user_id=u.id AND a.tanggal BETWEEN $1 AND $2 AND a.pulang_at IS NULL AND a.tanggal < $3)::int AS tanpa_pulang,
       (SELECT count(*) FROM laporan l WHERE l.user_id=u.id AND l.tanggal BETWEEN $1 AND $2)::int AS laporan
     FROM users u LEFT JOIN kelas k ON k.id=u.kelas_id
     WHERE u.role='siswa' ORDER BY k.nama, u.nama`,
    [dari, sampai, hariIni()]
  );

  export const detail = ({ dari, sampai }) =>
  q(
    `SELECT a.id, a.tanggal, u.username, u.nama, k.nama AS kelas, t.nama AS tempat,
            a.masuk_at, a.pulang_at, a.terlambat_menit, l.id AS laporan_id, l.kegiatan
     FROM absensi a
     JOIN users u ON u.id=a.user_id
     LEFT JOIN kelas k ON k.id=u.kelas_id
     JOIN tempat_pkl t ON t.id=a.tempat_id
     LEFT JOIN laporan l ON l.user_id=a.user_id AND l.tanggal=a.tanggal
     WHERE a.tanggal BETWEEN $1 AND $2
     ORDER BY k.nama, u.nama, a.tanggal`,
    [dari, sampai]
  );
