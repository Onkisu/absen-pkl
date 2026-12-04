import Nav from '@/components/Nav';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  const u = await wajib('siswa');
  return (
    <>
      <Nav judul={u.nama} menu={[['/siswa', 'Absen'], ['/siswa/laporan', 'Laporan Harian'], ['/siswa/password', 'Password']]} />
      <main>{children}</main>
    </>
  );
}
