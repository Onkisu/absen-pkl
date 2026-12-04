import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { simpanSiswa } from '../actions';
import { imporSiswa } from './impor-actions';

function Form({ s, kelas, tempat }) {
  return (
    <form action={simpanSiswa} className="grid">
      {s && <input type="hidden" name="id" value={s.id} />}
      <label>Username / NIS<input name="username" defaultValue={s?.username} required /></label>
      <label>Nama lengkap<input name="nama" defaultValue={s?.nama} required /></label>
            <label>NISN<input name="nisn" defaultValue={s?.nisn ?? ''} /></label>
      <label>L/P
        <select name="jk" defaultValue={s?.jk ?? ''}><option value="">-</option><option>L</option><option>P</option></select>
      </label>
      <label>Tempat dan tgl lahir<input name="ttl" defaultValue={s?.ttl ?? ''} /></label>
      <label>No HP<input name="no_hp" type="tel" defaultValue={s?.no_hp ?? ''} /></label>
      <label>{s ? 'Password baru (opsional)' : 'Password'}<input name="password" type="password" minLength={6} required={!s} autoComplete="new-password" /></label>
      <label>Kelas
        <select name="kelas_id" defaultValue={s?.kelas_id ?? ''} required>
          <option value="">Pilih…</option>
          {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </label>
      <label>Tempat PKL
        <select name="tempat_id" defaultValue={s?.tempat_id ?? ''} required>
          <option value="">Pilih…</option>
          {tempat.map((t) => <option key={t.id} value={t.id}>{t.nama}{t.aktif ? '' : ' (nonaktif)'}</option>)}
        </select>
      </label>
      {s && <label>Aktif<input type="checkbox" name="aktif" defaultChecked={s.aktif} /></label>}
      <button>Simpan</button>
    </form>
  );
}

export default async function Siswa({ searchParams }) {
  await wajib('admin');
  const kelas = await q('SELECT * FROM kelas ORDER BY nama');
  const tempat = await q('SELECT * FROM tempat_pkl ORDER BY nama');
  const siswa = await q(
    `SELECT u.id,u.username,u.nama,u.kelas_id,u.tempat_id,u.aktif,u.nisn,u.jk,u.ttl,u.no_hp,k.nama AS kelas
     FROM users u LEFT JOIN kelas k ON k.id=u.kelas_id WHERE role='siswa' ORDER BY k.nama,u.nama`
  );
  return (
    <>
      <Notif sp={await searchParams} />
            <div className="kartu">
        <h2>Impor dari Excel / CSV</h2>
        <p className="kecil">Siswa baru: username = NIS, password awal = NISN. NIS yang sudah ada akan diperbarui.</p>
        <form action={imporSiswa} className="grid">
          <label>File (.xlsx / .csv)<input type="file" name="file" accept=".xlsx,.csv" required /></label>
          <button>Impor</button>
          <a className="tombol" href="/admin/siswa/template">Download Template</a>
        </form>
      </div>
      <div className="kartu"><h2>Tambah Siswa</h2><Form kelas={kelas} tempat={tempat} /></div>
      {siswa.map((s) => (
        <details className="kartu" key={s.id}>
          <summary><b>{s.nama}</b> · {s.kelas} · {s.username} {s.aktif ? '' : '(nonaktif)'}</summary>
          <br /><Form s={s} kelas={kelas} tempat={tempat} />
        </details>
      ))}
    </>
  );
}
