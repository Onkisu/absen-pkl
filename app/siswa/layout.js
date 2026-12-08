import Nav from '@/components/Nav';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  const u = await wajib('siswa');
  return (
    <>
      <Nav judul={u.nama} menu={[['/siswa', 'Absen'], ['/siswa/laporan', 'Laporan Harian'], ['/siswa/password', 'Password']]} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:pb-12 motion-safe:[&>*]:animate-naik">{children}</main>
    </>
  );
}
