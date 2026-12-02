import { redirect } from 'next/navigation';

export const gagal = (path, msg) => redirect(`${path}?error=${encodeURIComponent(msg)}`);
export const sukses = (path, msg) => redirect(`${path}?ok=${encodeURIComponent(msg)}`);
