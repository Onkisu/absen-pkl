import Sidebar from '@/components/Sidebar';
import { wajib } from '@/lib/auth';

export default async function Layout({ children }) {
  const u = await wajib(['admin', 'pembimbing']);
  const pantau = [['/admin', 'Hari Ini', 'home'], ['/admin/jurusan', 'Jurusan', 'gedung'], ['/admin/laporan', 'Laporan', 'dokumen'], ['/admin/rekap', 'Rekap', 'grafik']];
  const kelola = [['/admin/tempat', 'Tempat PKL', 'pin'], ['/admin/siswa', 'Siswa', 'siswa'], ['/admin/kelas', 'Kelas', 'kelas'], ['/admin/akun-iduka', 'Akun IDUKA', 'kunci']];
  const admin = u.role === 'admin';
  return (
    <>
      <Sidebar judul={admin ? 'Managerial PKL' : 'Pembimbing'} peran={u.nama} menu={admin ? [...pantau, ...kelola] : pantau} />
      <div className="md:pl-60">
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:pb-12 motion-safe:[&>*]:animate-naik">{children}</main>
      </div>
    </>
  );
}