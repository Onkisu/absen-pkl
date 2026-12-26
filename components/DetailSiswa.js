import Link from 'next/link';
import StatusLaporan from '@/components/StatusLaporan';
import TombolSetuju from '@/components/TombolSetuju';
import { BATAS_RIWAYAT, ringkasanSiswa, riwayatSiswa } from '@/lib/pantau';
import { rentang } from '@/lib/rekap';
import { hariIni, jam } from '@/lib/waktu';

const tgl = (s) => new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${s}T00:00:00Z`));

// s: data siswa, sp: searchParams, kembali: [href, label], setuju: tampilkan tombol setujui laporan
export default async function DetailSiswa({ s, sp, kembali, linkTempat, setuju = false }) {
  const id = s.id;
  const r = rentang(sp);
  const [ringk, riwayat] = await Promise.all([ringkasanSiswa({ id, ...r, hariIni: hariIni() }), riwayatSiswa({ id, ...r })]);
  const biodata = [['NIS', s.username], ['NISN', s.nisn], ['L/P', s.jk], ['Tempat, tgl lahir', s.ttl], ['No HP', s.no_hp]];
  return (
    <>
      <Link href={kembali[0]} className="kecil mb-3 inline-block no-underline">← {kembali[1]}</Link>
      <div className="kartu">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="!mb-1">{s.nama} {!s.aktif && <span className="lencana belum">nonaktif</span>}</h2>
            <p className="kecil">{[s.kelas, s.jurusan].filter(Boolean).join(' · ')}</p>
          </div>
          {s.tempat && (linkTempat ? <Link href={linkTempat} className="lencana ubah no-underline">{s.tempat}</Link> : <span className="lencana ubah">{s.tempat}</span>)}
        </div>
        <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          {biodata.map(([k, v]) => (
            <div key={k}><dt className="kecil">{k}</dt><dd className="m-0 text-sm font-medium">{v || '-'}</dd></div>
          ))}
        </dl>
      </div>

      <form className="kartu isian">
        <label>Dari<input type="date" name="dari" defaultValue={r.dari} /></label>
        <label>Sampai<input type="date" name="sampai" defaultValue={r.sampai} /></label>
        <button>Tampilkan</button>
      </form>

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[['Hadir', ringk.hadir, 'text-okfg'], ['Terlambat', ringk.telat, 'text-warnfg'], ['Lupa check out', ringk.tanpa_pulang, 'text-badfg'], ['Laporan', ringk.laporan, 'text-brand']].map(([label, nilai, warna]) => (
          <div key={label} className="rounded-xl border border-line bg-card px-3.5 py-3 shadow-sm">
            <p className="kecil">{label}</p>
            <p className={`text-2xl font-semibold tabular-nums ${warna}`}>{nilai}</p>
          </div>
        ))}
      </div>

      <p className="kecil mb-2">{riwayat.length} hari{riwayat.length >= BATAS_RIWAYAT ? ` (dibatasi ${BATAS_RIWAYAT} hari terbaru, persempit tanggal)` : ''}</p>
      {!riwayat.length && <p className="py-8 text-center text-muted">Belum ada absen pada rentang ini.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-4">
        {riwayat.map((h) => (
          <div key={h.absen_id} className="kartu !mb-0">
            <div className="flex items-center justify-between gap-2">
              <b>{tgl(h.tanggal)}</b>
              {h.terlambat_menit > 0 && <span className="lencana belum">Telat {h.terlambat_menit} mnt</span>}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {[['Masuk', 'masuk', h.masuk_at, h.masuk_jarak_m, h.ada_masuk], ['Pulang', 'pulang', h.pulang_at, h.pulang_jarak_m, h.ada_pulang]].map(([label, jenis, waktu, jarak, ada]) => (
                <div key={jenis} className="rounded-lg bg-soft p-2.5">
                  <p className="kecil">{label}</p>
                  <p className="text-base font-semibold tabular-nums">{jam(waktu)}</p>
                  {waktu && <p className="kecil">{jarak} m dari titik</p>}
                  {ada && <a href={`/selfie/${h.absen_id}/${jenis}`} target="_blank"><img className="mt-1.5 aspect-square w-full rounded-md object-cover" src={`/selfie/${h.absen_id}/${jenis}`} alt={`Selfie ${jenis}`} loading="lazy" /></a>}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-2"><p className="kecil">Laporan kegiatan</p>{h.laporan_id && <StatusLaporan status={h.status} />}</div>
            {h.laporan_id ? (
              <>
                <p className="whitespace-pre-wrap text-sm">{h.kegiatan}</p>
                <a href={`/foto/${h.laporan_id}`} target="_blank"><img className="foto mt-2" src={`/foto/${h.laporan_id}`} alt="Bukti kegiatan" loading="lazy" /></a>
                {setuju && <TombolSetuju id={h.laporan_id} status={h.status} />}
              </>
            ) : <p className="text-sm text-badfg">Belum ada laporan</p>}
          </div>
        ))}
      </div>
    </>
  );
}