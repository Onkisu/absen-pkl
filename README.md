# Absen PKL (Next.js + PostgreSQL)

## Menjalankan
1. `cp .env.example .env` lalu isi `SESSION_SECRET` dan ganti `ADMIN_PASSWORD`.
   Buat secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
2. `docker compose up -d`   (database di port 5433, tabel dibuat otomatis)
3. `npm install`
4. `npm run seed`
5. `npm run dev` lalu buka http://localhost:3000

Akun awal: `admin` (password = ADMIN_PASSWORD) dan `siswa1` / `siswa123` (nonaktifkan sebelum dipakai beneran).

## Setelah login admin
1. Tempat PKL: ganti koordinat contoh, tambah tempat lain, atur radius.
2. Kelas: ganti nama jurusan/kelas (contoh: RPL & TKJ, masing-masing 2 kelas).
3. Siswa: tambah akun, pilih kelas dan tempat PKL.

## Tes di HP
Browser hanya memberi akses GPS lewat HTTPS (localhost dikecualikan). Membuka http://192.168.x.x:3000 di HP tidak bisa absen.
Pakai tunnel (misalnya `cloudflared tunnel --url http://localhost:3000`) atau `npx next dev --experimental-https`.
Kalau upload laporan lewat tunnel/proxy ditolak karena origin, tambahkan domainnya di `experimental.serverActions.allowedOrigins` pada next.config.mjs.

## Online (produksi)
- `npm run build && npm start`, di belakang HTTPS, set `COOKIE_SECURE=true` di .env.
- Ganti password database di docker-compose.yml dan .env (sebelum database pertama kali dibuat).
- Backup rutin database dan folder `uploads/`. Butuh server dengan disk permanen (VPS), bukan serverless.

## Aturan
- 1x check in dan 1x check out per hari, dua-duanya harus dalam radius, akurasi GPS maks 100 m.
- 1 laporan per hari, wajib foto, hanya setelah check in.
- Fake GPS tidak bisa dicegah penuh oleh aplikasi web. Cocokkan dengan foto kegiatan dan konfirmasi pembimbing.

## Mengubah tabel
`db/init.sql` hanya jalan saat database masih kosong. Reset total (data hilang): `docker compose down -v`.

## Tes
`npm test`
