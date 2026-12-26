import { notFound } from 'next/navigation';
import DetailSiswa from '@/components/DetailSiswa';
import { wajib } from '@/lib/auth';
import { dataSiswa, idAngka } from '@/lib/pantau';

export default async function Halaman({ params, searchParams }) {
  await wajib(['admin', 'pembimbing']);
  const id = idAngka((await params).id);
  const s = id && (await dataSiswa(id));
  if (!s) notFound();
  return (
    <DetailSiswa s={s} sp={await searchParams}
      kembali={[s.tempat_id ? `/admin/jurusan/iduka/${s.tempat_id}` : '/admin/jurusan', `Kembali${s.tempat ? ` ke ${s.tempat}` : ''}`]}
      linkTempat={s.tempat_id ? `/admin/jurusan/iduka/${s.tempat_id}` : null} />
  );
}