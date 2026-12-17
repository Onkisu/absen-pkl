import TombolCetak from '@/components/TombolCetak';
import { wajib } from '@/lib/auth';
import { detail, rentang } from '@/lib/rekap';
import { jam } from '@/lib/waktu';

export default async function Cetak({ searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const r = rentang(await searchParams);
  const rows = (await detail(r)).filter((s) => s.laporan_id);
  return (
    <>
      <h2>Laporan PKL {r.dari} s/d {r.sampai}{r.cari && ` · "${r.cari}"`}</h2>
      <p><TombolCetak /></p>
      {!rows.length && <p>Belum ada laporan.</p>}
      {rows.map((s) => (
        <div className="kartu cetak" key={s.id}>
          <b>{s.nama}</b> · {s.kelas} · {s.tanggal}
          <div className="kecil">{s.tempat} · Masuk {jam(s.masuk_at)} · Pulang {jam(s.pulang_at)}</div>
          <p style={{ whiteSpace: 'pre-wrap' }}>{s.kegiatan}</p>
          <img src={`/foto/${s.laporan_id}`} alt="Bukti kegiatan" style={{ maxWidth: '100%', maxHeight: 320 }} />
        </div>
      ))}
    </>
  );
}