import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { pastikanAkunIduka } from '@/lib/akun-iduka';
import { resetAkunIduka } from './actions';

export default async function AkunIduka() {
  await wajib('admin');
  await pastikanAkunIduka(); // jaga-jaga kalau ada tempat yang belum punya akun
  const rows = await q(
    `SELECT u.id, u.username, u.password_awal, u.aktif, t.nama AS tempat,
            (SELECT count(*) FROM users s WHERE s.role='siswa' AND s.tempat_id=t.id)::int AS siswa
     FROM users u JOIN tempat_pkl t ON t.id=u.tempat_id
     WHERE u.role='iduka'
     ORDER BY substring(u.username from '\\d+$')::int`
  );
  return (
    <>
      <div className="kartu">
        <h2>Akun Pembimbing IDUKA</h2>
        <p className="kecil">Satu akun per IDUKA, dibuat otomatis saat IDUKA ditambahkan. Login lewat halaman yang sama dengan siswa. Password awal hilang dari daftar ini setelah pembimbing menggantinya. Kalau lupa, klik Reset.</p>
        <table>
          <thead><tr><th>IDUKA</th><th>Siswa</th><th>Username</th><th>Password awal</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label="IDUKA"><b>{r.tempat}</b></td>
                <td data-label="Siswa">{r.siswa}</td>
                <td data-label="Username"><code>{r.username}</code></td>
                <td data-label="Password awal">{r.password_awal ? <code>{r.password_awal}</code> : <span className="kecil">sudah diganti</span>}</td>
                <td><form action={resetAkunIduka}><input type="hidden" name="id" value={r.id} /><button className="!bg-none !bg-soft !text-fg !shadow-none">Reset</button></form></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}