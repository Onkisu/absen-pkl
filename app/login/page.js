import Notif from '@/components/Notif';
import { masuk } from './actions';

export default async function Login({ searchParams }) {
  return (
    <main className="login">
      <div className="kartu">
        <span className="logo">PKL</span>
        <h1>Absen PKL</h1>
        <p className="kecil">Masuk untuk absen dan kirim laporan harian.</p>
        <Notif sp={await searchParams} />
        <form action={masuk}>
          <label>Username / NIS<input name="username" required autoComplete="username" /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
          <button>Masuk</button>
        </form>
      </div>
    </main>
  );
}
