-- Akun pembimbing IDUKA + persetujuan laporan harian
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin','siswa','pembimbing','iduka'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_awal TEXT;
-- satu akun pembimbing per IDUKA
CREATE UNIQUE INDEX IF NOT EXISTS users_iduka_per_tempat ON users(tempat_id) WHERE role='iduka';
CREATE SEQUENCE IF NOT EXISTS pembimbing_iduka_seq;

ALTER TABLE laporan ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'belum' CHECK (status IN ('belum','disetujui'));
ALTER TABLE laporan ADD COLUMN IF NOT EXISTS disetujui_at TIMESTAMPTZ;
ALTER TABLE laporan ADD COLUMN IF NOT EXISTS disetujui_oleh INTEGER REFERENCES users(id) ON DELETE SET NULL;