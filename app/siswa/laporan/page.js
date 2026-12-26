import StatusLaporan from '@/components/StatusLaporan';
import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { hariIni } from '@/lib/waktu';
import { kirimLaporan } from '../actions';

export default async function Laporan({ searchParams }) {
  const u = await wajib('siswa');
  const daftar = await q('SELECT * FROM laporan WHERE user_id=$1 ORDER BY tanggal DESC LIMIT 30', [u.id]);
  const sudah = daftar.some((l) => l.tanggal === hariIni());
  return (
    <>
      <Notif sp={await searchParams} />
      <div className="kartu">
        <h2>Laporan Harian</h2>
        {sudah ? (
          <p className="ok">Laporan hari ini sudah dikirim.</p>
        ) : (
          <form action={kirimLaporan} className="isian" style={{ gridTemplateColumns: '1fr' }}>
            <label>Kegiatan hari ini<textarea name="kegiatan" rows={5} minLength={10} required /></label>
            <label>Foto bukti kegiatan (wajib, maks 5 MB)
              <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" required />
            </label>
            <button>Kirim Laporan</button>
          </form>
        )}
      </div>
      {daftar.map((l) => (
        <div className="kartu" key={l.id}>
          <b>{l.tanggal}</b> <StatusLaporan status={l.status} />
          <p style={{ whiteSpace: 'pre-wrap' }}>{l.kegiatan}</p>
          <img className="foto" src={`/foto/${l.id}`} alt="Bukti kegiatan" />
        </div>
      ))}
    </>
  );
}
