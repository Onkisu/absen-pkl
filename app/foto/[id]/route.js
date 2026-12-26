import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { userSaatIni } from '@/lib/auth';
import { q } from '@/lib/db';
import { jenisFoto } from '@/lib/foto.mjs';

export async function GET(_req, { params }) {
  const u = await userSaatIni();
  if (!u) return new Response('Unauthorized', { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return new Response('Not found', { status: 404 });
  const [l] = await q('SELECT l.user_id, l.foto, s.tempat_id FROM laporan l JOIN users s ON s.id=l.user_id WHERE l.id=$1', [id]);
  // Siswa hanya boleh melihat fotonya sendiri
  if (!l || (u.role === 'siswa' && l.user_id !== u.id) || (u.role === 'iduka' && l.tempat_id !== u.tempat_id)) return new Response('Not found', { status: 404 });
  const buf = await readFile(path.join(process.cwd(), 'uploads', path.basename(l.foto)));
  return new Response(buf, {
    headers: { 'Content-Type': jenisFoto(buf).mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=3600' },
  });
}
