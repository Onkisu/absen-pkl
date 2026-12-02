import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { simpanSiswa } from '../actions';

function Form({ s, kelas, tempat }) {
  return (
    <form action={simpanSiswa} className="grid">
      {s && <input type="hidden" name="id" value={s.id} />}
      <label>Username / NIS<input name="username" defaultValue={s?.username} required /></label>
      <label>Nama lengkap<input name="nama" defaultValue={s?.nama} required /></label>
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
    `SELECT u.id,u.username,u.nama,u.kelas_id,u.tempat_id,u.aktif,k.nama AS kelas
     FROM users u LEFT JOIN kelas k ON k.id=u.kelas_id WHERE role='siswa' ORDER BY k.nama,u.nama`
  );
  return (
    <>
      <Notif sp={await searchParams} />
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
