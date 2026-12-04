import ExcelJS from 'exceljs';
import { userSaatIni } from '@/lib/auth';
import { KOLOM } from '@/lib/impor.mjs';

export async function GET() {
  const u = await userSaatIni();
  if (u?.role !== 'admin') return new Response('Forbidden', { status: 403 });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Siswa', { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = KOLOM.map((k) => ({ header: k, width: Math.max(16, k.length + 4), style: { numFmt: '@' } }));
  ws.getRow(1).font = { bold: true };
  ws.addRow(['12345', '0071234567', 'RPL', 'XII RPL 1', 'Nama Siswa', 'L', 'Jakarta, 1 Januari 2009', 'PT Contoh', 'Jl. Contoh No. 1', '-6.175392', '106.827153', '081234567890']);

  return new Response(await wb.xlsx.writeBuffer(), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="template-siswa.xlsx"',
    },
  });
}