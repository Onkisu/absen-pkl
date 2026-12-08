import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';
import { simpanKelas, tambahJurusan, ubahJurusan } from '../actions';

export default async function Kelas({ searchParams }) {
  await wajib('admin');
  const jurusan = await q('SELECT * FROM jurusan ORDER BY nama');
  const kelas = await q('SELECT * FROM kelas ORDER BY nama');
  return (
    <>
      <Notif sp={await searchParams} />
      {jurusan.map((j) => (
        <div className="kartu" key={j.id}>
          <form action={ubahJurusan} className="isian">
            <input type="hidden" name="id" value={j.id} />
            <label>Jurusan<input name="nama" defaultValue={j.nama} required /></label>
            <button>Ubah nama jurusan</button>
          </form>
          <hr />
          {kelas.filter((k) => k.jurusan_id === j.id).map((k) => (
            <form action={simpanKelas} className="isian" key={k.id}>
              <input type="hidden" name="id" value={k.id} />
              <label>Kelas<input name="nama" defaultValue={k.nama} required /></label>
              <button>Ubah</button>
            </form>
          ))}
          <form action={simpanKelas} className="isian">
            <input type="hidden" name="jurusan_id" value={j.id} />
            <label>Kelas baru<input name="nama" required /></label>
            <button>Tambah kelas</button>
          </form>
        </div>
      ))}
      <div className="kartu">
        <form action={tambahJurusan} className="isian">
          <label>Jurusan baru<input name="nama" required /></label>
          <button>Tambah jurusan</button>
        </form>
      </div>
    </>
  );
}
