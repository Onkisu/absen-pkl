import FilterRentang from '@/components/FilterRentang';
import { wajib } from '@/lib/auth';
import { daftarKelas } from '@/lib/query';
import { qs, rekap, rentang } from '@/lib/rekap';

export default async function Rekap({ searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const r = rentang(await searchParams);
  const rows = await rekap(r);
  const q = qs(r);
  return (
    <>
      <FilterRentang r={r} kelas={await daftarKelas()}>
        <a className="tombol" href={`/admin/rekap/csv?${q}`}>Download CSV</a>
        <a className="tombol" href={`/admin/rekap/detail?${q}`}>Download Detail</a>
        <a className="tombol" href={`/admin/rekap/cetak?${q}`}>Laporan + Foto (PDF)</a>
      </FilterRentang>
      <div className="kartu">
        <p className="kecil">{rows.length} siswa. Klik nama untuk melihat laporannya.</p>
        <table>
          <thead><tr><th>Nama</th><th>Kelas</th><th>Hadir</th><th>Lupa check out</th><th>Laporan</th></tr></thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td data-label="Nama"><a href={`/admin/laporan?${new URLSearchParams({ dari: r.dari, sampai: r.sampai, cari: s.username })}`}><b>{s.nama}</b></a></td>
                <td data-label="Kelas">{s.kelas}</td><td data-label="Hadir">{s.hadir}</td><td data-label="Lupa check out">{s.tanpa_pulang}</td><td data-label="Laporan">{s.laporan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}