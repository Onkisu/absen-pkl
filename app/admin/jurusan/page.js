import Link from 'next/link';
import { wajib } from '@/lib/auth';
import { daftarJurusan, idAngka, kartuIduka } from '@/lib/pantau';
import { hariIni } from '@/lib/waktu';

export default async function Jurusan({ searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const jurusan = idAngka((await searchParams).jurusan);
  const tanggal = hariIni();
  const [daftar, kartu] = await Promise.all([daftarJurusan(), kartuIduka({ jurusan, tanggal })]);
  const chip = (aktif) =>
    `rounded-full px-3.5 py-1.5 text-[13px] font-medium no-underline transition ${aktif ? 'bg-linear-to-br from-brand to-brand2 text-white shadow shadow-brand/30' : 'border border-line bg-card text-muted hover:text-fg'}`;
  return (
    <>
      <h2>Jurusan & IDUKA</h2>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/jurusan" className={chip(!jurusan)}>Semua</Link>
        {daftar.map((j) => (
          <Link key={j.id} href={`/admin/jurusan?jurusan=${j.id}`} className={chip(jurusan === j.id)}>{j.nama}</Link>
        ))}
      </div>
      <p className="kecil mb-3">{kartu.length} IDUKA · rekap hari ini ({tanggal})</p>
      {!kartu.length && <p className="py-8 text-center text-muted">Belum ada IDUKA untuk jurusan ini.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-4">
        {kartu.map((t) => {
          const persen = t.siswa ? Math.round((t.hadir / t.siswa) * 100) : 0;
          return (
            <Link key={t.id} href={`/admin/jurusan/iduka/${t.id}${jurusan ? `?jurusan=${jurusan}` : ''}`}
              className="kartu !mb-0 block text-fg no-underline transition hover:-translate-y-1 hover:border-brand/50 hover:shadow-lg">
              <div className="flex items-start gap-3">
                <span className="grid size-10 flex-none place-items-center rounded-xl bg-brand/10 text-brand">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2" /></svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{t.nama}</p>
                  <p className="kecil line-clamp-2">{t.alamat || 'Alamat belum diisi'}</p>
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div><p className="text-2xl font-semibold tabular-nums">{t.siswa}</p><p className="kecil">siswa PKL</p></div>
                <div className="flex gap-1.5">
                  <span className="lencana sudah">Hadir {t.hadir}</span>
                  <span className="lencana ubah">Laporan {t.laporan}</span>
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-linear-to-r from-brand to-brand2" style={{ width: `${persen}%` }} /></div>
              <p className="kecil mt-1">{persen}% sudah check in hari ini</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}