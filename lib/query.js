import { q } from './db';
import { hariIni, tanggalValid } from './waktu';

export function bacaFilter(sp) {
  return {
    tanggal: tanggalValid(sp.tanggal) ? sp.tanggal : hariIni(),
    kelas: /^\d{1,9}$/.test(sp.kelas || '') ? Number(sp.kelas) : null,
  };
}

export const daftarKelas = () => q('SELECT * FROM kelas ORDER BY nama');

export const monitoring = ({ tanggal, kelas }) =>
  q(
    `SELECT u.id, u.nama, u.username, k.nama AS kelas, t.nama AS tempat,
            a.id AS absen_id, a.masuk_foto IS NOT NULL AS ada_masuk_foto, a.pulang_foto IS NOT NULL AS ada_pulang_foto,
a.masuk_at, a.masuk_jarak_m, a.terlambat_menit, a.pulang_at, a.pulang_jarak_m,
            l.id AS laporan_id, l.kegiatan
     FROM users u
     LEFT JOIN kelas k ON k.id=u.kelas_id
     LEFT JOIN absensi a ON a.user_id=u.id AND a.tanggal=$1
     LEFT JOIN tempat_pkl t ON t.id=COALESCE(a.tempat_id,u.tempat_id)
     LEFT JOIN laporan l ON l.user_id=u.id AND l.tanggal=$1
     WHERE u.role='siswa' AND (u.aktif OR a.id IS NOT NULL) AND ($2::int IS NULL OR u.kelas_id=$2)
     ORDER BY k.nama, u.nama`,
    [tanggal, kelas]
  );
