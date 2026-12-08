'use client';
import { useState, useTransition } from 'react';
import { pratinjauImpor, simpanImpor } from '@/app/admin/siswa/impor-actions';

const Baru = ({ ya }) => (ya ? <span className="lencana ubah">baru</span> : null);

export default function FormImpor() {
  const [file, setFile] = useState(null);
  const [hasil, setHasil] = useState(null);
  const [kunciInput, setKunciInput] = useState(0);
  const [pending, start] = useTransition();

  function kirim(action) {
    const f = new FormData();
    f.set('file', file);
    start(async () => {
      try {
        const r = await action(f);
        setHasil(r);
        if (r.ok) { setFile(null); setKunciInput((k) => k + 1); }
      } catch {
        setHasil({ error: 'Gagal memproses file. Pilih ulang file lalu coba lagi.' });
      }
    });
  }

  const baris = hasil?.baris;
  const jumlahUpdate = baris?.filter((b) => b.namaLama !== null).length ?? 0;
  const bisaSimpan = baris?.length > 0 && hasil.salah.length === 0;

  return (
    <div className="kartu">
      <h2>Impor dari Excel / CSV</h2>
      <p className="kecil">Siswa baru: username = NIS, password awal = NISN. Data baru tersimpan setelah kamu klik Simpan.</p>
      <div className="isian">
        <label>File (.xlsx / .csv)
          <input key={kunciInput} type="file" accept=".xlsx,.csv" disabled={pending}
            onChange={(e) => { setFile(e.target.files[0] ?? null); setHasil(null); }} />
        </label>
        <button type="button" disabled={!file || pending} onClick={() => kirim(pratinjauImpor)}>{pending ? 'Memproses…' : 'Pratinjau'}</button>
        <a className="tombol" href="/admin/siswa/template">Download Template</a>
      </div>

      {hasil?.ok && <p className="ok">{hasil.ok}</p>}
      {hasil?.error && <p className="error">{hasil.error}</p>}

      {baris && (
        <>
          <p><b>{baris.length - jumlahUpdate}</b> siswa baru · <b>{jumlahUpdate}</b> diperbarui · <b>{hasil.salah.length}</b> error</p>
          {hasil.salah.length > 0 && (
            <div className="error">
              Perbaiki di file, lalu pilih ulang:
              <ul>{hasil.salah.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          )}
          {baris.length > 0 && (
            <div className="gulir">
              <table>
                <thead><tr><th>Status</th><th>NIS / NISN</th><th>Nama</th><th>Jurusan / Kelas</th><th>TTL</th><th>IDUKA</th><th>No HP</th></tr></thead>
                <tbody>
                  {baris.map((b) => (
                    <tr key={b.no}>
                      <td data-label="Status"><span className={`lencana ${b.namaLama === null ? 'sudah' : 'ubah'}`}>{b.namaLama === null ? 'Baru' : 'Diperbarui'}</span></td>
                      <td data-label="NIS / NISN"><span>{b.nis}<br />{b.nisn}</span></td>
                      <td data-label="Nama"><span>{b.nama} ({b.jk}){b.namaLama !== null && b.namaLama !== b.nama && <div className="kecil">sebelumnya: {b.namaLama}</div>}</span></td>
                      <td data-label="Jurusan / Kelas"><span>{b.jurusan} <Baru ya={b.jurusanBaru} /><br />{b.kelas} <Baru ya={b.kelasBaru} /></span></td>
                      <td data-label="TTL">{b.ttl}</td>
                      <td data-label="IDUKA">
                        <span>{b.iduka} <Baru ya={b.idukaBaru} />
                          <div className="kecil">{b.idukaBaru && b.lat !== null ? `${b.alamat} · ${b.lat}, ${b.lng}` : 'pakai data yang sudah ada'}</div>
                        </span>
                      </td>
                      <td data-label="No HP">{b.hp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="isian">
            <button type="button" disabled={!bisaSimpan || pending} onClick={() => kirim(simpanImpor)}>Simpan {baris.length} siswa</button>
            <button type="button" disabled={pending} onClick={() => { setHasil(null); setFile(null); setKunciInput((k) => k + 1); }}>Batal</button>
          </div>
        </>
      )}
    </div>
  );
}