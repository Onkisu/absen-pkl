-- Pratinjau: 4 kelas ini dan jumlah siswanya (harus 0 semua)
SELECT k.id, k.nama, count(u.id) AS jumlah_siswa
FROM kelas k LEFT JOIN users u ON u.kelas_id = k.id
WHERE k.nama IN ('XII RPL 1', 'XII RPL 2', 'XII TKJ 1', 'XII TKJ 2')
GROUP BY k.id, k.nama ORDER BY k.nama;

-- Hapus hanya yang kosong
BEGIN;
DELETE FROM kelas k
WHERE k.nama IN ('XII RPL 1', 'XII RPL 2', 'XII TKJ 1', 'XII TKJ 2')
  AND NOT EXISTS (SELECT 1 FROM users u WHERE u.kelas_id = k.id);
SELECT id, nama FROM kelas ORDER BY nama;
COMMIT;