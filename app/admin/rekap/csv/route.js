import { userSaatIni } from '@/lib/auth';
import { sel } from '@/lib/csv.mjs';
import { akhiran, rentang, rekap } from '@/lib/rekap';

export async function GET(req) {
  const u = await userSaatIni();
  if (!['admin', 'pembimbing'].includes(u?.role)) return new Response('Forbidden', { status: 403 });
  const r = rentang(Object.fromEntries(new URL(req.url).searchParams));
  const rows = await rekap(r);
  const data = [['Username', 'Nama', 'Kelas', 'Hadir', 'Lupa check out', 'Laporan'],
    ...rows.map((s) => [s.username, s.nama, s.kelas, s.hadir, s.tanpa_pulang, s.laporan])];
  return new Response('﻿' + data.map((b) => b.map(sel).join(',')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="rekap-${r.dari}-${r.sampai}${akhiran(r)}.csv"` },
  });
}
