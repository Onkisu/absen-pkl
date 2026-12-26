import Link from 'next/link';
import StatusLaporan from '@/components/StatusLaporan';
import { wajib } from '@/lib/auth';
import { dataIduka, siswaIduka } from '@/lib/pantau';
import { hariIni, jam } from '@/lib/waktu';

export default async function Beranda() {
  const u = await wajib('iduka');
  const tanggal = hariIni();
  const [t, rows] = await Promise.all([dataIduka(u.tempat_id), siswaIduka({ id: u.tempat_id, tanggal, jurusan: null })]);
  const hadir = rows.filter((r) => r.masuk_at).length;
  return (
    <>
      <div className="kartu">
        <h2 className="!mb-1">{t.nama}</h2>
        <p className="kecil">{t.alamat || 'Alamat belum diisi'}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="lencana ubah">Jam {t.jam_masuk.slice(0, 5)} - {t.jam_pulang.slice(0, 5)}</span>
          <span className="lencana sudah">Hadir {hadir}/{rows.length}</span>
        </div>
      </div>
      <div className="kartu">
        <p className="kecil">Siswa PKL di sini, {tanggal}. Klik nama untuk melihat absen dan laporan.</p>
        {!rows.length && <p className="py-6 text-center text-muted">Belum ada siswa di IDUKA ini.</p>}
        <table>
          <thead><tr><th>Nama</th><th>Kelas</th><th>Masuk</th><th>Pulang</th><th>Laporan</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="Nama"><span><Link href={`/iduka/siswa/${r.id}`}><b>{r.nama}</b></Link> {r.terlambat_menit > 0 && <span className="lencana belum">Telat {r.terlambat_menit} mnt</span>}</span></td>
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