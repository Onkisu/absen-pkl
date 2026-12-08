import Nav from '@/components/Nav';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  await wajib('admin');
  const menu = [['/admin', 'Hari Ini'], ['/admin/laporan', 'Laporan'], ['/admin/rekap', 'Rekap'], ['/admin/tempat', 'Tempat PKL'], ['/admin/siswa', 'Siswa'], ['/admin/kelas', 'Kelas']];
  return (
    <>
      <Nav judul="Managerial PKL" menu={menu} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:pb-12 motion-safe:[&>*]:animate-naik">{children}</main>
    </>
  );
}
