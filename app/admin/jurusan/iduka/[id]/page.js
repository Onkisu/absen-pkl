import Link from 'next/link';
import { notFound } from 'next/navigation';
import StatusLaporan from '@/components/StatusLaporan';
import { wajib } from '@/lib/auth';
import { dataIduka, idAngka, siswaIduka } from '@/lib/pantau';
import { hariIni, jam } from '@/lib/waktu';

export default async function Iduka({ params, searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const id = idAngka((await params).id);
  const jurusan = idAngka((await searchParams).jurusan);
  const t = id && (await dataIduka(id));
  if (!t) notFound();
  const tanggal = hariIni();
  const rows = await siswaIduka({ id, tanggal, jurusan });
  const hadir = rows.filter((r) => r.masuk_at).length;
  return (
    <>
      <Link href={`/admin/jurusan${jurusan ? `?jurusan=${jurusan}` : ''}`} className="kecil mb-3 inline-block no-underline">← Kembali ke daftar IDUKA</Link>
      <div className="kartu">
        <h2 className="!mb-1">{t.nama}</h2>
        <p className="kecil">{t.alamat || 'Alamat belum diisi'}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="lencana ubah">Radius {t.radius_m} m</span>
          <span className="lencana ubah">Jam {t.jam_masuk.slice(0, 5)} - {t.jam_pulang.slice(0, 5)}</span>
          <a className="lencana sudah no-underline" href={`https://www.google.com/maps?q=${t.latitude},${t.longitude}`} target="_blank" rel="noreferrer">Lihat di peta</a>
        </div>
      </div>
      <div className="kartu">
        <p className="kecil">{rows.length} siswa · {hadir} sudah check in hari ini ({tanggal}). Klik nama untuk melihat absen dan laporannya.</p>
        {!rows.length && <p className="py-6 text-center text-muted">Belum ada siswa di IDUKA ini.</p>}
        <table>
          <thead><tr><th>Nama</th><th>Kelas</th><th>Masuk</th><th>Pulang</th><th>Laporan</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Nama"><span><Link href={`/admin/jurusan/siswa/${r.id}`}><b>{r.nama}</b></Link> {r.terlambat_menit > 0 && <span className="lencana belum">Telat {r.terlambat_menit} mnt</span>}</span></td>
                <td data-label="Kelas">{r.kelas}</td>
                <td data-label="Masuk">{jam(r.masuk_at)}</td>
                <td data-label="Pulang">{jam(r.pulang_at)}</td>
                <td data-label="Laporan">{r.laporan_id ? <StatusLaporan status={r.laporan_status} /> : <span className="lencana belum">Belum dikirim</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}