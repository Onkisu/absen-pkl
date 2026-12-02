import { redirect } from 'next/navigation';
import { wajib } from '@/lib/auth';

export default async function Home() {
  const u = await wajib();
  redirect(u.role === 'admin' ? '/admin' : '/siswa');
}
