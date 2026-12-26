import { redirect } from 'next/navigation';
import { wajib } from '@/lib/auth';

export default async function Home() {
  const u = await wajib();
  redirect({ siswa: '/siswa', iduka: '/iduka' }[u.role] ?? '/admin');
}