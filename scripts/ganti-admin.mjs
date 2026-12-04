import pg from 'pg';
import { createInterface } from 'node:readline/promises';
import { hashPassword } from '../lib/password.mjs';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const pw = await rl.question('Password admin baru: ');
rl.close();
if (pw.length < 10) throw new Error('Minimal 10 karakter');

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const r = await db.query("UPDATE users SET password_hash=$1 WHERE username='admin' AND role='admin'", [hashPassword(pw)]);
console.log(r.rowCount ? 'Password diganti.' : 'Akun admin tidak ditemukan.');
await db.end();