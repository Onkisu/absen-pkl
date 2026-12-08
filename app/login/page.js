import Notif from '@/components/Notif';
import { masuk } from './actions';

export default async function Login({ searchParams }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center px-4">
      <div className="kartu !p-6 motion-safe:animate-naik">
        <span className="mb-4 grid size-11 place-items-center rounded-xl bg-linear-to-br from-brand to-brand2 text-sm font-bold text-white shadow-lg shadow-brand/30">PKL</span>
        <h1 className="text-xl">Absen PKL</h1>
        <p className="kecil mb-4">Masuk untuk absen dan kirim laporan harian.</p>
        <Notif sp={await searchParams} />
        <form action={masuk} className="grid gap-3">
          <label>Username / NIS<input name="username" required autoComplete="username" /></label>
          <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
          <button className="!h-10">Masuk</button>
        </form>
      </div>
    </main>
  );
}