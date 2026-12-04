export const KOLOM = ['NIS', 'NISN', 'JURUSAN', 'KELAS', 'NAMA', 'L/P', 'TEMPAT DAN TGL LAHIR', 'NAMA IDUKA', 'ALAMAT IDUKA', 'LATITUDE', 'LONGITUDE', 'NO HP'];

const kunci = (s) => String(s).toUpperCase().replace(/[^A-Z]/g, '');

// Pemisah ; (Excel Indonesia), koma, atau tab
export function bacaCsv(teks) {
  const s = teks.replace(/^\ufeff/, '');
  const awal = s.split(/\r?\n/).find((b) => /NIS/i.test(b)) ?? '';
  const sep = [';', ',', '\t'].sort((a, b) => awal.split(b).length - awal.split(a).length)[0];
  const hasil = [];
  let baris = [], sel = '', kutip = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (kutip) {
      if (c !== '"') sel += c;
      else if (s[i + 1] === '"') { sel += '"'; i++; }
      else kutip = false;
    } else if (c === '"' && sel === '') kutip = true;
    else if (c === sep) { baris.push(sel); sel = ''; }
    else if (c === '\n') { baris.push(sel); hasil.push(baris); baris = []; sel = ''; }
    else if (c !== '\r') sel += c;
  }
  if (sel || baris.length) { baris.push(sel); hasil.push(baris); }
  return hasil;
}

// Nilai sel Excel bisa berupa angka, tanggal, rich text, link, atau hasil rumus
export function teksSel(v) {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10).split('-').reverse().join('-');
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((r) => r.text).join('');
    return teksSel(v.result ?? v.text);
  }
  return String(v);
}

export function olahBaris(matriks) {
  const iHeader = matriks.slice(0, 10).findIndex((b) => b.some((x) => kunci(x ?? '') === 'NIS') && b.some((x) => kunci(x ?? '') === 'NAMA'));
  if (iHeader < 0) return { data: [], salah: ['Baris judul kolom (NIS, NAMA, ...) tidak ditemukan.'] };
  const header = matriks[iHeader].map((x) => kunci(x ?? ''));
  const posisi = KOLOM.map((k) => header.indexOf(kunci(k)));
  const hilang = KOLOM.filter((_, i) => posisi[i] < 0);
  if (hilang.length) return { data: [], salah: [`Kolom tidak ada: ${hilang.join(', ')}`] };

  const data = [], salah = [], nisDipakai = new Set();
  matriks.slice(iHeader + 1).forEach((b, n) => {
    const [nis, nisn, jurusan, kelas, nama, jk, ttl, iduka, alamat, lat, lng, hp] = posisi.map((p) => String(b?.[p] ?? '').trim().replace(/^'/, ''));
    if (![nis, nama, nisn].some(Boolean)) return;
    const no = iHeader + n + 2;
    const koordinat = (s) => (s ? Number(s.replace(',', '.')) : null);
    const r = {
      no, nis: nis.toLowerCase(), jurusan, kelas, nama, ttl, iduka, alamat,
      // Excel membuang angka 0 di depan
      nisn: /^\d{8,9}$/.test(nisn) ? nisn.padStart(10, '0') : nisn,
      jk: jk.toUpperCase().charAt(0),
      lat: koordinat(lat), lng: koordinat(lng),
      hp: hp.replace(/[\s.-]/g, '').replace(/^8/, '08'),
    };
    const e = [];
    if (!r.nis) e.push('NIS kosong');
    if (nisDipakai.has(r.nis)) e.push('NIS dobel');
    if (!/^\d{10}$/.test(r.nisn)) e.push('NISN harus 10 digit');
    if (!jurusan || !kelas || !nama || !iduka) e.push('JURUSAN/KELAS/NAMA/IDUKA wajib diisi');
    if (!['L', 'P'].includes(r.jk)) e.push('L/P harus L atau P');
    if ((r.lat === null) !== (r.lng === null)) e.push('koordinat tidak lengkap');
    if (r.lat !== null && !(Math.abs(r.lat) <= 90)) e.push('LATITUDE salah');
    if (r.lng !== null && !(Math.abs(r.lng) <= 180)) e.push('LONGITUDE salah');
    if (r.hp && !/^\+?\d{8,15}$/.test(r.hp)) e.push('NO HP salah');
    nisDipakai.add(r.nis);
    if (e.length) salah.push(`Baris ${no}: ${e.join(', ')}`);
    else data.push(r);
  });
  if (!data.length && !salah.length) salah.push('Tidak ada data siswa di file.');
  if (data.length > 1000) salah.push('Maksimal 1000 siswa per file.');
  return { data, salah };
}