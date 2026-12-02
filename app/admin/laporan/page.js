import Filter from '@/components/Filter';
import { wajib } from '@/lib/auth';
import { bacaFilter, daftarKelas, monitoring } from '@/lib/query';

export default async function Laporan({ searchParams }) {
  await wajib('admin');
  const f = bacaFilter(await searchParams);
  const rows = (await monitoring(f)).filter((r) => r.laporan_id);
  return (
    <>
      <Filter tanggal={f.tanggal} pilih={f.kelas} kelas={await daftarKelas()} />
      {!rows.length && <p>Belum ada laporan.</p>}
      <div className="galeri">
      {rows.map((r) => (
        <div className="kartu" key={r.id}>
          <b>{r.nama}</b> · {r.kelas} · {r.tempat}
          <p style={{ whiteSpace: 'pre-wrap' }}>{r.kegiatan}</p>
          <a href={`/foto/${r.laporan_id}`} target="_blank"><img className="foto" src={`/foto/${r.laporan_id}`} alt={`Bukti ${r.nama}`} /></a>
        </div>
      ))}
      </div>
    </>
  );
}
