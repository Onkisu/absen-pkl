import Filter from '@/components/Filter';
import { wajib } from '@/lib/auth';
import { bacaFilter, daftarKelas, monitoring } from '@/lib/query';
import { jam } from '@/lib/waktu';

export default async function Dashboard({ searchParams }) {
  await wajib('admin');
  const f = bacaFilter(await searchParams);
  const rows = await monitoring(f);
  const n = (fn) => rows.filter(fn).length;
  return (
    <>
      <Filter tanggal={f.tanggal} pilih={f.kelas} kelas={await daftarKelas()} />
      <div className="statistik">
        {[['Total siswa', rows.length], ['Check in', n((r) => r.masuk_at)], ['Belum absen', n((r) => !r.masuk_at)], ['Check out', n((r) => r.pulang_at)], ['Laporan', n((r) => r.laporan_id)]].map(([label, nilai]) => (
          <div key={label}>{label}<b>{nilai}</b></div>
        ))}
      </div>
      <div className="kartu">
        <table>
          <thead><tr><th>Nama</th><th>Kelas</th><th>Tempat</th><th>Masuk</th><th>Pulang</th><th>Laporan</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
               <td data-label="Nama">
  <span><b>{r.nama}</b> {r.terlambat_menit > 0 && <span className="lencana belum">Telat {r.terlambat_menit} mnt</span>}</span>
</td><td data-label="Kelas">{r.kelas}</td><td data-label="Tempat">{r.tempat}</td>
                <td data-label="Masuk"><span>{jam(r.masuk_at)}{r.masuk_at && <span className="kecil"> · {r.masuk_jarak_m} m</span>}{r.ada_masuk_foto && <a href={`/selfie/${r.absen_id}/masuk`} target="_blank"><img className="selfie" src={`/selfie/${r.absen_id}/masuk`} alt="Selfie masuk" /></a>}</span></td>
                <td data-label="Pulang"><span>{jam(r.pulang_at)}{r.pulang_at && <span className="kecil"> · {r.pulang_jarak_m} m</span>}{r.ada_pulang_foto && <a href={`/selfie/${r.absen_id}/pulang`} target="_blank"><img className="selfie" src={`/selfie/${r.absen_id}/pulang`} alt="Selfie pulang" /></a>}</span></td>
                <td data-label="Laporan"><span className={`lencana ${r.laporan_id ? 'sudah' : 'belum'}`}>{r.laporan_id ? 'Sudah' : 'Belum'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
