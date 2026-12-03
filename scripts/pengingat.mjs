import pg from 'pg';
import webpush from 'web-push';
import { keMenit, menitSekarang } from '../lib/jam.mjs';

const TZ = process.env.APP_TIMEZONE || 'Asia/Jakarta';
const LIBUR = ['Sun']; // tambah 'Sat' kalau Sabtu libur
webpush.setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function cek() {
  const now = new Date();
  if (LIBUR.includes(new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(now))) return;
  const tanggal = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(now);
  const menit = menitSekarang(TZ, now);
  const { rows } = await db.query(
    `SELECT u.id, t.jam_masuk, t.jam_pulang, t.toleransi_menit,
            a.id AS absen, a.pulang_at, l.id AS laporan
     FROM users u
     LEFT JOIN absensi a ON a.user_id=u.id AND a.tanggal=$1
     JOIN tempat_pkl t ON t.id=COALESCE(a.tempat_id,u.tempat_id) AND t.aktif
     LEFT JOIN laporan l ON l.user_id=u.id AND l.tanggal=$1
     WHERE u.role='siswa' AND u.aktif AND EXISTS (SELECT 1 FROM push_sub p WHERE p.user_id=u.id)`,
    [tanggal]
  );
  for (const s of rows) {
    const masuk = keMenit(s.jam_masuk), pulang = keMenit(s.jam_pulang);
    const antara = (a, b) => menit >= a && menit <= b;
    if (!s.absen && antara(masuk - 15, masuk + s.toleransi_menit + 30))
      await kirim(s.id, tanggal, 'masuk', 'Jangan lupa Check In', `Jam masuk ${s.jam_masuk.slice(0, 5)}.`, '/siswa');
    if (s.absen && !s.laporan && antara(pulang - 30, pulang + 60))
      await kirim(s.id, tanggal, 'laporan', 'Laporan harian belum dikirim', 'Siapkan foto bukti kegiatan.', '/siswa/laporan');
    if (s.absen && !s.pulang_at && antara(pulang, pulang + 60))
      await kirim(s.id, tanggal, 'pulang', 'Waktunya Check Out', 'Jangan lupa absen pulang.', '/siswa');
  }
}

// Tiap jenis pengingat hanya dikirim sekali per siswa per hari
async function kirim(uid, tanggal, jenis, judul, isi, url) {
  const baru = await db.query('INSERT INTO pengingat_terkirim VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [uid, tanggal, jenis]);
  if (!baru.rowCount) return;
  const { rows } = await db.query('SELECT endpoint, sub FROM push_sub WHERE user_id=$1', [uid]);
  for (const r of rows) {
    try {
      await webpush.sendNotification(r.sub, JSON.stringify({ judul, isi, url }), { TTL: 3600, timeout: 10000 });
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await db.query('DELETE FROM push_sub WHERE endpoint=$1', [r.endpoint]);
      else console.error(jenis, uid, e.statusCode || e.message);
    }
  }
}

async function putar() {
  await cek().catch((e) => console.error(e));
  setTimeout(putar, 60_000);
}
console.log('Pengingat jalan.');
putar();