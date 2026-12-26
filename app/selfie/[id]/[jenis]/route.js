import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { userSaatIni } from '@/lib/auth';
import { q } from '@/lib/db';
import { jenisFoto } from '@/lib/foto.mjs';

export async function GET(_req, { params }) {
  const u = await userSaatIni();
  if (!u) return new Response('Unauthorized', { status: 401 });
  const { id: idStr, jenis } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647 || !['masuk', 'pulang'].includes(jenis))
    return new Response('Not found', { status: 404 });
  const [a] = await q(`SELECT a.user_id, a.${jenis}_foto AS foto, s.tempat_id FROM absensi a JOIN users s ON s.id=a.user_id WHERE a.id=$1`, [id]);
  if (!a?.foto || (u.role === 'siswa' && a.user_id !== u.id) || (u.role === 'iduka' && a.tempat_id !== u.tempat_id)) return new Response('Not found', { status: 404 });
  const buf = await readFile(path.join(process.cwd(), 'uploads', path.basename(a.foto)));
  return new Response(buf, {
    headers: { 'Content-Type': jenisFoto(buf).mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' },
  });
}