import Filter from '@/components/Filter';
import Halaman from '@/components/Halaman';
import { wajib } from '@/lib/auth';
import { PER_HALAMAN, bacaFilter, daftarKelas, jumlahTersaring, monitoring, ringkasan } from '@/lib/query';
import { jam } from '@/lib/waktu';

export default async function Dashboard({ searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const f = bacaFilter(await searchParams);
  const ringk = await ringkasan(f);
  const jumlah = await jumlahTersaring(f);
  const totalHalaman = Math.max(1, Math.ceil(jumlah / PER_HALAMAN));
  const halaman = Math.min(f.halaman, totalHalaman);
  const rows = await monitoring({ ...f, halaman });
  return (
    <>
      <Filter tanggal={f.tanggal} pilih={f.kelas} status={f.status} kelas={await daftarKelas()} />
      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {[['Total siswa', ringk.total, 'text-fg'], ['Check in', ringk.masuk, 'text-okfg'], ['Belum absen', ringk.belum, 'text-badfg'], ['Check out', ringk.pulang, 'text-brand'], ['Laporan', ringk.laporan, 'text-warnfg']].map(([label, nilai, warna]) => (
          <div key={label} className="rounded-xl border border-line bg-card px-3.5 py-3 shadow-sm transition max-sm:last:odd:col-span-2 hover:-translate-y-0.5 hover:shadow-md">
            <p className="kecil">{label}</p>
            <p className={`text-2xl font-semibold tabular-nums ${warna}`}>{nilai}</p>
          </div>
        ))}
      </div>
      <div className="kartu">
        <p className="kecil">Menampilkan {rows.length} dari {jumlah} siswa</p>
        {!rows.length && <p className="py-6 text-center text-muted">Tidak ada siswa yang cocok.</p>}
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
      <Halaman halaman={halaman} total={totalHalaman} params={{ tanggal: f.tanggal, kelas: f.kelas, status: f.status }} />
    </>
  );
}