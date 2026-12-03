'use server';
import { wajib } from '@/lib/auth';
import { q } from '@/lib/db';

// Hanya terima server push resmi browser
const HOST = /(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;

export async function simpanLangganan(sub) {
  const u = await wajib('siswa');
  const url = new URL(String(sub?.endpoint));
  if (url.protocol !== 'https:' || !HOST.test(url.hostname) || !sub.keys?.p256dh || !sub.keys?.auth)
    throw new Error('Langganan tidak valid');
  await q(
    `INSERT INTO push_sub(endpoint,user_id,sub) VALUES($1,$2,$3)
     ON CONFLICT (endpoint) DO UPDATE SET user_id=$2, sub=$3`,
    [sub.endpoint, u.id, JSON.stringify(sub)]
  );
}