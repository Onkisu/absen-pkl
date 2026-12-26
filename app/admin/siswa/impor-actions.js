'use server';
import ExcelJS from 'exceljs';
import { revalidatePath } from 'next/cache';
import { wajib } from '@/lib/auth';
import { transaksi } from '@/lib/db';
import { bacaCsv, olahBaris, teksSel } from '@/lib/impor.mjs';
import { hashPassword } from '@/lib/password.mjs';
import { pastikanAkunIduka } from '@/lib/akun-iduka';

class Batal extends Error {}
class HanyaPratinjau extends Error {}

async function bacaFile(file) {
  const buf = Buffer.from(await file.arrayBuffer());
  if (/\.csv$/i.test(file.name)) return bacaCsv(buf.toString('utf8'));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const baris = [];
  wb.worksheets[0].eachRow({ includeEmpty: true }, (row, n) => {
    const isi = [];
    row.eachCell({ includeEmpty: true }, (cell, k) => { isi[k - 1] = teksSel(cell.value); });
    baris[n - 1] = isi;
  });
  return Array.from(baris, (b) => Array.from(b ?? [], (x) => x ?? ''));
}

async function cariJurusan(q, nama) {
  const [ada] = await q('SELECT id FROM jurusan WHERE lower(nama)=lower($1)', [nama]);
  if (ada) return { id: ada.id };
  return { id: (await q('INSERT INTO jurusan(nama) VALUES($1) RETURNING id', [nama]))[0].id, baru: true };
}

async function cariKelas(q, jurusanId, kelas, jurusan) {
  const gabung = `${kelas} ${jurusan}`;
  const [ada] = await q('SELECT id FROM kelas WHERE jurusan_id=$1 AND lower(nama) IN (lower($2),lower($3))', [jurusanId, kelas, gabung]);
  if (ada) return { id: ada.id };
  // Nama kelas harus unik; kalau sudah dipakai jurusan lain, tambahkan nama jurusan
  const [dipakai] = await q('SELECT 1 FROM kelas WHERE lower(nama)=lower($1)', [kelas]);
  const nama = dipakai ? gabung : kelas;
  return { id: (await q('INSERT INTO kelas(jurusan_id,nama) VALUES($1,$2) RETURNING id', [jurusanId, nama]))[0].id, baru: true };
}

async function cariTempat(q, r) {
  // Tempat yang sudah ada tidak ditimpa, supaya koreksi di menu Tempat PKL tetap aman
  const [ada] = await q('SELECT id FROM tempat_pkl WHERE lower(nama)=lower($1) ORDER BY aktif DESC, id LIMIT 1', [r.iduka]);
  if (ada) return { id: ada.id };
  if (r.lat === null) throw new Batal(`Baris ${r.no}: IDUKA baru "${r.iduka}" butuh LATITUDE dan LONGITUDE`);
  return { id: (await q('INSERT INTO tempat_pkl(nama,alamat,latitude,longitude) VALUES($1,$2,$3,$4) RETURNING id', [r.iduka, r.alamat, r.lat, r.lng]))[0].id, baru: true };
}

// Pratinjau menjalankan proses yang sama persis dengan simpan, lalu dibatalkan (rollback)
async function proses(f, simpan) {
  await wajib('admin');
  const file = f.get('file');
  if (!file || typeof file === 'string' || !file.size) return { error: 'Pilih file dulu.' };
  if (!/\.(csv|xlsx)$/i.test(file.name)) return { error: 'File harus .xlsx atau .csv' };
  if (file.size > 2 * 1024 * 1024) return { error: 'Ukuran file maksimal 2 MB.' };

  let matriks;
  try {
    matriks = await bacaFile(file);
  } catch {
    return { error: 'File tidak bisa dibaca. Simpan ulang sebagai .xlsx atau .csv' };
  }
  const { data, salah } = olahBaris(matriks);
  if (data.length > 1000) return { error: 'Maksimal 1000 siswa per file.' };
  if (simpan && salah.length) return { error: 'File masih ada yang salah. Perbaiki lalu pratinjau ulang.' };

  const baris = [];
  const baruDibuat = { jurusan: new Set(), kelas: new Set(), iduka: new Set() };
  const tandai = (jenis, h) => {
    if (h.baru) baruDibuat[jenis].add(h.id);
    return baruDibuat[jenis].has(h.id);
  };
  try {
    await transaksi(async (q) => {
      for (const r of data) {
        try {
          const [ada] = await q('SELECT nama, role FROM users WHERE username=$1', [r.nis]);
          if (ada && ada.role !== 'siswa') throw new Batal(`Baris ${r.no}: NIS bentrok dengan akun admin`);
          const jurusan = await cariJurusan(q, r.jurusan);
          const kelas = await cariKelas(q, jurusan.id, r.kelas, r.jurusan);
          const tempat = await cariTempat(q, r);
          const nilai = [r.nis, r.nama, kelas.id, tempat.id, r.nisn, r.jk, r.ttl, r.hp];
          if (ada) {
            await q('UPDATE users SET nama=$2,kelas_id=$3,tempat_id=$4,nisn=$5,jk=$6,ttl=$7,no_hp=$8 WHERE username=$1', nilai);
          } else {
            await q(
              `INSERT INTO users(username,nama,kelas_id,tempat_id,nisn,jk,ttl,no_hp,password_hash,role)
               VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'siswa')`,
              // Hash hanya dihitung saat benar-benar disimpan
              [...nilai, simpan ? hashPassword(r.nisn) : '-']
            );
          }
          baris.push({
            ...r,
            namaLama: ada?.nama ?? null,
            jurusanBaru: tandai('jurusan', jurusan),
            kelasBaru: tandai('kelas', kelas),
            idukaBaru: tandai('iduka', tempat),
          });
        } catch (e) {
          if (!(e instanceof Batal)) throw e;
          salah.push(e.message);
        }
      }
      if (simpan && !salah.length) await pastikanAkunIduka(q);
      if (!simpan || salah.length) throw new HanyaPratinjau();
    });
  } catch (e) {
    if (!(e instanceof HanyaPratinjau)) {
      console.error(e);
      return { error: 'Proses gagal, tidak ada data yang berubah. Cek log server.' };
    }
  }

  if (!simpan) return { baris, salah };
  if (salah.length) return { error: `Tidak ada yang disimpan. ${salah[0]}` };
  revalidatePath('/admin/siswa');
  const diperbarui = baris.filter((b) => b.namaLama !== null).length;
  return { ok: `Tersimpan: ${baris.length - diperbarui} siswa baru, ${diperbarui} diperbarui.` };
}

export async function pratinjauImpor(f) {
  return proses(f, false);
}

export async function simpanImpor(f) {
  return proses(f, true);
}