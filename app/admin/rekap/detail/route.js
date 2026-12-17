import { userSaatIni } from '@/lib/auth';
import { sel } from '@/lib/csv.mjs';
import { akhiran, detail, rentang } from '@/lib/rekap';
import { jam } from '@/lib/waktu';

export async function GET(req) {
  const u = await userSaatIni();
  if (!['admin', 'pembimbing'].includes(u?.role)) return new Response('Forbidden', { status: 403 });
  const r = rentang(Object.fromEntries(new URL(req.url).searchParams));
  const rows = await detail(r);
  const data = [['Tanggal', 'Username', 'Nama', 'Kelas', 'Tempat', 'Masuk', 'Pulang', 'Telat (menit)', 'Kegiatan'],
    ...rows.map((s) => [s.tanggal, s.username, s.nama, s.kelas, s.tempat, jam(s.masuk_at), jam(s.pulang_at), s.terlambat_menit, s.kegiatan])];
  return new Response('\ufeff' + data.map((b) => b.map(sel).join(',')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="detail-${r.dari}-${r.sampai}${akhiran(r)}.csv"` },
  });
}