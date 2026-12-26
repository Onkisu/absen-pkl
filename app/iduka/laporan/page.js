import Link from 'next/link';
import StatusLaporan from '@/components/StatusLaporan';
import TombolSetuju from '@/components/TombolSetuju';
import { wajib } from '@/lib/auth';
import { laporanIduka } from '@/lib/pantau';
import { hariIni, tanggalValid } from '@/lib/waktu';

const STATUS = [['belum', 'Menunggu'], ['disetujui', 'Disetujui'], ['semua', 'Semua']];

export default async function Laporan({ searchParams }) {
  const u = await wajib('iduka');
  const sp = await searchParams;
  const now = hariIni();
  const dari = tanggalValid(sp.dari) ? sp.dari : new Date(Date.parse(`${now}T00:00:00Z`) - 60 * 864e5).toISOString().slice(0, 10);
  const sampai = tanggalValid(sp.sampai) ? sp.sampai : now;
  const status = ['belum', 'disetujui', 'semua'].includes(sp.status) ? sp.status : 'belum';
  const rows = await laporanIduka({ tempat: u.tempat_id, dari, sampai, status: status === 'semua' ? null : status });
  const href = (st) => `/iduka/laporan?${new URLSearchParams({ dari, sampai, status: st })}`;
  const chip = (aktif) =>
    `rounded-full px-3.5 py-1.5 text-[13px] font-medium no-underline transition ${aktif ? 'bg-linear-to-br from-brand to-brand2 text-white shadow shadow-brand/30' : 'border border-line bg-card text-muted hover:text-fg'}`;
  return (
    <>
      <h2>Laporan Harian Siswa</h2>
      <div className="mb-3 flex flex-wrap gap-2">
        {STATUS.map(([k, label]) => <Link key={k} href={href(k)} className={chip(status === k)}>{label}</Link>)}
      </div>
      <form className="kartu isian">
        <input type="hidden" name="status" value={status} />
        <label>Dari<input type="date" name="dari" defaultValue={dari} /></label>
        <label>Sampai<input type="date" name="sampai" defaultValue={sampai} /></label>
        <button>Tampilkan</button>
      </form>
      <p className="kecil mb-2">{rows.length} laporan</p>
      {!rows.length && <p className="py-8 text-center text-muted">Tidak ada laporan.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4">
        {rows.map((l) => (
          <div className="kartu !mb-0" key={l.id}>
            <div className="flex items-start justify-between gap-2">
              <div><Link href={`/iduka/siswa/${l.siswa_id}`}><b>{l.nama}</b></Link><p className="kecil">{l.kelas} · {l.tanggal}</p></div>
              <StatusLaporan status={l.status} />
            </div>
            <p className="my-2 whitespace-pre-wrap text-sm">{l.kegiatan}</p>
            <a href={`/foto/${l.id}`} target="_blank"><img className="foto" src={`/foto/${l.id}`} alt={`Bukti ${l.nama}`} loading="lazy" /></a>
            <TombolSetuju id={l.id} status={l.status} />
          </div>
        ))}
      </div>
    </>
  );
}