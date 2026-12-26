import { q } from './db';
import { hariIni, tanggalValid } from './waktu';

// semuaBulan=false: default hari ini saja (untuk halaman laporan yang banyak foto)
export function rentang(sp, hariIniSaja = false) {
  const now = hariIni();
  return {
    dari: tanggalValid(sp.dari) ? sp.dari : hariIniSaja ? now : `${now.slice(0, 8)}01`,
    sampai: tanggalValid(sp.sampai) ? sp.sampai : now,
    cari: String(sp.cari || '').trim().slice(0, 60),
    kelas: /^\d{1,9}$/.test(sp.kelas || '') ? Number(sp.kelas) : null,
  };
}

export const qs = (r) => new URLSearchParams({ dari: r.dari, sampai: r.sampai, cari: r.cari, kelas: r.kelas ?? '' }).toString();

// Akhiran nama file, mis. "-budi-santoso" kalau sedang mencari satu orang
export const akhiran = (r) => (r.cari ? `-${r.cari.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30)}` : '');

// Cari di nama, NIS, atau NISN. Karakter % _ \ dianggap huruf biasa.
export const aman = (s) => s.replace(/[\\%_]/g, '\\$&');
const saring = (p, k) =>
  `($${p}::text='' OR u.nama ILIKE '%'||$${p}||'%' OR u.username ILIKE '%'||$${p}||'%' OR u.nisn ILIKE '%'||$${p}||'%')
   AND ($${k}::int IS NULL OR u.kelas_id=$${k})`;

export const rekap = (r) =>
  q(
    `SELECT u.id, u.nama, u.username, k.nama AS kelas,
       (SELECT count(*) FROM absensi a WHERE a.user_id=u.id AND a.tanggal BETWEEN $1 AND $2)::int AS hadir,
       (SELECT count(*) FROM absensi a WHERE a.user_id=u.id AND a.tanggal BETWEEN $1 AND $2 AND a.pulang_at IS NULL AND a.tanggal < $3)::int AS tanpa_pulang,
       (SELECT count(*) FROM laporan l WHERE l.user_id=u.id AND l.tanggal BETWEEN $1 AND $2)::int AS laporan
     FROM users u LEFT JOIN kelas k ON k.id=u.kelas_id
     WHERE u.role='siswa' AND ${saring(4, 5)} ORDER BY k.nama, u.nama`,
    [r.dari, r.sampai, hariIni(), aman(r.cari), r.kelas]
  );

export const detail = (r) =>
  q(
    `SELECT a.id, a.tanggal, u.username, u.nama, k.nama AS kelas, t.nama AS tempat,
            a.masuk_at, a.pulang_at, a.terlambat_menit, l.id AS laporan_id, l.kegiatan
     FROM absensi a
     JOIN users u ON u.id=a.user_id
     LEFT JOIN kelas k ON k.id=u.kelas_id
     JOIN tempat_pkl t ON t.id=a.tempat_id
     LEFT JOIN laporan l ON l.user_id=a.user_id AND l.tanggal=a.tanggal
     WHERE a.tanggal BETWEEN $1 AND $2 AND ${saring(3, 4)}
     ORDER BY k.nama, u.nama, a.tanggal`,
    [r.dari, r.sampai, aman(r.cari), r.kelas]
  );

export const BATAS_LAPORAN = 200;

export const daftarLaporan = (r) =>
  q(
    `SELECT l.id, l.tanggal, l.kegiatan, l.status, u.nama, u.username, k.nama AS kelas, t.nama AS tempat
     FROM laporan l
     JOIN users u ON u.id=l.user_id
     LEFT JOIN kelas k ON k.id=u.kelas_id
     LEFT JOIN absensi a ON a.user_id=l.user_id AND a.tanggal=l.tanggal
     LEFT JOIN tempat_pkl t ON t.id=COALESCE(a.tempat_id,u.tempat_id)
     WHERE l.tanggal BETWEEN $1 AND $2 AND ${saring(3, 4)}
     ORDER BY l.tanggal DESC, k.nama, u.nama LIMIT ${BATAS_LAPORAN}`,
    [r.dari, r.sampai, aman(r.cari), r.kelas]
  );