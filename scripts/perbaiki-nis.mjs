// Cocokkan NISN di Excel dengan NISN siswa di aplikasi, lalu ganti NIS (username) siswa dengan NIS dari Excel.
// Pakai:
//   node --env-file=.env scripts/perbaiki-nis.mjs "C:\path\TKJ_FIX.xlsx"            (cek saja, tidak mengubah apa pun)
//   node --env-file=.env scripts/perbaiki-nis.mjs "C:\path\TKJ_FIX.xlsx" --terapkan (simpan perubahan)
import ExcelJS from 'exceljs';
import pg from 'pg';

const file = process.argv[2];
const terapkan = process.argv.includes('--terapkan');
if (!file) { console.log('Isi path file Excel-nya.'); process.exit(1); }

const teks = (v) => {
  if (v == null) return '';
  if (typeof v === 'object') v = v.result ?? v.text ?? (v.richText ? v.richText.map((x) => x.text).join('') : '');
  return String(v).trim();
};
const nisn10 = (s) => s.replace(/\D/g, '').padStart(10, '0'); // jaga nol di depan

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(file);

// Cari baris judul (yang punya kolom NIS & NISN) di tiap sheet
const excel = new Map(); // nisn -> { nis, nama }
for (const ws of wb.worksheets) {
  let kNis = 0, kNisn = 0, kNama = 0, mulai = 0;
  ws.eachRow((row, n) => {
    if (mulai) return;
    row.eachCell((c, i) => {
      const t = teks(c.value).toUpperCase();
      if (t === 'NIS') kNis = i;
      if (t === 'NISN') kNisn = i;
      if (t.startsWith('NAMA')) kNama = i;
    });
    if (kNis && kNisn) mulai = n + 1;
  });
  if (!mulai) continue;
  ws.eachRow((row, n) => {
    if (n < mulai) return;
    const nis = teks(row.getCell(kNis).value);
    const nisn = teks(row.getCell(kNisn).value);
    if (!nis || !/\d/.test(nisn)) return;
    excel.set(nisn10(nisn), { nis: nis.toLowerCase(), nama: teks(row.getCell(kNama).value) });
  });
}
console.log(`Data di Excel: ${excel.size} siswa dengan NIS & NISN.`);

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const { rows: siswa } = await db.query("SELECT id, username, nama, nisn FROM users WHERE role='siswa' ORDER BY nama");

const ubah = [], sama = [], tidakCocok = [];
for (const s of siswa) {
  const e = s.nisn ? excel.get(nisn10(s.nisn)) : null;
  if (!e) tidakCocok.push(s);
  else if (e.nis === s.username) sama.push(s);
  else ubah.push({ ...s, nisBaru: e.nis });
}

// NIS baru tidak boleh bentrok dengan akun lain yang tidak ikut berubah
const dipakai = new Map(siswa.map((s) => [s.username, s.id]));
const nisBaruSet = new Map();
const bentrok = [];
const aman = [];
for (const u of ubah) {
  const pemilik = dipakai.get(u.nisBaru);
  const sedangBerubah = ubah.some((x) => x.id === pemilik);
  if ((pemilik && pemilik !== u.id && !sedangBerubah) || nisBaruSet.has(u.nisBaru)) bentrok.push(u);
  else { aman.push(u); nisBaruSet.set(u.nisBaru, u.id); }
}

console.log(`\nAkan diganti NIS-nya: ${aman.length}`);
for (const u of aman) console.log(`  ${u.nama.padEnd(32)} ${u.username}  ->  ${u.nisBaru}`);
console.log(`\nNIS sudah benar: ${sama.length}`);
if (bentrok.length) {
  console.log(`\nDILEWATI (NIS baru bentrok dengan akun lain): ${bentrok.length}`);
  for (const u of bentrok) console.log(`  ${u.nama}  ${u.username} -> ${u.nisBaru}`);
}
console.log(`\nNISN tidak ditemukan di Excel / kosong: ${tidakCocok.length}`);
for (const s of tidakCocok) console.log(`  ${s.nama}  (NISN: ${s.nisn || '-'})`);

if (!terapkan) {
  console.log('\nIni hanya pengecekan. Tambahkan --terapkan di akhir perintah untuk menyimpan.');
} else if (aman.length) {
  try {
    await db.query('BEGIN');
    // dua tahap supaya tukar-menukar NIS antar siswa tidak bentrok di UNIQUE
    for (const u of aman) await db.query('UPDATE users SET username=$2 WHERE id=$1', [u.id, `tmp-${u.id}`]);
    for (const u of aman) await db.query('UPDATE users SET username=$2 WHERE id=$1', [u.id, u.nisBaru]);
    await db.query('COMMIT');
    console.log(`\nSelesai: ${aman.length} NIS diganti.`);
  } catch (e) {
    await db.query('ROLLBACK');
    console.log('Gagal, tidak ada yang diubah:', e.message);
  }
}
await db.end();