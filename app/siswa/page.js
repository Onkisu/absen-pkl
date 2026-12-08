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
      <div className="kartu relative overflow-hidden !border-0 bg-[length:300%_300%] bg-linear-125 from-indigo-600 via-violet-600 to-cyan-600 text-white motion-safe:animate-alir">
        <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-white/10" />
        <JamLive zona={TZ} />
        <p className="relative mt-3 text-[13px] text-white/90">{tempat ? `${tempat.nama} · radius ${tempat.radius_m} m` : 'Tempat PKL belum diatur admin.'}</p>
        {tempat && <p className="relative text-xs text-white/75">Jam kerja {tempat.jam_masuk.slice(0, 5)} - {tempat.jam_pulang.slice(0, 5)}</p>}
        {hari?.terlambat_menit > 0 && <p className="relative mt-1 inline-block rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">Terlambat {hari.terlambat_menit} menit</p>}
        <div className="relative my-4 grid grid-cols-2 gap-2.5 [&>div]:rounded-xl [&>div]:border [&>div]:border-white/20 [&>div]:bg-white/15 [&>div]:p-3 [&>div]:text-xs [&_b]:block [&_b]:text-xl [&_b]:tabular-nums">
          <div>Masuk<b>{jam(hari?.masuk_at)}</b></div>
          <div>Pulang<b>{jam(hari?.pulang_at)}</b></div>
        </div>
        {!hari && <TombolAbsen key="masuk" jenis="masuk" label="Check In" action={absen} />}
        {hari && !hari.pulang_at && <TombolAbsen key="pulang" jenis="pulang" label="Check Out" action={absen} />}
        {hari?.pulang_at && <p className="ok relative !mb-0 !bg-white/20 !text-white">Absen hari ini sudah lengkap.</p>}
      </div>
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
