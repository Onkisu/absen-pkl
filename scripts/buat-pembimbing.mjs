import pg from 'pg';
import { createInterface } from 'node:readline/promises';
import { hashPassword } from '../lib/password.mjs';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const username = (await rl.question('Username pembimbing: ')).trim().toLowerCase();
const nama = (await rl.question('Nama lengkap: ')).trim();
const pw = await rl.question('Password (min. 10 karakter): ');
rl.close();
if (!username || !nama || pw.length < 10) throw new Error('Data tidak lengkap / password kurang panjang');

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
await db.query(
  `INSERT INTO users(username,nama,password_hash,role) VALUES($1,$2,$3,'pembimbing')
   ON CONFLICT (username) DO UPDATE SET nama=$2, password_hash=$3 WHERE users.role='pembimbing'`,
  [username, nama, hashPassword(pw)]
);
console.log('Akun pembimbing siap.');
await db.end();