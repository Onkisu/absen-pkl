import FormTempat from '@/components/FormTempat';
import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import TombolHapus from '@/components/TombolHapus';
import { hapusTempat, simpanTempat } from '../actions';

export default async function Tempat({ searchParams }) {
  await wajib('admin');
    const daftar = await q(
    `SELECT t.*,
       (SELECT count(*) FROM users u WHERE u.role='siswa' AND u.tempat_id=t.id)::int AS siswa,
       (SELECT count(*) FROM absensi a WHERE a.tempat_id=t.id)::int AS absen
     FROM tempat_pkl t ORDER BY t.nama`
  );
  return (
    <>
      <Notif sp={await searchParams} />
      <div className="kartu"><h2>Tambah Tempat PKL</h2><FormTempat action={simpanTempat} /></div>
      {daftar.map((t) => (
        <details className="kartu" key={t.id}>
          <summary><b>{t.nama}</b> · radius {t.radius_m} m {t.aktif ? '' : '(nonaktif)'}</summary>
          <p><a href={`https://www.google.com/maps?q=${t.latitude},${t.longitude}`} target="_blank" rel="noreferrer">Lihat di peta</a></p>
          <FormTempat t={t} action={simpanTempat} />
          {t.siswa || t.absen ? (
            <p className="kecil mt-3 border-t border-line pt-3">
              Belum bisa dihapus: {t.siswa ? `${t.siswa} siswa masih terdaftar di sini` : `sudah ada ${t.absen} riwayat absen`}. {t.siswa ? 'Pindahkan siswanya dulu, ' : ''}atau hilangkan centang Aktif untuk menyembunyikannya.
            </p>
          ) : (
            <TombolHapus id={t.id} nama={t.nama} action={hapusTempat} label="Hapus tempat ini"
              pesan={`Hapus ${t.nama}? Akun pembimbing IDUKA-nya ikut terhapus. Tidak bisa dibatalkan.`} />
          )}
        </details>
      ))}
    </>
  );
}
