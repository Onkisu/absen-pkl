import Nav from '@/components/Nav';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  const u = await wajib(['admin', 'pembimbing']);
  const pantau = [['/admin', 'Hari Ini'], ['/admin/laporan', 'Laporan'], ['/admin/rekap', 'Rekap']];
  const menu = u.role === 'admin' ? [...pantau, ['/admin/tempat', 'Tempat PKL'], ['/admin/siswa', 'Siswa'], ['/admin/kelas', 'Kelas']] : pantau;
  return (
    <>
      <Nav judul={u.role === 'admin' ? 'Managerial PKL' : 'Pembimbing'} menu={menu} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:pb-12 motion-safe:[&>*]:animate-naik">{children}</main>
    </>
  );
}
