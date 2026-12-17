-- Pratinjau: kelas apa yang akan berubah
SELECT id, nama AS nama_lama, regexp_replace(nama, '^XI-', 'XII-') AS nama_baru
FROM kelas
WHERE nama ~ '^XI-TKJ';

-- Eksekusi: XI-TKJ1 jadi XII-TKJ1, XI-TKJ2 jadi XII-TKJ2
BEGIN;
UPDATE kelas SET nama = regexp_replace(nama, '^XI-', 'XII-') WHERE nama ~ '^XI-TKJ';
SELECT id, nama FROM kelas WHERE nama ~ '^XII-TKJ' ORDER BY nama;
COMMIT;