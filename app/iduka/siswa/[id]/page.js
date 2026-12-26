import { notFound } from 'next/navigation';
import DetailSiswa from '@/components/DetailSiswa';
import { wajib } from '@/lib/auth';
import { dataSiswa, idAngka } from '@/lib/pantau';

export default async function Halaman({ params, searchParams }) {
  const u = await wajib('iduka');
  const id = idAngka((await params).id);
  const s = id && (await dataSiswa(id));
  // Hanya siswa di IDUKA sendiri
  if (!s || s.tempat_id !== u.tempat_id) notFound();
  return <DetailSiswa s={s} sp={await searchParams} kembali={['/iduka', 'Kembali ke daftar siswa']} setuju />;
}