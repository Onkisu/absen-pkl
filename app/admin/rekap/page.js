import { wajib } from '@/lib/auth';
import { rentang, rekap } from '@/lib/rekap';

export default async function Rekap({ searchParams }) {
  await wajib('admin');
  const r = rentang(await searchParams);
  const rows = await rekap(r);
  return (
    <>
      <form className="kartu grid">
        <label>Dari<input type="date" name="dari" defaultValue={r.dari} /></label>
        <label>Sampai<input type="date" name="sampai" defaultValue={r.sampai} /></label>
        <button>Tampilkan</button>
        <a className="tombol" href={`/admin/rekap/csv?dari=${r.dari}&sampai=${r.sampai}`}>Download CSV</a>
                <a className="tombol" href={`/admin/rekap/detail?dari=${r.dari}&sampai=${r.sampai}`}>Download Detail</a>
        <a className="tombol" href={`/admin/rekap/cetak?dari=${r.dari}&sampai=${r.sampai}`}>Laporan + Foto (PDF)</a>
      </form>
      <div className="kartu">
        <table>
          <thead><tr><th>Nama</th><th>Kelas</th><th>Hadir</th><th>Lupa check out</th><th>Laporan</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}><td data-label="Nama"><b>{s.nama}</b></td><td data-label="Kelas">{s.kelas}</td><td data-label="Hadir">{s.hadir}</td><td data-label="Lupa check out">{s.tanpa_pulang}</td><td data-label="Laporan">{s.laporan}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
