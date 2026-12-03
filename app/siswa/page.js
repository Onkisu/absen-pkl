import Notif from '@/components/Notif';
import JamLive from '@/components/JamLive';
import TombolAbsen from '@/components/TombolAbsen';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { TZ, hariIni, jam } from '@/lib/waktu';
import { absen } from './actions';
import TombolNotif from '@/components/TombolNotif';

export default async function Siswa({ searchParams }) {
  const u = await wajib('siswa');
  const [hari] = await q('SELECT * FROM absensi WHERE user_id=$1 AND tanggal=$2', [u.id, hariIni()]);
  const [tempat] = await q('SELECT * FROM tempat_pkl WHERE id=$1', [hari?.tempat_id ?? u.tempat_id]);
  const riwayat = await q('SELECT * FROM absensi WHERE user_id=$1 ORDER BY tanggal DESC LIMIT 30', [u.id]);
  return (
    <>
      <Notif sp={await searchParams} />
      <div className="kartu hero">
        <JamLive zona={TZ} />
        <div>{tempat ? `${tempat.nama} (radius ${tempat.radius_m} m)` : 'Tempat PKL belum diatur admin.'}</div>
                {tempat && <div>Jam kerja {tempat.jam_masuk.slice(0, 5)} - {tempat.jam_pulang.slice(0, 5)}</div>}
        {hari?.terlambat_menit > 0 && <div><b>Terlambat {hari.terlambat_menit} menit</b></div>}
        <div className="jamgrid">
          <div>Masuk<b>{jam(hari?.masuk_at)}</b></div>
          <div>Pulang<b>{jam(hari?.pulang_at)}</b></div>
        </div>
        {!hari && <TombolAbsen key="masuk" jenis="masuk" label="Check In" action={absen} />}
        {hari && !hari.pulang_at && <TombolAbsen key="pulang" jenis="pulang" label="Check Out" action={absen} />}
        {hari?.pulang_at && <p className="ok">Absen hari ini sudah lengkap.</p>}
      </div>
      <TombolNotif kunci={process.env.VAPID_PUBLIC} />
      <div className="kartu">
        <h3>Riwayat</h3>
        <table>
          <thead><tr><th>Tanggal</th><th>Masuk</th><th>Pulang</th></tr></thead>
          <tbody>
            {riwayat.map((r) => (
              <tr key={r.id}><td data-label="Tanggal">{r.tanggal}</td><td data-label="Masuk">{jam(r.masuk_at)}</td><td data-label="Pulang">{jam(r.pulang_at)}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
