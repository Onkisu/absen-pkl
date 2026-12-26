import FilterRentang from '@/components/FilterRentang';
import StatusLaporan from '@/components/StatusLaporan';
import { wajib } from '@/lib/auth';
import { daftarKelas } from '@/lib/query';
import { BATAS_LAPORAN, daftarLaporan, qs, rentang } from '@/lib/rekap';

export default async function Laporan({ searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const r = rentang(await searchParams, true);
  const rows = await daftarLaporan(r);
  const q = qs(r);
  return (
    <>
      <FilterRentang r={r} kelas={await daftarKelas()}>
        <a className="tombol" href={`/admin/rekap/detail?${q}`}>Download Detail</a>
        <a className="tombol" href={`/admin/rekap/cetak?${q}`}>Laporan + Foto (PDF)</a>
      </FilterRentang>
      <p className="kecil">{rows.length} laporan{rows.length >= BATAS_LAPORAN ? ` (dibatasi ${BATAS_LAPORAN} terbaru, persempit tanggal atau cari nama)` : ''}</p>
      {!rows.length && <p>Tidak ada laporan.</p>}
      <div className="galeri">
        {rows.map((l) => (
          <div className="kartu" key={l.id}>
            <b>{l.nama}</b> · {l.kelas} · {l.tanggal} <StatusLaporan status={l.status} />
            <div className="kecil">{l.tempat}</div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{l.kegiatan}</p>
            <a href={`/foto/${l.id}`} target="_blank"><img className="foto" src={`/foto/${l.id}`} alt={`Bukti ${l.nama}`} loading="lazy" /></a>
          </div>
        ))}
      </div>
    </>
  );
}