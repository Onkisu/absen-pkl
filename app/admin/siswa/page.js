import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import TombolHapus from '@/components/TombolHapus';
import { hapusSiswa, simpanSiswa } from '../actions';
import { imporSiswa } from './impor-actions';
import FormImpor from '@/components/FormImpor';
import Halaman from '@/components/Halaman';
import { aman } from '@/lib/rekap';

function Form({ s, kelas, tempat }) {
  return (
    <form action={simpanSiswa} className="isian">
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
  const sp = await searchParams;
  const fKelas = /^\d{1,9}$/.test(sp.kelas || '') ? Number(sp.kelas) : null;
  const cari = String(sp.cari || '').trim().slice(0, 60);
  const PER = 20;
  const saring = `FROM users u LEFT JOIN kelas k ON k.id=u.kelas_id
     WHERE u.role='siswa' AND ($1::int IS NULL OR u.kelas_id=$1)
       AND ($2::text='' OR u.nama ILIKE '%'||$2||'%' OR u.username ILIKE '%'||$2||'%' OR u.nisn ILIKE '%'||$2||'%')`;
  const [{ n: jumlah }] = await q(`SELECT count(*)::int AS n ${saring}`, [fKelas, aman(cari)]);
  const totalHalaman = Math.max(1, Math.ceil(jumlah / PER));
  const halaman = Math.min(/^\d{1,6}$/.test(sp.halaman || '') ? Math.max(1, Number(sp.halaman)) : 1, totalHalaman);
  const siswa = await q(
    `SELECT u.id,u.username,u.nama,u.kelas_id,u.tempat_id,u.aktif,u.nisn,u.jk,u.ttl,u.no_hp,k.nama AS kelas
     ${saring} ORDER BY k.nama,u.nama LIMIT ${PER} OFFSET $3`,
    [fKelas, aman(cari), (halaman - 1) * PER]
  );
  return (
    <>
      <Notif sp={sp} />
      <FormImpor />
      <div className="kartu"><h2>Tambah Siswa</h2><Form kelas={kelas} tempat={tempat} /></div>
            <form className="kartu isian">
        <label>Cari nama / NIS / NISN<input type="search" name="cari" defaultValue={cari} /></label>
        <label>Kelas
          <select name="kelas" defaultValue={fKelas ?? ''}>
            <option value="">Semua kelas</option>
            {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
          </select>
        </label>
        <button>Tampilkan</button>
      </form>
      <p className="kecil mb-2">{jumlah} siswa{jumlah > PER ? `, halaman ${halaman} dari ${totalHalaman}` : ''}</p>
      {!siswa.length && <p className="py-6 text-center text-muted">Tidak ada siswa yang cocok.</p>}
      {siswa.map((s) => (
        <details className="kartu" key={s.id}>
          <summary><b>{s.nama}</b> · {s.kelas} · {s.username} {s.aktif ? '' : '(nonaktif)'}</summary>
          <br /><Form s={s} kelas={kelas} tempat={tempat} />
                    <TombolHapus id={s.id} nama={s.nama} action={hapusSiswa} />
        </details>
      ))}
            <Halaman halaman={halaman} total={totalHalaman} params={{ kelas: fKelas, cari }} />
    </>
  );
}
