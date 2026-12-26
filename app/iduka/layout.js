import Sidebar from '@/components/Sidebar';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  const u = await wajib('iduka');
  const menu = [['/iduka', 'Hari Ini', 'home'], ['/iduka/laporan', 'Laporan', 'dokumen'], ['/iduka/password', 'Password', 'kunci']];
  return (
    <>
      <Sidebar judul="Pembimbing IDUKA" peran={u.nama} menu={menu} />
      <div className="md:pl-60">
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:pb-12 motion-safe:[&>*]:animate-naik">{children}</main>
      </div>
    </>
  );
}