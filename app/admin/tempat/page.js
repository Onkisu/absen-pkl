import FormTempat from '@/components/FormTempat';
import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { simpanTempat } from '../actions';

export default async function Tempat({ searchParams }) {
  await wajib('admin');
  const daftar = await q('SELECT * FROM tempat_pkl ORDER BY nama');
  return (
    <>
      <Notif sp={await searchParams} />
      <div className="kartu"><h2>Tambah Tempat PKL</h2><FormTempat action={simpanTempat} /></div>
      {daftar.map((t) => (
        <details className="kartu" key={t.id}>
          <summary><b>{t.nama}</b> · radius {t.radius_m} m {t.aktif ? '' : '(nonaktif)'}</summary>
          <p><a href={`https://www.google.com/maps?q=${t.latitude},${t.longitude}`} target="_blank" rel="noreferrer">Lihat di peta</a></p>
          <FormTempat t={t} action={simpanTempat} />
        </details>
      ))}
    </>
  );
}
