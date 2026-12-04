import { userSaatIni } from '@/lib/auth';
import { KOLOM } from '@/lib/impor.mjs';

export async function GET() {
  const u = await userSaatIni();
  if (u?.role !== 'admin') return new Response('Forbidden', { status: 403 });
  const contoh = ['12345', '0071234567', 'RPL', 'XII RPL 1', 'Nama Siswa', 'L', 'Jakarta, 1 Januari 2009', 'PT Contoh', 'Jl. Contoh No. 1', '-6.175392', '106.827153', '081234567890'];
  return new Response('\ufeff' + [KOLOM, contoh].map((b) => b.map((x) => `"${x}"`).join(';')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="template-siswa.csv"' },
  });
}