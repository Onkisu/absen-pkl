import Notif from '@/components/Notif';
import { wajib } from '@/lib/auth';
import { gantiPassword } from './actions';

export default async function Password({ searchParams }) {
  await wajib('siswa');
  return (
    <>
      <Notif sp={await searchParams} />
      <div className="kartu">
        <h2>Ganti Password</h2>
        <form action={gantiPassword} className="isian" style={{ gridTemplateColumns: '1fr' }}>
          <label>Password lama<input type="password" name="lama" required autoComplete="current-password" /></label>
          <label>Password baru (min. 8 karakter)<input type="password" name="baru" minLength={8} required autoComplete="new-password" /></label>
          <label>Ulangi password baru<input type="password" name="ulang" minLength={8} required autoComplete="new-password" /></label>
          <button>Simpan</button>
        </form>
      </div>
    </>
  );
}